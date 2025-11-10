// src/email-templates/components/EmailBaseLayout.tsx
import * as React from "react";
import { Tailwind, Section, Img, Text, Container, Head } from "@react-email/components";

interface EmailBaseLayoutProps {
    children: React.ReactNode;
    brandName?: string;
    logoUrl?: string;
}

export const EmailBaseLayout: React.FC<EmailBaseLayoutProps> = ({
    children,
    brandName = "Your Company",
    logoUrl = "https://yourdomain.com/logo.png",
}) => {
    return (
        <Tailwind>
            <Head />
            <Section className="bg-gray-50 py-10 font-sans">
                <Container className="bg-white p-8 max-w-xl mx-auto rounded-xl shadow-sm">
                    {/* Header */}
                    <div className="text-center mb-6">
                        <Img src={logoUrl} alt={brandName} className="h-12 mx-auto" />
                    </div>

                    {/* Body */}
                    {children}

                    {/* Footer */}
                    <Text className="text-center text-xs text-gray-400 mt-8">
                        © {new Date().getFullYear()} {brandName}. All rights reserved.
                    </Text>
                </Container>
            </Section>
        </Tailwind>
    );
};
