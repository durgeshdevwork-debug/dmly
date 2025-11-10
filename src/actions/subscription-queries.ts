

import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export const upgradeSubscription = async () => {
  try {
    const data = await auth.api.upgradeSubscription({
      body: {},
      headers: await headers(),
    });
    return data;
  } catch (error) {
    console.error("Error upgrading subscription:", error);
    throw new Error("Failed to upgrade subscription");
  }
};
