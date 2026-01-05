"use client";
import React, { useState } from "react";
import { useIframeSdk } from "@whop/react";
import { Button, Card, Heading, Text, Spinner } from "frosted-ui";
import {
  CheckCircledIcon,
  LockClosedIcon,
  ExclamationTriangleIcon,
} from "@radix-ui/react-icons";
import { toast } from "sonner";
import { createSubscription } from "@/app/lib/actions/create-subscription";
import Image from "next/image";

export default function PaymentModal({
  experienceId,
}: {
  userId: string;
  experienceId: string;
}) {
  const iframeSdk = useIframeSdk();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "lifetime">(
    "monthly",
  );

  async function handlePurchase() {
    setLoading(true);
    setError(undefined);

    try {
      // 1. Create subscription checkout session on server
      const planId =
        selectedPlan === "lifetime"
          ? process.env.NEXT_PUBLIC_WHOP_LIFETIME_PLAN_ID
          : undefined; // Use default monthly plan
      const inAppPurchase = await createSubscription(experienceId, planId);

      if (!inAppPurchase) {
        throw new Error("Failed to create checkout session");
      }

      // 2. Open payment modal with the checkout session
      const res = await iframeSdk.inAppPurchase(inAppPurchase);

      if (res.status === "ok") {
        setSuccess(true);
        toast.success("Subscription activated! Redirecting to dashboard...");
        // Refresh the page after a short delay to show the dashboard
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        setError(res.error || "Payment was cancelled");
        toast.error(res.error || "Payment was cancelled");
      }
    } catch (error) {
      console.error("Purchase failed:", error);
      setError("Purchase failed. Please try again.");
      toast.error("Purchase failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
        <Card style={{ maxWidth: 600, width: "100%" }}>
          <div className="p-8 flex flex-col gap-6 items-center text-center">
            <div className="w-16 h-16 rounded-full bg-green-3 flex items-center justify-center">
              <CheckCircledIcon className="w-8 h-8 text-green-9" />
            </div>
            <Heading size="6">Subscription Activated!</Heading>
            <Text as="p" color="gray">Welcome! Redirecting...</Text>
            <Spinner size="3" />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-1 to-gray-3 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Main Headline */}
        <div className="text-center mb-8">
          <Heading size="9" className="mb-3">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-9 to-cyan-9">
              Unlock Premium Features
            </span>
          </Heading>
          <Text as="p" size="4" className="text-gray-10">
            Get access to all premium features and unlock the full potential
          </Text>
        </div>

        {/* Value Stack Section */}
        <Card className="mb-8 border-2 border-blue-6 dark:border-blue-8 bg-gradient-to-b from-blue-2 to-white dark:from-gray-2 dark:to-gray-3">
          <div className="p-8">
            <div className="text-center mb-6">
              <Heading size="7" className="text-gray-12 dark:text-white">
                What You Get
              </Heading>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-2/50 rounded-lg border border-gray-5 dark:border-gray-6/50">
                <div className="flex items-center gap-3">
                  <CheckCircledIcon className="w-6 h-6 text-green-9 dark:text-green-8" />
                  <div>
                    <Text
                      weight="bold"
                      className="text-gray-12 dark:text-white"
                      as="p"
                    >
                      Premium Feature Access
                    </Text>
                    <br />
                    <Text as="p" size="1" className="text-gray-11 dark:text-gray-11">
                      Full access to all premium features
                    </Text>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-2/50 rounded-lg border border-gray-5 dark:border-gray-6/50">
                <div className="flex items-center gap-3">
                  <CheckCircledIcon className="w-6 h-6 text-green-9 dark:text-green-8" />
                  <div>
                    <Text
                      weight="bold"
                      className="text-gray-12 dark:text-white"
                      as="p"
                    >
                      Priority Support
                    </Text>
                    <br />
                    <Text as="p" size="1" className="text-gray-11 dark:text-gray-11">
                      Get help when you need it
                    </Text>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-2/50 rounded-lg border border-gray-5 dark:border-gray-6/50">
                <div className="flex items-center gap-3">
                  <CheckCircledIcon className="w-6 h-6 text-green-9 dark:text-green-8" />
                  <div>
                    <Text
                      weight="bold"
                      className="text-gray-12 dark:text-white"
                      as="p"
                    >
                      Regular Updates
                    </Text>
                    <br />
                    <Text as="p" size="1" className="text-gray-11 dark:text-gray-11">
                      Always get the latest features
                    </Text>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Pricing Section */}
        <Card className="mb-8">
          <div className="p-8">
            <div className="text-center mb-8">
              <Heading size="8" className="mb-4 text-gray-12 dark:text-white">
                Choose Your Plan
              </Heading>
            </div>

            {/* Plan Selection */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Monthly Plan */}
              <div
                className={`relative rounded-xl p-6 cursor-pointer transition-all transform hover:scale-105 ${
                  selectedPlan === "monthly"
                    ? "border-4 border-blue-9 dark:border-blue-7 bg-gradient-to-b from-blue-2 to-white dark:from-blue-11 dark:to-gray-3 shadow-2xl"
                    : "border-2 border-gray-6 dark:border-gray-7 bg-white dark:bg-gray-3"
                }`}
                onClick={() => setSelectedPlan("monthly")}
              >
                {selectedPlan === "monthly" && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                    <div className="bg-blue-9 dark:bg-blue-8 text-white px-4 py-1 rounded-full">
                      <Text as="span" size="1" weight="bold" className="text-white">
                        SELECTED
                      </Text>
                    </div>
                  </div>
                )}
                <div className="text-center">
                  <Text
                    as="p"
                    size="2"
                    weight="bold"
                    className="text-gray-11 dark:text-gray-11 mb-2"
                  >
                    MONTHLY
                  </Text>
                  <Heading size="7" className="mb-2 text-gray-12 dark:text-white">
                    $14.99/mo
                  </Heading>
                  <Text
                    as="p"
                    size="2"
                    weight="bold"
                    className="mb-4 text-green-11 dark:text-green-8"
                  >
                    ✓ 3-Day FREE Trial
                  </Text>
                  <div className="space-y-2">
                    <Text as="p" size="1" className="text-gray-11 dark:text-gray-11">
                      ✓ Cancel Anytime
                    </Text>
                    <Text as="p" size="1" className="text-gray-11 dark:text-gray-11">
                      ✓ No Contracts
                    </Text>
                    <Text as="p" size="1" className="text-gray-11 dark:text-gray-11">
                      ✓ Instant Access
                    </Text>
                  </div>
                </div>
              </div>

              {/* Lifetime Plan */}
              <div
                className={`relative rounded-xl p-6 cursor-pointer transition-all transform hover:scale-105 ${
                  selectedPlan === "lifetime"
                    ? "border-4 border-yellow-9 dark:border-yellow-7 bg-gradient-to-b from-yellow-2 to-white dark:from-yellow-11 dark:to-gray-3 shadow-2xl"
                    : "border-2 border-gray-6 dark:border-gray-7 bg-white dark:bg-gray-3"
                }`}
                onClick={() => setSelectedPlan("lifetime")}
              >
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                  <div className="bg-gradient-to-r from-red-9 to-orange-9 dark:from-red-8 dark:to-orange-8 text-white px-4 py-1 rounded-full">
                    <Text as="span" size="1" weight="bold" className="text-white">
                      BEST DEAL
                    </Text>
                  </div>
                </div>
                <div className="text-center">
                  <Text
                    as="p"
                    size="2"
                    weight="bold"
                    className="text-gray-11 dark:text-gray-11 mb-2"
                  >
                    ONE-TIME PAYMENT
                  </Text>
                  <Heading size="7" className="mb-2 text-gray-12 dark:text-white">
                    $149
                  </Heading>
                  <Text
                    as="p"
                    size="2"
                    weight="bold"
                    className="mb-4 text-red-11 dark:text-red-8"
                  >
                    Save $180/Year!
                  </Text>
                  <div className="space-y-2">
                    <Text as="p" size="1" className="text-gray-11 dark:text-gray-11">
                      ✓ Lifetime Access
                    </Text>
                    <Text as="p" size="1" className="text-gray-11 dark:text-gray-11">
                      ✓ No Monthly Fees
                    </Text>
                    <Text as="p" size="1" className="text-gray-11 dark:text-gray-11">
                      ✓ All Future Updates
                    </Text>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div className="text-center">
              <Button
                size="4"
                color={selectedPlan === "lifetime" ? "orange" : "blue"}
                className="w-full md:w-auto px-12 transform hover:scale-105 transition-all"
                onClick={handlePurchase}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Spinner size="3" />
                    Processing...
                  </>
                ) : (
                  <>
                    <LockClosedIcon className="mr-2" />
                    {selectedPlan === "lifetime"
                      ? "Get Lifetime Access"
                      : "Start Free Trial"}
                  </>
                )}
              </Button>

              {error && (
                <div className="mt-4 bg-red-3 border border-red-6 rounded-lg p-3 inline-flex items-center gap-2">
                  <ExclamationTriangleIcon className="w-4 h-4 text-red-9" />
                  <Text as="span" size="2" style={{ color: "var(--red-11)" }}>
                    {error}
                  </Text>
                </div>
              )}

              <div className="mt-4 flex items-center justify-center gap-3">
                <Image src="/whop.svg" alt="Whop" width={20} height={20} />
                <Text as="p" size="1" color="gray">
                  Secure Payment via Whop • SSL Encrypted
                </Text>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
