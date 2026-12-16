"use client";

import { useEffect, useMemo, useState } from "react";
import { Award, CheckCircle2, Clock3, FileText, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Deal } from "@/data/deals";
import { UserProps } from "@/data/user";
import { getUserDeals } from "@/services/deal";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";
  return "Good night";
}

export default function Cards({ user }: UserProps) {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!user?.id) {
      setDeals([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    getUserDeals(user.id, user.email)
      .then((items) => {
        if (active) setDeals(items);
      })
      .catch((error) => {
        console.error("Failed to fetch dashboard deals:", error);
        if (active) setDeals([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const refresh = () => {
      getUserDeals(user.id, user.email).then((items) => {
        if (active) setDeals(items);
      }).catch((error) => console.error("Failed to refresh deals:", error));
    };
    window.addEventListener("deals-updated", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("deals-updated", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [user?.id, user?.email]);

  const counts = useMemo(() => {
    const status = (deal: Deal) => String(deal.status || "").toUpperCase();
    const completed = deals.filter((deal) => status(deal) === "COMPLETED").length;
    return {
      pending: deals.filter((deal) => status(deal) === "PENDING").length,
      active: deals.filter((deal) => status(deal) === "ACTIVE").length,
      completed,
      total: deals.length,
      completionRate: deals.length ? Math.round((completed / deals.length) * 100) : 0,
    };
  }, [deals]);

  const stats = [
    { label: "Pending deals", value: counts.pending, note: "Awaiting a response", icon: Clock3, tone: "amber" },
    { label: "Active deals", value: counts.active, note: "Currently in progress", icon: TrendingUp, tone: "blue" },
    { label: "Completed deals", value: counts.completed, note: "Successfully wrapped up", icon: CheckCircle2, tone: "emerald" },
  ];

  return (
    <div className="space-y-7 px-4 py-6 sm:px-6 lg:px-8">
      <section className="relative isolate overflow-hidden rounded-3xl border border-primary/10 bg-gradient-to-br from-primary/[0.10] via-background to-secondary/[0.08] p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 -z-10 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 -z-10 h-52 w-52 rounded-full bg-secondary/10 blur-3xl" />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-primary">Your workspace</p>
            <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
              {getGreeting()}, {user?.firstName || "there"}.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-text/65 sm:text-base">
              Keep every agreement clear, every conversation together, and every commitment on track.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/15 bg-background/75 px-3 py-2 text-sm text-text/75 shadow-sm">
            <Award className="h-4 w-4 text-primary" />
            <span>Completion rate</span>
            <strong className="font-semibold text-text">{loading ? "—" : `${counts.completionRate}%`}</strong>
          </div>
        </div>
      </section>

      <section aria-label="Deal overview" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ label, value, note, icon: Icon, tone }) => (
          <Card key={label} className="group rounded-2xl border-border/70 bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <span className={`rounded-xl p-2.5 ${tone === "amber" ? "bg-amber-500/10 text-amber-600" : tone === "blue" ? "bg-primary/10 text-primary" : "bg-emerald-500/10 text-emerald-600"}`}>
                <Icon className="h-5 w-5" />
              </span>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold tracking-tight text-text">{loading ? "—" : value}</div>
              <p className="mt-1.5 text-xs text-muted-foreground">{note}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <FileText className="h-3.5 w-3.5" />
        <span>{loading ? "Updating your overview…" : `${counts.total} total ${counts.total === 1 ? "deal" : "deals"} in your workspace`}</span>
      </div>
    </div>
  );
}
