import { auth } from "@/lib/auth"; // server-side API
import { headers } from "next/headers";
import { getUserSession } from "@/actions/auth";
import AcceptInvitationClient from "./_components/AcceptInvitationClient";
import { redirect } from "next/navigation";

type Props = {
    params: { id: string }
};
const AcceptInvitationPage = async ({ params }: Props) => {
    const awaitedParams = await params;
    const invitationId = awaitedParams.id;
    // Get session on server
    const session = await auth.api.getSession({
        headers: await headers(),
    });
    if (!session) {
        redirect(`/sign-up?invitationId=${invitationId}`);
    }
    // Fetch invitation details on server
    const data = await auth.api.getInvitation({
        query: {
            id: invitationId, // required
        },
        // This endpoint requires session cookies.
        headers: await headers(),
    });
    console.log("Invitation data:", data);

    return (
        <AcceptInvitationClient
            session={session}
            invitation={data}
            invitationId={invitationId}
        />
    );
};


export default AcceptInvitationPage;
