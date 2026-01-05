"use server";

import { whopSdk } from "@/lib/whop-sdk";
import { headers } from "next/headers";

export async function createSubscription(experienceId: string, planId?: string) {
  const headersList = await headers();
  const { userId } = await whopSdk.verifyUserToken(headersList);

  // Check to make sure the current user has access to the experience
  const hasAccess = await whopSdk.access.checkIfUserHasAccessToExperience({
    userId,
    experienceId,
  });

  if (!hasAccess.hasAccess) {
    throw new Error("User does not have access to this experience");
  }

  // Get company ID from the experience to include in checkout metadata
  let companyId = "";
  try {
    const experience = await whopSdk.experiences.getExperience({ experienceId });
    companyId = experience.company.id;
  } catch (error) {
    console.error("Failed to get company ID from experience:", error);
  }

  // Create checkout session with the plan ID
  const metadata: Record<string, string> = {
    experienceId,
    userId,
    product: "admin_access",
  };
  if (companyId) {
    metadata.companyId = companyId;
  }

  const checkoutSession = await whopSdk.payments.createCheckoutSession({
    planId: planId || process.env.WHOP_PLAN_ID || "plan_pzHr8Mt7WNZXH",
    metadata,
  });

  return checkoutSession;
}