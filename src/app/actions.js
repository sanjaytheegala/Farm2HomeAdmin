'use server';

import { generateAnalytics } from '@/ai/flows/business-analytics-flow';

export async function generateAnalyticsAction(salesData, farmerData) {
  try {
    const result = await generateAnalytics({ salesData, farmerData });
    return result;
  } catch (error) {
    console.error('Failed to generate Genkit analytics:', error?.message || error);
    throw new Error(`Failed to generate insights: ${error?.message || 'Unknown error. Check AI setup.'}`);
  }
}