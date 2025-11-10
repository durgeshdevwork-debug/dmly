// app/sign-in/page.tsx
import SignInForm from "@/components/auth/SignInForm";
import SocialLoginGoogle from "@/components/auth/SocialLoginGoogle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function SignInPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">
                        Welcome back
                    </CardTitle>
                    <CardDescription className="text-center">
                        Enter your credentials to sign in to your account
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <SignInForm />

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <Separator />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white px-2 text-muted-foreground">
                                Or continue with
                            </span>
                        </div>
                    </div>

                    <SocialLoginGoogle />

                    <p className="text-center text-sm text-muted-foreground">
                        Don't have an account?{" "}
                        <a href="/sign-up" className="font-medium text-primary hover:underline">
                            Sign up
                        </a>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}