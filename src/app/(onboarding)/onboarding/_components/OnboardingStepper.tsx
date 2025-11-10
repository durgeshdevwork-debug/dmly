
import { getUserSession } from "@/actions/auth";
import OnboardingQuestionForm from "@/app/(onboarding)/onboarding/_components/OnboardingQuestionForm";
import InviteMembers from "@/components/global/InviteMembers";
import CreateOrganization from "@/components/organization/CreateOrganization";
import { auth } from "@/lib/auth";

export default async function OnboardingStepper({ steps, user }) {

  const sessionData = await getUserSession();
  const activeOrganizationId = sessionData?.session.activeOrganizationId;
  console.log("Active Organization ID in OnboardingStepper:", activeOrganizationId);
  if (!steps.length) {
    return <p className="text-center text-muted-foreground">No onboarding steps found.</p>;
  }

  const renderStep = (step) => {
    switch (step.type) {
      case "question":
        return (
          <OnboardingQuestionForm
            key={step._id}
            step={step}
            user={user}
          />
        );

      case "action":
        // Render based on specific action type
        switch (step.action) {
          case "create_organization":
            return (
              <CreateOrganization
                key={step._id}
                user={user}
                stepId={step._id}
              />
            );

          case "invite_team":
            // Only show invite step if user has an organization
            if (!activeOrganizationId) {
              return (
                <div key={step._id} className="text-center p-4 border border-yellow-200 bg-yellow-50 rounded-lg">
                  <p className="text-yellow-800">
                    Please create an organization first before inviting team members.
                  </p>
                </div>
              );
            }

            return (
              <InviteMembers
                key={step._id}
                stepId={step._id}
                organizationId={activeOrganizationId}
                userId={user.id}
                role="member"
              />
            );

          default:
            return (
              <div key={step._id} className="text-yellow-600">
                ⚠️ Unknown action: {step.action}
              </div>
            );
        }

      default:
        return (
          <div key={step._id} className="text-red-600">
            ❌ Unknown step type: {step.type}
          </div>
        );
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-8">
      {steps.map((step) => renderStep(step))}
    </div>
  );
}