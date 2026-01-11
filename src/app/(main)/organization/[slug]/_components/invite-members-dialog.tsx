// app/organization/[slug]/_components/invite-members-dialog.tsx
"use client"

import * as React from "react"
import { useFormState, useFormStatus } from "react-dom"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { sendMultipleInvitations } from "@/actions/invitation-queries"

type Props = {
  organizationId: string
  userId: string
  teamId?: string      // ★ new
}

const initialState = {
  success: false,
  error: "",
  message: "",
  warning: false,
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Sending..." : "Send invitations"}
    </Button>
  )
}

export function InviteMembersDialog({ organizationId, userId, teamId }: Props) {
  const [open, setOpen] = React.useState(false)
  const [state, formAction] = useFormState(sendMultipleInvitations, initialState)
  const [inputEmails, setInputEmails] = React.useState("")

  React.useEffect(() => {
    if (state?.success && !state?.warning && !state?.error) {
      setOpen(false)
      setInputEmails("")
    }
  }, [state])

  const handleSubmit = (formData: FormData) => {
    const rawEmails = inputEmails
      .split(/[\n,]/)
      .map((e) => e.trim())
      .filter(Boolean)

    formData.set("emails", JSON.stringify(rawEmails))
    formData.set("organizationId", organizationId)
    formData.set("userId", userId)
    if (teamId) formData.set("teamId", teamId)   // ★ pass teamId if present

    formAction(formData)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={teamId ? "outline" : "default"} size="sm">
          {teamId ? "Invite to team" : "Invite members"}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[480px]">
        <form action={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {teamId ? "Invite members to team" : "Invite organization members"}
            </DialogTitle>
            <DialogDescription>
              Add one or more email addresses to send invitations.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="emails">Emails</Label>
              <Textarea
                id="emails"
                placeholder="ganesh@example.com&#10;teammate@example.com"
                value={inputEmails}
                onChange={(e) => setInputEmails(e.target.value)}
                className="min-h-[120px]"
              />
              <p className="text-xs text-muted-foreground">
                Separate emails by new line or comma.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <Select name="role" defaultValue="member">
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Member</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="owner">Owner</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {state?.error && (
            <p className="text-sm text-destructive">{state.error}</p>
          )}

          {state?.message && (
            <p
              className={cn(
                "text-sm",
                state.warning ? "text-amber-600" : "text-emerald-600",
              )}
            >
              {state.message}
            </p>
          )}

          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <SubmitButton />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
