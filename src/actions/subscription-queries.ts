

import { auth } from "@/lib/auth";
import { ConnectDatabase } from "@/lib/db";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";

interface UpgradeSubscriptionParams {
  plan: "free" | "pro";
  annual?: boolean;
  referenceId?: string;
  subscriptionId?: string;
  metadata?: Record<string, string>;
  seats?: number;
  successUrl: string;
  cancelUrl: string;
  returnUrl?: string;
  disableRedirect?: boolean;
}

export const upgradeSubscription = async ({
  plan,
  annual = false,
  referenceId,
  subscriptionId,
  metadata,
  seats = 1,
  successUrl,
  cancelUrl,
  returnUrl,
  disableRedirect = false,
}: UpgradeSubscriptionParams) => {
  try {
    await ConnectDatabase();
    const data = await auth.api.upgradeSubscription({
      body: {
        plan, // required
        annual,
        referenceId,
        subscriptionId,
        metadata,
        seats,
        successUrl, // required
        cancelUrl, // required
        returnUrl,
        disableRedirect, // required
      },
      headers: await headers(),
    });
    console.log('data   ', data);

    return {
      success: data,
      error: null,
    };
  } catch (err)  {
    console.log('error   ', err);
    if (err instanceof APIError) {
      return {
        success: null,
        error: err.message,
      };
    }

    return {
      success: null,
      error: "Something went wrong. Please try again.",
    };
  }
};

