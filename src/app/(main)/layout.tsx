import React from 'react'
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/sidebar/app-sidebar"

import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
import { getUserSession } from "@/actions/auth";

type Props = {
    children: React.ReactNode
}

const Mainlayout = async (props: Props) => {
    const sessionData = await getUserSession();
    if (!sessionData || !sessionData.session) {
        redirect("/sign-in");
    }
    return (
        <SidebarProvider>
            <AppSidebar user={sessionData.user} />
            <SidebarInset>
                {props.children}
            </SidebarInset>
        </SidebarProvider>
    )
}

export default Mainlayout