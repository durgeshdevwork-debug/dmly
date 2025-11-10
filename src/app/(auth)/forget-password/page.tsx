

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import ForgetPasswordForm from '@/components/auth/ForgetPasswordForm';



const ForgetPasswordPage = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">
                        Forgot Password
                    </CardTitle>
                    <CardDescription className="text-center">
                        Enter your registered email and
                        we will send you a link to reset your password.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <ForgetPasswordForm />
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
                    <p className="text-center text-sm text-muted-foreground">
                        Don't have an account?{" "}
                        <a href="/sign-up" className="font-medium text-primary hover:underline">
                            Sign up
                        </a>
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}

export default ForgetPasswordPage