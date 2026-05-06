import { useState, useEffect } from "react";
import { Block, Lesson } from "@/types/course";
import BlockEditor from "./blockEditor";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  MAX_CHART_ITEMS,
  MAX_CHART_ITEM_TITLE_LENGTH,
} from "./chart/chartUtils";
import { isTrackableBlockType, normalizeCheckpointContent } from "@/lib/checkpointUtils";
import { cn } from "@/lib/utils";

export default function BlockSettings({
  lesson,
  block,
  isOpen,
  externalValidationError = null,
  onOpenChange,
  onBlockUpdate,
  onLessonUpdate,
  onUploadingChange,
  isPending = false,
  pendingInsertIndex = null,
  moduleLessons = [],
  isLessonTemplate = false,
}: {
  lesson: Lesson | null;
  block: Block | null;
  isOpen: boolean;
  externalValidationError?: string | null;
  onOpenChange: (open: boolean) => void;
  onBlockUpdate: (updatedBlock: Block) => void;
  onLessonUpdate: (updatedLesson: Lesson) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  isPending?: boolean;
  pendingInsertIndex?: number | null;
  moduleLessons?: any[];
  isLessonTemplate?: boolean;
}) {
  const [localBlock, setLocalBlock] = useState<Block | null>(block);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setLocalBlock(block);
      setValidationError(null);
      setShowErrors(false);
    }
  }, [block, isOpen]);

  useEffect(() => {
    if (isOpen && externalValidationError) {
      setValidationError(externalValidationError);
    }
  }, [isOpen, externalValidationError]);

  const htmlToPlainText = (html: string) => {
    if (typeof window !== "undefined") {
      const div = document.createElement("div");
      div.innerHTML = html;
      return (div.textContent || div.innerText || "").trim();
    }
    return html.replace(/<[^>]*>/g, "").trim();
  };

  const saveBlock = (silent: boolean = false) => {
    if (localBlock) {
      setValidationError(null);
      const content = localBlock.content as any;

      if (!silent) {
        switch (localBlock.type) {
          case "title":
            if (!String(localBlock.content).trim()) {
              setValidationError("Lesson Title cannot be empty.");
              return false;
            }
            break;

          case "text":
          case "TEXT":
          case "summary":
          case "SUMMARY":
            if (!htmlToPlainText(String(localBlock.content))) {
              setValidationError("Content required. Please enter some text.");
              return false;
            }
            break;

          case "heading-only":
          case "HEADING_ONLY":
            if (!htmlToPlainText(content?.heading || "")) {
              setValidationError("Heading is required.");
              return false;
            }
            break;

          case "subheading":
          case "SUBHEADING_ONLY":
            if (!htmlToPlainText(content?.heading || "")) {
              setValidationError("Subheading is required.");
              return false;
            }
            break;

          case "subheading-with-paragraph":
          case "paragraph-with-subheading":
          case "TEXT_WITH_SUBHEADING":
            if (!htmlToPlainText(content?.text || "")) {
              setValidationError("Text content is required.");
              return false;
            }
            break;

          case "heading-text":
          case "HEADING_TEXT":
            if (!htmlToPlainText(content?.heading || "") || !htmlToPlainText(content?.text || "")) {
              setValidationError("Both Heading and Text content are required.");
              return false;
            }
            break;

          case "quote-carousel":
          case "QUOTE_CAROUSEL":
            if (!content?.quotes || content.quotes.length === 0) {
              setValidationError("At least one quote is required.");
              return false;
            }
            if (content.quotes.some((q: any) => !q.text?.trim() || !q.author?.trim())) {
              setValidationError("All quotes must have text and an author.");
              return false;
            }
            break;

          case "quote":
          case "QUOTE":
          case "quote-large-text":
          case "QUOTE_LARGE_TEXT":
          case "quote-boxed":
          case "QUOTE_BOXED":
            if (!htmlToPlainText(content?.text || "") || !String(content?.author || "").trim()) {
              setValidationError("Both Quote text and Author name are required.");
              return false;
            }
            break;

          case "quote-bg-image":
          case "QUOTE_WITH_IMAGE":
            if (!content?.quoteText?.trim() || !content?.authorName?.trim()) {
              setValidationError("Both Quote text and Author name are required.");
              return false;
            }
            if (content?.avatar?.fileId && !content?.avatar?.altText?.trim()) {
              setValidationError("Alt text is required for the author image.");
              return false;
            }

            if (!content?.backgroundImage?.fileId || content.backgroundImage.fileId === "placeholder") {
              setValidationError("Background image is required.");
              return false;
            }
            if (!content?.backgroundImage?.altText?.trim()) {
              setValidationError("Alt text is required for the background image.");
              return false;
            }
            break;

          case "two-column-text":
            if (!htmlToPlainText(content?.column1 || "") || !htmlToPlainText(content?.column2 || "")) {
              setValidationError("Both columns must be filled.");
              return false;
            }
            break;

          case "three-column-text":
            if (!htmlToPlainText(content?.column1 || "") || !htmlToPlainText(content?.column2 || "") || !htmlToPlainText(content?.column3 || "")) {
              setValidationError("All three columns must be filled.");
              return false;
            }
            break;

          case "image":
          case "IMAGE":
            if (!content?.fileId || content.fileId === "placeholder") {
              setValidationError("Please select or upload an image.");
              return false;
            }
            break;

          case "BANNER_IMAGE":
            if (!content?.image?.fileId || content.image.fileId === "placeholder") {
              setValidationError("Please select or upload a banner image.");
              return false;
            }
            if (!content?.image?.altText?.trim()) {
              setValidationError("Alt text is required for the banner image.");
              return false;
            }
            break;

          case "INTERACTIVE_IMAGE":
          case "interactive-image": {
            const bgImage = content?.backgroundImage || content?.image || {};
            if (!bgImage.fileId || bgImage.fileId === "placeholder") {
              setValidationError("Please select or upload a background image.");
              return false;
            }
            if (!bgImage.altText?.trim()) {
              setValidationError("Alt text is required for the interactive image.");
              return false;
            }
            break;
          }
          case "SCENARIO":
          case "scenario": {
            const scenes = Array.isArray(content?.scenes) ? content.scenes : [];
            if (scenes.length === 0) {
              setValidationError("At least one scene is required.");
              return false;
            }

            const sceneIds = new Set<string>(scenes.map((s: any) => String(s?.id || "")));
            const contentRefs = new Map<string, Set<string>>();
            scenes.forEach((scene: any) => {
              const sId = String(scene?.id || "");
              const ids = new Set<string>();
              const contents = Array.isArray(scene?.contents) ? scene.contents : [];
              contents.forEach((c: any) => ids.add(String(c?.id || "")));
              contentRefs.set(sId, ids);
            });

            const hasValidTarget = (action: any, currentSceneId: string) => {
              const type = String(action?.type || "");
              if (!type) return false;
              if (type === "END_SCENARIO" || type === "NEXT_SCENE" || type === "NEXT_CONTENT" || type === "TRY_AGAIN") return true;
              if (type === "ANOTHER_SCENE") return Boolean(action?.targetSceneId && sceneIds.has(String(action.targetSceneId)));
              if (type === "SPECIFIC_CONTENT") {
                const targetSceneId = String(action?.targetSceneId || currentSceneId);
                const targetContentId = String(action?.targetContentId || "");
                return Boolean(targetContentId && contentRefs.get(targetSceneId)?.has(targetContentId));
              }
              return false;
            };

            for (const scene of scenes) {
              const sceneId = String(scene?.id || "");
              const contents = Array.isArray(scene?.contents) ? scene.contents : [];
              if (contents.length === 0) {
                setValidationError(`Scene "${scene?.title || sceneId}" must have at least one content item.`);
                return false;
              }
              for (const item of contents) {
                const type = item?.type === "text" ? "text" : "dialogue";
                if (!String(item?.text || "").trim()) {
                  setValidationError("Each scenario content item must have text.");
                  return false;
                }
                if (type === "dialogue") {
                  const responses = Array.isArray(item?.responses) ? item.responses : [];
                  if (responses.length < 1 || responses.length > 4) {
                    setValidationError("Dialogue must have between 1 and 4 responses.");
                    return false;
                  }
                  for (const response of responses) {
                    if (!String(response?.text || "").trim()) {
                      setValidationError("Each response must have response text.");
                      return false;
                    }
                    if (!hasValidTarget(response?.nextAction, sceneId)) {
                      setValidationError("Each response must have a valid next action/target.");
                      return false;
                    }
                  }
                } else {
                  if (!hasValidTarget(item?.nextAction, sceneId)) {
                    setValidationError("Text content must have a valid next action/target.");
                    return false;
                  }
                }
              }
            }
            break;
          }

          case "two-column-image":
            if (!content?.images?.[0]?.fileId || content.images[0].fileId === "placeholder" ||
              !content?.images?.[1]?.fileId || content.images[1].fileId === "placeholder") {
              setValidationError("Two images are required for this block.");
              return false;
            }
            break;

          case "three-column-image":
            if (!content?.images?.[0]?.fileId || content.images[0].fileId === "placeholder" ||
              !content?.images?.[1]?.fileId || content.images[1].fileId === "placeholder" ||
              !content?.images?.[2]?.fileId || content.images[2].fileId === "placeholder") {
              setValidationError("Three images are required for this block.");
              return false;
            }
            break;

          case "four-column-image":
          case "IMAGE_GRID":
            if (!content?.images?.[0]?.fileId || content.images[0].fileId === "placeholder" ||
              !content?.images?.[1]?.fileId || content.images[1].fileId === "placeholder" ||
              !content?.images?.[2]?.fileId || content.images[2].fileId === "placeholder" ||
              !content?.images?.[3]?.fileId || content.images[3].fileId === "placeholder") {
              setValidationError("Four images are required for this block.");
              return false;
            }
            break;

          case "image-carousel":
            if (!content?.items || content.items.length < 2) {
              setValidationError("At least two images are required for an image carousel.");
              return false;
            }
            if (content.items.some((img: any) => !img.fileId || img.fileId === "placeholder")) {
              setValidationError("All carousel items must have a valid image.");
              return false;
            }
            break;

          case "image-text-bottom":
          case "image-text-right":
            if (!content?.image?.fileId || content.image.fileId === "placeholder" || !htmlToPlainText(content?.text || "")) {
              setValidationError("Both an image and text are required.");
              return false;
            }
            break;

          case "text-image-bottom":
          case "text-image-left":
            if (!htmlToPlainText(content?.text || "") || !content?.image?.fileId || content.image.fileId === "placeholder") {
              setValidationError("Both text and an image are required.");
              return false;
            }
            break;

          case "video":
          case "VIDEO":
            if (!content?.fileId || content.fileId === "placeholder") {
              setValidationError("Please select or upload a video.");
              return false;
            }
            break;
          case "AUDIO_PLAYER":
            if (!content?.fileId || content.fileId === "placeholder") {
              setValidationError("Please select or upload an audio track.");
              return false;
            }
            break;

          case "two-column-video":
            if (!content?.videos?.[0]?.fileId || content.videos[0].fileId === "placeholder" ||
              !content?.videos?.[1]?.fileId || content.videos[1].fileId === "placeholder") {
              setValidationError("Two videos are required for this block.");
              return false;
            }
            break;

          case "three-column-video":
            if (!content?.videos?.[0]?.fileId || content.videos[0].fileId === "placeholder" ||
              !content?.videos?.[1]?.fileId || content.videos[1].fileId === "placeholder" ||
              !content?.videos?.[2]?.fileId || content.videos[2].fileId === "placeholder") {
              setValidationError("Three videos are required for this block.");
              return false;
            }
            break;

          case "video-text-bottom":
          case "video-text-right":
          case "text-video-bottom":
          case "text-video-left":
            if (!htmlToPlainText(content?.text || "") || !content?.video?.fileId || content.video.fileId === "placeholder") {
              setValidationError("Both video and text are required.");
              return false;
            }
            break;

          case "EMBED":
            if (!content?.input?.trim()) {
              setValidationError("Please enter an iframe or URL for the embed block.");
              return false;
            }
            break;

          case "RESOURCE_FILE":
            if (!content?.fileId || content.fileId === "placeholder") {
              setValidationError("Please select or upload a resource file.");
              return false;
            }
            break;

          case "TABLE":
          case "table": {
            const data = content?.data || [];
            const hasAnyContent = data.some((row: any[]) =>
              row.some((cell: any) => {
                const cellContent = typeof cell === 'string' ? cell : (cell?.content || "");
                return cellContent.trim().length > 0;
              })
            );
            if (!hasAnyContent) {
              setValidationError("Table cannot be empty. Please fill at least one cell.");
              return false;
            }
            break;
          }

          case "ANNOUNCEMENT":
          case "announcement":
            if (!htmlToPlainText(content?.text || "")) {
              setValidationError("Announcement text is required.");
              return false;
            }
            break;

          case "ANNOUNCEMENT_NOTE":
          case "callout-note":
            if (!htmlToPlainText(content?.text || "")) {
              setValidationError("Note text is required.");
              return false;
            }
            break;

          case "timeline":
          case "TIMELINE_VIEW": {
            const timelineItems = Array.isArray(content) ? content : [];
            if (timelineItems.length === 0) {
              setValidationError("At least one timeline event is required.");
              return false;
            }
            if (timelineItems.some((it: any) => !String(it.date || "").trim() || !String(it.title || "").trim() || !htmlToPlainText(it.description || ""))) {
              setValidationError("All timeline events must have a date, title, and description.");
              return false;
            }
            break;
          }
          case "STEP_FLOW": {
            const processItems = Array.isArray(content) ? content : [];
            const intro = processItems.find((it: any) => it.type === 'intro');
            const summary = processItems.find((it: any) => it.type === 'summary');
            const steps = processItems.filter((it: any) => it.type === 'step');

            if (steps.length === 0) {
              setValidationError("At least one intermediate step is required.");
              return false;
            }

            // Validate Intro (if visible)
            if (intro && !intro.isHidden && (!String(intro.title || "").trim() || !htmlToPlainText(intro.description || ""))) {
              setValidationError("Introduction must have a title and description.");
              return false;
            }

            // Validate Steps (always visible)
            if (steps.some((s: any) => !String(s.title || "").trim() || !htmlToPlainText(s.description || ""))) {
              setValidationError("All process steps must have a title and description.");
              return false;
            }

            // Validate Summary (if visible)
            if (summary && !summary.isHidden && (!String(summary.title || "").trim() || !htmlToPlainText(summary.description || ""))) {
              setValidationError("Summary must have a title and description.");
              return false;
            }
            break;
          }


          case "BAR_CHART":
          case "LINE_CHART":
          case "PIE_CHART":
          case "TREND_CHAT":
          case "DISTRIBUTION_CHAT":
          case "bar-chart":
          case "line-chart":
          case "pie-chart": {
            if (!content.chartTitle?.trim()) {
              setValidationError("Chart Title is required.");
              return false;
            }
            const items = Array.isArray(content?.items) ? content.items : [];
            if (items.length === 0) {
              setValidationError("At least one chart item is required.");
              return false;
            }
            if (items.length > MAX_CHART_ITEMS) {
              setValidationError(`Maximum ${MAX_CHART_ITEMS} chart items are allowed.`);
              return false;
            }
            const invalidTitle = items.some(
              (it: any) =>
                !String(it?.title ?? it?.label ?? "").trim() ||
                String(it?.title ?? it?.label ?? "").trim().length > MAX_CHART_ITEM_TITLE_LENGTH
            );
            if (invalidTitle) {
              setValidationError(`All chart items must have a title (1-${MAX_CHART_ITEM_TITLE_LENGTH} chars).`);
              return false;
            }
            const invalidValue = items.some((it: any) => !Number.isFinite(Number(it?.value)));
            if (invalidValue) {
              setValidationError("All chart items must have a numeric value.");
              return false;
            }
            break;
          }
          case "bulleted-list":
          case "checkbox-list":
          case "number-list":
          case "BULLETED_LIST":
          case "CHECKBOX_LIST":
          case "NUMBERED_LIST": {
            const items = Array.isArray(content?.items) ? content.items : Array.isArray(content) ? content : [];
            if (items.length === 0) {
              setValidationError("At least one list item is required.");
              return false;
            }
            if (items.some((it: any) => !String(typeof it === "string" ? it : it.text || "").trim())) {
              setValidationError("All list items must have text.");
              return false;
            }
            break;
          }
          case "ACTION_BUTTON": {
            if (!content.buttonText?.trim()) {
              setValidationError("Button Text is required.");
              return false;
            }
            if (content.actionType !== "EXIT_COURSE") {
              if (!content.destination?.trim()) {
                setValidationError("Destination is required.");
                return false;
              }
              if (content.actionType === "WEB_LINK") {
                const urlRegex = /^(https?:\/\/)?([\w\-]+\.)+[\w\-]+(\/[\w\-\.\/?%&=]*)?$/i;
                if (!urlRegex.test(content.destination)) {
                  setValidationError("Invalid URL format.");
                  return false;
                }
              }
              if (content.actionType === "EMAIL") {
                const emails = content.destination.split(",").map((e: string) => {
                  const trimmed = e.trim();
                  return trimmed.startsWith("mailto:") ? trimmed.substring(7) : trimmed;
                }).filter(Boolean);
                content.destination = emails.join(", ");
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                for (const email of emails) {
                  if (!emailRegex.test(email)) {
                    setValidationError(`Invalid email format: ${email}`);
                    return false;
                  }
                }
              }
            }
            break;
          }
          case "ACTION_BUTTON_GROUP": {
            const stackButtons = Array.isArray(content?.buttons) ? content.buttons : (Array.isArray(content?.items) ? content.items : []);
            if (stackButtons.length === 0) {
              setValidationError("At least one button is required for a Button Stack.");
              return false;
            }
            for (let i = 0; i < stackButtons.length; i++) {
              const item = stackButtons[i];
              if (!item.buttonText?.trim()) {
                setValidationError(`Button ${i + 1} Text is required.`);
                return false;
              }
              if (item.actionType !== "EXIT_COURSE") {
                if (!item.destination?.trim()) {
                  setValidationError(`Destination is required for Button ${i + 1}.`);
                  return false;
                }
                if (item.actionType === "WEB_LINK") {
                  const urlRegex = /^(https?:\/\/)?([\w\-]+\.)+[\w\-]+(\/[\w\-\.\/?%&=]*)?$/i;
                  if (!urlRegex.test(item.destination)) {
                    setValidationError(`Button ${i + 1}: Invalid URL format.`);
                    return false;
                  }
                }
                if (item.actionType === "EMAIL") {
                  const emails = item.destination.split(",").map((e: string) => {
                    const trimmed = e.trim();
                    return trimmed.startsWith("mailto:") ? trimmed.substring(7) : trimmed;
                  }).filter(Boolean);
                  item.destination = emails.join(", ");
                  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                  for (const email of emails) {
                    if (!emailRegex.test(email)) {
                      setValidationError(`Button ${i + 1}: Invalid email format: ${email}`);
                      return false;
                    }
                  }
                }
              }
            }
            break;
          }
          case "CODE_EXAMPLE": {
            if (!content?.code?.trim()) {
              setValidationError("Code content is required.");
              return false;
            }
            break;
          }
          case "CHECKPOINT":
          case "checkpoint": {
            const c = normalizeCheckpointContent(content);
            const labelText = c.labelText;
            const hintText = c.hintText;
            if (labelText.length > 200) {
              setValidationError("Label text must be 200 characters or fewer.");
              return false;
            }
            if (hintText.length > 2000) {
              setValidationError("Hint text must be 2000 characters or fewer.");
              return false;
            }
            const completionType = c.completionType;
            const resolvedIndex = lesson?.blocks.findIndex((b) => b.id === localBlock.id) ?? -1;
            const currentIndex =
              resolvedIndex >= 0
                ? resolvedIndex
                : typeof pendingInsertIndex === "number"
                  ? pendingInsertIndex
                  : -1;
            const blocksAbove = currentIndex > 0 ? lesson?.blocks.slice(0, currentIndex) : [];
            const previous = currentIndex > 0 ? lesson?.blocks[currentIndex - 1] : null;
            if (c.locked !== false) {
              if (completionType === "complete-previous" && !(previous && isTrackableBlockType(previous.type))) {
                setValidationError("Complete block directly above requires a supported interactive block immediately above.");
                return false;
              }
              if (completionType === "complete-all-above" && !blocksAbove?.some((b) => isTrackableBlockType(b.type))) {
                setValidationError("Complete all blocks above requires at least one supported interactive block above.");
                return false;
              }
            }
            break;
          }
          case "SORT_AND_LEARN": {
            const groups = Array.isArray(content?.groups) ? content.groups : [];
            const cards = Array.isArray(content?.cards) ? content.cards : [];
            if (groups.length === 0) {
              setValidationError("At least one group is required.");
              return false;
            }
            if (groups.some((g: any) => !g.title?.trim())) {
              setValidationError("All groups must have a title.");
              return false;
            }
            if (cards.length === 0) {
              setValidationError("At least one card is required.");
              return false;
            }
            if (cards.some((c: any) => !c.text?.trim())) {
              setValidationError("All cards must have text.");
              return false;
            }
            if (cards.some((c: any) => !c.groupId)) {
              setValidationError("All cards must be assigned to a group.");
              return false;
            }
            break;
          }
          case "TABLE":
          case "table": {
            const tableData = content?.data;
            if (!Array.isArray(tableData) || tableData.length === 0) {
              setValidationError("Table must have at least one row.");
              return false;
            }
            break;
          }
          case "FLASH_CARDS_GRID":
          case "flash_cards_grid":
          case "FLASH_CARDS_STACK":
          case "flash_cards_stack": {
            const cards = Array.isArray(content?.cards)
              ? content.cards
              : Array.isArray(content)
                ? content
                : [];

            const emptyIndexes: number[] = [];
            cards.forEach((c: any, idx: number) => {
              const frontEmpty = !htmlToPlainText(c?.front ?? "");
              const backEmpty = !htmlToPlainText(c?.back ?? "");
              if (frontEmpty || backEmpty) emptyIndexes.push(idx);
            });

            if (emptyIndexes.length > 0) {
              if (!silent) {
                setValidationError(`Empty card(s): ${emptyIndexes
                  .map((i) => i + 1)
                  .join(", ")}. Please fill all flashcards.`);
              }
              return false;
            }
            break;
          }

          case "accordion":
          case "ACCORDION": {
            const items = Array.isArray(content?.items) ? content.items : [];
            if (items.length === 0) {
              if (!silent) {
                setValidationError("At least one item required. Accordion must have at least one item.");
              }
              return false;
            }

            const invalidIndexes: number[] = [];
            items.forEach((i: any, idx: number) => {
              const titleEmpty = !String(i?.title ?? "").trim();
              const descEmpty = !htmlToPlainText(i?.description ?? "");
              if (titleEmpty || descEmpty) invalidIndexes.push(idx);
            });

            if (invalidIndexes.length > 0) {
              if (!silent) {
                setValidationError(`Each item must have a title and description. Check item(s): ${invalidIndexes
                  .map((i) => i + 1)
                  .join(", ")}.`);
              }
              return false;
            }
            break;
          }

          case "tabs":
          case "TAB": {
            const tabs = Array.isArray(content?.tabs) ? content.tabs : [];
            if (tabs.length === 0) {
              if (!silent) {
                setValidationError("At least one tab required. Tab block must have at least one tab.");
              }
              return false;
            }

            const invalidIndexes: number[] = [];
            tabs.forEach((t: any, idx: number) => {
              const titleEmpty = !String(t?.title ?? "").trim();
              const contentEmpty = !htmlToPlainText(t?.content ?? "");
              if (titleEmpty || contentEmpty) invalidIndexes.push(idx);
            });

            if (invalidIndexes.length > 0) {
              if (!silent) {
                setValidationError(`Each tab must have a title and content. Check tab(s): ${invalidIndexes
                  .map((i) => i + 1)
                  .join(", ")}.`);
              }
              return false;
            }
            break;
          }

          case "quiz":
          case "QUIZ": {
            const questions = Array.isArray(content) ? content : [];
            if (questions.length === 0) {
              if (!silent) {
                setValidationError("At least one question required. Quiz must have at least one question.");
              }
              return false;
            }

            const invalidQuestions: number[] = [];
            questions.forEach((q: any, idx: number) => {
              const questionEmpty = !htmlToPlainText(q.question ?? "");
              let itemsEmpty = false;

              if (q.quizType === "drag-and-drop") {
                const targets = Array.isArray(q.targetItems) ? q.targetItems : [];
                const draggables = Array.isArray(q.draggableItems)
                  ? q.draggableItems
                  : [];

                const hasEmptyTarget = targets.some((t: any) => !String(t.label ?? "").trim());
                const hasEmptyDraggable = draggables.some((d: any) => !String(d.label ?? "").trim());

                if (hasEmptyTarget || hasEmptyDraggable) {
                  itemsEmpty = true;
                }
              } else if (q.quizType === "single-choice" || q.quizType === "multiple-choice") {
                const options = Array.isArray(q.options) ? q.options : [];
                if (options.length < 2 || options.some((o: string) => !String(o).trim())) {
                  itemsEmpty = true;
                }
              }

              if (questionEmpty || itemsEmpty) {
                invalidQuestions.push(idx);
              }
            });

            if (invalidQuestions.length > 0) {
              if (!silent) {
                setValidationError(`Questions must have text and all options/choices must be filled. Check question(s): ${invalidQuestions
                  .map((i) => i + 1)
                  .join(", ")}.`);
              }
              return false;
            }
          }
        }
      }

      onBlockUpdate(localBlock);
      if (!silent) {
        onOpenChange(false);
      }
      return true;
    }
    return false;
  };

  const handleApply = () => {
    setShowErrors(true);
    saveBlock(false);
  };

  useEffect(() => {
    if (validationError) {
      setValidationError(null);
    }
  }, [localBlock]);

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        onOpenChange(open);
      }}
    >
      <SheetContent
        className={cn(
          "w-full sm:max-w-md lg:max-w-lg overflow-y-auto flex flex-col transition-all duration-300",
          (block?.type === "interactive-image" || block?.type === "INTERACTIVE_IMAGE" || block?.type === "SORT_AND_LEARN" || block?.type === "TABLE") && "sm:max-w-2xl lg:max-w-4xl",
          (block?.type === "SCENARIO" || block?.type === "scenario") && "sm:max-w-[96vw] lg:max-w-[96vw]"
        )}
        onInteractOutside={(e) => {
          const target = e.target as Element;
          const isTinyMce = target.closest('.tox-tinymce-aux') || target.closest('.tox');
          if (isTinyMce) {
            e.preventDefault();
          }
        }}
      >
        <SheetHeader className="mb-4">
          <SheetTitle>Block Settings</SheetTitle>
          <SheetDescription className="sr-only">
            Configure settings for the selected block.
          </SheetDescription>
        </SheetHeader>
        {validationError && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md" role="alert">
            <p className="text-sm text-red-700 font-semibold">{validationError}</p>
          </div>
        )}
        <div className="flex-1 overflow-y-auto">
          {lesson && localBlock ? (
            <BlockEditor
              lesson={lesson}
              block={localBlock}
              onBlockUpdate={setLocalBlock}
              onLessonUpdate={onLessonUpdate}
              onUploadingChange={onUploadingChange}
              showErrors={showErrors}
              pendingInsertIndex={pendingInsertIndex}
              moduleLessons={moduleLessons}
              isLessonTemplate={isLessonTemplate}
            />
          ) : (
            <div className="flex h-full items-center justify-center rounded-md border border-dashed p-8 text-center text-muted-foreground">
              <p>Select a block to edit its settings</p>
            </div>
          )}
        </div>
        <SheetFooter className="mt-6 flex-row justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant={"secondary"}
            onClick={handleApply}
            disabled={isPending && Boolean(validationError)}
          >
            {isPending ? "Add Block" : "Update"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}