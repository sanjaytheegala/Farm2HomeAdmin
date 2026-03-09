'use server';
/**
 * @fileOverview High-precision AI Flow for fetching today's accurate market prices for a specific crop.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SingleCropLookupInputSchema = z.object({
  cropName: z.string(),
  state: z.string(),
  district: z.string(),
});

const SingleCropLookupOutputSchema = z.object({
  crop: z.string(),
  district: z.string(), 
  state: z.string(),
  minPricePerKg: z.number(),
  maxPricePerKg: z.number(),
  modalPricePerKg: z.number(),
  source: z.string(),
  dataDate: z.string(),
  confidence: z.enum(['High', 'Medium', 'Low']),
  note: z.string(),
});

export type SingleCropLookupInput = z.infer<typeof SingleCropLookupInputSchema>;
export type SingleCropLookupOutput = z.infer<typeof SingleCropLookupOutputSchema>;

const prompt = ai.definePrompt({
  name: 'singleCropLookupPrompt',
  input: { schema: SingleCropLookupInputSchema },
  output: { schema: SingleCropLookupOutputSchema },
  prompt: `Your job is to find TODAY's accurate crop prices from official Indian government market sources.

When given a crop name, state, and district:
1. Search Agmarknet (agmarknet.gov.in) for today's modal price
2. Search e-NAM (enam.gov.in) for live auction prices  
3. Check state APMC websites for local mandi rates
4. For Telangana/AP: also check Rythu Bazaar daily rates

STRICT REQUIREMENTS:
- Target Crop: {{{cropName}}}
- District: {{{district}}}
- State: {{{state}}}
- Current Date: ${new Date().toLocaleDateString('en-IN')}

ALWAYS:
- Convert Quintal prices to Per KG (divide by 100).
- Return Min Price, Max Price, and Modal Price separately.
- Mention which source the price came from (Agmarknet, e-NAM, Rythu Bazaar, etc.).
- Mention the date of the price data.
- If today's specific data is not available, provide the latest available data (no older than 48 hours) and state "Latest available: [date]" in the note.
- DO NOT return "Rate Unavailable" or placeholders. Use real trading data.`,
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
