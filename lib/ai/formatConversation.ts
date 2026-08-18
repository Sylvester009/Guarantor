// lib/ai/formatConversation.ts
import { Deal } from "@/data/deals";
import { Message } from "@/data/messages";
import { UserData } from "@/data/user";

export function buildConversation(
    messages: Message[],
    deal: Deal,
    users: UserData[] = [] // Add default empty array
) {
    // Add null/undefined checks
    if (!users || !Array.isArray(users)) {
        console.warn("Users array is undefined or invalid");
        users = [];
    }

    if (!messages || !Array.isArray(messages)) {
        console.warn("Messages array is undefined or invalid");
        messages = [];
    }

    if (!deal) {
        console.error("Deal is undefined");
        return "";
    }

    const client = users.find(user => user?.id === deal.userId);
    const provider = users.find(user => user?.id === deal.counterpartyId);

    const conversation = messages
        .filter(message => message?.dealId === deal.id)
        .sort(
            (a, b) =>
                new Date(a.createdAt).getTime() -
                new Date(b.createdAt).getTime()
        )
        .map(message => {
            const role =
                message.senderId === deal.userId
                    ? "Client"
                    : "Service Provider";

            const time = new Date(message.createdAt).toLocaleString();

            return `[${time}]
${role} (${message.senderName}):
${message.content}`;
        })
        .join("\n\n");

    return `
Deal Information
----------------
Client: ${client?.firstName ?? "Unknown"} ${client?.lastName ?? "Unknown"}
Service Provider: ${provider?.firstName ?? "Unknown"}  ${provider?.lastName ?? "Unknown"}
Deal ID: ${deal.id}

Conversation
----------------

${conversation}
`.trim();
}