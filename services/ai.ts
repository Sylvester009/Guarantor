import { DealExtraction } from "@/data/ai";
import { ai } from "@/lib/ai/openai";
import { extractDealPrompt } from "@/lib/ai/prompts/extractDeal";
import { generateContractPrompt } from "@/lib/ai/prompts/generateContract";

export async function extractDeal(conversation: string) {

    const response = await ai.interactions.create({
        model: "gemini-3.6-flash",
        input: extractDealPrompt(conversation),
    });


    if (!response.output_text) {
        throw new Error(
            "AI failed to extract deal information"
        );
    }


    try {

        return JSON.parse(response.output_text);

    } catch (error) {

        console.error(
            "Invalid AI JSON:",
            response.output_text
        );

        throw new Error(
            "AI returned invalid JSON"
        );
    }
}

export async function generateContract(data: DealExtraction) {
    return await ai.interactions.create({
        model: "gemini-3.6-flash",
        input: generateContractPrompt(data),
    });
}