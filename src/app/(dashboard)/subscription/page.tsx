"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { PageContainer } from "@/components/layout/page-container"

const plans = [
  {
    id: "starter",
    name: "Starter",
    price: "20,000",
    period: "/month",
    description: "For small businesses getting started",
    features: [
      "Up to 100 customers",
      "Basic inbox",
      "5 automation rules",
      "10 bookings/month",
      "Email support",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: "50,000",
    period: "/month",
    description: "For growing businesses",
    features: [
      "Unlimited customers",
      "Advanced inbox",
      "Unlimited automation rules",
      "Unlimited bookings",
      "Order management",
      "Staff accounts",
      "Priority support",
    ],
    popular: true,
  },
  {
    id: "premium",
    name: "Premium",
    price: "100,000",
    period: "/month",
    description: "For established enterprises",
    features: [
      "Everything in Business",
      "WhatsApp API integration",
      "Advanced analytics",
      "Custom branding",
      "Dedicated account manager",
      "24/7 phone support",
    ],
  },
]

export default function SubscriptionPage() {
  const [currentPlan, setCurrentPlan] = useState<string | null>(null)
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/subscription")
      .then((r) => r.json())
      .then((data) => {
        if (data?.plan) setCurrentPlan(data.plan)
      })
      .catch(() => setCurrentPlan(null))
  }, [])

  async function selectPlan(plan: string) {
    setLoadingPlan(plan)
    const res = await fetch("/api/subscription", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    })
    setLoadingPlan(null)
    if (res.ok) {
      setCurrentPlan(plan)
      toast.success(`Subscribed to ${plan} plan`)
    } else {
      toast.error("Failed to update plan")
    }
  }

  return (
    <PageContainer>
      <div className="space-y-6 animate-fade-in">
      <div className="text-center max-w-xl mx-auto">
        <h2 className="text-2xl font-bold tracking-tight">Pricing Plans</h2>
        <p className="text-muted-foreground mt-2">Choose the plan that fits your business needs</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto items-start">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={`relative flex flex-col ${
              plan.popular ? "border-primary shadow-lg ring-1 ring-primary" : ""
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-primary text-primary-foreground px-3 py-0.5">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Most Popular
                </Badge>
              </div>
            )}
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-xl">{plan.name}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
              <div className="mt-4">
                <span className="text-3xl font-bold">UGX {plan.price}</span>
                <span className="text-muted-foreground text-sm">{plan.period}</span>
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-3">
              {plan.features.map((feature) => (
                <div key={feature} className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </CardContent>
            <CardFooter className="pt-2">
              <Button
                className="w-full"
                variant={currentPlan === plan.id ? "outline" : "default"}
                onClick={() => selectPlan(plan.id)}
                disabled={currentPlan === plan.id || loadingPlan === plan.id}
              >
                {loadingPlan === plan.id ? "Updating..." : currentPlan === plan.id ? "Current Plan" : "Select Plan"}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
    </PageContainer>
  )
}
