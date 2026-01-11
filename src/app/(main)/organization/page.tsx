import { getOrganizationList } from "@/actions/organization-queries";
import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CreateOrganizationDialog } from "./_components/CreateOrganizationDialog";
import { getUserSession } from "@/actions/auth";
  
type Props = {};

const OrganizationListPage = async (props: Props) => {
  const list = await getOrganizationList();
    const { user } = await getUserSession();

// todo: add update organization and delete organization features
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Switch between your workspaces or create a new one.
          </p>
        </div>

         {user && (
          <CreateOrganizationDialog userId={user.id} />
        )}
      </div>

      <div className="space-y-4">
        {list.map((org) => (
          <Link
            key={org.id}
            href={`/organization/${org.slug}`}
            className="block"
          >
            <Card className="flex items-stretch justify-between border-muted-foreground/20 bg-card/60 hover:bg-card hover:border-primary/40 transition-colors">
              <CardHeader className="flex flex-row items-center gap-4 py-2">
                <Avatar className="h-10 w-10">
                  {org.logo ? (
                    <AvatarImage src={org.logo} alt={org.name} />
                  ) : (
                    <AvatarFallback className="text-sm font-medium">
                      {org.name?.[0]?.toUpperCase() ?? "O"}
                    </AvatarFallback>
                  )}
                </Avatar>

                <div className="space-y-1">
                  <CardTitle className="text-base font-medium leading-none">
                    {org.name.toUpperCase()}
                  </CardTitle>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Badge variant="outline" className="text-[11px]">
                      Workspace
                    </Badge>
                    {org.memberCount != null && (
                      <span className="text-[11px] text-muted-foreground">
                        {org.memberCount} members
                      </span>
                    )}
                    {org.createdAt && (
                      <span className="text-[11px] text-muted-foreground">
                        Joined{" "}
                        {new Date(org.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>

              {/* <CardContent className="hidden md:flex items-center pr-4">
                <Button variant="outline" size="sm">
                  Open
                </Button>
              </CardContent> */}
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default OrganizationListPage;
