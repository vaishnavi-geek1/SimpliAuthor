
'use server';
/**
 * @fileOverview A flow for generating a lesson from a document.
 *
 * - generateLessonFromDocument - A function that generates a lesson from a document.
 * - GenerateLessonFromDocumentInput - The input type for the generateLessonFromDocument function.
 * - GenerateLessonFromDocumentOutput - The return type for the generateLessonFromDocument function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { GeneratedLesson, Block, QuizQuestion } from '@/types/course';

const GenerateLessonFromDocumentInputSchema = z.object({
  fileDataUris: z.array(z.string()).describe("The document contents as an array of data URIs. Each must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type GenerateLessonFromDocumentInput = z.infer<typeof GenerateLessonFromDocumentInputSchema>;

const QuizQuestionSchema = z.object({
    id: z.string(),
    question: z.string(),
    options: z.array(z.string()),
    answer: z.string(),
});

const BlockSchema = z.object({
    type: z.enum(['title', 'text', 'image', 'video', 'quiz', 'summary']),
    content: z.any(), // keep as required
});

const GenerateLessonFromDocumentOutputSchema = z.object({
  title: z.string().describe('The generated title for the lesson.'),
  blocks: z.array(BlockSchema).describe('An array of content blocks for the lesson.'),
});
export type GenerateLessonFromDocumentOutput = z.infer<typeof GenerateLessonFromDocumentOutputSchema>;


export async function generateLessonFromDocument(input: GenerateLessonFromDocumentInput): Promise<GeneratedLesson> {
  const output = await generateLessonFromDocumentFlow(input);

  // Ensure every block has a 'content' property (even if empty string/object/array)
  const blocks = output.blocks.map(block => ({
    ...block,
    content: block.content !== undefined ? block.content : "",
  }));

  return {
    title: output.title,
    blocks,
  } as GeneratedLesson;
}

const prompt = ai.definePrompt({
  name: 'generateLessonFromDocumentPrompt',
  input: { schema: GenerateLessonFromDocumentInputSchema },
  output: { schema: GenerateLessonFromDocumentOutputSchema },
  prompt: `You are an expert instructional designer. Your task is to synthesize the provided documents into a single, cohesive, well-structured, and engaging lesson.

  Documents:
  {{#each fileDataUris}}
  {{media url=this}}
  {{/each}}
  
  Based on the combined content of all documents, please generate the following:
  1.  A concise and informative 'title' for the lesson that summarizes the overall topic.
  2.  A series of content 'blocks' to form the lesson structure. The blocks should be an array of objects.
  
  You should create a variety of block types to make the lesson engaging. The available block types are 'title', 'text', 'summary', and 'quiz'.
  
  - For 'text' blocks, break down the main content into digestible paragraphs.
  - For the 'title' block, use the main lesson title you generated.
  - For 'summary' blocks, create a concise summary of the key takeaways from the lesson.
  - For 'quiz' blocks, create one or more multiple-choice questions to test understanding. Each quiz block should contain an array of question objects, each with a 'question', an array of 'options', and the correct 'answer'. Make sure there are 4 options for each question.
  
  Your response must be a valid JSON object matching the specified output schema.
  Do not include image or video blocks.
  `,
});

const generateLessonFromDocumentFlow = ai.defineFlow(
  {
    name: 'generateLessonFromDocumentFlow',
    inputSchema: GenerateLessonFromDocumentInputSchema,
    outputSchema: GenerateLessonFromDocumentOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate lesson from document.');
    }
    // Ensure quiz questions have IDs
    output.blocks.forEach(block => {
        if (block.type === 'quiz' && Array.isArray(block.content)) {
            block.content = block.content.map((q: Partial<QuizQuestion>, index: number) => ({
                ...q,
                id: `q${Date.now()}${index}`
            }));
        }
    });

    return output;
  }
);
