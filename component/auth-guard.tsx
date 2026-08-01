"use client";

import { ReactNode, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  const isPublicPath = pathname === "/login" || pathname === "/signup";

  useEffect(() => {
    if (isLoading) return;

    if (!user && !isPublicPath) {
      router.replace("/login");
    }

  }, [user, isLoading, isPublicPath, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <p className="text-sm text-text/60 animate-pulse">
          Verifying access...
        </p>
      </div>
    );
  }

  if (isPublicPath) {
    return <>{children}</>;
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
