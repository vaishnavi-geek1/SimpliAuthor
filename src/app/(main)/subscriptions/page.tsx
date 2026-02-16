"use client";

import { useMemo, useState, useEffect } from "react";
import { Check, Gem } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useCookie } from "@/hooks/use-cookie";
import { User } from "@/types/course";
import { useToast } from "@/hooks/use-toast";
import { useRequestSubscriptionChange } from "@/hooks/use-subscriptions";
import { getDashboardSummary } from "@/lib/dashboard";
import { DashboardData } from "@/types/dashboard";
import { format } from "date-fns";

const plansData = [
  {
    name: "FREE for 1 Year",
    price: { monthly: "$0", yearly: "$0" },
    period: { monthly: "/month", yearly: "/year" },
    description: "For individuals starting out.",
    data: [
      "Unlimited Scorm conversion from pdf, ppt, video and docx for 1 year",
      "No Credit card required",
    ],
    features: [],
    // 1. Updated buttonText for initial selection
    buttonText: "Choose Plan",
  },
  {
    name: "INDIVIDUAL",
    price: { monthly: "$0", yearly: "$0" },
    period: { monthly: "/14 days", yearly: "for 14 days" },
    description: "Try out our Silver plan for free.",
    data: [
      "Unlimited Scorm conversion from pdf, ppt, video and docx",
      "Full access for 14 days",
      "Upto 5 Course creation",
      "No Credit card required",
    ],
    features: [],
    buttonText: "Start Free Trial",
    isFeatured: true,
  },
  // {
  //   name: "Starter",
  //   price: { monthly: "Coming Soon", yearly: "Coming Soon" },
  //   period: { monthly: "", yearly: "" },
  //   description: "For small teams and growing creators.",
  //   data: [
  //     "1 Tenant Admin",
  //     "Ability to add 5 Authors",
  //     "Upto 25 Courses creation",
  //   ],
  //   features: ["Course templates", "Interactive elements", "SCORM export"],
  //   buttonText: "Choose Starter",
  // },
  // {
  //   name: "Pro",
  //   price: { monthly: "Coming soon", yearly: "Coming soon" },
  //   period: { monthly: "", yearly: "" },
  //   description: "For established businesses.",
  //   data: [
  //     "3 Tenant Admins",
  //     "Ability to add 10 Authors",
  //     "Upto 500 Course creation",
  //   ],
  //   features: [
  //     "All from Starter, plus",
  //     "Co-authoring and reviewers",
  //     "Results tracking and learner analytics",
  //     "Branding setup",
  //     "Account set up and onboarding sessions Support",
  //   ],
  //   buttonText: "Choose Pro",
  //   isFeatured: false,
  // },
  {
    name: "Enterprise",
    price: { monthly: "Let's Talk", yearly: "Let's Talk" },
    period: { monthly: "", yearly: "" },
    description: "Tailored solutions for your unique needs.",
    data: ["Unlimited Admins", "Unlimited Authors", "Unlimited Courses"],
    features: [
      "All Pro plan features",
      "Full customization",
      "Custom branding",
      "Dedicated success manager",
      "On-demand training and support",
    ],
    buttonText: "Contact Sales",
  },
];

type Plan = (typeof plansData)[0];

