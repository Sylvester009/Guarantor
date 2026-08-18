export interface Deal {
  id: string;
  userId: string;          
  title: string;
  creator?: string | {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
  };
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
  counterpartyEmail?: string; 
  userId: string;
}

export interface DealResponse {
  success: boolean;
  message: string;
  data: Deal;
}