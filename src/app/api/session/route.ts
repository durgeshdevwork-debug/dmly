import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ConnectDatabase } from "@/lib/db";
import { getActiveOrganization } from "@/actions/organization-queries";

export async function GET(request: Request) {
    try {
        await ConnectDatabase();

        // forward headers so auth can read cookies
        const session = await auth.api.getSession({ headers: (request.headers as any) });

        let activeOrganization = null;
        if (session?.userId) {
            try {
                activeOrganization = await getActiveOrganization(session.userId);
            } catch (err) {
                console.error("Failed to get active organization:", err);
            }
        }

        return NextResponse.json({
            ok: true,
            session,
            activeOrganization,
            activeOrganizationId: activeOrganization?.id || null,
        });
    } catch (error) {
        console.error("/api/session error:", error);
        return NextResponse.json({ ok: false, error: (error as any)?.message || "Unknown error" }, { status: 500 });
    }
}
