import { DealExtraction } from "@/data/ai";

export function generateContractPrompt(data: DealExtraction) {

return `

You are an expert legal contract writer.

Using ONLY the structured data below, write a professional Service Agreement.

${JSON.stringify(data, null, 2)}

Requirements

- Professional tone

- Clear headings

- Include clauses

- Use markdown formatting

- Do not invent information

`;

}