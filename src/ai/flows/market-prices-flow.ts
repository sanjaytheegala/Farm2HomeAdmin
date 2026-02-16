'use server';
/**
 * @fileOverview AI Flow for fetching live market prices for specific crops and regions.
 * Converts source data (like quintals) to Price per 1kg format.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MarketPriceInputSchema = z.object({
  state: z.string(),
  district: z.string(),
  crops: z.array(z.string()).optional().default(['Chilli', 'Tomato', 'Turmeric', 'Rice']),
});

const PriceDataSchema = z.object({
  cropName: z.string(),
  minPrice: z.number().describe('Minimum price per 1kg (Converted from quintal/bag if necessary)'),
  maxPrice: z.number().describe('Maximum price per 1kg (Converted from quintal/bag if necessary)'),
  modalPrice: z.number().describe('The most common price currently occurring per 1kg'),
  sourceMarket: z.string().describe('The specific market yard where this data comes from (e.g., Guntur, Nizamabad)'),
  reasoning: z.string().describe('Brief explanation of why this source was prioritized'),
});

const MarketPriceOutputSchema = z.object({
  prices: z.array(PriceDataSchema),
  lastUpdated: z.string(),
});

export type MarketPriceInput = z.infer<typeof MarketPriceInputSchema>;
export type MarketPriceOutput = z.infer<typeof MarketPriceOutputSchema>;

const prompt = ai.definePrompt({
  name: 'fetchMarketPricesPrompt',
  input: { schema: MarketPriceInputSchema },
  output: { schema: MarketPriceOutputSchema },
  prompt: `You are a real-time agricultural market analyst.
  
  Fetch and summarize "Today's Live Market Prices" for the following crops in the state of {{{state}}} (District: {{{district}}}).
  
  CRITICAL PRIORITY SOURCES:
  - If "Chilli" is requested, you MUST check the Guntur Market Yard (Asia's largest) prices first.
  - If "Turmeric" is requested, check Nizamabad and Erode markets.
  - If "Tomato" is requested, check Madanapalle and Kolar markets.
  
  UNIT CONVERSION REQUIREMENT:
  - You MUST provide all prices in "Price per 1kg" format.
  - If the source data is in Quintals (100kg), divide the value by 100.
  - If the source data is in bags/units, calculate the approximate per kg rate.
  - Ensure the modalPrice, minPrice, and maxPrice reflect the price of exactly 1 kilogram of the produce.
  
  Current Date: ${new Date().toLocaleDateString()}
  
  For each crop: {{{crops}}}, find the Min, Max, and Modal prices. If specific local data for the district isn't available, use the nearest major hub.
  
  Output the data in a structured format suitable for Admin approval.`,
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
