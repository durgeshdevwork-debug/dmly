import * as React from "react";
import { Heading, Text, Button, Section, render } from "@react-email/components";
import { EmailBaseLayout } from "./EmailBaseLayout";
import { sendEmail } from "@/lib/email";

interface OrganizationInvitationEmailProps {
    inviterName: string;
    inviterEmail: string;
    inviteeEmail: string;
    organizationName: string;
    inviteLink: string;
    expiresIn?: string;
}

/**
 * Invitation email layout and content
 */
const OrganizationInvitationEmail: React.FC<OrganizationInvitationEmailProps> = ({
    inviterName = "Someone",
    inviterEmail = "",
    inviteeEmail = "",
    organizationName = "our team",
    inviteLink,
    expiresIn = "48 hours",
}) => (
    <EmailBaseLayout>
        <Heading className="text-xl font-semibold text-center text-gray-900 mb-4">
            You've been invited to join {organizationName}
        </Heading>

        <Text className="text-gray-700 text-center mb-6">
            Hi,
            <br />
            <span style={{ fontWeight: 500 }}>{inviterName}</span> (<span>{inviterEmail}</span>) has invited you (<span>{inviteeEmail}</span>) to join <span style={{ fontWeight: 600 }}>{organizationName}</span> on our platform.
        </Text>

        <Section className="text-center mb-6">
            <Button
                href={inviteLink}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium"
            >
                Accept Invitation
            </Button>
        </Section>

        <Text className="text-sm text-gray-500 text-center">
            This link expires in {expiresIn}. If you didn’t expect this invitation, you can ignore this email.
        </Text>
    </EmailBaseLayout>
);

/**
 * Send the invitation email
 */
export const sendOrganizationInvitation = async (data: {
    email: string;
    inviterName: string;
    inviterEmail: string;
    organizationName: string;
    inviteLink: string;
    expiresIn?: string;
}) => {
    console.log('data =======================================: ', data);
    const {
        email,
        inviterName,
        inviterEmail,
        organizationName,
        inviteLink,
        expiresIn = "48 hours",
    } = data;

    const html = await render(
        <OrganizationInvitationEmail
            inviterName={inviterName}
            inviterEmail={inviterEmail}
            inviteeEmail={email}
            organizationName={organizationName}
            inviteLink={inviteLink}
            expiresIn={expiresIn}
        />
    );

    return sendEmail({
        email,
        subject: `You're invited to join ${organizationName}!`,
        html,
    });
};
