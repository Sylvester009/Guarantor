"use client";

import Header from "@/component/header";
import Cards from "@/component/cards";
import Tables from "@/component/tables";
import { useAuth } from "@/context/AuthContext";

export default function Dashboard() {
  const { user, isLoading } = useAuth();


  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Create a clean user object with only primitive values
  const cleanUser = {
    id: String(user.id || ''),
    firstName: String(user.firstName || ''),
    lastName: String(user.lastName || ''),
    email: String(user.email || ''),
    createdAt: String(user.createdAt || ''),
  };

  console.log('Clean user being passed:', cleanUser);

  return (
    <main className="bg-background">
      <Header user={cleanUser} />
      <Cards user={cleanUser} />
      <Tables user={cleanUser} />
    </main>
  );
}