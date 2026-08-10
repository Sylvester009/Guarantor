export interface Deal {
  id: string;
  userId: string;          // Maps to creatorId in DB
  title: string;
  creator: string;         // Full name from User relation
  description: string;
  createdAt: string;
  deadline: string;
  status: string;
  counterpartyEmail?: string;
  counterpartyId?: string;
  inviteStatus?: string;
  terms?: string;
  participants?: number;
  updates?: number;
  pages?: number;
  wordCount?: string;
  version?: string;
  fullContract?: string;
}

export interface CreateDealInput {
  title: string;
  description: string;
  deadline: string;
  counterpartyEmail?: string; // Optional counterparty email
  userId: string;
}

export interface DealResponse {
  success: boolean;
  message: string;
  data: Deal;
}