// app/organization/[slug]/page.tsx
import {
  getOrganizationById,
  getOrganizationBySlug,
} from "@/actions/organization-queries";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { format } from "date-fns";
import { InviteMembersDialog } from "./_components/invite-members-dialog";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

type Props = {
  params: { slug: string };
};

const OrganizationPage = async ({ params }: Props) => {
  const awaitedParams = await params;
  // const org = await getOrganizationBySlug(
  //   awaitedParams?.slug,
  //   `695d365037f2bc45283b3c3b-workspacee`,
  //   100
  // );

  const org = await getOrganizationBySlug(awaitedParams?.slug);
  console.log("Organization data:", org);

  const session = await auth.api.getSession({
    headers: await headers(), // you need to pass the headers object.
  });

  const metadata = org?.metadata ? JSON.parse(org?.metadata) : null;
  const createdAt = org?.createdAt ? new Date(org?.createdAt) : null;

  return (
    <div className="space-y-6">
      {/* Top card: org header */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar className="h-12 w-12">
            {org.logo ? (
              <AvatarImage src={org.logo} alt={org.name} />
            ) : (
              <AvatarFallback>
                {org.name?.[0]?.toUpperCase() ?? "O"}
              </AvatarFallback>
            )}
          </Avatar>

          <div className="space-y-1">
            <CardTitle className="text-xl">{org.name}</CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {org.slug}
            </CardDescription>

            <div className="flex flex-wrap gap-2 mt-1">
              {metadata?.isDefault && (
                <Badge variant="secondary">Default</Badge>
              )}
              {metadata?.createdOnSignup && (
                <Badge variant="outline">Created on signup</Badge>
              )}
            </div>
          </div>

          <div className="ml-auto text-right text-sm text-muted-foreground">
            {createdAt && (
              <p>Created on {format(createdAt, "dd MMM yyyy, HH:mm")}</p>
            )}
            {metadata?.createdBy && <p>Owner email: {metadata.createdBy}</p>}
          </div>
        </CardHeader>
      </Card>

      {/* Tabs: Members / Teams */}
      <Tabs defaultValue="members" className="w-full">
        <TabsList>
          <TabsTrigger value="members">
            Members ({org.members?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="teams">
            Teams ({org.teams?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="invitations">
            Invitations ({org.invitations?.length ?? 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Members</CardTitle>
              <CardDescription>All users in this organization.</CardDescription>
            </CardHeader>
            <CardContent>
              {org.members && org.members.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {org.members.map((member: any) => (
                      <TableRow key={member.id}>
                        <TableCell className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            {member.user?.image ? (
                              <AvatarImage
                                src={member.user.image}
                                alt={member.user.name || member.user.email}
                              />
                            ) : (
                              <AvatarFallback>
                                {member.user?.name?.[0]?.toUpperCase() ??
                                  member.user?.email?.[0]?.toUpperCase() ??
                                  "U"}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">
                              {member.user?.name || member.user?.email}
                            </span>
                            {member.user?.email && (
                              <span className="text-xs text-muted-foreground">
                                {member.user.email}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="capitalize text-sm">
                          {member.role}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {member.createdAt
                            ? format(new Date(member.createdAt), "dd MMM yyyy")
                            : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No members found.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="teams" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Teams</CardTitle>
              <CardDescription>
                Teams configured for this organization.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {org.teams && org.teams.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {org.teams.map((team: any) => (
                      <TableRow key={team.id}>
                        <TableCell className="text-sm font-medium">
                          {team.name}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {team.createdAt
                            ? format(new Date(team.createdAt), "dd MMM yyyy")
                            : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <InviteMembersDialog
                            organizationId={org.id}
                            userId={session?.userId}
                            teamId={team.id} // ★ team-specific invite
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">No teams found.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invitations" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Invitations</CardTitle>
                  <CardDescription>
                    Pending and accepted invitations for this organization.
                  </CardDescription>
                </div>

                {/* Global invite (no team) */}
                <InviteMembersDialog
                  organizationId={org.id}
                  userId={session?.userId}
                />
              </div>
            </CardHeader>

            <CardContent>
              {org.invitations && org.invitations.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Team</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Expires</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {org.invitations.map((invite: any) => (
                      <TableRow key={invite.id}>
                        <TableCell className="text-sm font-medium">
                          {invite.email}
                        </TableCell>

                        <TableCell className="capitalize text-sm">
                          {invite.role}
                        </TableCell>

                        <TableCell className="text-sm">
                          {invite.teamId
                            ? (org.teams?.find(
                                (t: any) => t.id === invite.teamId
                              )?.name ?? "—")
                            : "—"}
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant={
                              invite.status === "pending"
                                ? "outline"
                                : "secondary"
                            }
                          >
                            {invite.status}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-sm text-muted-foreground">
                          {invite.expiresAt
                            ? format(new Date(invite.expiresAt), "dd MMM yyyy")
                            : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No invitations found.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default OrganizationPage;
