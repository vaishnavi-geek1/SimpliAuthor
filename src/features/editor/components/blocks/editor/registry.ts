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
  renderImageEditor?: (opts: any) => React.ReactNode;
  renderVideoEditor?: (opts: any) => React.ReactNode;
  // Shared AI state props for blocks that need them (managed by parent BlockEditor)
  isLoading?: boolean;
  aiPrompt?: string;
  onAiPromptChange?: (v: string) => void;
  onGenerateAiVideo?: () => void;
}

export type BlockEditorComponent = ComponentType<BlockEditorProps>;

export const BLOCK_EDITORS: Record<string, BlockEditorComponent> = {
  title: lazy(() => import("./title/TitleEditor") as Promise<{ default: BlockEditorComponent }>),
  text: lazy(() => import("./text/TextEditor") as Promise<{ default: BlockEditorComponent }>),
  subheading: lazy(() => import("./heading/HeadingEditor") as Promise<{ default: BlockEditorComponent }>),
  "subheading-with-paragraph": lazy(() => import("./heading/HeadingEditor") as Promise<{ default: BlockEditorComponent }>),
  "heading-only": lazy(() => import("./heading/HeadingEditor") as Promise<{ default: BlockEditorComponent }>),
  "heading-text": lazy(() => import("./heading/HeadingEditor") as Promise<{ default: BlockEditorComponent }>),
  quote: lazy(() => import("./quote/QuoteEditor") as Promise<{ default: BlockEditorComponent }>),
  "quote-large-text": lazy(() => import("./quote/QuoteEditor") as Promise<{ default: BlockEditorComponent }>),
  "quote-boxed": lazy(() => import("./quote/QuoteEditor") as Promise<{ default: BlockEditorComponent }>),
  "quote-bg-image": lazy(() => import("./quote/QuoteWithBgImageEditor") as Promise<{ default: BlockEditorComponent }>),
  "quote-carousel": lazy(() => import("./quote-carousel/QuoteCarouselEditor") as Promise<{ default: BlockEditorComponent }>),
  "two-column-text": lazy(() => import("./column/ColumnTextEditor") as Promise<{ default: BlockEditorComponent }>),
  "three-column-text": lazy(() => import("./column/ColumnTextEditor") as Promise<{ default: BlockEditorComponent }>),
  summary: lazy(() => import("./summary/SummaryEditor") as Promise<{ default: BlockEditorComponent }>),
  video: lazy(() => import("./video/VideoEditor") as Promise<{ default: BlockEditorComponent }>),
  image: lazy(() => import("./image/ImageBlockEditor") as Promise<{ default: BlockEditorComponent }>),
  table: lazy(() => import("./table/TableBlockEditor") as Promise<{ default: BlockEditorComponent }>),
  list: lazy(() => import("./list/ListEditor") as Promise<{ default: BlockEditorComponent }>),
  BULLETED_LIST: lazy(() => import("./list/ListEditor") as Promise<{ default: BlockEditorComponent }>),
  CHECKBOX_LIST: lazy(() => import("./list/ListEditor") as Promise<{ default: BlockEditorComponent }>),
  NUMBERED_LIST: lazy(() => import("./list/ListEditor") as Promise<{ default: BlockEditorComponent }>),
  "bulleted-list": lazy(() => import("./list/ListEditor") as Promise<{ default: BlockEditorComponent }>),
  "checkbox-list": lazy(() => import("./list/ListEditor") as Promise<{ default: BlockEditorComponent }>),
  "number-list": lazy(() => import("./list/ListEditor") as Promise<{ default: BlockEditorComponent }>),
  quiz: lazy(() => import("./quiz/QuizEditor") as Promise<{ default: BlockEditorComponent }>),
  timeline: lazy(() => import("./timeline/TimelineEditor") as Promise<{ default: BlockEditorComponent }>),
  process: lazy(() => import("./process/ProcessEditor") as Promise<{ default: BlockEditorComponent }>),
  accordion: lazy(() => import("./accordion/AccordionEditor") as Promise<{ default: BlockEditorComponent }>),
  flash_cards_grid: lazy(() => import("./flash_cards_grid/FlashCardsGridEditor") as Promise<{ default: BlockEditorComponent }>),
  flash_cards_stack: lazy(() => import("./flash_cards_stack/FlashCardsStackEditor") as Promise<{ default: BlockEditorComponent }>),
  "image-carousel": lazy(() => import("./image-carousel/ImageCarouselEditor") as Promise<{ default: BlockEditorComponent }>),
  tabs: lazy(() => import("./tab/TabEditor") as Promise<{ default: BlockEditorComponent }>),
  "bar-chart": lazy(() => import("./chart/ChartEditor") as Promise<{ default: BlockEditorComponent }>),
  "line-chart": lazy(() => import("./chart/ChartEditor") as Promise<{ default: BlockEditorComponent }>),
  "pie-chart": lazy(() => import("./chart/ChartEditor") as Promise<{ default: BlockEditorComponent }>),
  BAR_CHART: lazy(() => import("./chart/ChartEditor") as Promise<{ default: BlockEditorComponent }>),
  LINE_CHART: lazy(() => import("./chart/ChartEditor") as Promise<{ default: BlockEditorComponent }>),
  PIE_CHART: lazy(() => import("./chart/ChartEditor") as Promise<{ default: BlockEditorComponent }>),
  announcement: lazy(() => import("./announcement/AnnouncementEditor") as Promise<{ default: BlockEditorComponent }>),
  ANNOUNCEMENT: lazy(() => import("./announcement/AnnouncementEditor") as Promise<{ default: BlockEditorComponent }>),
  "callout-note": lazy(() => import("./callout/CalloutNoteEditor") as Promise<{ default: BlockEditorComponent }>),
  NOTE: lazy(() => import("./callout/CalloutNoteEditor") as Promise<{ default: BlockEditorComponent }>),
  BANNER_IMAGE: lazy(() => import("./banner-image/BannerImageEditor") as Promise<{ default: BlockEditorComponent }>),
};
