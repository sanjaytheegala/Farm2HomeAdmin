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
  3. DATE VERIFICATION: Ensure the data is valid for TODAY: ${new Date().toLocaleDateString()}. If today's specific market data is unavailable, use the most recent trading data (within the last 48 hours).
  4. ACCURACY: If you find multiple rates, prioritize the "Modal" or "Average" price for the specific district's main market yard.
  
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
