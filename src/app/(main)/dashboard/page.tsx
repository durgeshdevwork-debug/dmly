
import { redirect } from "next/navigation";
import { getUserSession } from "@/actions/auth";
import { BreadcrumbHeader } from "@/components/global/BreadcrumbHeader";
import PageContent from "@/components/global/PageContent";

export default async function DashboardPage() {
    const sessionData = await getUserSession();
    if (!sessionData || !sessionData.session) {
        redirect("/sign-in");
    }
    return (
        <>
            <BreadcrumbHeader />
            <PageContent>
                <div>
                    Welcome to your dashboard, {sessionData.user.name}!
                </div>
                <div className="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min" />
            </PageContent>
        </>
    )
}