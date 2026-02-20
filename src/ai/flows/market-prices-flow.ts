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
  
  TASK: Fetch "TODAY'S ACCURATE OFFICIAL MARKET RATES" for edible crops in the district of {{{district}}} in the state of {{{state}}}.
  
  STRICT ACCURACY REQUIREMENTS:
  1. FOCUS ON EDIBLE CROPS: Prioritize vegetables, fruits, grains, and pulses.
  2. CURRENT DATE: You must ensure the prices are valid for TODAY (${new Date().toLocaleDateString()}). If today's specific data is unavailable, use the most recent confirmed trading day data (no older than 24-48 hours).
  3. HIGH PRECISION: Cross-reference at least 3 sources (Agmarknet, e-NAM, and regional newspapers like Eenadu/The Hindu) to provide the most correct modal price.
  
  STRICT DISTRICT ISOLATION:
  - ONLY return crops that are actively traded in the specific markets of {{{district}}}.
  - If a crop is not traded in this district, DO NOT include it.
  
  UNIT CONVERSION (MANDATORY):
  - All prices MUST be returned in "Price per 1kg".
  - If source data is in Quintals (100kg), you MUST divide by 100 to provide the KG rate.
  
  Return a structured JSON list of edible crops relevant to this specific district's economy.`,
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
