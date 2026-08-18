import { apiFetch } from "@/lib/api";
import { Deal, CreateDealInput, DealResponse } from "@/data/deals";

export async function createDeal(
  data: CreateDealInput
): Promise<DealResponse> {
  return apiFetch<DealResponse>("/deals", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

export async function getUserDeals(
  userId: string,
  userEmail?: string
): Promise<Deal[]> {
  try {
    let endpoint = `/deals/user/${userId}`;
    if (userEmail) {
      endpoint += `?email=${encodeURIComponent(userEmail)}`;
    }
    
    
    const result = await apiFetch<{
      success: boolean;
      data: Deal[];
      message?: string;
    }>(endpoint);

    if (!result || !result.success) {
      console.warn('API returned unsuccessful response:', result);
      return [];
    }
    
    return Array.isArray(result.data) ? result.data : [];
  } catch (error) {
    console.error('Error in getUserDeals:', error);
    return [];
  }
}

export async function getDealsInvite(
  counterpartyEmail: string
): Promise<Deal[]> {
  try {
    const endpoint = `/deals/invites/${encodeURIComponent(counterpartyEmail)}`;
    
    const result = await apiFetch<{
      success: boolean;
      data: Deal[];
      message?: string;
    }>(endpoint);

    if (!result || !result.success) {
      console.warn('API returned unsuccessful response:', result);
      return [];
    }
    
    return Array.isArray(result.data) ? result.data : [];
  } catch (error) {
    console.error('Error in getDealsInvite:', error);
    return [];
  }
}

export async function dealsInviteResponse(
  dealId: string,
  counterpartyEmail: string,
  counterpartyId: string,
  inviteStatus: "ACCEPTED" | "DECLINED"
): Promise<Deal> {
  const result = await apiFetch<{
    success: boolean;
    message: string;
    data: Deal;
  }>("/deals/invite-response", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      dealId,
      counterpartyEmail,
      counterpartyId,
      inviteStatus,
    }),
  });

  return result.data;
}

export async function updateDealContract(
  dealId: string,
  fullContract: string
): Promise<Deal> {
  const result = await apiFetch<{
    success: boolean;
    message: string;
    data: Deal;
  }>(`/deals/${dealId}/contract`, {
    method: "PATCH",
    body: JSON.stringify({
      fullContract,
    }),
  });

  return result.data;
}