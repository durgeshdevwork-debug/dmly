// components/auth/SignUpForm.tsx
"use client";

import React, { useActionState } from "react";
import { handleSignUp } from "@/actions/auth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useRouter } from "next/navigation";
import { PasswordInput } from "../ui/password-input";

export default function SignUpForm() {
    const router = useRouter();
    const [state, formAction, isPending] = useActionState(handleSignUp, null);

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
                <Label htmlFor="name">Full Name</Label>
                <Input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="John Doe"
                    required
                    disabled={isPending}
                />
            </div>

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

            <div className="space-y-2">
                <PasswordInput
                    id="password"
                    name="password"
                    label="Password"
                    placeholder="Enter your password"
                    required
                    showForgotLink
                />


            </div>

            <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Creating account..." : "Create Account"}
            </Button>
        </form>
    );
}