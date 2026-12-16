"use client";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bell, Plus, Search, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import DealModal from "./deal-modal";
import { usePathname, useRouter } from "next/navigation";
import { UserProps } from "@/data/user";
import { dealsInviteResponse, getDealsInvite } from "@/services/deal";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Deal } from "@/data/deals";
import { toast } from "sonner";

export default function Header({ user }: UserProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [dealInvites, setDealInvites] = useState<Deal[]>([]);
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [isLoadingInvites, setIsLoadingInvites] = useState(false);
  const [isResponding, setIsResponding] = useState(false);

  useEffect(() => {
    const fetchDealInvites = async () => {
      if (!user?.email) return;

      setIsLoadingInvites(true);
      try {
        const invites = await getDealsInvite(user.email);
        const pendingInvites = invites.filter(
          (invite) => invite.inviteStatus === "PENDING",
        );
        setDealInvites(pendingInvites);
      } catch (error) {
        console.error("Failed to fetch deal invites:", error);
      } finally {
        setIsLoadingInvites(false);
      }
    };

    fetchDealInvites();
  }, [user?.email]);

  const handleAccept = async (dealId?: string) => {
    if (!user?.email || !user?.id || !dealId) {
      toast.error("User information missing");
      return;
    }

    setIsResponding(true);
    try {
      await dealsInviteResponse(dealId, user.email, user.id, "ACCEPTED");
      toast.success("Deal accepted successfully!");

      const invites = await getDealsInvite(user.email);
      const pendingInvites = invites.filter(
        (invite) => invite.inviteStatus === "PENDING",
      );
      setDealInvites(pendingInvites);

      window.dispatchEvent(new CustomEvent("deals-updated"));
    } catch (error) {
      console.error("Failed to accept deal:", error);
      toast.error("Failed to accept deal. Please try again.");
    } finally {
      setIsResponding(false);
    }
  };

  const handleDecline = async (dealId?: string) => {
    if (!user?.email || !user?.id || !dealId) {
      toast.error("User information missing");
      return;
    }

    setIsResponding(true);
    try {
      await dealsInviteResponse(dealId, user.email, user.id, "DECLINED");
      toast.success("Deal declined successfully!");

      const invites = await getDealsInvite(user.email);
      const pendingInvites = invites.filter(
        (invite) => invite.inviteStatus === "PENDING",
      );
      setDealInvites(pendingInvites);

      window.dispatchEvent(new CustomEvent("deals-updated"));
    } catch (error) {
      console.error("Failed to decline deal:", error);
      toast.error("Failed to decline deal. Please try again.");
    } finally {
      setIsResponding(false);
    }
  };

  const getUserInitials = () => {
    const firstInitial = user?.firstName?.charAt(0)?.toUpperCase() || "G";
    const lastInitial = user?.lastName?.charAt(0)?.toUpperCase() || "U";
    return `${firstInitial}${lastInitial}`;
  };

  const getCreatorName = (creator: any) => {
    if (!creator) return "Someone";
    if (typeof creator === "string") return creator;
    if (typeof creator === "object") {
      const firstName = creator.firstName || "";
      const lastName = creator.lastName || "";
      return `${firstName} ${lastName}`.trim() || "Someone";
    }
    return "Someone";
  };

  return (
    <>
      <header className="flex items-center justify-between w-full sticky top-0 z-40 border-b border-border/70 bg-background/90 px-4 py-3 shadow-sm backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-linear-to-br from-primary to-secondary rounded-full flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-primary font-bold text-2xl tracking-tight">
            Guarantor
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {pathname === "/" && (
            <>
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text/40" />
                <input
                  type="text"
                  placeholder="Search deals..." aria-label="Search deals" onChange={(event) => window.dispatchEvent(new CustomEvent("deals-search", { detail: event.target.value }))}
                  className="pl-9 pr-4 py-2 bg-background/50 rounded-full text-sm border border-primary/10 focus:border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary/5 w-64 transition-all"
                />
              </div>

              <Button
                onClick={() => setIsDealModalOpen(true)}
                className="bg-linear-to-r from-primary/25 to-primary/50 hover:opacity-90 transition-opacity shadow-lg shadow-primary/20 gap-2"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Initiate a Deal</span>
              </Button>

              <Popover>
                <PopoverTrigger
                  className="relative cursor-pointer"
                  disabled={isResponding}
                >
                  <Bell className="text-text/60 hover:text-primary transition-colors w-5 h-5" />
                  {dealInvites.length > 0 && (
                    <span className="absolute -top-2 -right-1 min-w-4 h-4 px-1 bg-error text-white text-[10px] rounded-full flex items-center justify-center">
                      {dealInvites.length}
                    </span>
                  )}
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  className="w-100 mt-6 bg-background border border-primary/90 shadow-md p-0"
                >
                  <div className="max-h-96 overflow-y-auto">
                    {isLoadingInvites ? (
                      <div className="flex items-center justify-center py-10">
                        <p className="text-text">Loading invites...</p>
                      </div>
                    ) : dealInvites.length === 0 ? (
                      <div className="flex items-center justify-center py-10">
                        <p className="text-text font-semibold">
                          No Notifications...
                        </p>
                      </div>
                    ) : (
                      dealInvites.map((invite: Deal) => (
                        <div
                          key={invite.id}
                          className="p-4 border-b border-border hover:bg-primary/5 transition"
                        >
                          <div className="flex gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <Bell className="w-4 h-4 text-primary" />
                            </div>

                            <div className="flex-1">
                              <p className="text-sm">
                                <span className="font-semibold text-primary">
                                  {getCreatorName(invite.creator)}
                                </span>{" "}
                                invited you to collaborate on a deal.
                              </p>

                              <h4 className="font-semibold mt-1">
                                {invite.title || "Untitled Deal"}
                              </h4>

                              <p className="text-xs text-text/70 mt-1 line-clamp-2">
                                {invite.description || "No description"}
                              </p>

                              <div className="flex gap-2 mt-4">
                                <button
                                  onClick={() => handleAccept(invite.id)}
                                  disabled={isResponding}
                                  className="flex-1 bg-primary text-white text-sm py-2 rounded-md hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Accept
                                </button>

                                <button
                                  onClick={() => handleDecline(invite.id)}
                                  disabled={isResponding}
                                  className="flex-1 border border-error text-error text-sm py-2 rounded-md hover:bg-error hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            </>
          )}

          <Avatar
            onClick={() => router.push("/login")}
            className="ring-2 ring-primary/20 ring-offset-2 ring-offset-background hover:ring-primary/40 transition-all cursor-pointer"
          >
            <AvatarFallback className="bg-primary/10 text-primary">
              {getUserInitials()}
            </AvatarFallback>
          </Avatar>
        </div>
      </header>
      <DealModal open={isDealModalOpen} onOpenChange={setIsDealModalOpen} />
    </>
  );
}
