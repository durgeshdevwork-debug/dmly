import { createAuthClient } from "better-auth/client";
import { organizationClient } from "better-auth/client/plugins";
import { stripeClient } from "@better-auth/stripe/client";

export const authClient = createAuthClient({
    baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    plugins: [
        organizationClient(),
        stripeClient({
            subscription: true // Enable subscription management
        })
    ],
});

// Export typed hooks
export const {
    signIn,
    signUp,
    signOut,
    useSession,
    organization,
    subscription,
} = authClient;