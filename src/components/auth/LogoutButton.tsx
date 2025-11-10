"use client";

import { useActionState } from "react";
import { handleSignOut } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export function LogoutButton() {
    const [state, formAction, isPending] = useActionState(handleSignOut, null);

    return (
        <form action={formAction} className="w-full">
            {state?.error && (
                <p className="text-sm text-red-500 mb-2">{state.error}</p>
            )}
            <Button
                type="submit"
                disabled={isPending}
                className="w-full flex items-center justify-start gap-2"
            >
                <LogOut className="w-4 h-4 text-white" />
                {isPending ? "Logging out..." : "Logout"}
            </Button>
        </form>
    );
}