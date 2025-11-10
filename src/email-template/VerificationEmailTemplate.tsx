// src/email-templates/VerificationEmailTemplate.tsx
import * as React from "react";
import { Heading, Text, Button, Section, render } from "@react-email/components";
import { EmailBaseLayout } from "./EmailBaseLayout";
import { sendEmail } from "@/lib/email";

interface VerificationEmailProps {
  userName?: string;
  url: string;
  expiresIn?: string;
}

export const sendVerificationEmail = async (params: {
  email: string;
  url: string;
  userName?: string;
}) => {
  const html = await render(
    <VerificationEmailTemplate
      userName={params.userName}
      url={params.url}
      expiresIn="1 hour"
    />
  );

  return sendEmail({
    email: params.email,
    subject: "Verify your email address",
    html,
  });
};

export const VerificationEmailTemplate: React.FC<VerificationEmailProps> = ({
  userName = "there",
  url,
  expiresIn = "1 hour",
}) => {
  return (
    <EmailBaseLayout>
      <Heading className="text-xl font-semibold text-center text-gray-900 mb-4">
        Verify your email address
      </Heading>
      <Text className="text-gray-700 text-center mb-6">
        Hi {userName}, please verify your email address by clicking the button below.
      </Text>
      <Section className="text-center mb-6">
        <Button
          href={url}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium "
        >
          Verify Email
        </Button>
      </Section>
      <Text className="text-sm text-gray-500 text-center">
        This link will expire in {expiresIn}. If you didn’t request this, you can safely ignore this email.
      </Text>
    </EmailBaseLayout>
  );
};
