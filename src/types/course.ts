

export type BlockType =
  | 'title'
  | 'text'
  | 'image'
  | 'video'
  | 'quiz'
  | 'summary'
  | 'heading-text'
  | 'heading-only'
  | 'quote'
  | 'quote-large-text'
  | 'quote-boxed'
  | 'quote-carousel'
  | 'subheading'
  | 'subheading-with-paragraph'
  | 'paragraph-with-subheading'
  | 'quote-bg-image'
  | 'QUOTE_WITH_IMAGE'
  | 'table'
  | 'four-column-image'
  | 'image-carousel'
  | 'two-column-text'
  | 'three-column-text'
  | 'two-column-image'
  | 'three-column-image'
  | 'image-text-bottom'
  | 'text-image-bottom'
  | 'image-text-right'
  | 'text-image-left'
  | 'two-column-video'
  | 'three-column-video'
  | 'video-text-bottom'
  | 'text-video-bottom'
  | 'video-text-right'
  | 'text-video-left'
  | 'quiz-single-choice'
  | 'quiz-multiple-choice'
  | 'quiz-true-false'
  | 'quiz-fill-in-the-blanks'
  | 'quiz-drag-and-drop'
  | 'flash_cards_grid'
  | 'flash_cards_stack'
  | 'accordion'
  | 'tabs'
  | 'bar-chart'
  | 'line-chart'
  | 'pie-chart'
  | 'BAR_CHART'
  | 'LINE_CHART'
  | 'PIE_CHART'
  | 'BULLETED_LIST'
  | 'CHECKBOX_LIST'
  | 'NUMBERED_LIST'
  | 'list'
  | 'bulleted-list'
  | 'checkbox-list'
  | 'number-list'
  | 'timeline'
  | 'process'
  | 'announcement'
  | 'ANNOUNCEMENT'
  | 'callout-note'
  | 'NOTE'
  | 'section-break'
  | 'step-marker'
  | 'spacing'
  | 'checkpoint'
  | 'labeled-graphics'
  | 'LABELED_GRAPHIC'
  | 'LABELED_GRAPHICS'
  | 'BANNER_IMAGE'
  | 'PARAGRAPH_WITH_SUBHEADING'
  | 'SUBHEADING';

export type QuizQuestionType = 'single-choice' | 'multiple-choice' | 'true-false' | 'fill-in-the-blanks' | 'drag-and-drop';

export interface QuizQuestion {
  id: string;
  quizType: QuizQuestionType;
  question: string;
  options?: string[];
  answer: string | string[]; // string for single-choice, true-false, fill-in; array for multiple-choice

  // Drag and drop specific fields
  targetItems?: { id: string; label: string; acceptsItemIds?: string[] }[];
  draggableItems?: { id: string; label: string; content?: string }[];
  answerMappings?: { targetId: string; itemId: string }[];
}

export interface Block {
  id: string;
  type: BlockType;
  content: any;
  moduleId?: string;
  contentJson?: any; // Add this to associate with a module for AI context
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  blocks: Block[];
  orderIndex: number;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  lessons: Pick<Lesson, 'id' | 'title'>[];
  orderIndex: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  modules: Pick<Module, 'id' | 'title'>[];
  status: 'active' | 'archived';
  tenantId?: string; // Link course to a tenant
  profileImage?: string; // URL for the course's profile image
  language: string; // Add language property
  createdAt: string;
  updatedAt: string;
  createdBy: string; // For simplicity, stores the user's name
  updatedBy: string; // Who last updated the course
}

export interface FileAsset {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string; // data URL for the file content
  uploadedAt: string;
  tenantId?: string;
  tags?: string[];
  updatedAt?: string;
  createdAt?: string;
}


export interface TemplateModule {
  title: string;
  lessons: {
    title: string;
    blocks: Omit<Block, 'id'>[];
  }[];
}

export interface Template {
  id: string;
  name: string;
  description: string;
  type: 'lesson' | 'course'; // To distinguish between single lesson templates and full course templates
  // For 'lesson' type
  blocks?: Omit<Block, 'id'>[];
  // For 'course' type
  modules?: TemplateModule[];
  blockCount?: number;
}

export type UserRole = 'SUPER_ADMIN' | 'TENANT' | 'AUTHOR' | 'BILLING_ADMIN' | 'CO_ADMIN';

export interface GeneratedLesson {
  title: string;
  blocks: Omit<Block, 'id' | 'moduleId'>[];
}

export interface Contact {
  name: string;
  email: string;
  phone?: string;
}

export interface Tenant {
  id: string;
  name: string;
  status: 'active' | 'pending';
  billingPlan: 'free' | 'trial';
  subdomain?: string;
  address?: string;
  zipCode?: string;
  website?: string;
  primaryContact: Contact;
  secondaryContact: Contact;
}

export interface User {
  id: string;
  tenantId?: string; // Optional: Super admins won't have a tenantId
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'Author' | 'Admin';
  status: 'Active' | 'Suspended';
  password?: string;
  avatar?: string;
  subscriptionPlan?: string;
}

