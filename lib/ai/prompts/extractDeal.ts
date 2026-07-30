export function extractDealPrompt(conversation: string) {
    return `
You are an expert software project analyst.

Your job is to carefully analyze the conversation between a client and a service provider.

Extract every important agreement.

If information is missing, do NOT invent it.

Instead, leave the field empty and include it inside "missingInformation".

Return ONLY valid JSON.

Conversation

${conversation}
`;
}