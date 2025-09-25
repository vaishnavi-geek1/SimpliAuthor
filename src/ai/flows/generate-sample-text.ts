'use server';

/**
 * @fileOverview A flow for generating sample text using a large language model.
 *
 * - generateSampleText - A function that generates sample text based on a user prompt.
 * - GenerateSampleTextInput - The input type for the generateSampleText function.
 * - GenerateSampleTextOutput - The return type for the generateSampleText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSampleTextInputSchema = z.object({
  prompt: z.string().describe('The prompt to use for generating the sample text.'),
  wordCount: z.number().optional().describe('The desired number of words for the generated text.'),
});
export type GenerateSampleTextInput = z.infer<typeof GenerateSampleTextInputSchema>;

const GenerateSampleTextOutputSchema = z.object({
  text: z.string().describe('The generated sample text.'),
});
export type GenerateSampleTextOutput = z.infer<typeof GenerateSampleTextOutputSchema>;

export async function generateSampleText(input: GenerateSampleTextInput): Promise<GenerateSampleTextOutput> {
  return generateSampleTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSampleTextPrompt',
  input: {schema: GenerateSampleTextInputSchema},
  output: {schema: GenerateSampleTextOutputSchema},
  prompt: `You are a helpful assistant that generates sample text based on the user's prompt.

  Prompt: {{{prompt}}}
  {{#if wordCount}}
  Please generate a response that is approximately {{wordCount}} words long.
  {{/if}}`,
});

const generateSampleTextFlow = ai.defineFlow(
  {
    name: 'generateSampleTextFlow',
    inputSchema: GenerateSampleTextInputSchema,
    outputSchema: GenerateSampleTextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
