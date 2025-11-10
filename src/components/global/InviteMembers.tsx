"use client";

import { useActionState, useEffect, useState, useRef } from "react";
import { UserRoundPlusIcon, Loader2, CheckCircle2, AlertCircle, X } from "lucide-react";
import { sendMultipleInvitations } from "@/actions/invitation-queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "../ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useOrganization } from "@/lib/auth-client";

export default function InviteMembers({ stepId, organizationId, userId, role = "member" }) {
  const [emails, setEmails] = useState([""]);
  const lastInputRef = useRef<HTMLInputElement>(null);
  const [state, formAction, pending] = useActionState(sendMultipleInvitations, null);

  const addEmail = () => {
    setEmails([...emails, ""]);
    setTimeout(() => {
      lastInputRef.current?.focus();
    }, 0);
  };

  const removeEmail = (index: number) => {
    if (emails.length > 1) {
      const newEmails = emails.filter((_, i) => i !== index);
      setEmails(newEmails);
    }
  };

  const handleEmailChange = (index: number, value: string) => {
    const newEmails = [...emails];
    newEmails[index] = value;
    setEmails(newEmails);
  };

  const handleSubmit = async (formData: FormData) => {
    // Filter out empty emails
    const validEmails = emails.filter(email => email.trim() !== "");

    if (validEmails.length === 0) {
      return;
    }

    // Add data to formData
    formData.set("emails", JSON.stringify(validEmails));
    formData.set("organizationId", organizationId);
    formData.set("role", "member");
    formData.set("userId", userId);
    formData.set("stepId", stepId);

    await formAction(formData);
  };

  // Reset form on full success
  useEffect(() => {
    if (state?.success && !state?.warning) {
      setEmails([""]);
    }
  }, [state]);

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col gap-2 mb-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full border" aria-hidden="true">
            <UserRoundPlusIcon className="opacity-80" size={16} />
          </div>
          <div>
            <h5 className="text-left">Invite team members</h5>
            <p className="text-left text-sm text-muted-foreground">
              Invite teammates to collaborate with your organization
            </p>
          </div>
        </div>

        <form action={handleSubmit} className="space-y-5">
          <div className="space-y-4">
            <Label>Invite via email</Label>
            <div className="space-y-3">
              {emails.map((email, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    id={`team-email-${index + 1}`}
                    placeholder="hi@yourcompany.com"
                    type="email"
                    value={email}
                    onChange={(e) => handleEmailChange(index, e.target.value)}
                    ref={index === emails.length - 1 ? lastInputRef : undefined}
                    disabled={pending}
                    required={index === 0 || email.trim() !== ""}
                    className="flex-1"
                  />
                  {emails.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeEmail(index)}
                      disabled={pending}
                      className="shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={addEmail}
            className="text-sm underline hover:no-underline"
            disabled={pending}
          >
            + Add another
          </button>

          {/* Success Message with Invited Emails */}
          {state?.success && (
            <Alert className={state.warning ? "bg-yellow-50 border-yellow-200" : "bg-green-50 border-green-200"}>
              {state.warning ? (
                <AlertCircle className="h-4 w-4 text-yellow-600" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              )}
              <AlertDescription className={state.warning ? "text-yellow-800" : "text-green-800"}>
                <div className="space-y-2">
                  <p className="font-medium">{state.message}</p>

                  {state.invitedEmails && state.invitedEmails.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Successfully invited:</p>
                      <div className="flex flex-wrap gap-1">
                        {state.invitedEmails.map((email: string) => (
                          <Badge key={email} variant="secondary" className="text-xs">
                            {email}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {state.errors && state.errors.length > 0 && (
                    <div className="space-y-1 mt-2">
                      <p className="text-sm font-medium text-red-600">Failed:</p>
                      <ul className="text-xs space-y-1">
                        {state.errors.map((error: string, idx: number) => (
                          <li key={idx} className="text-red-600">• {error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Error Message */}
          {state?.error && !state?.success && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}

          {/* Submit Button */}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending invitations...
              </>
            ) : (
              "Send invites"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}