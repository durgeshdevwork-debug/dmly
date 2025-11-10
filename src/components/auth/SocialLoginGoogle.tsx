// components/auth/SocialLoginGoogle.tsx
"use client";

import { useState } from "react";
import { createAuthClient } from "better-auth/react";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/icons/GoogleIcon";
import { Loader2 } from "lucide-react";

const authClient = createAuthClient();

export default function SocialLoginGoogle() {
    const [loading, setLoading] = useState(false);

    const handleGoogleSignIn = async () => {
        setLoading(true);
        try {
            await authClient.signIn.social({
                provider: "google",
                callbackURL: "/dashboard",
            });
        } catch (error) {
            console.error("Google sign in failed:", error);
            setLoading(false);
        }
    };

    return (
        <Button
            type="button"
            variant="outline"
            className="w-full gap-2"
            onClick={handleGoogleSignIn}
            disabled={loading}
        >
            {loading ? (
                <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                </>
            ) : (
                <>
                    <GoogleIcon />
                    Sign in with Google
                </>
            )}
        </Button>
    );
}