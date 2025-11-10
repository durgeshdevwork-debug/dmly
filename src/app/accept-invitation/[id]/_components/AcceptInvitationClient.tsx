"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { auth } from "@/lib/auth";

type Props = {
    session: any;
    invitation: any;
    error: string | null;
    invitationId: string;
};

const AcceptInvitationClient = ({
    session,
    invitation,
    invitationId,
}: Props) => {
    const router = useRouter();
    const [invitationStatus, setInvitationStatus] = useState("pending");

    if (!session) {
        router.push(`/sign-up?invitationId=${invitationId}`);
        return null;
    }

    if (!invitation) return <div>Invitation not found</div>;

    const handleAccept = async () => {
        const data = await auth.api.acceptInvitation({
            body: {
                invitationId: invitationId,
            },
        });
        setInvitationStatus("accepted");
        router.push("/dashboard");
    };

    return (
        <div>
            <h1>Accept Invitation</h1>
            <p>You've been invited to join: {invitation.organizationName}</p>
            <p>Role: {invitation.role}</p>
            {invitationStatus !== "accepted" ? (
                <button onClick={handleAccept}>Accept Invitation</button>
            ) : (
                <p>Invitation accepted! Redirecting...</p>
            )}
        </div>
    );
};

export default AcceptInvitationClient;
