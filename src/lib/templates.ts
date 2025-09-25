
import type { Template, QuizQuestion } from '@/types/course';

const defaultQuizQuestion: QuizQuestion = {
  id: 'q1',
  questionType: 'single-choice',
  question: 'What is the main topic?',
  options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
  answer: 'Option 1'
};

const videoFirstQuiz: QuizQuestion = {
  id: 'q1',
  questionType: 'single-choice',
  question: 'What was the video about?',
  options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
  answer: 'Option 1'
};

const quizDrivenQuiz1: QuizQuestion = {
  id: 'q1',
  questionType: 'single-choice',
  question: 'First question about the topic.',
  options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
  answer: 'Option 1'
};

const quizDrivenQuiz2: QuizQuestion = {
  id: 'q2',
  questionType: 'single-choice',
  question: 'Second question, digging deeper.',
  options: ['Option A', 'Option B', 'Option C', 'Option D'],
  answer: 'Option A'
};


export const initialTemplates: Template[] = [
  {
    id: 'template-standard',
    name: 'Standard Lesson',
    description: 'A classic lesson with text, an image, and a quiz.',
    type: 'lesson',
    blocks: [
      { type: 'title', content: 'Lesson Title' },
      { type: 'text', content: 'Start your lesson content here. Explain the key concepts.' },
      { type: 'image', content: { url: 'https://picsum.photos/seed/1/1200/600', alt: 'Placeholder image' } },
      { type: 'video', content: { url: '' } },
      { type: 'quiz', content: [defaultQuizQuestion] },
      { type: 'summary', content: { summary: 'Summarize the key takeaways from the lesson.' } },
    ],
  },
  {
    id: 'template-video',
    name: 'Video-First Lesson',
    description: 'Lead with a video, followed by supporting text and a quiz.',
    type: 'lesson',
    blocks: [
      { type: 'title', content: 'Video Lesson Title' },
      { type: 'video', content: { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' } },
      { type: 'text', content: 'Provide some context or a transcript for the video.' },
      { type: 'quiz', content: [videoFirstQuiz] },
      { type: 'summary', content: { summary: 'Briefly recap the video content and its importance.' } },
    ],
  },
  {
    id: 'template-quiz',
    name: 'Quiz-Driven Lesson',
    description: 'A lesson focused on assessment with multiple quiz sections.',
    type: 'lesson',
    blocks: [
      { type: 'title', content: 'Quiz Challenge' },
      { type: 'summary', content: { summary: 'A quick summary of the topic before the assessment begins.' } },
      { type: 'quiz', content: [quizDrivenQuiz1] },
      { type: 'quiz', content: [quizDrivenQuiz2] },
      { type: 'text', content: 'Provide feedback or further explanation based on quiz performance.' },
    ],
  },
];
