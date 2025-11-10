"use client";

import React, { useActionState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { handleChangePassword } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "../ui/password-input";

export default function ChangePasswordForm() {
    const router = useRouter();
    const [state, formAction, isPending] = useActionState(handleChangePassword, null);

    return (
        <form action={formAction} className="space-y-4">
            <PasswordInput
                id="currentPassword"
                name="currentPassword"
                label="Current Password"
                placeholder="Enter your old password"
                required
                disabled={isPending}
            />

            <PasswordInput
                id="newPassword"
                name="newPassword"
                label="New Password"
                placeholder="Enter your new password"
                required
                disabled={isPending}
            />

            <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Resetting..." : "Reset Password"}
            </Button>
        </form>
    );
}
