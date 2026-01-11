import React from 'react'
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/sidebar/app-sidebar"

import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
import { getUserSession } from "@/actions/auth";
import { getOrganizationList } from '@/actions/organization-queries';
import { BreadcrumbHeader } from '@/components/global/BreadcrumbHeader';
import PageContent from '@/components/global/PageContent';

type Props = {
    children: React.ReactNode
}

const Mainlayout = async (props: Props) => {
    const sessionData = await getUserSession();
    const organizations = await getOrganizationList();
    if (!sessionData || !sessionData.session) {
        redirect("/sign-in");
    }
    return (
        <SidebarProvider>
            <AppSidebar user={sessionData.user} organizations={organizations} />
            <SidebarInset>
                <BreadcrumbHeader />
                <PageContent>
                {props.children}
                </PageContent>
            </SidebarInset>
        </SidebarProvider>
    )
}

export default Mainlayout