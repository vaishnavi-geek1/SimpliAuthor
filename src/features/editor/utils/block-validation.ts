import { Block } from "@/types/course";
import { normalizeCheckpointContent, isTrackableBlockType } from "@/lib/checkpointUtils";

const htmlToPlainText = (html: string) => {
    if (typeof window !== "undefined") {
        const div = document.createElement("div");
        div.innerHTML = html;
        return (div.textContent || div.innerText || "").trim();
    }
    return html.replace(/<[^>]*>/g, "").trim();
};

export type ValidationResult = {
    isValid: boolean;
    errorTitle?: string;
    errorDescription?: string;
    blockId?: string;
};

export const validateLessonBlocks = (blocks: Block[]): ValidationResult => {
    // 1. Heading Validation
    const headingBlocks = blocks.filter(
        (b) => b.type === "HEADING_ONLY" || b.type === "HEADING_TEXT" || b.type === "TEXT_WITH_SUBHEADING"
    );

    for (const block of headingBlocks) {
        const headingContent = (block.content as any)?.heading || "";
        const plainHeading = htmlToPlainText(String(headingContent));

        if (!plainHeading && block.type !== "TEXT_WITH_SUBHEADING") {
            const blockType =
                block.type === "HEADING_ONLY" ? "Heading Only" :
                    block.type === "HEADING_TEXT" ? "Heading with Text" : "Subheading with Text";
            return {
                isValid: false,
                errorTitle: "Validation Error",
                errorDescription: `${blockType} block cannot have an empty heading. Please add content before saving.`,
                blockId: block.id,
            };
        }

        if (block.type === "HEADING_TEXT" || block.type === "TEXT_WITH_SUBHEADING") {
            const textContent = (block.content as any)?.text || "";
            const plainText = htmlToPlainText(String(textContent));
            if (!plainText) {
                const blockType = block.type === "HEADING_TEXT" ? "Heading with Text" : "Subheading with Text";
                return {
                    isValid: false,
                    errorTitle: "Validation Error",
                    errorDescription: `${blockType} block cannot have empty text content. Please add content before saving.`,
                    blockId: block.id,
                };
            }
        }
    }

    // 2. Checkpoint Validation
    for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];
        if (block.type !== "CHECKPOINT" && block.type !== "checkpoint") continue;
        const c = normalizeCheckpointContent(block.content);
        if (c.locked === false || c.completionType === "none") continue;
        const previous = i > 0 ? blocks[i - 1] : null;
        const blocksAbove = i > 0 ? blocks.slice(0, i) : [];
        
        if (c.completionType === "complete-previous" && !(previous && isTrackableBlockType(previous.type))) {
            return {
                isValid: false,
                errorTitle: "Validation Error",
                errorDescription: "Complete block directly above requires a supported interactive block immediately above.",
                blockId: block.id,
            };
        }
        if (c.completionType === "complete-all-above" && !blocksAbove.some((b) => isTrackableBlockType(b.type))) {
            return {
                isValid: false,
                errorTitle: "Validation Error",
                errorDescription: "Complete all blocks above requires at least one supported interactive block above.",
                blockId: block.id,
            };
        }
    }

    // 3. Quiz Validation
    const quizBlocks = blocks.filter((b) => b.type === "QUIZ");
    for (const block of quizBlocks) {
        const questions = Array.isArray(block.content) ? block.content : [];
        let qIndex = 0;
        for (const q of questions) {
            qIndex++;
            if (q.quizType === 'drag-and-drop') {
                const hasEmptyTarget = q.targetItems?.some((t: any) => !t.label?.trim());
                const hasEmptyDraggable = q.draggableItems?.some((d: any) => !d.label?.trim());

                if (hasEmptyTarget || hasEmptyDraggable) {
                    return {
                        isValid: false,
                        errorTitle: "Validation Error",
                        errorDescription: `Question ${qIndex}: Drag and drop choices/matches cannot be empty.`,
                        blockId: block.id,
                    };
                }

                const draggableIds = Array.from(new Set(q.draggableItems?.map((d: any) => d.id) || []));
                const mappedItemIds = new Set(q.answerMappings?.map((m: any) => m.itemId) || []);

                const unmapped = draggableIds.some((dId: any) => !mappedItemIds.has(dId));
                if (unmapped) {
                    return {
                        isValid: false,
                        errorTitle: "Validation Error",
                        errorDescription: `Question ${qIndex}: Please map all choices to their correct targets in Drag and drop Quiz block.`,
                        blockId: block.id,
                    };
                }
            }
        }
    }

    // 4. Quote Validation
    const quoteBlocks = blocks.filter((b) =>
        [
            "QUOTE",
            "QUOTE_LARGE_TEXT",
            "QUOTE_BOXED",
            "QUOTE_CAROUSEL",
            "QUOTE_WITH_IMAGE",
            "QUOTE_BG_IMAGE",
            "quote",
            "quote-large-text",
            "quote-boxed",
            "quote-carousel",
            "quote-bg-image",
        ].includes(b.type)
    );

    for (const block of quoteBlocks) {
        const content = block.content;
        const type = block.type.toUpperCase();
        if (type === "QUOTE_CAROUSEL") {
            const quotes = Array.isArray(content?.quotes) ? content.quotes : [];
            if (quotes.length === 0 || quotes.some((q: any) => !q.text?.trim() || !q.author?.trim())) {
                return {
                    isValid: false,
                    errorTitle: "Validation Error",
                    errorDescription: "Quote Carousel must have at least one quote, and all quotes must have text and an author.",
                    blockId: block.id,
                };
            }
        } else if (type === "QUOTE_WITH_IMAGE" || type === "QUOTE_BG_IMAGE" || block.type === "quote-bg-image") {
            if (!content?.quoteText?.trim() || !content?.authorName?.trim() || !content?.backgroundImage?.fileId || content.backgroundImage.fileId === "placeholder") {
                return {
                    isValid: false,
                    errorTitle: "Validation Error",
                    errorDescription: "Quote with Image requires quote text, author name, and a background image.",
                    blockId: block.id,
                };
            }
        } else {
            if (!htmlToPlainText(content?.text || "") || !String(content?.author || "").trim()) {
                return {
                    isValid: false,
                    errorTitle: "Validation Error",
                    errorDescription: "Quote block requires both quote text and an author name.",
                    blockId: block.id,
                };
            }
        }
    }

    // 5. Image/Video Asset Validation
    const imageVideoBlocks = blocks.filter((b) =>
        [
            "image",
            "two-column-image",
            "three-column-image",
            "four-column-image",
            "image-carousel",
            "image-text-bottom",
            "text-image-bottom",
            "image-text-right",
            "text-image-left",
            "video",
            "two-column-video",
            "three-column-video",
            "video-text-bottom",
            "text-video-bottom",
            "video-text-right",
            "text-video-left",
        ].includes(b.type)
    );

    for (const block of imageVideoBlocks) {
        const hasMissingAsset = (content: any) => {
            if (!content) return true;
            if (block.type === "image" || block.type === "video") {
                return content.fileId === "placeholder" || !content.fileId;
            }
            if (block.type.includes("two-column-image")) {
                return !content.images?.[0]?.fileId || content.images?.[0]?.fileId === "placeholder" ||
                    !content.images?.[1]?.fileId || content.images?.[1]?.fileId === "placeholder";
            }
            if (block.type.includes("three-column-image")) {
                return !content.images?.[0]?.fileId || content.images?.[0]?.fileId === "placeholder" ||
                    !content.images?.[1]?.fileId || content.images?.[1]?.fileId === "placeholder" ||
                    !content.images?.[2]?.fileId || content.images?.[2]?.fileId === "placeholder";
            }
            if (block.type === "four-column-image") {
                return !content.images?.[0]?.fileId || content.images?.[0]?.fileId === "placeholder" ||
                    !content.images?.[1]?.fileId || content.images?.[1]?.fileId === "placeholder" ||
                    !content.images?.[2]?.fileId || content.images?.[2]?.fileId === "placeholder" ||
                    !content.images?.[3]?.fileId || content.images?.[3]?.fileId === "placeholder";
            }
            if (block.type === "image-carousel") {
                if (!Array.isArray(content.items) || content.items.length < 2) return true;
                return content.items.some((img: any) => !img.fileId || img.fileId === "placeholder");
            }
            if (block.type.includes("two-column-video")) {
                return !content.videos?.[0]?.fileId || content.videos?.[0]?.fileId === "placeholder" ||
                    !content.videos?.[1]?.fileId || content.videos?.[1]?.fileId === "placeholder";
            }
            if (block.type.includes("three-column-video")) {
                return !content.videos?.[0]?.fileId || content.videos?.[0]?.fileId === "placeholder" ||
                    !content.videos?.[1]?.fileId || content.videos?.[1]?.fileId === "placeholder" ||
                    !content.videos?.[2]?.fileId || content.videos?.[2]?.fileId === "placeholder";
            }
            if (block.type.includes("image-text") || block.type.includes("text-image")) {
                return !content.image?.fileId || content.image?.fileId === "placeholder";
            }
            if (block.type.includes("video-text") || block.type.includes("text-video")) {
                return !content.video?.fileId || content.video?.fileId === "placeholder";
            }
            return false;
        };

        if (hasMissingAsset(block.content)) {
            return {
                isValid: false,
                errorTitle: "Validation Error",
                errorDescription: `Please select a valid image or video for the ${block.type.replace(/-/g, " ")} block before saving.`,
                blockId: block.id,
            };
        }
    }

    // 6. Action Button Validation
    const actionButtonBlocks = blocks.filter((b) =>
        ["ACTION_BUTTON", "ACTION_BUTTON_GROUP"].includes(b.type)
    );

    for (const block of actionButtonBlocks) {
        const buttons = block.type === "ACTION_BUTTON"
            ? [block.content]
            : (block.content?.buttons || []);

        for (let i = 0; i < buttons.length; i++) {
            const button = buttons[i];
            const buttonLabel = block.type === "ACTION_BUTTON" ? "Action Button" : `Button ${i + 1}`;

            if (!button.buttonText?.trim()) {
                return {
                    isValid: false,
                    errorTitle: "Validation Error",
                    errorDescription: `${buttonLabel} label cannot be empty.`,
                    blockId: block.id,
                };
            }

            if (button.actionType !== "EXIT_COURSE" && !button.destination?.trim()) {
                return {
                    isValid: false,
                    errorTitle: "Validation Error",
                    errorDescription: `Please configure a destination for ${buttonLabel}.`,
                    blockId: block.id,
                };
            }

            if (button.actionType === "WEB_LINK") {
                const urlRegex = /^(https?:\/\/)?([\w\-]+\.)+[\w\-]+(\/[\w\-\.\/?%&=]*)?$/i;
                if (!urlRegex.test(button.destination)) {
                    return {
                        isValid: false,
                        errorTitle: "Validation Error",
                        errorDescription: `Invalid URL format for ${buttonLabel}.`,
                        blockId: block.id,
                    };
                }
            }

            if (button.actionType === "EMAIL") {
                const emails = button.destination.split(',').map((e: string) => {
                    const trimmed = e.trim();
                    return trimmed.startsWith("mailto:") ? trimmed.substring(7) : trimmed;
                }).filter(Boolean);

                if (emails.length === 0) {
                    return {
                        isValid: false,
                        errorTitle: "Validation Error",
                        errorDescription: `Please provide at least one email for ${buttonLabel}.`,
                        blockId: block.id,
                    };
                }

                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                const invalidEmail = emails.find((e: string) => !emailRegex.test(e));
                if (invalidEmail) {
                    return {
                        isValid: false,
                        errorTitle: "Validation Error",
                        errorDescription: `Invalid email format (${invalidEmail}) for ${buttonLabel}.`,
                        blockId: block.id,
                    };
                }
            }
        }
    }

    // 7. Chart Validation
    const chartBlocks = blocks.filter((b) =>
        ["BAR_CHART", "LINE_CHART", "PIE_CHART", "TREND_CHAT", "DISTRIBUTION_CHAT"].includes(b.type)
    );

    for (const block of chartBlocks) {
        const content = block.content || {};
        if (!content.chartTitle?.trim()) {
            return {
                isValid: false,
                errorTitle: "Validation Error",
                errorDescription: "Chart Title is required. Please enter a title before saving.",
                blockId: block.id,
            };
        }

        const items = Array.isArray(content.items) ? content.items : [];
        if (items.length === 0) {
            return {
                isValid: false,
                errorTitle: "Validation Error",
                errorDescription: "At least one chart item is required.",
                blockId: block.id,
            };
        }

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (!String(item?.title ?? item?.label ?? "").trim()) {
                return {
                    isValid: false,
                    errorTitle: "Validation Error",
                    errorDescription: `Item ${i + 1} title is required for the chart.`,
                    blockId: block.id,
                };
            }
            if (!Number.isFinite(Number(item?.value))) {
                return {
                    isValid: false,
                    errorTitle: "Validation Error",
                    errorDescription: `Item ${i + 1} must have a numeric value.`,
                    blockId: block.id,
                };
            }
        }
    }

    return { isValid: true };
};
