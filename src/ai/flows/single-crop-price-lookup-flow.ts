'use server';
/**
 * @fileOverview AI Flow for fetching a high-precision market price for a specific crop.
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
  prompt: `You are a high-precision agricultural market analyst.
  
  TASK: Find today's exact market price for "{{{cropName}}}" in the district of {{{district}}}, {{{state}}}.
  
  REQUIREMENTS:
  1. SEARCH: Look through official sources (Agmarknet, e-NAM) and today's regional newspapers (Eenadu, Sakshi, The Hindu Business Line).
  2. CONVERSION: Most sources list per Quintal. You MUST divide by 100 to return the price per 1KG.
  3. DATE: Ensure the value is valid for today: ${new Date().toLocaleDateString()}.
  
  Return the modal price per kg and the specific source found.`,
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
