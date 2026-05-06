import { lazy, ComponentType } from "react";
import { BlockType, Lesson, Block } from "@/types/course";

export interface BlockEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  showErrors?: boolean;
  lesson?: Lesson;
  onLessonUpdate?: (updatedLesson: Lesson) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  onOpenImageLibrary?: (target?: any) => void;
  onOpenVideoLibrary?: (target?: any) => void;
  onOpenAudioLibrary?: (target?: any) => void;
  renderImageEditor?: (opts: any) => React.ReactNode;
  renderVideoEditor?: (opts: any) => React.ReactNode;
  // Shared AI state props for blocks that need them (managed by parent BlockEditor)
  isLoading?: boolean;
  aiPrompt?: string;
  onAiPromptChange?: (v: string) => void;
  onGenerateAiVideo?: () => void;
  isLessonTemplate?: boolean;
  moduleLessons?: any[];
}

export type BlockEditorComponent = ComponentType<BlockEditorProps>;

export const BLOCK_EDITORS: Record<string, BlockEditorComponent> = {
  TITLE: lazy(() => import("./title/TitleEditor") as Promise<{ default: BlockEditorComponent }>),
  TEXT: lazy(() => import("./text/TextEditor") as Promise<{ default: BlockEditorComponent }>),
  SUBHEADING_ONLY: lazy(() => import("./heading/HeadingEditor") as Promise<{ default: BlockEditorComponent }>),
  TEXT_WITH_SUBHEADING: lazy(() => import("./heading/HeadingEditor") as Promise<{ default: BlockEditorComponent }>),
  HEADING_ONLY: lazy(() => import("./heading/HeadingEditor") as Promise<{ default: BlockEditorComponent }>),
  HEADING_TEXT: lazy(() => import("./heading/HeadingEditor") as Promise<{ default: BlockEditorComponent }>),
  QUOTE: lazy(() => import("./quote/QuoteEditor") as Promise<{ default: BlockEditorComponent }>),
  QUOTE_LARGE_TEXT: lazy(() => import("./quote/QuoteEditor") as Promise<{ default: BlockEditorComponent }>),
  QUOTE_BOXED: lazy(() => import("./quote/QuoteEditor") as Promise<{ default: BlockEditorComponent }>),
  QUOTE_WITH_IMAGE: lazy(() => import("./quote/QuoteWithBgImageEditor") as Promise<{ default: BlockEditorComponent }>),
  QUOTE_CAROUSEL: lazy(() => import("./quote-carousel/QuoteCarouselEditor") as Promise<{ default: BlockEditorComponent }>),
  TWO_COLUMN_TEXT: lazy(() => import("./column/ColumnTextEditor") as Promise<{ default: BlockEditorComponent }>),
  THREE_COLUMN_TEXT: lazy(() => import("./column/ColumnTextEditor") as Promise<{ default: BlockEditorComponent }>),
  SUMMARY: lazy(() => import("./summary/SummaryEditor") as Promise<{ default: BlockEditorComponent }>),
  VIDEO: lazy(() => import("./video/VideoEditor") as Promise<{ default: BlockEditorComponent }>),
  IMAGE: lazy(() => import("./image/ImageBlockEditor") as Promise<{ default: BlockEditorComponent }>),
  AUDIO_PLAYER: lazy(() => import("./audio/AudioBlockEditor") as Promise<{ default: BlockEditorComponent }>),
  TABLE: lazy(() => import("./table/TableBlockEditor") as Promise<{ default: BlockEditorComponent }>),
  BULLETED_LIST: lazy(() => import("./list/ListEditor") as Promise<{ default: BlockEditorComponent }>),
  CHECKBOX_LIST: lazy(() => import("./list/ListEditor") as Promise<{ default: BlockEditorComponent }>),
  NUMBERED_LIST: lazy(() => import("./list/ListEditor") as Promise<{ default: BlockEditorComponent }>),
  QUIZ: lazy(() => import("./quiz/QuizEditor") as Promise<{ default: BlockEditorComponent }>),
  TIMELINE_VIEW: lazy(() => import("./timeline/TimelineEditor") as Promise<{ default: BlockEditorComponent }>),
  PROCESS: lazy(() => import("./process/ProcessEditor") as Promise<{ default: BlockEditorComponent }>),
  ACCORDION: lazy(() => import("./accordion/AccordionEditor") as Promise<{ default: BlockEditorComponent }>),
  FLASH_CARDS_GRID: lazy(() => import("./flash_cards_grid/FlashCardsGridEditor") as Promise<{ default: BlockEditorComponent }>),
  FLASH_CARDS_STACK: lazy(() => import("./flash_cards_stack/FlashCardsStackEditor") as Promise<{ default: BlockEditorComponent }>),
  IMAGE_CAROUSEL: lazy(() => import("./image-carousel/ImageCarouselEditor") as Promise<{ default: BlockEditorComponent }>),
  TAB: lazy(() => import("./tab/TabEditor") as Promise<{ default: BlockEditorComponent }>),
  BAR_CHART: lazy(() => import("./chart/ChartEditor") as Promise<{ default: BlockEditorComponent }>),
  TREND_CHAT: lazy(() => import("./chart/ChartEditor") as Promise<{ default: BlockEditorComponent }>),
  DISTRIBUTION_CHAT: lazy(() => import("./chart/ChartEditor") as Promise<{ default: BlockEditorComponent }>),
  ANNOUNCEMENT: lazy(() => import("./announcement/AnnouncementEditor") as Promise<{ default: BlockEditorComponent }>),
  ANNOUNCEMENT_NOTE: lazy(() => import("./callout/CalloutNoteEditor") as Promise<{ default: BlockEditorComponent }>),
  NOTE: lazy(() => import("./callout/CalloutNoteEditor") as Promise<{ default: BlockEditorComponent }>),
  BANNER_IMAGE: lazy(() => import("./banner-image/BannerImageEditor") as Promise<{ default: BlockEditorComponent }>),
  INTERACTIVE_IMAGE: lazy(() => import("./interactive-image/InteractiveImageEditor") as Promise<{ default: BlockEditorComponent }>),
  CODE_EXAMPLE: lazy(() => import("./media/CodeExampleEditor") as Promise<{ default: BlockEditorComponent }>),
  RESOURCE_FILE: lazy(() => import("./media/AttachmentEditor") as Promise<{ default: BlockEditorComponent }>),
  ACTION_BUTTON: lazy(() => import("./interactive/ActionButtonEditor") as Promise<{ default: BlockEditorComponent }>),
  ACTION_BUTTON_GROUP: lazy(() => import("./interactive/ButtonStackEditor") as Promise<{ default: BlockEditorComponent }>),
  SORT_AND_LEARN: lazy(() => import("./practice/SortAndLearnEditor") as Promise<{ default: BlockEditorComponent }>),
  EMBED: lazy(() => import("./interactive/EmbedBlockEditor") as Promise<{ default: BlockEditorComponent }>),
  SCENARIO: lazy(() => import("./scenario/ScenarioEditor") as Promise<{ default: BlockEditorComponent }>),
};
