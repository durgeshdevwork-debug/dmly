import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getUserSession } from "@/actions/auth";
import UserProfile from "./UserProfile";
import ChangePasswordForm from "../settings/ChangePasswordForm";
import { getPendingInvitations } from "@/actions/invitation-queries";
import { InvitationList } from "@/app/(main)/account/_components/InvitationList";

export async function AccountManager() {
  const { user } = await getUserSession();
  const invitations = await getPendingInvitations(user?.email);

  return (
    <>
      <Tabs
        defaultValue="tab-1"
        orientation="vertical"
        className="w-full flex-row"
      >
        <TabsList className="flex-col gap-1 bg-transparent py-0 mt-12">
          <TabsTrigger
            value="tab-1"
            className="w-full justify-start data-[state=active]:bg-muted data-[state=active]:shadow-none"
          >
            Account
          </TabsTrigger>
          <TabsTrigger
            value="tab-2"
            className="w-full justify-start data-[state=active]:bg-muted data-[state=active]:shadow-none"
          >
            change password
          </TabsTrigger>
          <TabsTrigger
            value="tab-3"
            className="w-full justify-start data-[state=active]:bg-muted data-[state=active]:shadow-none"
          >
            invitations
          </TabsTrigger>
        </TabsList>
        <div className="grow rounded-md border text-start">
          <TabsContent value="tab-1" className="p-6">
            <div className="space-y-6">
              <div className="flex flex-col gap-4">
                <UserProfile user={user} />
              </div>
            </div>
          </TabsContent>
          <TabsContent value="tab-2">
            <p className="px-4 py-3 text-xs text-muted-foreground">
              <ChangePasswordForm />
            </p>
          </TabsContent>
          <TabsContent value="tab-3" className="p-4">
            <InvitationList invitations={invitations?.data ?? []} />
          </TabsContent>
        </div>
      </Tabs>
    </>
  );
}
