import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { ConnectDatabase } from "@/lib/db";

export async function middleware(request: NextRequest) {
    try {
        // Ensure database is connected before auth operations
        await ConnectDatabase();

        const session = await auth.api.getSession({
            headers: await headers(),
        });

        // Routes where logged-in users should NOT be allowed
        const authRoutes = ["/sign-in", "/sign-up", "/forget-password"];

        // Check if current route is one of the restricted auth routes
        const isAuthRoute = authRoutes.some((route) =>
            request.nextUrl.pathname.startsWith(route)
        );

        // If user is logged in and trying to visit auth route — redirect to dashboard
        if (session && isAuthRoute) {
            return NextResponse.redirect(new URL("/dashboard", request.url));
        }

        // If user is not logged in and trying to visit protected routes
        if (!session && request.nextUrl.pathname.startsWith("/dashboard")) {
            return NextResponse.redirect(new URL("/sign-in", request.url));
        }

        // Otherwise, allow
        return NextResponse.next();
    } catch (error) {
        console.error("Middleware error:", error);
        
        // On error, redirect to sign-in for protected routes
        if (request.nextUrl.pathname.startsWith("/dashboard")) {
            return NextResponse.redirect(new URL("/sign-in", request.url));
        }
        
        return NextResponse.next();
    }
}

// Apply middleware to relevant routes
export const config = {
    runtime: "nodejs",
    matcher: [
        "/dashboard/:path*",      // Protect dashboard routes
        "/sign-in",
        "/sign-up",
        "/forget-password",
        "/onboarding"
    ],
};