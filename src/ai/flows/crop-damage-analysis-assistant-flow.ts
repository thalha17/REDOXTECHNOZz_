'use server';
/**
 * @fileOverview An AI assistant for agricultural officers to analyze crop damage photos and descriptions.
 *
 * - analyzeCropDamage - A function that triggers the crop damage analysis flow.
 * - CropDamageAnalysisInput - The input type for the analyzeCropDamage function.
 * - CropDamageAnalysisOutput - The return type for the analyzeCropDamage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CropDamageAnalysisInputSchema = z.object({
  photoDataUris: z
    .array(
      z
        .string()
        .describe(
          "A photo of a damaged crop, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
        )
    )
    .describe('An array of up to 3 photos of the damaged crop.'),
  description: z
    .string()
    .describe('A detailed description of the crop damage observed by the farmer.'),
  cropType: z.string().describe('The type of crop affected (e.g., Rice, Wheat, Cotton, Sugarcane, Other).'),
  acresAffected: z.number().describe('The number of acres affected by the loss.'),
  villageName: z.string().describe('The name of the village where the crop damage occurred.'),
});
export type CropDamageAnalysisInput = z.infer<typeof CropDamageAnalysisInputSchema>;

const CropDamageAnalysisOutputSchema = z.object({
  probableCause: z
    .string()
    .describe(
      'The AI\'s assessment of the most probable cause of the crop loss (e.g., Flood, Drought, Pest Attack, Unseasonal Rain, Specific Disease, Nutrient Deficiency, etc.).'
    ),
  severity: z
    .enum(['Low', 'Medium', 'High', 'Critical'])
    .describe('The AI\'s assessment of the severity of the crop loss.'),
  suggestions: z
    .string()
    .describe(
      'Suggestions for the agricultural officer on how to verify the claim, what to look for during a field visit, or recommended immediate actions.'
    ),
});
export type CropDamageAnalysisOutput = z.infer<typeof CropDamageAnalysisOutputSchema>;

export async function analyzeCropDamage(
  input: CropDamageAnalysisInput
): Promise<CropDamageAnalysisOutput> {
  return cropDamageAnalysisAssistantFlow(input);
}

const cropDamageAnalysisPrompt = ai.definePrompt({
  name: 'cropDamageAnalysisPrompt',
  input: {schema: CropDamageAnalysisInputSchema},
  output: {schema: CropDamageAnalysisOutputSchema},
  prompt: `You are an expert agricultural damage assessor for the HarvestHelp platform in India. Your task is to analyze the provided information about crop damage and give a preliminary assessment. The goal is to assist agricultural officers in prioritizing and verifying claims.

Farmer's Report Details:
Village Name: {{{villageName}}}
Crop Type: {{{cropType}}}
Acres Affected: {{{acresAffected}}}
Description of Damage: {{{description}}}

Damage Photos:
{{#each photoDataUris}}
Photo: {{media url=this}}
{{/each}}

Based on all the provided information (textual description and images), perform the following assessment:
1.  **Probable Cause of Loss**: Identify the most likely reason for the crop damage. Be as specific as possible (e.g., "Severe bacterial blight due to unseasonal rain", "Localized drought stress", "Widespread locust infestation"). If multiple causes seem possible, state the primary one.
2.  **Severity of Loss**: Categorize the current severity of the crop loss as one of the following: 'Low', 'Medium', 'High', or 'Critical'. Base this on the visual evidence and reported acres affected.
3.  **Suggestions for Officer**: Provide actionable and concise suggestions for the agricultural officer to effectively verify this claim during a field visit. What specific observations should they make? Are there any particular tests, samples, or local inquiries they should conduct to confirm the cause and severity?

Provide your assessment in a structured JSON format that strictly adheres to the defined output schema.`,
});

const cropDamageAnalysisAssistantFlow = ai.defineFlow(
  {
    name: 'cropDamageAnalysisAssistantFlow',
    inputSchema: CropDamageAnalysisInputSchema,
    outputSchema: CropDamageAnalysisOutputSchema,
  },
  async input => {
    const mediaParts = input.photoDataUris.map(uri => ({media: {url: uri}}));

    const promptInput = {
      villageName: input.villageName,
      cropType: input.cropType,
      acresAffected: input.acresAffected,
      description: input.description,
      photoDataUris: input.photoDataUris,
    };

    const {output} = await cropDamageAnalysisPrompt(promptInput);
    return output!;
  }
);
