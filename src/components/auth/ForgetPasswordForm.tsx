"use client";

import React, { useActionState } from "react";
import { handleSendResetPassword, handleSignIn } from "@/actions/auth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useRouter } from "next/navigation";

export default function ForgetPasswordForm() {
    const router = useRouter();
    const [state, formAction, isPending] = useActionState(handleSendResetPassword, null);

    React.useEffect(() => {
        if (state?.success) {
            router.push("/dashboard");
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

            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="name@example.com"
                    required
                    disabled={isPending}
                />
            </div>

            <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Sending" : "Send Reset Link"}
            </Button>
        </form>
    );
}