export default function SubscriptionsPage() {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    "monthly"
  );
  const [user, setUser] = useCookie<User | null>("userData", null);
  const { toast } = useToast();
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const requestChange = useRequestSubscriptionChange();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await getDashboardSummary();
        if (response.success) {
          setDashboardData(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      }
    };
    fetchDashboardData();
  }, []);

  const role = (user?.role || "").toUpperCase();
  const subscriptionPlan = (user?.subscriptionPlan || "").toUpperCase();
  const isAuthorOrTenant = role === "AUTHOR" || role === "TENANT";
  const isSuperAdmin =
    role === "SUPER_ADMIN" || role === "SUPERADMIN" || role === "SUPER-ADMIN";
  const isFreemium =
    subscriptionPlan === "FREEMIUM" ||
    subscriptionPlan === "FREE FOR LIFE" ||
    subscriptionPlan === "FREE";
  const isTrial = subscriptionPlan === "TRIAL" || subscriptionPlan === "INDIVIDUAL";

  const cardDisabledByRoleAndPlan = useMemo(() => {
    return (planName: string) => {
      if (isSuperAdmin) return true;
      if (!isAuthorOrTenant) return true;
      // If already on TRIAL, all cards disabled
      if (isTrial) return true;
      // On FREEMIUM, only FREE TRIAL card is enabled
      return planName !== "FREE TRIAL";
    };
  }, [isSuperAdmin, isAuthorOrTenant, isTrial]);

  const handleChoosePlan = (plan: Plan) => {
    if (!user) return;
    if (cardDisabledByRoleAndPlan(plan.name)) return;
    setSelectedPlan(plan);
  };

  const handleRequestAccess = async () => {
    if (!selectedPlan || !user) return;
    if (!user.tenantId) {
      toast({
        variant: "destructive",
        title: "Missing Workspace",
        description: "No workspace found for your account.",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await requestChange.mutateAsync();
      toast({
        title: "Subscription Change Requested",
        description: response?.message || "Subscription change requested.",
      });
      setIsSubmitting(false);
      setConfirmationOpen(true);
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: "Activation failed",
        description: e?.message || "Unable to start free trial.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPrice = (price: Plan["price"]) => {
    const value = price[billingCycle];
    if (typeof value === "number") {
      return `$${billingCycle === "yearly" ? Math.floor(value) : value}`;
    }
    return value;
  };

  const currentPlanDetails = useMemo(() => {
    const found = plansData.find(
      (p) => p.name.toUpperCase() === subscriptionPlan
    );
    if (found) {
      return {
        name: found.name,
        features: found.data, // using 'data' from plansData as the list
        expiry: isTrial ? "14 days remaining" : "Active", // simplistic fallback
      };
    }
    // Default / Custom fallback matching the screenshot request
    const expiryDate = dashboardData?.subscription?.expiryDate
      ? format(new Date(dashboardData.subscription.expiryDate), "d MMMM, yyyy")
      : "31 March, 2029";

    const customFeatures = [
      "Unlimited Scorm conversion from pdf, ppt, video and docx",
    ];

    if (subscriptionPlan !== "FREEMIUM") {
      customFeatures.push("Unlimited Courses");
    }

    customFeatures.push(`Full access till ${expiryDate}`);

    return {
      name: subscriptionPlan === "FREEMIUM" ? "FREE" : (subscriptionPlan || "Custom"),
      features: customFeatures,
      expiry: null,
    };
  }, [subscriptionPlan, isTrial, dashboardData]);

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Find the Perfect Plan
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Choose the plan that's right for you. All plans are flexible and can
          be customized.
        </p>
      </div>

      {/* Current Plan Section */}
      <div className="max-w-4xl mx-auto mb-12">
        <Card className="border-blue-500 bg-blue-50/10 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
          <CardContent className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground">
                Your Current Plan
              </h2>
              <div>
                <h3 className="text-3xl font-bold mb-3">
                  {currentPlanDetails.name}
                </h3>
                <ul className="space-y-2">
                  {currentPlanDetails.features.map((feature, idx) => (
                    <li
                      key={idx}
                      className="text-muted-foreground flex items-start gap-2"
                    >
                      <span>{idx + 1}</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center text-blue-500 min-w-[100px]">
              <Gem className="h-12 w-12 mb-2" strokeWidth={1.5} />
              <span className="font-bold tracking-wider text-sm">ACTIVE</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-center gap-4 mb-8">
        <Label
          htmlFor="billing-cycle"
          className={cn(
            billingCycle === "monthly" && "text-primary font-semibold"
          )}
        >
          Monthly
        </Label>
        <Switch
          id="billing-cycle"
          checked={billingCycle === "yearly"}
          onCheckedChange={(checked) =>
            setBillingCycle(checked ? "yearly" : "monthly")
          }
        />
        <Label
          htmlFor="billing-cycle"
          className={cn(
            "flex items-center",
            billingCycle === "yearly" && "text-primary font-semibold"
          )}
        >
          Yearly
        </Label>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {plansData.map((plan) => {
          const isCurrent = plan.name.toUpperCase() === subscriptionPlan;
          const isDisabled = cardDisabledByRoleAndPlan(plan.name);
          const isHighlighted =
            isAuthorOrTenant && isTrial && plan.name === "FREE TRIAL";

          return (
            <Card
              key={plan.name}
              className={cn(
                "flex flex-col",
                plan.isFeatured &&
                !isCurrent &&
                !isDisabled &&
                "border-primary ring-2 ring-primary",
                isHighlighted && "border-primary ring-2 ring-primary",
                (isCurrent || isDisabled) && "bg-muted",
                isDisabled && "opacity-60 cursor-not-allowed"
              )}
            >
              <CardHeader className="flex-grow">
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription className="h-10">
                  {plan.description}
                </CardDescription>
                <div className="flex items-baseline">
                  <span className="text-4xl font-bold tracking-tight">
                    {getPrice(plan.price)}
                  </span>
                  {plan.period[billingCycle] && (
                    <span className="ml-1 text-xl font-semibold text-muted-foreground">
                      {plan.period[billingCycle]}
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex-grow">
                <ul className="space-y-2">
                  {plan.data.map((dt) => (
                    <li key={dt} className="flex items-start gap-2 text-sm">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground leading-snug">
                        {dt}
                      </span>
                    </li>
                  ))}
                </ul>
                {plan.features && plan.features.length > 0 && (
                  <div className="mt-6">
                    <div className="font-semibold mb-2">Features</div>
                    <ul className="space-y-2">
                      {plan.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2 text-sm"
                        >
                          <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  variant={
                    isCurrent
                      ? "outline"
                      : plan.isFeatured && !isDisabled
                        ? "default"
                        : "secondary"
                  }
                  disabled={isDisabled}
                  onClick={() => handleChoosePlan(plan)}
                >
                  {(() => {
                    const upper = plan.name.toUpperCase();
                    if (
                      upper === "STARTER" ||
                      upper === "PRO" ||
                      upper === "ENTERPRISE"
                    )
                      return "Coming soon";
                    if (isSuperAdmin) return "Unavailable";
                    // When on a free workspace, mark the FREE for 1 Year card as Active Plan
                    if (
                      isAuthorOrTenant &&
                      isFreemium &&
                      upper === "FREE FOR 1 YEAR"
                    ) {
                      return "Active Plan";
                    }
                    if (upper === "FREE TRIAL") {
                      if (isTrial) return "Active Plan";
                      if (isFreemium) return "Start Free Trial";
                    }
                    if (isCurrent) return "Current Plan";
                    return "Unavailable";
                  })()}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <Sheet
        open={!!selectedPlan}
        onOpenChange={(open) => !open && setSelectedPlan(null)}
      >
        <SheetContent side="right" className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Request Subscription</SheetTitle>
            <SheetDescription>
              Confirm your selection to switch your subscription plan.
            </SheetDescription>
          </SheetHeader>
          {selectedPlan && (
            <div className="py-8">
              <Card>
                <CardHeader>
                  <CardTitle>{selectedPlan.name}</CardTitle>
                  <div className="flex items-baseline">
                    <span className="text-3xl font-bold tracking-tight">
                      {getPrice(selectedPlan.price)}
                    </span>
                    {selectedPlan.period[billingCycle] && (
                      <span className="ml-1 text-lg font-semibold text-muted-foreground">
                        {selectedPlan.period[billingCycle]}
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {selectedPlan.description}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {selectedPlan.data.map((dt) => (
                      <li key={dt} className="flex items-start gap-2 text-sm">
                        <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="leading-snug">{dt}</span>
                      </li>
                    ))}
                  </ul>
                  {selectedPlan.features &&
                    selectedPlan.features.length > 0 && (
                      <div className="mt-6">
                        <div className="font-semibold mb-2">Features</div>
                        <ul className="space-y-2">
                          {selectedPlan.features.map((feature) => (
                            <li
                              key={feature}
                              className="flex items-start gap-2 text-sm"
                            >
                              <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </CardContent>
              </Card>
            </div>
          )}
          <SheetFooter>
            <Button
              variant="outline"
              onClick={() => setSelectedPlan(null)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button onClick={handleRequestAccess} disabled={isSubmitting}>
              {isSubmitting ? "Processing ..." : "Confirm and Switch"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog open={confirmationOpen} onOpenChange={setConfirmationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Received</DialogTitle>
            <DialogDescription>
              We have received your request to upgrade your subscription, Our
              team will review your request shortly. You’ll receive an email
              once it’s processed.
            </DialogDescription>
          </DialogHeader>
          {/* <DialogFooter>
            <Button onClick={() => setConfirmationOpen(false)}>OK</Button>
          </DialogFooter> */}
        </DialogContent>
      </Dialog>
    </div>
  );
}
