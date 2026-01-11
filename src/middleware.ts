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


        // If user is logged in and trying to visit auth route — redirect to organization
        if (session && isAuthRoute) {
            console.log("Redirecting logged-in user away from auth route");
            return NextResponse.redirect(new URL("/organization", request.url));
        }

        // If user is not logged in and trying to visit protected routes
        if (!session && request.nextUrl.pathname.startsWith("/organization")) {
            return NextResponse.redirect(new URL("/sign-in", request.url));
        }

        // Otherwise, allow
        return NextResponse.next();
    } catch (error) {
        console.error("Middleware error:", error);

        // On error, redirect to sign-in for protected routes
        if (request.nextUrl.pathname.startsWith("/organization")) {
            return NextResponse.redirect(new URL("/sign-in", request.url));
        }

        return NextResponse.next();
    }
}

// Apply middleware to relevant routes
export const config = {
    runtime: "nodejs",
    matcher: [
        "/organization/:path*",     
        "/sign-in",
        "/sign-up",
        "/verification",
        "/forget-password",
        "/onboarding"
    ],
};