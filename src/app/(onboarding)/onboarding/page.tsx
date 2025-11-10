// src/app/(onboarding)/onboarding/page.tsx

import { getUserSession } from "@/actions/auth";
import { getOnboardingSteps } from "@/actions/onboarding-queries";
import OnboardingStepper from "@/app/(onboarding)/onboarding/_components/OnboardingStepper";

export default async function OnboardingPage() {
    const { user } = await getUserSession();
    const steps = await getOnboardingSteps();

    return (
        <div className="min-h-screen">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-3xl mx-auto">
                    <OnboardingStepper
                        user={user}
                        steps={steps}
                    />
                </div>
            </div>
        </div>
    );
}
