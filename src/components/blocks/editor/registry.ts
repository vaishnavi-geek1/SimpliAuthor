import { lazy, ComponentType } from "react";
import { BlockType } from "@/types/course";

export const BLOCK_EDITORS: InstanceType<any> = {
  title: lazy(() => import("./title/TitleEditor")),
  text: lazy(() => import("./text/TextEditor")),
  subheading: lazy(() => import("./heading/HeadingEditor")),
  "heading-only": lazy(() => import("./heading/HeadingEditor")),
  "heading-text": lazy(() => import("./heading/HeadingEditor")),
  quote: lazy(() => import("./quote/QuoteEditor")),
  "quote-large-text": lazy(() => import("./quote/QuoteEditor")),
  "quote-boxed": lazy(() => import("./quote/QuoteEditor")),
  "quote-carousel": lazy(() => import("./quote-carousel/QuoteCarouselEditor")),
  "two-column-text": lazy(() => import("./column/ColumnTextEditor")),
  "three-column-text": lazy(() => import("./column/ColumnTextEditor")),
  summary: lazy(() => import("./summary/SummaryEditor")),
  video: lazy(() => import("./video/VideoEditor")),
  image: lazy(() => import("./image/ImageBlockEditor")),
  list: lazy(() => import("./list/ListEditor")),
  quiz: lazy(() => import("./quiz/QuizEditor")),
  timeline: lazy(() => import("./timeline/TimelineEditor")),
  process: lazy(() => import("./process/ProcessEditor")),
  accordion: lazy(() => import("./accordion/AccordionEditor")),
  flashcard: lazy(() => import("./flashcard/FlashcardEditor")),
  "image-carousel": lazy(() => import("./image-carousel/ImageCarouselEditor")),
};

export type BlockEditorModule = { default: ComponentType<any> };
