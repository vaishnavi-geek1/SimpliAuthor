'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting quiz questions based on lesson content.
 *
 * - suggestQuizQuestions - A function that takes lesson content as input and returns suggested quiz questions.
 * - SuggestQuizQuestionsInput - The input type for the suggestQuizQuestions function.
 * - SuggestQuizQuestionsOutput - The return type for the suggestQuizQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestQuizQuestionsInputSchema = z.object({
  lessonContent: z
    .string()
    .describe('The content of the lesson for which to suggest quiz questions.'),
});
export type SuggestQuizQuestionsInput = z.infer<typeof SuggestQuizQuestionsInputSchema>;

const SuggestQuizQuestionsOutputSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string().describe('The quiz question.'),
        options: z.array(z.string()).describe('The multiple-choice options.'),
        answer: z.string().describe('The correct answer.'),
      })
    )
    .describe('An array of suggested quiz questions.'),
});
export type SuggestQuizQuestionsOutput = z.infer<typeof SuggestQuizQuestionsOutputSchema>;

export async function suggestQuizQuestions(
  input: SuggestQuizQuestionsInput
): Promise<SuggestQuizQuestionsOutput> {
  return suggestQuizQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestQuizQuestionsPrompt',
  input: {schema: SuggestQuizQuestionsInputSchema},
  output: {schema: SuggestQuizQuestionsOutputSchema},
  prompt: `You are an AI assistant designed to suggest multiple-choice quiz questions based on lesson content.

  Given the following lesson content, generate three multiple-choice quiz questions that assess comprehension of the material.
  Each question should have four answer options, with one correct answer.

  Lesson Content:
  {{lessonContent}}`,
});

const suggestQuizQuestionsFlow = ai.defineFlow(
  {
    name: 'suggestQuizQuestionsFlow',
    inputSchema: SuggestQuizQuestionsInputSchema,
    outputSchema: SuggestQuizQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
