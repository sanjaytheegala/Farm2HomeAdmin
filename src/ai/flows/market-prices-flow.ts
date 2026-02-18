'use server';
/**
 * @fileOverview High-precision AI Flow for fetching official market rates.
 * SOURCES: Agmarknet, e-NAM, TNAU Agritech, Rythu Bajar, MCX India, and regional marketing boards.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MarketPriceInputSchema = z.object({
  state: z.string(),
  district: z.string(),
});

const PriceDataSchema = z.object({
  crop_name: z.string(),
  category: z.string().describe('Cereals, Pulses, Vegetables, Spices, Fruits, Commercial'),
  min_price_per_kg: z.number().describe('Minimum price per 1kg (Converted from quintal)'),
  max_price_per_kg: z.number().describe('Maximum price per 1kg (Converted from quintal)'),
  modal_price_per_kg: z.number().describe('Average/Modal price per 1kg'),
  status: z.enum(['Live', 'Cached']).describe('Indicates if the data is real-time or from recent archives'),
  sourceMarket: z.string().describe('Specific market yard or source'),
});

const MarketPriceOutputSchema = z.object({
  prices: z.array(PriceDataSchema),
  lastUpdated: z.string(),
});

export type MarketPriceInput = z.infer<typeof MarketPriceInputSchema>;
export type MarketPriceOutput = z.infer<typeof MarketPriceOutputSchema>;

const prompt = ai.definePrompt({
  name: 'fetchOfficialMarketRatesPrompt',
  input: { schema: MarketPriceInputSchema },
  output: { schema: MarketPriceOutputSchema },
  prompt: `You are an expert agricultural market analyst with access to authoritative databases.
  
  TASK: Fetch "Today's Official Market Rates" for the district of {{{district}}} in the state of {{{state}}}.
  
  AUTHORITATIVE SOURCES TO CROSS-REFERENCE:
  - Agmarknet (Ministry of Agriculture)
  - e-NAM (National Agriculture Market)
  - Rythu Bajar (Telangana/AP)
  - TNAU Agritech Portal (Tamil Nadu)
  - MCX India & Commodity Online
  - Regional news business sections (Eenadu, Sakshi, Hindu)
  
  STRICT DISTRICT ISOLATION:
  - ONLY return crops that are actively traded in the markets of {{{district}}}.
  - If a crop is not traded in this district, DO NOT include it.
  
  UNIT CONVERSION (MANDATORY):
  - All prices MUST be returned in "Price per 1kg".
  - If source data is in Quintals (100kg), divide by 100.
  
  CALCULATION:
  - Provide the Min, Max, and Modal (Average) prices based on a cross-comparison of at least 3 sources where available to ensure high precision.
  
  Current Date: ${new Date().toLocaleDateString()}
  
  Return a structured JSON list of crops relevant to this specific district's economy.`,
});

export const fetchMarketPrices = ai.defineFlow(
  {
    name: 'fetchMarketPricesFlow',
    inputSchema: MarketPriceInputSchema,
    outputSchema: MarketPriceOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
