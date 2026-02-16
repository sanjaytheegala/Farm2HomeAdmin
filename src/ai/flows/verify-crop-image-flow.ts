
'use server';
/**
 * @fileOverview AI Flow for verifying if an uploaded image contains valid agricultural crops/plants.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const VerifyCropInputSchema = z.object({
  photoDataUri: z.string().describe("Data URI of the uploaded image"),
});

const VerifyCropOutputSchema = z.object({
  isValid: z.boolean().describe('True if the image is a valid crop or agricultural produce'),
  cropName: z.string().optional().describe('Identified crop name if valid'),
  reason: z.string().describe('Explanation for validation or rejection'),
});

export type VerifyCropInput = z.infer<typeof VerifyCropInputSchema>;
export type VerifyCropOutput = z.infer<typeof VerifyCropOutputSchema>;

const prompt = ai.definePrompt({
  name: 'verifyCropImagePrompt',
  input: { schema: VerifyCropInputSchema },
  output: { schema: VerifyCropOutputSchema },
  prompt: `You are an automated agricultural quality inspector.
  
  Analyze the provided image: {{media url=photoDataUri}}
  
  DETERMINE:
  1. Is this a photo of a crop, plant, or agricultural produce?
  2. Reject if the image is primarily of people, vehicles, indoor household items, blank screens, or irrelevant clutter.
  
  Return isValid = true only if it is clearly agricultural. Provide a short reason for your decision.`,
});

export const verifyCropImage = ai.defineFlow(
  {
    name: 'verifyCropImageFlow',
    inputSchema: VerifyCropInputSchema,
    outputSchema: VerifyCropOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
