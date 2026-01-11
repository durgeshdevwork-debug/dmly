"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

type Props = {
  session: any;
  invitation: any;
  error: string | null;
  invitationId: string;
};

const AcceptInvitationClient = ({
  session,
  invitation,
  error,
  invitationId,
}: Props) => {
  const router = useRouter();
  const [invitationStatus, setInvitationStatus] = useState<
    "pending" | "accepted"
  >("pending");
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // no session -> signup
  if (!session) {
    router.push(`/sign-up?invitationId=${invitationId}`);
    return null;
  }

  if (!invitation) {
    return (
      <Card className="max-w-md mx-auto mt-10">
        <CardHeader>
          <CardTitle>Invitation not found</CardTitle>
          <CardDescription>
            The invitation link is invalid or has expired.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const handleAccept = async () => {
    try {
      setSubmitting(true);
      setApiError(null);

      const { data, error } = await authClient.organization.acceptInvitation({
        invitationId,
      });

      console.log("Accept invitation response:", data);

      if (error) {
        console.error("Error accepting invitation:", error);
        setApiError(
          error.message || "Failed to accept invitation. Please try again."
        );
        return;
      }

      setInvitationStatus("accepted");
      // optional: small delay then redirect
      setTimeout(() => {
        router.push("/organizations");
      }, 1000);
    } catch (err: any) {
      console.error("Unexpected error accepting invitation:", err);
      setApiError(
        err?.message || "Unexpected error occurred. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Accept invitation</CardTitle>
          <CardDescription>
            You&apos;ve been invited to join an organization.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {apiError && (
            <Alert variant="destructive">
              <AlertTitle>Unable to accept invitation</AlertTitle>
              <AlertDescription>{apiError}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Organization</p>
            <p className="text-base font-medium">
              {invitation.organizationName}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Role</p>
            <p className="text-base font-medium capitalize">
              {invitation.role}
            </p>
          </div>

          {invitationStatus === "accepted" && (
            <Alert>
              <AlertTitle>Invitation accepted</AlertTitle>
              <AlertDescription>
                Redirecting you to your dashboard…
              </AlertDescription>
            </Alert>
          )}
        </CardContent>

        <CardFooter className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/organization")}
          >
            Go to Organization
          </Button>

          {invitationStatus !== "accepted" && (
            <Button type="button" onClick={handleAccept} disabled={submitting}>
              {submitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Accept invitation
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
};

export default AcceptInvitationClient;
