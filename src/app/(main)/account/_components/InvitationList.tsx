// app/(account)/_components/InvitationList.tsx
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AcceptInvitationDialog } from "./AcceptInvitationDialog";


type Invitation = {
  id: string;
  organizationId: string;
  email: string;
  role: string;
  teamId: string | null;
  status: "pending" | "accepted" | "expired" | string;
  expiresAt: string | Date;
  inviterId: string;
};


export function InvitationList({ invitations }: { invitations: any[] }) {
  if (!invitations?.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No invitations found.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium">Your invitations</h3>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Organization</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Expires at</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invitations.map((inv) => (
            <TableRow key={inv.id}>
              <TableCell className="font-medium">
                {inv.organizationName ?? inv.organizationId}
              </TableCell>
              <TableCell className="capitalize">{inv.role}</TableCell>
              <TableCell>{/* badge etc. */}</TableCell>
              <TableCell>
                {new Date(inv.expiresAt).toLocaleString()}
              </TableCell>
              <TableCell className="text-right">
                {inv.status === "pending" ? (
                  <AcceptInvitationDialog
                    invitation={{
                      id: inv.id,
                      organizationName:
                        inv.organizationName ?? inv.organizationId,
                      role: inv.role,
                    }}
                  />
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {inv.status}
                  </span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

