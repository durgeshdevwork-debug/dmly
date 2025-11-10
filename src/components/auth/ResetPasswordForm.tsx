"use client";

import React, { useActionState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { handleResetPassword } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PasswordInput } from "../ui/password-input";

export default function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    const [state, formAction, isPending] = useActionState(handleResetPassword, null);

    React.useEffect(() => {
        if (state?.success) {
            setTimeout(() => router.push("/sign-in"), 1500);
        }
    }, [state?.success, router]);

    return (
        <form action={formAction} className="space-y-4">
            {state?.error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{state.error}</AlertDescription>
                </Alert>
            )}

            {state?.success && (
                <Alert variant="default" className="border-green-500 text-green-600">
                    <CheckCircle2 className="h-4 w-4" />
                    <AlertDescription>Password reset successful! Redirecting...</AlertDescription>
                </Alert>
            )}

            <input type="hidden" name="token" value={token || ""} />

            <PasswordInput
                id="password"
                name="password"
                label="New Password"
                placeholder="Enter your new password"
                required
                disabled={isPending}
            />

            <PasswordInput
                id="confirmPassword"
                name="confirmPassword"
                label="Confirm Password"
                placeholder="Confirm your new password"
                required
                disabled={isPending}
            />

            <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Resetting..." : "Reset Password"}
            </Button>
        </form>
    );
}
