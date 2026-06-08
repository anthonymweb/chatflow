import Link from "next/link"
import { MessageSquare, ArrowRight, Bot, ShoppingCart, CalendarCheck, BarChart3, MessageCircle, Globe, CheckCircle } from "lucide-react"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { LandingHeader } from "@/components/landing-header"

export default async function HomePage() {
  const session = await auth()

  if (session?.user) {
    redirect("/dashboard")
  }

  const features = [
    {
      icon: MessageCircle,
      title: "Smart Inbox",
      desc: "Unify all WhatsApp conversations in one place. Never miss a customer message again.",
    },
    {
      icon: Bot,
      title: "Auto Replies",
      desc: "Set up intelligent automated responses for FAQs, greetings, and after-hours inquiries.",
    },
    {
      icon: ShoppingCart,
      title: "Order Management",
      desc: "Track orders from inquiry to delivery. Update statuses and notify customers instantly.",
    },
    {
      icon: CalendarCheck,
      title: "Bookings & Appointments",
      desc: "Let customers book appointments directly via WhatsApp. Syncs with your calendar.",
    },
    {
      icon: BarChart3,
      title: "Analytics Dashboard",
      desc: "Monitor conversation volumes, response times, and team performance in real time.",
    },
    {
      icon: Globe,
      title: "Multi-Business Support",
      desc: "Manage multiple WhatsApp Business accounts from a single dashboard with ease.",
    },
  ]

  const steps = [
    { num: "01", title: "Connect", desc: "Link your WhatsApp Business account in one click." },
    { num: "02", title: "Configure", desc: "Set up auto-replies, team members, and business hours." },
    { num: "03", title: "Grow", desc: "Start engaging customers, managing orders, and tracking performance." },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <LandingHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 via-background to-background dark:from-emerald-500/8" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-emerald-500/5 rounded-full blur-3xl" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="pt-28 pb-20 md:pt-36 md:pb-28 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border bg-muted/50 text-xs font-medium text-muted-foreground mb-8 animate-fade-in">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                WhatsApp Business Automation Platform
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.1] mb-6 animate-fade-in">
                Automate Your{" "}
                <span className="text-primary">WhatsApp</span>
                <br />
                Business Conversations
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in">
                ChatFlow helps Ugandan businesses manage customer conversations, automate replies,
                track orders, and handle bookings — all from one powerful dashboard.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 h-12 px-8 rounded-xl text-base font-medium transition-all"
                >
                  Start Free Trial
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 border border-input bg-background hover:bg-accent h-12 px-8 rounded-xl text-base font-medium transition-all"
                >
                  Sign In
                </Link>
              </div>
              <div className="mt-12 flex items-center justify-center gap-6 sm:gap-10 text-sm text-muted-foreground animate-fade-in">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span>Free 14-day trial</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span>No credit card</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span>Cancel anytime</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="border-t border-border/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
            <div className="text-center mb-14">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                Get started in{" "}
                <span className="text-primary">3 simple steps</span>
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                From setup to your first automated conversation in minutes.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {steps.map((step) => (
                <div key={step.num} className="relative text-center group">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5 group-hover:bg-primary/15 transition-colors">
                    <span className="text-2xl font-bold text-primary">{step.num}</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-border/40 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
            <div className="text-center mb-14">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                Everything you need to{" "}
                <span className="text-primary">scale</span>
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                Powerful features designed for Ugandan businesses using WhatsApp.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature) => {
                const Icon = feature.icon
                return (
                  <div
                    key={feature.title}
                    className="group rounded-xl border bg-card p-6 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all"
                  >
                    <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/15 transition-colors">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
            <div className="relative rounded-2xl bg-gradient-to-br from-primary to-emerald-700 p-8 md:p-14 text-center overflow-hidden">
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-black/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
              <div className="relative">
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary-foreground mb-4">
                  Ready to transform your business?
                </h2>
                <p className="text-primary-foreground/80 max-w-lg mx-auto mb-8 text-lg">
                  Join hundreds of Ugandan businesses already using ChatFlow to grow on WhatsApp.
                </p>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 bg-white text-primary hover:bg-white/90 h-12 px-8 rounded-xl text-base font-medium shadow-xl transition-all"
                >
                  Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center">
              <MessageSquare className="w-3 h-3 text-primary-foreground" />
            </div>
            <span className="text-sm font-medium">ChatFlow UG</span>
          </div>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} ChatFlow UG. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
