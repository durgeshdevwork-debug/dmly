// src/email-templates/ResetPasswordEmailTemplate.tsx
import * as React from "react";
import { Heading, Text, Button, Section, render } from "@react-email/components";
import { EmailBaseLayout } from "./EmailBaseLayout";
import { sendEmail } from "@/lib/email";

interface ResetPasswordEmailProps {
    userName?: string;
    url: string;
    expiresIn?: string;
}

export const sendResetPasswordEmail = async (params: {
    email: string;
    url: string;
    userName?: string;
}) => {
    const html = await render(
        <ResetPasswordEmailTemplate
            userName={params.userName}
            url={params.url}
            expiresIn="1 hour"
        />
    );

    return sendEmail({
        email: params.email,
        subject: "Reset your password",
        html,
    });
};


export const ResetPasswordEmailTemplate: React.FC<ResetPasswordEmailProps> = ({
    userName = "there",
    url,
    expiresIn = "1 hour",
}) => {
    return (
        <EmailBaseLayout>
            <Heading className="text-xl font-semibold text-center text-gray-900 mb-4">
                Reset your password
            </Heading>
            <Text className="text-gray-700 text-center mb-6">
                Hi {userName}, click the button below to reset your password.
            </Text>
            <Section className="text-center mb-6">
                <Button
                    href={url}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium "
                >
                    Reset Password
                </Button>
            </Section>
            <Text className="text-sm text-gray-500 text-center">
                This link will expire in {expiresIn}. If you didn’t request this, you can safely ignore this email.
            </Text>
        </EmailBaseLayout>
    );
};
