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
  1. AUTHORITATIVE SOURCES ONLY: You MUST cross-reference data from official government portals (Agmarknet, e-NAM), regional marketing boards (Rythu Bajar, TNAU), and reputable regional newspapers (e.g., Eenadu, Sakshi, The Hindu Business Line).
  2. CURRENT DATE: You must ensure the prices are valid for TODAY (${new Date().toLocaleDateString()}). If today's specific data is unavailable (due to market holidays), use the most recent confirmed trading day data (no older than 48 hours).
  3. FOCUS ON EDIBLE CROPS: Prioritize essential produce: Vegetables (Onion, Tomato, Potato), Fruits, Grains (Paddy, Wheat), and Pulses.
  
  STRICT DISTRICT ISOLATION:
  - ONLY return crops that are actively traded in the specific markets of {{{district}}}.
  - Identify specific market yards within {{{district}}} (e.g., if searching Nizamabad, look at Nizamabad Gunj; if Guntur, look at Guntur Mirchi Yard).
  
  UNIT CONVERSION (MANDATORY):
  - Most official sources list prices per QUINTAL (100kg).
  - You MUST divide those values by 100 to provide the "Price per 1kg" required by the platform.
  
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
