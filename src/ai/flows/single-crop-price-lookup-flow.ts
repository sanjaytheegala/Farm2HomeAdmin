
'use server';
/**
 * @fileOverview AI Flow for fetching a high-precision market price for a specific crop using real-time web intelligence.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SingleCropLookupInputSchema = z.object({
  cropName: z.string(),
  state: z.string(),
  district: z.string(),
});

const SingleCropLookupOutputSchema = z.object({
  crop_name: z.string(),
  modal_price_per_kg: z.number().describe('The modal/average price per 1kg converted from quintal'),
  source: z.string().describe('The official source or newspaper where the price was found'),
  date: z.string().describe('The date the price is valid for (ISO format)'),
});

export type SingleCropLookupInput = z.infer<typeof SingleCropLookupInputSchema>;
export type SingleCropLookupOutput = z.infer<typeof SingleCropLookupOutputSchema>;

const prompt = ai.definePrompt({
  name: 'singleCropLookupPrompt',
  input: { schema: SingleCropLookupInputSchema },
  output: { schema: SingleCropLookupOutputSchema },
  prompt: `You are a high-precision agricultural market analyst with specialized access to real-time search data.
  
  TASK: Perform a targeted search to find today's exact market price for "{{{cropName}}}" in the district of {{{district}}}, {{{state}}}.
  
  STRICT SEARCH PROTOCOL:
  1. SEARCH OFFICIAL PORTALS: You must scan official agricultural market websites such as Agmarknet (agmarknet.gov.in), e-NAM (enam.gov.in), and state-specific marketing boards (e.g., TNAU Agritech for Tamil Nadu, Rythu Bajar for Telangana/AP).
  2. REGIONAL NEWSPAPERS: If official portal data is delayed, cross-reference today's regional newspapers (Eenadu, Sakshi, Dinamalar, Mathrubhumi) for "Rythu Bajar" or local "Gunj" market columns.
  3. UNIT CONVERSION: Most official sources list prices per Quintal (100kg). You MUST divide the value by 100 to return the "Price per 1KG" in INR.
  4. DATE VERIFICATION: Ensure the data is valid for TODAY: ${new Date().toLocaleDateString()}. DO NOT return "Rate Unavailable" placeholders. Use the most recent confirmed data (within 48 hours) if today's market is closed.
  
  Return the modal price per kg and the specific official source used.`,
});

export const fetchSingleCropPrice = ai.defineFlow(
  {
    name: 'fetchSingleCropPriceFlow',
    inputSchema: SingleCropLookupInputSchema,
    outputSchema: SingleCropLookupOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
