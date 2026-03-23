
'use server';
/**
 * @fileOverview AI Flow for summarizing user complaints and determining priority.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ComplaintSummarizationInputSchema = z.object({
  complaints: z.array(z.object({
    subject: z.string(),
    description: z.string(),
  })),
});

const PriorityIssueSchema = z.object({
  subject: z.string(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']),
  summary: z.string(),
  action_recommended: z.string(),
});

const ComplaintSummarizationOutputSchema = z.object({
  overall_summary: z.string().describe('A high-level overview of recurring issues'),
  priority_issues: z.array(PriorityIssueSchema),
});

export type ComplaintSummarizationInput = z.infer<typeof ComplaintSummarizationInputSchema>;
export type ComplaintSummarizationOutput = z.infer<typeof ComplaintSummarizationOutputSchema>;

const prompt = ai.definePrompt({
  name: 'summarizeComplaintsPrompt',
  input: { schema: ComplaintSummarizationInputSchema },
  output: { schema: ComplaintSummarizationOutputSchema },
  prompt: `You are a customer success operations manager for an agricultural platform.
  
  TASK: Analyze the following user complaints.
  1. Identify recurring themes and provide an overall summary.
  2. For each complaint, determine its priority (Critical, High, Medium, Low) based on the impact on the farmer's livelihood or consumer's order safety.
  3. Suggest a clear action for the Admin for each priority issue.
  
  Complaints:
  {{#each complaints}}
  - Subject: {{{subject}}} | Description: {{{description}}}
  {{/each}}`,
});

export const summarizeComplaints = ai.defineFlow(
  {
    name: 'summarizeComplaintsFlow',
    inputSchema: ComplaintSummarizationInputSchema,
    outputSchema: ComplaintSummarizationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
