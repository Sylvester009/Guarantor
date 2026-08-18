"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Send,
  FileText,
  Sparkles,
  Users,
  Paperclip,
  Mic,
  MoreVertical,
  ArrowRight,
  Loader2,
  Zap,
  ChevronRight,
  Badge,
  Clock,
  CheckCircle,
  PenTool,
  Layers,
  MessageSquare,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getUserDeals, updateDealContract } from "@/services/deal";
import { Deal } from "@/data/deals";
import { getUsers } from "@/services/user";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Message, messages } from "@/data/messages";
import { getMessagesByDealId, saveMessage } from "@/services/message";
import { toast } from "sonner";
import { useSocket } from "@/hooks/useSocket";
import { buildConversation } from "@/lib/ai/formatConversation";
import { generateContract } from "@/services/ai";
import { useAuth } from "@/context/AuthContext";

interface MessageFormData {
  dealId: string;
  senderId: string;
  senderName?: string;
  content: string;
}

interface DealRoomClientProps {
  dealId: string;
}

export default function DealRoomClient({ dealId }: DealRoomClientProps) {
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [__generatedContract, setGeneratedContract] = useState("");
  const [missingInformation, setMissingInformation] = useState<string[]>([]);
  const [hasGeneratedContract, setHasGeneratedContract] = useState(false);
  const [contract, setContract] = useState<Deal | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [formData, setFormData] = useState<MessageFormData>({
    dealId: "",
    senderId: "",
    senderName: "",
    content: "",
  });

  const { user, isLoading: authLoading } = useAuth();
  const [roomMessages, setRoomMessages] = useState<Message[]>([]);
  const { socket, isConnected, emitTyping } = useSocket(contract?.id || "");

  // Fetch contract data
  useEffect(() => {
    if (!user || authLoading) return;

    const fetchDeal = async () => {
      try {
        const deals = await getUserDeals(user.id);
        const foundDeal = deals.find((deal: Deal) => deal.id === dealId);
        if (foundDeal) {
          setContract(foundDeal);

          // Checks if contract already has generated content
          if (foundDeal.fullContract) {
            setGeneratedContract(foundDeal.fullContract);
            setHasGeneratedContract(true);
          }

          const dealMessages = getMessagesByDealId(foundDeal.id);
          setRoomMessages(dealMessages);
        }
      } catch (error) {
        console.error("Error fetching deal:", error);
        toast.error("Failed to load deal room");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDeal();
  }, [user, authLoading, dealId]);

  // Set up socket listeners
  useEffect(() => {
    if (!socket || !contract?.id) return;

    socket.on("room-messages", (messages: Message[]) => {
      setRoomMessages(messages);
    });

    socket.on("chat message", (newMessage: Message) => {
      setRoomMessages((prev) => {
        if (prev.some((msg) => msg.id === newMessage.id)) {
          return prev;
        }
        return [...prev, newMessage];
      });
    });

    return () => {
      socket.off("room-messages");
      socket.off("chat message");
    };
  }, [socket, contract?.id]);

  useEffect(() => {
    scrollToBottom();
  }, [roomMessages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));

    if (!user || !contract) return;

    const userName = `${user.firstName} ${user.lastName}`;

    if (!isTyping && value.trim()) {
      setIsTyping(true);
      emitTyping(true, userName);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        emitTyping(false, userName);
      }
    }, 1500);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.content.trim()) {
      toast.error("Please enter a message");
      return;
    }

    if (!contract?.id || !user) {
      toast.error("No active contract");
      return;
    }

    const userName = `${user.firstName} ${user.lastName}`;
    if (isTyping) {
      setIsTyping(false);
      emitTyping(false, userName);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }

    setIsSubmitting(true);

    const newMessage: Message = {
      id: Date.now().toString(),
      dealId: contract.id,
      senderId: user.id,
      senderName: userName,
      content: formData.content,
      status: "sent",
      createdAt: new Date().toISOString(),
    };

    if (socket && isConnected) {
      socket.emit("chat message", {
        dealId: contract.id,
        message: newMessage,
      });
    }

    const result = saveMessage({
      dealId: contract.id,
      senderId: user.id,
      senderName: userName,
      content: formData.content,
    });

    if (!result.success) {
      toast.error(result.message, {
        position: "top-center",
      });
      setIsSubmitting(false);
      return;
    }

    setRoomMessages((prev) => [...prev, newMessage]);

    setFormData({
      dealId: "",
      senderId: "",
      senderName: "",
      content: "",
    });

    setIsSubmitting(false);
    setTimeout(scrollToBottom, 100);
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (isTyping && user) {
        const userName = `${user.firstName} ${user.lastName}`;
        emitTyping(false, userName);
      }
    };
  }, [isTyping, user, emitTyping]);

  const handleAIGenerate = async () => {
    if (!contract) return;

    try {
      setIsGenerating(true);

      const users = await getUsers();
      const conversation = buildConversation(roomMessages, contract, users);

      const response = await fetch("/api/contracts/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversation,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      console.log(data);

      setMissingInformation(data.extractedData.missingInformation ?? []);

      setGeneratedContract(data.contract.output_text);
      setHasGeneratedContract(true);

      await updateDealContract(
        data.extractedData.dealId,
        data.contract.output_text,
      );

      toast.success("Contract generated successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate contract");
    } finally {
      setIsGenerating(false);
    }
  };

  // Authentication check
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!contract) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <h2 className="text-xl font-semibold mb-2">Deal not found</h2>
        <p className="text-muted-foreground mb-4">
          This deal room doesn't exist or you don't have access.
        </p>
        <Button onClick={() => router.push("/")}>Back to Deals</Button>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col border-r border-primary/20">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-primary backdrop-blur-2xl shadow-xl bg-background/50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-primary to-secondary">
              <Avatar className="ring-2 ring-primary/20 ring-offset-2 ring-offset-background hover:ring-primary/40 transition-all cursor-pointer">
                <AvatarFallback className="bg-primary/10 text-white">
                  {user?.firstName?.charAt(0)?.toUpperCase() ?? "G"}
                  {""}
                  {user?.lastName?.charAt(0)?.toUpperCase() ?? "U"}
                </AvatarFallback>
              </Avatar>
            </div>
            <div>
              <h2 className="font-semibold">{contract?.title}</h2>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{contract?.participants} participants</span>
                <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  Active
                </span>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </div>

        {/* Messages */}

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {roomMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="rounded-full bg-primary/10 p-4 mb-4">
                <MessageSquare className="h-10 w-10 text-primary/60" />
              </div>
              <h3 className="text-lg font-semibold text-text mb-1">
                Welcome to the Deal Room
              </h3>
              <p className="text-sm text-text/90 max-w-sm">
                No messages yet. Start the conversation by sending a message
                below.
              </p>
              <div className="flex items-center gap-2 mt-3">
                <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                <span className="text-xs text-text/70">
                  {contract?.participants || 0} participants online
                </span>
              </div>
            </div>
          ) : (
            roomMessages.map((message: Message) => {
              const isOwn = message.senderId === user?.id;

              return (
                <div
                  key={message.id}
                  className={`
                  border-2 rounded-lg p-3 my-2.5 overflow-hidden
                  ${
                    isOwn
                      ? "border-primary/30 bg-primary/20 ml-auto"
                      : "border-primary/30 bg-primary/10"
                  }
                  max-w-[70%]
                `}
                  style={{
                    clear: "both",
                  }}
                >
                  <Avatar
                    className={`
                    flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-medium
                    ${isOwn ? "float-right ml-5 mr-0" : "float-left mr-5"}
                  `}
                  >
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {isOwn
                        ? (user?.firstName?.charAt(0)?.toUpperCase() ?? "U")
                        : (message.senderName?.charAt(0)?.toUpperCase() ?? "U")}
                      {isOwn
                        ? (user?.lastName?.charAt(0)?.toUpperCase() ?? "U")
                        : (message.senderName
                            ?.split(" ")[1]
                            ?.charAt(0)
                            ?.toUpperCase() ?? "")}
                    </AvatarFallback>
                  </Avatar>

                  {/* Message Content */}
                  <div className="overflow-hidden">
                    {/* Sender name - show for other users */}
                    {!isOwn && (
                      <p className="text-xs font-medium text-primary/70 mb-1">
                        {message.senderName}
                      </p>
                    )}
                    <p className="text-sm text-text">{message.content}</p>
                    <span
                      className={`
                      text-xs block mt-1
                      ${isOwn ? "text-text float-right" : "text-text/40 float-left"}
                    `}
                    >
                      {new Date(message.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="border-t border-primary/10 bg-background/50 p-4 shrink-0">
          <form
            onSubmit={handleSendMessage}
            className="flex gap-3 items-center"
          >
            <div className="relative flex-1">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                <Paperclip className="h-4 w-4" />
              </div>

              <Input
                id="content"
                type="text"
                placeholder="Write a message..."
                value={formData.content}
                onChange={handleChange}
                disabled={isSubmitting}
                className="w-full rounded-full border border-primary/10 bg-background/50 pl-10 pr-4 py-6 text-sm shadow-sm focus:border-primary/30 focus:ring-2 focus:ring-primary/20 focus:bg-background transition-all duration-200"
              />
            </div>

            <Button
              type="submit"
              size="icon"
              disabled={isSubmitting || !formData.content.trim()}
              className="rounded-full transition-all duration-300 bg-linear-to-br from-primary to-primary/80 hover:shadow-lg hover:shadow-primary/30 h-11 w-11 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4 transition-all duration-300 rotate-12" />
              )}
            </Button>
          </form>
        </div>
      </div>

      {/* AI Contract Generator Panel */}
      <div className="flex w-96 flex-col bg-linear-to-b from-background/90 to-background/50 backdrop-blur-sm border-r border-primary/10 shadow-xl">
        <div className="flex items-center gap-3 border-b border-primary/10 px-6 py-5 bg-linear-to-r from-primary/5 via-transparent to-transparent">
          <div className="relative">
            <div className="absolute inset-0 rounded-xl bg-linear-to-br from-primary to-secondary blur-md opacity-20" />
            <div className="relative rounded-xl bg-linear-to-br from-primary to-secondary p-2.5 shadow-lg shadow-primary/20">
              <FileText className="h-5 w-5 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
              Guarantor
            </h1>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
              <p className="text-[10px] text-muted-foreground/60 font-medium tracking-wider uppercase">
                Active Draft • v2.4
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          <div className="group rounded-xl border border-primary/10 bg-linear-to-br from-background/80 to-background/40 backdrop-blur-sm p-4 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Current Draft
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="text-[10px] border-primary/20 bg-primary/5 px-2 py-0 h-5">
                  {hasGeneratedContract ? "Ready" : "Pending"}
                </Badge>
                <span className="text-[10px] text-muted-foreground/40 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {hasGeneratedContract ? "Just now" : "Not started"}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {hasGeneratedContract ? (
                missingInformation.length > 0 ? (
                  <>
                    <div className="flex items-start justify-between">
                      <p className="text-sm font-semibold text-foreground/90">
                        Missing Information
                      </p>
                      <ChevronRight className="h-4 w-4" />
                    </div>

                    <div className="space-y-2">
                      {missingInformation.map((item, index) => (
                        <p
                          key={index}
                          className="text-xs text-muted-foreground leading-relaxed"
                        >
                          • {item}
                        </p>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 pt-2 border-t">
                      <span className="text-[10px] text-muted-foreground">
                        <FileText className="h-3 w-3 inline mr-1" />
                        {missingInformation.length} items require attention
                      </span>
                      <span className="text-[10px] ml-auto">Needs Review</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-start justify-between">
                      <p className="text-sm font-semibold">Contract Ready</p>
                      <ChevronRight className="h-4 w-4" />
                    </div>

                    <p className="text-xs text-muted-foreground">
                      All required agreement details have been provided. The
                      contract is ready for review.
                    </p>

                    <div className="flex items-center gap-3 pt-2 border-t">
                      <span className="text-[10px]">
                        <FileText className="h-3 w-3 inline mr-1" />
                        Contract Generated
                      </span>
                      <span className="text-[10px] ml-auto">Ready</span>
                    </div>
                  </>
                )
              ) : (
                <>
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-semibold text-foreground/90">
                      No Contract Generated
                    </p>
                    <ChevronRight className="h-4 w-4" />
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Click "Generate Contract" to analyze the conversation and
                    create a contract draft.
                  </p>

                  <div className="flex items-center gap-3 pt-2 border-t">
                    <span className="text-[10px] text-muted-foreground">
                      <FileText className="h-3 w-3 inline mr-1" />
                      Waiting for generation
                    </span>
                    <span className="text-[10px] ml-auto">Pending</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-primary/10 bg-linear-to-br from-background/80 to-background/40 backdrop-blur-sm p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Quick Actions
              </h3>
            </div>

            <div className="space-y-2.5">
              <Button
                onClick={handleAIGenerate}
                disabled={isGenerating || !contract}
                className="w-full gap-2 bg-linear-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/30 transition-all duration-300 group relative overflow-hidden h-10"
              >
                <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing Conversation...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 group-hover:rotate-12 transition-transform" />
                    {hasGeneratedContract
                      ? "Regenerate Contract"
                      : "Generate Contract"}
                  </>
                )}
              </Button>

              {hasGeneratedContract && (
                <Button
                  variant="outline"
                  onClick={() => router.push(`/contracts/${contract.id}`)}
                  className="flex items-center w-full gap-2 border-primary/20 hover:bg-primary/5 hover:border-primary/40 transition-all duration-300 group h-10"
                >
                  <FileText className="h-4 w-4 group-hover:text-primary transition-colors" />
                  Head to Contract Page
                </Button>
              )}
            </div>
          </div>

          {/* Stats section - optionally conditionally render */}
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: "Total", value: "12", icon: FileText },
              { label: "Active", value: "8", icon: CheckCircle },
              { label: "Draft", value: "4", icon: PenTool },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-primary/5 bg-linear-to-br from-background/80 to-background/40 backdrop-blur-sm p-3 text-center hover:border-primary/15 hover:shadow-md transition-all duration-200 group"
                >
                  <Icon className="h-3.5 w-3.5 text-muted-foreground/30 mx-auto mb-1 group-hover:text-primary/50 transition-colors" />
                  <p
                    className={`text-base font-bold ${
                      stat.label === "Active"
                        ? "text-green-600"
                        : stat.label === "Draft"
                          ? "text-amber-600"
                          : "text-foreground"
                    }`}
                  >
                    {stat.value}
                  </p>
                  <p className="text-[10px] text-muted-foreground/40">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
