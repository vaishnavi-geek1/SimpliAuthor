
'use server';
/**
 * @fileOverview A flow for generating a course outline from documents.
 *
 * - generateCourseOutline - A function that generates a course outline.
 * - GenerateCourseOutlineInput - The input type for the function.
 * - GenerateCourseOutlineOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'genkit';

const GenerateCourseOutlineInputSchema = z.object({
  fileDataUris: z.array(z.string()).describe("The document contents as an array of data URIs or public URLs. Each data URI must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  courseTitle: z.string().describe('The desired title for the course.'),
  courseDescription: z.string().optional().describe('A brief description of the course.'),
  courseAudience: z.string().optional().describe('A description of the target audience for the course.'),
  courseGoal: z.string().optional().describe('The primary learning objective or goal of the course.'),
  courseTone: z.string().optional().describe('The desired tone and style for the course content (e.g., formal, conversational, technical).'),
  courseType: z.string().optional().describe('The type of training the course is for (e.g., Product Training, Compliance, Onboarding).'),
  numberOfLessons: z.number().optional().describe('The desired number of lessons in the course.'),
});
export type GenerateCourseOutlineInput = z.infer<typeof GenerateCourseOutlineInputSchema>;

const GenerateCourseOutlineOutputSchema = z.object({
    title: z.string().describe('The final, generated title for the course.'),
    description: z.string().describe('A compelling, generated description for the course.'),
    lessons: z.array(z.object({
        title: z.string().describe('The title of the lesson.'),
        description: z.string().describe('A brief description of what the lesson will cover.'),
    })).describe('An array of lesson outlines that will be in the course.')
});
export type GenerateCourseOutlineOutput = z.infer<typeof GenerateCourseOutlineOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generateCourseOutlinePrompt',
  input: { schema: GenerateCourseOutlineInputSchema },
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are an expert instructional designer tasked with creating a course outline.
  
  Based on the provided documents and course parameters, generate a compelling course outline.
  The outline should consist of a main course title, a course description, and a series of lessons.
  Each lesson in the outline should have its own title and a brief one-sentence description.

  Your response MUST be a valid JSON object.
  
  {{#if courseAudience}}
  The target audience is: {{courseAudience}}.
  {{/if}}

  {{#if courseGoal}}
  The primary goal is: {{courseGoal}}.
  {{/if}}
  
  {{#if courseTone}}
  The desired tone is: {{courseTone}}.
  {{/if}}

  {{#if courseType}}
  This is a {{courseType}} course.
  {{/if}}

  {{#if numberOfLessons}}
  Please generate exactly {{numberOfLessons}} lessons.
  {{else}}
  Generate a suitable number of lessons based on the content provided.
  {{/if}}

  Documents:
  {{#each fileDataUris}}
  {{media url=this}}
  {{/each}}
  `,
});

const generateCourseOutlineFlow = ai.defineFlow(
  {
    name: 'generateCourseOutlineFlow',
    inputSchema: GenerateCourseOutlineInputSchema,
    outputSchema: GenerateCourseOutlineOutputSchema,
  },
  async (input) => {
    const response = await prompt(input);
    const jsonText = response.text.replace(/```json\n?/, '').replace(/```$/, '');
    const output = JSON.parse(jsonText);
    
    if (!output) {
      throw new Error('Failed to generate course outline.');
    }
    return output;
  }
);


export async function generateCourseOutline(input: GenerateCourseOutlineInput): Promise<GenerateCourseOutlineOutput> {
  return generateCourseOutlineFlow(input);
}
