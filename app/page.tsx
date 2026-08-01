"use client";

import Cards from "@/component/cards";
import Header from "@/component/header";
import Tables from "@/component/tables";
import { useAuth } from "@/context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  
  return (
    <main className="bg-background">
      <Header user={user} />
      <Cards user={user} />
      <Tables user={user} />
    </main>
  );
}
