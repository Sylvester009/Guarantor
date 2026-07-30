import { extractDeal, generateContract } from "@/services/ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {

    try {
        const { conversation } = await req.json();

        const extractedData = await extractDeal(conversation);


        const contract = await generateContract(extractedData);


        return NextResponse.json({
            extractedData,
            contract,
        });


    } catch (error) {

        console.error("AI Error:", error);

        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Unknown error"
            },
            {
                status: 500
            }
        );
    }
}