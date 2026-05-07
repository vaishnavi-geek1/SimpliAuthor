import { Block } from "@/types/course";
import { TextPreview } from "./preview/components/TextPreview";
import { QuotePreview } from "./preview/components/QuotePreview";
import { MediaPreview } from "./preview/components/MediaPreview";
import { LayoutPreview } from "./preview/components/LayoutPreview";
import { InteractivePreview } from "./preview/components/InteractivePreview";
import { ListPreview } from "./preview/components/ListPreview";
import { MiscPreview } from "./preview/components/MiscPreview";
import ScenarioPreview from "./preview/scenario/ScenarioPreview";

export default function RenderBlockPreview(block: Block, loadingBlocks?: Set<string>, stepNumber?: number) {
  if (!block) return null;

  const type = String(block.type ?? "");
  const typeKey = type.toUpperCase().replace(/-/g, "_");

  // Text-based blocks
  if (["TITLE", "title", "TEXT", "text", "HEADING_TEXT", "heading-text", "SUBHEADING_ONLY", "TEXT_WITH_SUBHEADING", "subheading", "subheading-with-paragraph", "paragraph-with-subheading", "HEADING_ONLY", "heading-only", "SUMMARY", "summary", "ANNOUNCEMENT", "announcement"].includes(type)) {
    return <TextPreview block={block} />;
  }

  // Quote blocks
  if (["QUOTE", "QUOTE_LARGE_TEXT", "QUOTE_BOXED", "quote", "quote-large-text", "quote-boxed", "QUOTE_CAROUSEL", "quote-carousel", "QUOTE_WITH_IMAGE", "quote-bg-image"].includes(type)) {
    return <QuotePreview block={block} />;
  }

  // Media blocks
  if (["IMAGE", "image", "VIDEO", "video", "AUDIO_PLAYER", "EMBED", "BANNER_IMAGE"].includes(type)) {
    return <MediaPreview block={block} loadingBlocks={loadingBlocks} />;
  }

  // Layout blocks
  if (["TWO_COLUMN_TEXT", "two-column-text", "THREE_COLUMN_TEXT", "three-column-text", "TWO_COLUMN_IMAGE", "two-column-image", "THREE_COLUMN_IMAGE", "three-column-image", "IMAGE_GRID", "four-column-image", "IMAGE_TEXT_BOTTOM", "image-text-bottom", "TEXT_IMAGE_BOTTOM", "text-image-bottom", "IMAGE_TEXT_RIGHT", "image-text-right", "TEXT_IMAGE_LEFT", "text-image-left", "TWO_COLUMN_VIDEO", "two-column-video", "THREE_COLUMN_VIDEO", "three-column-video", "VIDEO_TEXT_BOTTOM", "video-text-bottom", "TEXT_VIDEO_BOTTOM", "text-video-bottom", "VIDEO_TEXT_RIGHT", "video-text-right", "TEXT_VIDEO_LEFT", "text-video-left"].includes(type)) {
    return <LayoutPreview block={block} loadingBlocks={loadingBlocks} />;
  }

  // Interactive blocks
  if (["QUIZ", "quiz", "FLASH_CARDS_GRID", "flash_cards_grid", "FLASH_CARDS_STACK", "flash_cards_stack", "ACCORDION", "accordion", "TAB", "tabs", "STEP_FLOW", "timeline", "TIMELINE_VIEW", "BAR_CHART", "LINE_CHART", "TREND_CHAT", "PIE_CHART", "DISTRIBUTION_CHAT", "bar-chart", "line-chart", "pie-chart", "INTERACTIVE_IMAGE", "interactive-image", "SORT_AND_LEARN"].includes(type)) {
    return <InteractivePreview block={block} />;
  }

  // Scenario — full lesson-style preview in the block list
  if (typeKey === "SCENARIO") {
    return <ScenarioPreview block={block} />;
  }

  // List and Table blocks
  if (["bulleted-list", "checkbox-list", "number-list", "BULLETED_LIST", "CHECKBOX_LIST", "NUMBERED_LIST", "TABLE", "table"].includes(type)) {
    return <ListPreview block={block} />;
  }

  // Misc blocks
  return <MiscPreview block={block} stepNumber={stepNumber} />;
}
