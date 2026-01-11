"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Crown } from "lucide-react";

const plans = [
  {
    name: "free",
    priceId: process.env.STRIPE_FREE_PRICE_ID!,
    limits: {
      projects: 1,
      organizations: 1,
      members: 3,
      contacts: 1000,
    },
  },
  {
    name: "pro",
    priceId: process.env.STRIPE_PRO_PRICE_ID!,
    annualDiscountPriceId: process.env.STRIPE_PRO_ANNUAL_PRICE_ID,
    limits: {
      projects: 10,
      organizations: 5,
      members: 10,
      contacts: 10000,
    },
    hasTrial: true,
  },
];

export default function Pricing() {
  const [loading, setLoading] = useState<string | null>(null);

  const handleUpgrade = async (planName: string, annual = false) => {
    setLoading(`${planName}-${annual ? 'annual' : 'monthly'}`);

    try {
      const {data , error } = await authClient.subscription.upgrade({
        plan: planName,
        annual,
        successUrl: `${window.location.origin}/organization?success=true`,
        cancelUrl: `${window.location.origin}/pricing`,
        seats: 1,
      });

      console.log("Upgrade initiated:", data);
      if (error) {
        console.log('erro check : ', error)
        throw new Error(error.message || "Upgrade failed. Please try again.");
      }
    } catch (error: any) {
      console.error("Upgrade error:", error);
      alert(error.message || "Upgrade failed. Please try again.");
    } finally {
      setLoading(null);
    }
  };
  console.log('plans : , ', plans);
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-20 px-4">
      <div className="max-w-6xl mx-auto text-center mb-20">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 to-slate-700 bg-clip-text text-transparent mb-6">
          Simple, Transparent Pricing
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-12">
          Start building for free. Upgrade when you need more power.
        </p>

        <div className="flex items-center justify-center gap-2 mb-16">
          <Button
            variant="outline"
            size="sm"
            className="border-gray-300"
            onClick={() => handleUpgrade("pro", false)}
            disabled={loading?.includes("pro")}
          >
            Monthly
          </Button>
          <Badge
            variant="secondary"
            className="px-3 py-1 bg-gradient-to-r from-emerald-500 to-green-600 text-white"
          >
            Annual (Save 20%)
          </Badge>
          <Button
            variant="outline"
            size="sm"
            className="border-gray-300"
            onClick={() => handleUpgrade("pro", true)}
            disabled={loading?.includes("pro")}
          >
            Annual
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={`
              ${plan.name === "pro" ? "border-2 border-emerald-200 shadow-2xl relative overflow-hidden" : "border-gray-200 shadow-lg"}
              transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group
            `}
          >
            {plan.name === "pro" && (
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
                <Crown className="w-8 h-8 text-white" />
              </div>
            )}

            <CardHeader className="pb-4">
              <CardTitle className="text-2xl font-bold">
                {plan.name.charAt(0).toUpperCase() + plan.name.slice(1)}
              </CardTitle>

              {plan.name === "free" ? (
                <CardDescription className="text-lg font-medium text-gray-900">
                  $0 forever
                </CardDescription>
              ) : (
                <div>
                  <CardDescription className="text-3xl font-bold text-emerald-600">
                    $29
                    <span className="text-lg font-normal text-gray-600">/mo</span>
                  </CardDescription>
                  {plan.annualDiscountPriceId && (
                    <p className="text-sm text-gray-500 mt-1">
                      $348/yr billed annually (Save 20%)
                    </p>
                  )}
                  {plan.hasTrial && (
                    <Badge
                      variant="outline"
                      className="mt-2 border-emerald-300 text-emerald-700"
                    >
                      14-day free trial
                    </Badge>
                  )}
                </div>
              )}
            </CardHeader>

            <CardContent className="space-y-6 pb-8">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span className="font-medium">{plan.limits.projects} Projects</span>
                </div>

                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span className="font-medium">{plan.limits.organizations} Orgs</span>
                </div>

                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span className="font-medium">{plan.limits.members} Members</span>
                </div>

                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span className="font-medium">
                    {plan.limits.contacts.toLocaleString()} Contacts
                  </span>
                </div>
              </div>
            </CardContent>

            <CardFooter className="pt-6 border-t">
              {plan.name === "free" ? (
                <Button variant="outline" size="lg" className="w-full">
                  Get Started - Free
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-lg"
                  onClick={() => handleUpgrade(plan.name, false)}
                  disabled={loading?.includes("pro")}
                >
                  {loading?.includes("pro") ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                      Starting...
                    </>
                  ) : (
                    "Start Free Trial"
                  )}
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
