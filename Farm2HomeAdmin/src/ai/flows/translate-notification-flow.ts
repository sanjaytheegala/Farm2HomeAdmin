
'use server';
/**
 * @fileOverview AI Flow for translating notifications into regional Indian languages.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TranslationInputSchema = z.object({
  message: z.string(),
  targetLanguage: z.enum(['Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Hindi', 'Marathi', 'English']),
});

const TranslationOutputSchema = z.object({
  translatedMessage: z.string(),
});

export type TranslationInput = z.infer<typeof TranslationInputSchema>;
export type TranslationOutput = z.infer<typeof TranslationOutputSchema>;

const prompt = ai.definePrompt({
  name: 'translateNotificationPrompt',
  input: { schema: TranslationInputSchema },
  output: { schema: TranslationOutputSchema },
  prompt: `Translate the following agricultural notification into {{{targetLanguage}}}.
  
  Ensure the tone is professional yet clear for farmers. Use common agricultural terminology appropriate for the region.
  
  Message: "{{{message}}}"`,
});

export const translateNotification = ai.defineFlow(
  {
    name: 'translateNotificationFlow',
    inputSchema: TranslationInputSchema,
    outputSchema: TranslationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
