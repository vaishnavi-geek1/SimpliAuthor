

export type BlockType =
  | 'TITLE'
  | 'TEXT'
  | 'IMAGE'
  | 'VIDEO'
  | 'AUDIO'
  | 'AUDIO_PLAYER'
  | 'QUIZ'
  | 'SUMMARY'
  | 'CODE'
  | 'DRAG_AND_DROP'
  | 'FLASH_CARDS'
  | 'FLASH_CARDS_GRID'
  | 'FLASH_CARDS_STACK'
  | 'INTERACTIVE_IMAGE'
  | 'TAB'
  | 'ACCORDION'
  | 'TIMELINE_VIEW'
  | 'STEP_FLOW'
  | 'HEADING_TEXT'
  | 'HEADING_ONLY'
  | 'QUOTE'
  | 'QUOTE_LARGE_TEXT'
  | 'QUOTE_BOXED'
  | 'TWO_COLUMN_TEXT'
  | 'THREE_COLUMN_TEXT'
  | 'TWO_COLUMN_IMAGE'
  | 'THREE_COLUMN_IMAGE'
  | 'IMAGE_GRID'
  | 'IMAGE_TEXT_BOTTOM'
  | 'TEXT_IMAGE_BOTTOM'
  | 'IMAGE_TEXT_RIGHT'
  | 'TEXT_IMAGE_LEFT'
  | 'TWO_COLUMN_VIDEO'
  | 'THREE_COLUMN_VIDEO'
  | 'VIDEO_TEXT_BOTTOM'
  | 'TEXT_VIDEO_BOTTOM'
  | 'VIDEO_TEXT_RIGHT'
  | 'TEXT_VIDEO_LEFT'
  | 'QUOTE_CAROUSEL'
  | 'IMAGE_CAROUSEL'
  | 'BAR_CHART'
  | 'LINE_CHART'
  | 'PIE_CHART'
  | 'TREND_CHAT'
  | 'DISTRIBUTION_CHAT'
  | 'BANNER_IMAGE'
  | 'BULLETED_LIST'
  | 'NUMBERED_LIST'
  | 'CHECKBOX_LIST'
  | 'RESOURCE_FILE'
  | 'TEXT_WITH_SUBHEADING'
  | 'SUBHEADING_ONLY'
  | 'QUOTE_WITH_IMAGE'
  | 'SECTION_BREAK'
  | 'STEP_MARKER'
  | 'SPACING'
  | 'CHECKPOINT'
  | 'ANNOUNCEMENT'
  | 'ANNOUNCEMENT_NOTE'
  | 'ACTION_BUTTON'
  | 'ACTION_BUTTON_GROUP'
  | 'CODE_EXAMPLE'
  | 'SORT_AND_LEARN'
  | 'TABLE'
  | 'TIMELINE'
  | 'EMBED'
  | 'SCENARIO'
  // Legacy types
  | 'title'
  | 'text'
  | 'image'
  | 'video'
  | 'audio'
  | 'quiz'
  | 'summary'
  | 'heading-text'
  | 'heading-only'
  | 'subheading'
  | 'paragraph-with-subheading'
  | 'subheading-with-paragraph'
  | 'quote'
  | 'quote-large-text'
  | 'quote-boxed'
  | 'quote-carousel'
  | 'quote-bg-image'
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
  | 'timeline'
  | 'bulleted-list'
  | 'checkbox-list'
  | 'number-list'
  | 'announcement'
  | 'callout-note'
  | 'section-break'
  | 'step-marker'
  | 'spacing'
  | 'checkpoint'
  | 'interactive-image'
  | 'scenario';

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

export interface SortAndLearnCard {
  id: string;
  text: string;
  groupId: string; // The correct group this card belongs to
  orderIndex: number;
}

export interface SortAndLearnGroup {
  id: string;
  title: string;
  orderIndex: number;
}

export interface SortAndLearnContent {
  groups: SortAndLearnGroup[];
  cards: SortAndLearnCard[];
}

export interface ActionButton {
  buttonText: string;
  supportingText: string;
  actionType: 'NAVIGATE_LESSON' | 'WEB_LINK' | 'INTERNAL_LINK' | 'EMAIL' | 'EXIT_COURSE';
  destination: string;
  orderIndex: number;
}

export interface ActionButtonStackContent {
  buttons: ActionButton[];
}

export interface AttachmentContent {
  fileId: string;
  name?: string; // We'll keep 'name' for display but also store the others
  originalFilename?: string;
  fileSize?: number;
  contentType?: string;
  displayName?: string;
  description?: string;
  allowDownload?: boolean;
}

export interface CodeExampleContent {
  code: string;
  language?: string;
  supportingText?: string;
}

export interface EmbedContent {
  originalUrl: string;
  embedUrl: string;
  input?: string;
  title?: string;
  description?: string;
  thumbnail?: string;
  provider?: string;
  providerUrl?: string;
  favicon?: string;
  showMetaData?: boolean;
  resolvedBy?: 'OEMBED' | 'OPEN_GRAPH' | 'RAW_IFRAME';
}

export interface Block {
  id: string;
  type: BlockType;
  content: any;
  moduleId?: string;
  serverId?: string;
  contentJson?: any; // Add this to associate with a module for AI context
  config?: any;
  style?: any;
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
  description?: string;
  type: 'lesson' | 'course'; // To distinguish between single lesson templates and full course templates
  // For 'lesson' type
  blocks?: Omit<Block, 'id'>[];
  // For 'course' type
  modules?: TemplateModule[];
  blockCount?: number;
  createdAt?: string;
  updatedAt?: string;
  createdByUserId?: string;
  createdByName?: string;
  authorId?: string;
  language?: string;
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


export interface AvailableLesson {
  id: string;
  title: string;
  moduleTitle?: string;
}
