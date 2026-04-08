
'use server';
/**
 * @fileOverview AI Flow for generating business insights and predictions from sales and farmer data.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyticsInputSchema = z.object({
  salesData: z.array(z.any()),
  farmerData: z.array(z.any()),
  currentTrends: z.string().optional(),
});

const AnalyticsOutputSchema = z.object({
  summary: z.string().describe('Overall performance summary'),
  topCrop: z.string().describe('The best performing crop based on volume/sales'),
  prediction: z.string().describe('Market trend prediction for the next 7 days'),
  recommendation: z.string().describe('Actionable advice for the Admin'),
});

export type AnalyticsInput = z.infer<typeof AnalyticsInputSchema>;
export type AnalyticsOutput = z.infer<typeof AnalyticsOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generateAnalyticsPrompt',
  input: { schema: AnalyticsInputSchema },
  output: { schema: AnalyticsOutputSchema },
  prompt: `You are a strategic business consultant for an agricultural platform.
  
  Review the following platform data:
  
  Sales Records: {{{salesData}}}
  Farmer Demographics: {{{farmerData}}}
  
  TASK:
  1. Identify which crop is currently performing best (highest sales/volume).
  2. Predict market trends for the NEXT WEEK based on historical data and general agricultural seasonality.
  3. Provide a clear summary and a recommendation to help the Admin optimize logistics and pricing.`,
});

export const generateAnalytics = ai.defineFlow(
  {
    name: 'generateAnalyticsFlow',
    inputSchema: AnalyticsInputSchema,
    outputSchema: AnalyticsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
