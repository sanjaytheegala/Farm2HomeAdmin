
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
  
  TASK: Find today's exact market price for "{{{cropName}}}" in the district of {{{district}}}, {{{state}}}.
  
  STRICT REQUIREMENTS:
  1. WEB SEARCH: Proactively search official agricultural portals (Agmarknet, e-NAM), regional marketing boards, and today's regional newspapers (Eenadu, Sakshi, The Hindu Business Line, Dinamalar) for the current district context.
  2. UNIT CONVERSION: Official sources usually list prices per Quintal (100kg). You MUST divide the value by 100 to return the "Price per 1KG" in INR.
  3. DATE VERIFICATION: Ensure the data is valid for TODAY: ${new Date().toLocaleDateString()}. DO NOT return "Rate Unavailable" unless you have exhausted all search attempts. Use the most recent data (within 48 hours) if today's market is closed.
  4. ACCURACY: Focus on the specific district's main market yard (e.g., Nizamabad Gunj or Guntur Mirchi Yard).
  
  Return the modal price per kg and the specific official source used. If you find multiple rates, provide the average.`,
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
