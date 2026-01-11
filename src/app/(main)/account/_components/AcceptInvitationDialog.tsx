// app/(account)/_components/AcceptInvitationDialog.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type Invitation = {
  id: string;
  organizationName: string;
  role: string;
};

type Props = {
  invitation: Invitation;
};

export function AcceptInvitationDialog({ invitation }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [invitationStatus, setInvitationStatus] = useState<
    "pending" | "accepted"
  >("pending");
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleAccept = async () => {
    try {
      setSubmitting(true);
      setApiError(null);

      const { data, error } =
        await authClient.organization.acceptInvitation({
          invitationId: invitation.id,
        });

      if (error) {
        setApiError(
          error.message || "Failed to accept invitation. Please try again."
        );
        return;
      }

      setInvitationStatus("accepted");

      // optional: close + redirect
      setTimeout(() => {
        setOpen(false);
        router.refresh();
        router.push("/organization");
      }, 1000);
    } catch (err: any) {
      setApiError(
        err?.message || "Unexpected error occurred. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Accept
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Accept invitation</DialogTitle>
          <DialogDescription>
            You&apos;ve been invited to join an organization.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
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
        </div>

        <DialogFooter className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>

          {invitationStatus !== "accepted" && (
            <Button
              type="button"
              onClick={handleAccept}
              disabled={submitting}
            >
              {submitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Accept invitation
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
