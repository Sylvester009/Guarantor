"use client";

import Header from "@/component/header";
import Cards from "@/component/cards";
import Tables from "@/component/tables";
import { useAuth } from "@/context/AuthContext";

export default function Dashboard() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background" aria-label="Loading dashboard">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-[1440px]">
        <Header user={user} />
        <Cards user={user} />
        <Tables user={user} />
      </div>
    </main>
  );
}
