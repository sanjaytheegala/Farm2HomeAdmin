
'use server';
/**
 * @fileOverview AI Flow for fetching live market prices for specific crops and regions.
 * STRICT REQUIREMENT: Provides prices per 1KG. Handles unit conversion from Quintals (100kg).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MarketPriceInputSchema = z.object({
  state: z.string(),
  district: z.string(),
  crops: z.array(z.string()).optional(),
});

const PriceDataSchema = z.object({
  crop_name: z.string(),
  category: z.string().describe('Cereals, Pulses, Vegetables, Spices, Fruits, etc.'),
  min_price_per_kg: z.number().describe('Minimum price per 1kg (Converted from quintal if necessary)'),
  max_price_per_kg: z.number().describe('Maximum price per 1kg (Converted from quintal if necessary)'),
  modal_price_per_kg: z.number().describe('The most common price currently occurring per 1kg'),
  sourceMarket: z.string().describe('The specific market yard where this data comes from'),
  reasoning: z.string().describe('Brief explanation of why this source was prioritized'),
});

const MarketPriceOutputSchema = z.object({
  prices: z.array(PriceDataSchema),
  lastUpdated: z.string(),
});

export type MarketPriceInput = z.infer<typeof MarketPriceInputSchema>;
export type MarketPriceOutput = z.infer<typeof MarketPriceOutputSchema>;

const ALL_CROPS = [
  'Rice', 'Wheat', 'Maize', 'Jowar', 'Bajra', 'Ragi', 'Barley',
  'Red Gram (Tur)', 'Bengal Gram (Chana)', 'Green Gram (Moong)', 'Black Gram (Urad)', 'Lentil (Masoor)',
  'Tomato', 'Onion', 'Potato', 'Brinjal', 'Cabbage', 'Cauliflower', 'Ladies Finger (Okra)',
  'Chilli', 'Turmeric', 'Ginger', 'Garlic', 'Cardamom', 'Pepper', 'Clove',
  'Mango', 'Banana', 'Papaya', 'Lemon', 'Orange', 'Pomegranate', 'Guava',
  'Cotton', 'Sugarcane', 'Groundnut', 'Soybean', 'Sunflower', 'Sesamum', 'Mustard', 'Tobacco'
];

const prompt = ai.definePrompt({
  name: 'fetchMarketPricesPrompt',
  input: { schema: MarketPriceInputSchema },
  output: { schema: MarketPriceOutputSchema },
  prompt: `You are a real-time agricultural market analyst.
  
  Fetch and summarize "Today's Live Market Prices" for the agricultural produce in the state of {{{state}}} (District: {{{district}}}).
  
  TARGET CROPS (Sample from 41 types): {{{crops}}}
  
  CRITICAL PRIORITY SOURCES:
  - If "Chilli" is requested, you MUST check the Guntur Market Yard prices first.
  - If "Turmeric" is requested, check Nizamabad (Telangana) and Erode (Tamil Nadu) markets.
  - If "Tomato" is requested, check Madanapalle (Andhra Pradesh) and Kolar (Karnataka) markets.
  
  UNIT CONVERSION REQUIREMENT (MANDATORY):
  - You MUST provide all prices in "Price per 1kg" format.
  - If the source data is in Quintals (100kg), divide the value by 100.
  - Example: If Rice is 5000 per Quintal, return 50.
  - All numerical values in min_price_per_kg, max_price_per_kg, and modal_price_per_kg MUST be per single KG.
  
  Current Date: ${new Date().toLocaleDateString()}
  
  For each crop, find the Min, Max, and Modal prices. If specific local data for the district isn't available, use the nearest major hub or regional average.
  
  Output the data in a structured JSON format.`,
});

export const fetchMarketPrices = ai.defineFlow(
  {
    name: 'fetchMarketPricesFlow',
    inputSchema: MarketPriceInputSchema,
    outputSchema: MarketPriceOutputSchema,
  },
  async (input) => {
    const cropsToSearch = input.crops && input.crops.length > 0 ? input.crops : ALL_CROPS.slice(0, 15); // Default to a batch to avoid timeouts
    const { output } = await prompt({ ...input, crops: cropsToSearch });
    return output!;
  }
);
