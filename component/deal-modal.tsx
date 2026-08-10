"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { CreateDealInput } from "@/data/deals";
import { createDeal } from "@/services/deal";
import { Calendar, Mail, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface DealFormData {
  title: string;
  description: string;
  deadline: string;
  participantEmail: string; // Renamed for clarity
}

interface DealModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DealModal({ open, onOpenChange }: DealModalProps) {
  const { user } = useAuth();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<DealFormData>({
    title: "",
    description: "",
    deadline: "",
    participantEmail: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const validateEmail = (email: string): boolean => {
    if (!email.trim()) {
      toast.error("Please enter a participant's email address");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return false;
    }

    return true;
  };

  const handleDeal = async () => {
    setIsLoading(true);

    try {
      // Validate title
      if (!formData.title.trim()) {
        toast.error("Deal title is required");
        setIsLoading(false);
        return;
      }

      // Validate description
      if (!formData.description.trim()) {
        toast.error("Deal description is required");
        setIsLoading(false);
        return;
      }

      // Validate deadline
      if (!formData.deadline) {
        toast.error("Please set a deadline");
        setIsLoading(false);
        return;
      }

      // Check if deadline is in the future
      const deadlineDate = new Date(formData.deadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (deadlineDate < today) {
        toast.error("Deadline must be in the future");
        setIsLoading(false);
        return;
      }

      // Validate participant email if provided
      if (
        formData.participantEmail &&
        !validateEmail(formData.participantEmail)
      ) {
        toast.error("Please enter a valid participant email");
        setIsLoading(false);
        return;
      }

      // Ensure user is logged in
      if (!user) {
        toast.error("You must be logged in to create a deal");
        setIsLoading(false);
        return;
      }

      // Create the deal with only required fields
      const dealData: CreateDealInput = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        deadline: formData.deadline,
        userId: user.id,
        counterpartyEmail: formData.participantEmail?.trim() || undefined,
      };

      const result = await createDeal(dealData);

      if (!result.success) {
        toast.error(result.message, { position: "top-center" });
        setIsLoading(false);
        return;
      }

      // Success
      toast.success(result.message, { position: "top-center" });

      // Reset form
      setFormData({
        title: "",
        description: "",
        deadline: "",
        participantEmail: "",
      });

      // Close modal and refresh
      onOpenChange(false);
      router.refresh();
    } catch (error) {
      console.error("Error creating deal:", error);
      toast.error("Failed to create deal. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle modal close - reset form if cancelled
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Optional: Reset form when modal is closed
      setFormData({
        title: "",
        description: "",
        deadline: "",
        participantEmail: "",
      });
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-150 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            Initiate a Deal
          </DialogTitle>
          <DialogDescription>
            Create a new deal and invite participants to collaborate.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="title" className="text-sm font-medium">
                Deal Title <span className="text-error">*</span>
              </FieldLabel>
              <Input
                id="title"
                type="text"
                placeholder="Enter deal title..."
                value={formData.title}
                onChange={handleChange}
                disabled={isLoading}
                className="h-11 text-text"
                maxLength={100}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="description" className="text-sm font-medium">
                Description <span className="text-error">*</span>
              </FieldLabel>
              <Textarea
                id="description"
                placeholder="Describe the deal, its objectives, and key terms..."
                value={formData.description}
                onChange={handleChange}
                disabled={isLoading}
                rows={4}
                className="resize-none"
                maxLength={500}
              />
              <FieldDescription className="text-xs text-muted-foreground/70">
                {formData.description.length}/500 characters
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="deadline" className="text-sm font-medium">
                Deadline <span className="text-error">*</span>
              </FieldLabel>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text/50" />
                <Input
                  id="deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="h-11 pl-9 text-text"
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
              <FieldDescription className="text-xs text-muted-foreground/70">
                Set a realistic deadline for this deal (must be in the future).
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel
                htmlFor="participantEmail"
                className="text-sm font-medium"
              >
                Invite Participant <span className="text-error">*</span>
              </FieldLabel>
              <Input
                id="participantEmail"
                type="email"
                placeholder="Enter participant's email address"
                value={formData.participantEmail}
                onChange={handleChange}
                disabled={isLoading}
                className="h-11"
              />
              <FieldDescription className="text-xs text-muted-foreground/70">
                The participant will receive an email invitation.
              </FieldDescription>
            </Field>
          </FieldGroup>
        </div>

        <DialogFooter className="gap-2">
          <DialogClose
            render={
              <Button
                variant="outline"
                className="w-full md:w-25"
                disabled={isLoading}
              >
                Cancel
              </Button>
            }
          />
          <Button
            type="button"
            onClick={handleDeal}
            disabled={isLoading}
            className="text-text gap-2 bg-linear-to-r from-primary/10 to-primary/40 shadow-md shadow-primary/20"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Creating...
              </>
            ) : (
              <>
                Create Deal
                <Mail className="h-4 w-4" />
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
