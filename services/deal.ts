import { apiFetch } from "@/lib/api";
import { Deal } from "@/data/deals";

interface CreateDealInput {
    title: string;
    userId: string;
    description: string;
    deadline: string;
    creator: string;
    counterparty: string;
}

interface DealResponse {
    success: boolean;
    message: string;
    data: Deal;
}

export async function createDeal(
    data: CreateDealInput
): Promise<DealResponse> {
    return apiFetch<DealResponse>("/deals", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export async function getUserDeals(
    userId: string
): Promise<Deal[]> {
    const result = await apiFetch<{
        success: boolean;
        data: Deal[];
    }>(`/deals/user/${userId}`);

    return result.data;
}

export async function getDealsInvite(
    counterparty: string
): Promise<Deal[]> {

    const result = await apiFetch<{
        success: boolean;
        data: Deal[];
    }>(
        `/deals/invites/${encodeURIComponent(counterparty)}`
    );

    return result.data;
}

export async function dealsInviteResponse(
    counterparty: string,
    counterpartyId: string,
    inviteStatus: "Accepted" | "Declined"
): Promise<Deal> {

    const result = await apiFetch<{
        success: boolean;
        message: string;
        data: Deal;
    }>("/deals/invite-response", {
        method: "PATCH",

        body: JSON.stringify({
            counterparty,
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