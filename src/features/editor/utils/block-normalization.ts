import { Block } from "@/types/course";
import { normalizeScenario } from "@/features/editor/components/blocks/editor/scenario/scenario-utils";
import {
    isScenarioApiPayload,
    isScenarioApiPayloadEnvelope,
    parseScenarioApiPayload,
    serializeScenarioApiPayload,
} from "@/features/editor/components/blocks/editor/scenario/api";
import { normalizeChartContent } from "@/features/editor/components/blocks/chart/chartUtils";
import {
    normalizeCheckpointContent,
    mapCheckpointContentToApi,
} from "@/lib/checkpointUtils";
import { normalizeSpacingContent } from "@/lib/spacingUtils";

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

export const normalizeServerBlocks = (
    blocks: any[],
    checkpointDraft: Record<string, any> = {}
): Block[] => {
    if (blocks.length === 0) {
        return [
            { id: `blk-${crypto.randomUUID()}`, type: "TITLE", content: "Lesson Title" } as Block,
            { id: `blk-${crypto.randomUUID()}`, type: "TEXT", content: "Start typing your lesson content here." } as Block,
        ];
    }

    const normalizedBlocks = blocks
        .sort((a: any, b: any) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
        .map((b: any) => {
            let parsed: any = b?.content ?? b?.contentJson;
            if (typeof parsed === "string") {
                try { parsed = JSON.parse(parsed); } catch { parsed = {}; }
            }
            switch (b.type) {
                case "TITLE": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TITLE",
                        content: typeof parsed?.text === "string" ? parsed.text : "Lesson Title",
                        serverId: b.id,
                    } as Block;
                }
                case "HEADING_ONLY": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "HEADING_ONLY",
                        content: { heading: typeof parsed?.heading === "string" ? parsed.heading : "" },
                        serverId: b.id,
                    } as Block;
                }
                case "HEADING_TEXT": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "HEADING_TEXT",
                        content: {
                            heading: typeof parsed?.heading === "string" ? parsed.heading : "",
                            text: typeof parsed?.text === "string" ? parsed.text : ""
                        },
                        serverId: b.id,
                    } as Block;
                }
                case "TEXT": {
                    if (parsed?.subheading) {
                        return {
                            id: b.id || `blk-${crypto.randomUUID()}`,
                            type: "TEXT_WITH_SUBHEADING",
                            content: {
                                heading: parsed.subheading,
                                text: typeof parsed.text === "string" ? parsed.text : ""
                            },
                            serverId: b.id,
                        } as Block;
                    }
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TEXT",
                        content: typeof parsed?.text === "string" ? parsed.text : "",
                        serverId: b.id,
                    } as Block;
                }
                case "ANNOUNCEMENT": {
                    const text = typeof parsed === 'string' ? parsed : (parsed?.text || "");
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "ANNOUNCEMENT",
                        content: { text },
                        serverId: b.id,
                    } as any;
                }
                case "NOTE":
                case "ANNOUNCEMENT_NOTE": {
                    const text = typeof parsed === 'string' ? parsed : (parsed?.text || "");
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "ANNOUNCEMENT_NOTE",
                        content: {
                            text,
                            icon: parsed?.icon || "info",
                        },
                        serverId: b.id,
                    } as any;
                }
                case "TWO_COLUMN_TEXT": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TWO_COLUMN_TEXT",
                        content: {
                            column1: typeof parsed?.column1 === "string" ? parsed.column1 : "",
                            column2: typeof parsed?.column2 === "string" ? parsed.column2 : ""
                        },
                        serverId: b.id,
                    } as Block;
                }
                case "THREE_COLUMN_TEXT": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "THREE_COLUMN_TEXT",
                        content: {
                            column1: typeof parsed?.column1 === "string" ? parsed.column1 : "",
                            column2: typeof parsed?.column2 === "string" ? parsed.column2 : "",
                            column3: typeof parsed?.column3 === "string" ? parsed.column3 : ""
                        },
                        serverId: b.id,
                    } as Block;
                }
                case "IMAGE": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "IMAGE",
                        content: {
                            url: parsed?.fileId ? `${baseUrl}/api/files/${parsed?.fileId}` : "",
                            alt: parsed?.altText || "",
                            fileId: parsed?.fileId
                        },
                        serverId: b.id,
                    } as Block;
                }
                case "TWO_COLUMN_IMAGE": {
                    const i1 = parsed?.image1 || {};
                    const i2 = parsed?.image2 || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TWO_COLUMN_IMAGE",
                        content: {
                            images: [
                                { url: i1.fileId ? `${baseUrl}/api/files/${i1.fileId}` : "", alt: i1.altText || "", fileId: i1.fileId },
                                { url: i2.fileId ? `${baseUrl}/api/files/${i2.fileId}` : "", alt: i2.altText || "", fileId: i2.fileId },
                            ],
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "THREE_COLUMN_IMAGE": {
                    const i1 = parsed?.image1 || {};
                    const i2 = parsed?.image2 || {};
                    const i3 = parsed?.image3 || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "THREE_COLUMN_IMAGE",
                        content: {
                            images: [
                                { url: i1.fileId ? `${baseUrl}/api/files/${i1.fileId}` : "", alt: i1.altText || "", fileId: i1.fileId },
                                { url: i2.fileId ? `${baseUrl}/api/files/${i2.fileId}` : "", alt: i2.altText || "", fileId: i2.fileId },
                                { url: i3.fileId ? `${baseUrl}/api/files/${i3.fileId}` : "", alt: i3.altText || "", fileId: i3.fileId },
                            ],
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "IMAGE_TEXT_BOTTOM": {
                    const img = parsed?.image || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "IMAGE_TEXT_BOTTOM",
                        content: {
                            image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : "", alt: img.altText || "", fileId: img.fileId },
                            text: parsed?.text || "",
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "TEXT_IMAGE_BOTTOM": {
                    const img = parsed?.image || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TEXT_IMAGE_BOTTOM",
                        content: {
                            text: parsed?.text || "",
                            image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : "", alt: img.altText || "", fileId: img.fileId },
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "IMAGE_TEXT_RIGHT": {
                    const img = parsed?.image || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "IMAGE_TEXT_RIGHT",
                        content: {
                            image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : "", alt: img.altText || "", fileId: img.fileId },
                            text: parsed?.text || "",
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "TEXT_IMAGE_LEFT": {
                    const img = parsed?.image || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TEXT_IMAGE_LEFT",
                        content: {
                            text: parsed?.text || "",
                            image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : "", alt: img.altText || "", fileId: img.fileId },
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "RESOURCE_FILE": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "RESOURCE_FILE",
                        content: {
                            fileId: parsed?.fileId || "",
                            displayName: parsed?.displayName || parsed?.name || "",
                            description: parsed?.description || "Download file",
                            allowDownload: parsed?.allowDownload ?? true,
                        },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "VIDEO": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "VIDEO",
                        content: {
                            url: parsed?.fileId ? `${baseUrl}/api/files/${parsed?.fileId}` : "",
                            title: parsed?.title || "",
                            fileId: parsed?.fileId
                        },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "AUDIO_PLAYER": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "AUDIO_PLAYER",
                        content: {
                            url: parsed?.fileId ? `${baseUrl}/api/files/${parsed?.fileId}` : "",
                            title: parsed?.title || "",
                            caption: parsed?.caption || "",
                            fileId: parsed?.fileId
                        },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "EMBED": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "EMBED",
                        content: {
                            originalUrl: parsed?.originalUrl || "",
                            embedUrl: parsed?.embedUrl || "",
                            input: parsed?.input || "",
                            title: parsed?.title || "",
                            description: parsed?.description || "",
                            thumbnail: parsed?.thumbnail || "",
                            provider: parsed?.provider || "",
                            providerUrl: parsed?.providerUrl || "",
                            favicon: parsed?.favicon || "",
                            showMetaData: parsed?.showMetaData ?? true,
                        },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "TWO_COLUMN_VIDEO": {
                    const v1 = parsed?.video1 || {};
                    const v2 = parsed?.video2 || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TWO_COLUMN_VIDEO",
                        content: {
                            videos: [
                                { url: v1.fileId ? `${baseUrl}/api/files/${v1.fileId}` : "", title: v1.title || "", fileId: v1.fileId },
                                { url: v2.fileId ? `${baseUrl}/api/files/${v2.fileId}` : "", title: v2.title || "", fileId: v2.fileId },
                            ],
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "THREE_COLUMN_VIDEO": {
                    const v1 = parsed?.video1 || {};
                    const v2 = parsed?.video2 || {};
                    const v3 = parsed?.video3 || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "THREE_COLUMN_VIDEO",
                        content: {
                            videos: [
                                { url: v1.fileId ? `${baseUrl}/api/files/${v1.fileId}` : "", title: v1.title || "", fileId: v1.fileId },
                                { url: v2.fileId ? `${baseUrl}/api/files/${v2.fileId}` : "", title: v2.title || "", fileId: v2.fileId },
                                { url: v3.fileId ? `${baseUrl}/api/files/${v3.fileId}` : "", title: v3.title || "", fileId: v3.fileId },
                            ],
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "VIDEO_TEXT_BOTTOM": {
                    const vid = parsed?.video || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "VIDEO_TEXT_BOTTOM",
                        content: {
                            video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : "", title: vid.title || "", fileId: vid.fileId },
                            text: parsed?.text || "",
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "TEXT_VIDEO_BOTTOM": {
                    const vid = parsed?.video || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TEXT_VIDEO_BOTTOM",
                        content: {
                            text: parsed?.text || "",
                            video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : "", title: vid.title || "", fileId: vid.fileId },
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "VIDEO_TEXT_RIGHT": {
                    const vid = parsed?.video || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "VIDEO_TEXT_RIGHT",
                        content: {
                            video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : "", title: vid.title || "", fileId: vid.fileId },
                            text: parsed?.text || "",
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "TEXT_VIDEO_LEFT": {
                    const vid = parsed?.video || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TEXT_VIDEO_LEFT",
                        content: {
                            text: parsed?.text || "",
                            video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : "", title: vid.title || "", fileId: vid.fileId },
                        },
                        serverId: b.id,
                    } as unknown as Block & { serverId?: string };
                }
                case "QUOTE": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "QUOTE",
                        content: {
                            text: typeof parsed?.text === "string" ? parsed.text : "",
                            author: typeof parsed?.author === "string" ? parsed.author : "",
                            image: parsed?.image?.fileId ? {
                                url: `${baseUrl}/api/files/${parsed.image.fileId}`,
                                fileId: parsed.image.fileId,
                                alt: parsed.image.altText || ""
                            } : undefined
                        },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "QUOTE_LARGE_TEXT": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "QUOTE_LARGE_TEXT",
                        content: {
                            text: typeof parsed?.text === "string" ? parsed.text : "",
                            author: typeof parsed?.author === "string" ? parsed.author : "",
                            image: parsed?.image?.fileId ? {
                                url: `${baseUrl}/api/files/${parsed.image.fileId}`,
                                fileId: parsed.image.fileId,
                                alt: parsed.image.altText || ""
                            } : undefined
                        },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "QUOTE_BOXED": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "QUOTE_BOXED",
                        content: {
                            text: typeof parsed?.text === "string" ? parsed.text : "",
                            author: typeof parsed?.author === "string" ? parsed.author : "",
                            image: parsed?.image?.fileId ? {
                                url: `${baseUrl}/api/files/${parsed.image.fileId}`,
                                fileId: parsed.image.fileId,
                                alt: parsed.image.altText || ""
                            } : undefined
                        },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "QUOTE_CAROUSEL": {
                    const qCont = Array.isArray(parsed?.quotes) ? parsed.quotes : [];
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "QUOTE_CAROUSEL",
                        content: {
                            quotes: qCont.map((q: any) => ({
                                id: q.id || `quote-${crypto.randomUUID()}`,
                                text: q.text || "",
                                author: q.author || "",
                                image: q.image?.fileId ? {
                                    url: `${baseUrl}/api/files/${q.image.fileId}`,
                                    fileId: q.image.fileId,
                                    alt: q.image.altText || ""
                                } : undefined
                            }))
                        },
                        serverId: b.id,
                    } as any;
                }
                case "QUOTE_WITH_IMAGE": {
                    const avatar = parsed?.avatar || {};
                    const bgImg = parsed?.backgroundImage || {};
                    const overlay = parsed?.overlay || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "QUOTE_WITH_IMAGE",
                        content: {
                            quoteText: parsed?.quoteText || "",
                            authorName: parsed?.authorName || "",
                            avatar: {
                                url: avatar.fileId ? `${baseUrl}/api/files/${avatar.fileId}` : "",
                                fileId: avatar.fileId,
                                altText: avatar.altText || ""
                            },
                            backgroundImage: {
                                url: bgImg.fileId ? `${baseUrl}/api/files/${bgImg.fileId}` : "",
                                fileId: bgImg.fileId,
                                altText: bgImg.altText || ""
                            },
                            overlay: {
                                type: overlay.type || "DARK",
                                opacity: typeof overlay.opacity === 'number' ? overlay.opacity : 0.5
                            }
                        },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "QUIZ": {
                    let quizArray: any[] = [];
                    if (Array.isArray(parsed)) {
                        quizArray = parsed;
                    } else if (parsed && typeof parsed === "object" && (parsed.question || parsed.options)) {
                        quizArray = [
                            {
                                id: `q-${b.id || Date.now()}`,
                                quizType: parsed.quizType || "single-choice",
                                question: parsed.question || "",
                                options: Array.isArray(parsed.options) ? parsed.options : [],
                                answer: parsed.correctAnswer || (Array.isArray(parsed.options) ? parsed.options[0] : ""),
                                targetItems: parsed.targetItems || [],
                                draggableItems: parsed.draggableItems || [],
                                answerMappings: parsed.answerMappings && parsed.answerMappings.length > 0
                                    ? parsed.answerMappings
                                    : parsed.quizType === "drag-and-drop" && parsed.targetItems && parsed.draggableItems
                                        ? parsed.targetItems
                                            .map((t: any, i: number) => ({ targetId: t.id, itemId: parsed.draggableItems[i]?.id }))
                                            .filter((m: any) => m.itemId)
                                        : [],
                            },
                        ];
                    }
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "QUIZ",
                        content: quizArray,
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "SUMMARY": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "SUMMARY",
                        content: { summary: typeof parsed?.text === "string" ? parsed.text : "" },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "FLASH_CARDS_GRID":
                case "FLASH_CARDS":
                case "FLASHCARD": {
                    const cards = Array.isArray(parsed) ? parsed : (parsed?.cards || []);
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "FLASH_CARDS_GRID",
                        content: { cards },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "FLASH_CARDS_STACK": {
                    const cards = Array.isArray(parsed) ? parsed : (parsed?.cards || []);
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "FLASH_CARDS_STACK",
                        content: { cards },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "ACCORDION": {
                    const rawItems = Array.isArray(parsed) ? parsed : (parsed?.items || []);
                    const sorted = [...rawItems].sort((a: any, b: any) => (a?.orderIndex ?? 0) - (b?.orderIndex ?? 0));
                    const first = sorted[0] || {};
                    const iconStyleServer = String(first?.iconStyle ?? "Arrow");
                    const iconStyle = iconStyleServer === "PlusMinus" ? "plus-minus" : "arrow-up-down";
                    const iconPositionServer = String(first?.iconPosition ?? "Left");
                    const iconPosition = iconPositionServer === "Right" ? "right" : "left";

                    const items = sorted.map((i: any, idx: number) => ({
                        id: i?.id || `item-${crypto.randomUUID()}-${idx}`,
                        title: i?.title || "",
                        description: i?.content || "",
                    }));

                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "ACCORDION",
                        content: { items, iconStyle, iconPosition },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "TAB": {
                    const apiTabs = Array.isArray(parsed) ? parsed : (parsed?.tabs || []);
                    const sortedTabs = [...apiTabs]
                        .sort((a: any, b: any) => (a.orderIndex || 0) - (b.orderIndex || 0))
                        .map((tab: any) => ({
                            id: tab.id || `tab-${Date.now()}-${tab.orderIndex || 0}`,
                            title: tab.title || "",
                            content: tab.content || "",
                        }));
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TAB",
                        content: { tabs: sortedTabs },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "SUBHEADING_ONLY":
                case "SUBHEADING_ONLY":
                case "PARAGRAPH_WITH_SUBHEADING":
                case "TEXT_WITH_SUBHEADING": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: (b.type === "SUBHEADING_ONLY" || b.type === "SUBHEADING_ONLY") ? "SUBHEADING_ONLY" : "TEXT_WITH_SUBHEADING",
                        content: {
                            heading: typeof parsed?.subheading === "string" ? parsed.subheading : (typeof parsed?.heading === "string" ? parsed.heading : ""),
                            text: typeof parsed?.text === "string" ? parsed.text : "",
                        },
                        serverId: b.id,
                    } as Block & { serverId?: string };
                }
                case "FOUR_COLUMN_IMAGE":
                case "IMAGE_GRID": {
                    const imgs = [parsed?.image1, parsed?.image2, parsed?.image3, parsed?.image4];
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "IMAGE_GRID",
                        content: {
                            images: imgs.map(img => ({
                                url: img?.fileId ? `${baseUrl}/api/files/${img.fileId}` : "",
                                alt: img?.altText || "",
                                caption: img?.caption || "",
                                fileId: img?.fileId || null
                            }))
                        },
                        serverId: b.id,
                    } as any;
                }
                case "IMAGE_CAROUSEL": {
                    const carouselItems = Array.isArray(parsed?.items) ? parsed.items : (Array.isArray(parsed?.images) ? parsed.images : []);
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "IMAGE_CAROUSEL",
                        content: {
                            items: carouselItems.map((img: any, idx: number) => ({
                                url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : (img.url || ""),
                                alt: img.altText || img.alt || "",
                                caption: img.caption || "",
                                fileId: img.fileId || null,
                                orderIndex: img.orderIndex || idx + 1
                            }))
                        },
                        serverId: b.id,
                    } as any;
                }
                case "TIMELINE":
                case "TIMELINE_VIEW": {
                    let timelineItems: any[] = [];
                    if (Array.isArray(parsed)) {
                        timelineItems = parsed;
                    } else if (parsed?.items && Array.isArray(parsed.items)) {
                        timelineItems = parsed.items;
                    }

                    const normalizedItems = timelineItems.map((it: any, i: number) => ({
                        ...it,
                        orderIndex: i + 1,
                        media: it.media ? {
                            ...it.media,
                            url: it.media.fileId ? `${baseUrl}/api/files/${it.media.fileId}` : (it.media.url || '')
                        } : null
                    }));

                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TIMELINE_VIEW",
                        content: normalizedItems,
                        serverId: b.id,
                    } as any;
                }
                case "STEP_FLOW": {
                    let processItems: any[] = [];
                    if (Array.isArray(parsed)) {
                        processItems = parsed;
                    } else if (parsed && typeof parsed === 'object') {
                        const intro = parsed.introduction || { title: "Introduction", text: "", isHidden: false };
                        const summary = parsed.summary || { title: "Summary", text: "", isHidden: false };
                        const steps = Array.isArray(parsed.steps) ? parsed.steps : [];

                        processItems = [
                            { ...intro, type: 'intro', id: 'intro', orderIndex: 1 },
                            ...steps.map((s: any, i: number) => ({ ...s, type: 'step', orderIndex: i + 2 })),
                            { ...summary, type: 'summary', id: 'summary', orderIndex: steps.length + 2 }
                        ];

                    }

                    const normalizedItems = processItems.map((it: any) => {
                        const item = { ...it };
                        if (item.media && item.media.fileId) {
                            item.media.url = `${baseUrl}/api/files/${item.media.fileId}`;
                        }
                        return item;
                    });

                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "STEP_FLOW",
                        content: normalizedItems,
                        serverId: b.id,
                    } as any;
                }
                case "BAR_CHART":
                case "LINE_CHART":
                case "TREND_CHAT":
                case "PIE_CHART":
                case "DISTRIBUTION_CHAT": {
                    const chartType =
                        b.type === "BAR_CHART"
                            ? "BAR_CHART"
                            : (b.type === "LINE_CHART" || b.type === "TREND_CHAT")
                                ? "TREND_CHAT"
                                : "DISTRIBUTION_CHAT";
                    const normalizedChart = normalizeChartContent(parsed);
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: chartType,
                        content: normalizedChart,
                        serverId: b.id,
                    } as any;
                }
                case "BULLETED_LIST":
                case "NUMBERED_LIST":
                case "CHECKBOX_LIST":
                case "LIST":
                case "bulleted-list":
                case "checkbox-list":
                case "number-list":
                case "list": {
                    const items = Array.isArray(parsed?.items)
                        ? parsed.items
                        : (Array.isArray(parsed) ? parsed : []);
                    const normalizedListType = String(parsed?.listType || parsed?.style || "").toLowerCase();

                    const blockType =
                        b.type === "CHECKBOX_LIST" || b.type === "checkbox-list" || normalizedListType === "checkbox"
                            ? "CHECKBOX_LIST"
                            : b.type === "NUMBERED_LIST" || b.type === "number-list" || normalizedListType === "number" || normalizedListType === "numbered"
                                ? "NUMBERED_LIST"
                                : "BULLETED_LIST";

                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: blockType,
                        content: {
                            items: items
                                .map((it: any, idx: number) => {
                                    let text = "";
                                    if (typeof it === "string") text = it;
                                    else if (typeof it?.listItem === "string") text = it.listItem;
                                    else if (typeof it?.content === "string") text = it.content;
                                    else if (typeof it?.text === "string") text = it.text;
                                    return { text, orderIndex: idx + 1 };
                                })
                                .filter((item: any) => item.text.trim().length > 0)
                        },
                        serverId: b.id,
                    } as any;
                }
                case "SECTION_BREAK":
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "SECTION_BREAK",
                        content: {},
                        serverId: b.id,
                    } as any;
                case "STEP_MARKER":
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "STEP_MARKER",
                        content: {},
                        serverId: b.id,
                    } as any;
                case "SPACING":
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "SPACING",
                        content: normalizeSpacingContent(parsed),
                        serverId: b.id,
                    } as any;
                case "CHECKPOINT": {
                    const normalizedCheckpoint = normalizeCheckpointContent(parsed);
                    const cachedHint = checkpointDraft[String(b.id)]?.hintText || "";
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "CHECKPOINT",
                        content: {
                            ...parsed,
                            ...normalizedCheckpoint,
                            hintText: normalizedCheckpoint.hintText || cachedHint,
                        },
                        serverId: b.id,
                    } as any;
                }
                case "ACTION_BUTTON":
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "ACTION_BUTTON",
                        content: {
                            buttonText: typeof parsed?.buttonText === "string" ? parsed.buttonText : "",
                            supportingText: typeof parsed?.supportingText === "string" ? parsed.supportingText : "",
                            actionType: typeof parsed?.actionType === "string" ? parsed.actionType : "WEB_LINK",
                            destination: typeof parsed?.destination === "string" ? parsed.destination : "",
                        },
                        serverId: b.id,
                    } as any;
                case "ACTION_BUTTON_GROUP":
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "ACTION_BUTTON_GROUP",
                        content: {
                            buttons: (Array.isArray(parsed?.buttons) ? parsed.buttons : (Array.isArray(parsed?.items) ? parsed.items : [])).map((item: any, idx: number) => ({
                                id: item.id || crypto.randomUUID(),
                                buttonText: item.buttonText || "",
                                supportingText: item.supportingText || "",
                                actionType: item.actionType || "WEB_LINK",
                                destination: item.destination || "",
                                orderIndex: typeof item.orderIndex === 'number' ? item.orderIndex : idx
                            })),
                        },
                        serverId: b.id,
                    } as any;
                case "INTERACTIVE_IMAGE": {
                    const markers = Array.isArray(parsed?.markers) ? parsed.markers : [];
                    const normalizedMarkers = markers.map((m: any) => {
                        let media = m.media;
                        if (media?.type === "image" && media.image?.fileId) {
                            media = {
                                ...media,
                                image: {
                                    ...media.image,
                                    url: `${baseUrl}/api/files/${media.image.fileId}`
                                }
                            };
                        } else if (media?.fileId) {
                            media = {
                                ...media,
                                url: `${baseUrl}/api/files/${media.fileId}`
                            };
                        }

                        return {
                            ...m,
                            id: m.id || `marker-${crypto.randomUUID()}`,
                            media
                        };
                    });

                    const bg = parsed?.backgroundImage || parsed?.image || {};
                    const bgFileId = bg.fileId || null;

                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "INTERACTIVE_IMAGE",
                        content: {
                            backgroundImage: bgFileId ? {
                                url: `${baseUrl}/api/files/${bgFileId}`,
                                fileId: bgFileId,
                                altText: bg.altText || ""
                            } : bg,
                            markers: normalizedMarkers
                        },
                        serverId: b.id,
                    } as any;
                }
                case "BANNER_IMAGE": {
                    const img = parsed?.image || {};
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "BANNER_IMAGE",
                        content: {
                            image: {
                                url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : "",
                                altText: img.altText || "",
                                fileId: img.fileId
                            },
                            caption: parsed?.caption || ""
                        },
                        serverId: b.id,
                    } as any;
                }
                case "CODE_EXAMPLE": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "CODE_EXAMPLE",
                        content: {
                            code: parsed?.code || "",
                            supportingText: parsed?.supportingText || ""
                        },
                        serverId: b.id,
                    } as any;
                }
                case "SORT_AND_LEARN": {
                    const groups = Array.isArray(parsed?.groups) ? parsed.groups : [];
                    const cards = Array.isArray(parsed?.cards) ? parsed.cards : (Array.isArray(parsed?.items) ? parsed.items : []);
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "SORT_AND_LEARN",
                        content: {
                            groups: groups.map((g: any, idx: number) => ({
                                id: g.id || `group-${crypto.randomUUID()}`,
                                title: g.title || "",
                                orderIndex: typeof g.orderIndex === 'number' ? g.orderIndex : idx
                            })),
                            cards: cards.map((c: any, idx: number) => ({
                                id: c.id || `card-${crypto.randomUUID()}`,
                                text: c.text || "",
                                groupId: c.groupId || "",
                                orderIndex: typeof c.orderIndex === 'number' ? c.orderIndex : idx
                            }))
                        },
                        serverId: b.id,
                    } as any;
                }
                case "TABLE":
                case "table": {
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TABLE",
                        content: parsed,
                        serverId: b.id,
                    } as any;
                }
                case "SCENARIO":
                case "scenario": {
                    const raw =
                        parsed && typeof parsed === "object" && !Array.isArray(parsed)
                            ? parsed
                            : {};
                    const isApiPayload =
                        isScenarioApiPayload(raw) || isScenarioApiPayloadEnvelope(raw);
                    const internal = isApiPayload ? parseScenarioApiPayload(raw) : raw;
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "SCENARIO",
                        content: normalizeScenario(internal),
                        serverId: b.id,
                    } as any;
                }
                default:
                    return {
                        id: b.id || `blk-${crypto.randomUUID()}`,
                        type: "TEXT",
                        content: "",
                        serverId: b.id,
                    } as Block;
            }
        });

    if (normalizedBlocks[0]?.type !== "TITLE") {
        normalizedBlocks.unshift({
            id: `blk-${crypto.randomUUID()}`,
            type: "TITLE",
            content: "Lesson Title",
        });
    }

    return normalizedBlocks;
};

/**
 * Normalizes blocks specifically for the Preview Renderer.
 * Maps server-side types to the kebab-case types expected by BlockRenderer.
 */
export const normalizePreviewBlocks = (serverBlocks: any[]): Block[] => {
    if (!Array.isArray(serverBlocks)) return [];

    return serverBlocks.map((b: any) => {
        let parsed: any = b?.content ?? b?.contentJson;
        if (typeof parsed === 'string') {
            try { parsed = JSON.parse(parsed); } catch { parsed = {}; }
        }

        const type = b.type;

        switch (type) {
            case 'TITLE':
                return { id: b.id, type: 'title', content: parsed?.text || '' } as Block;
            case 'HEADING_TEXT':
                return { id: b.id, type: 'heading-text', content: { heading: parsed?.heading || '', text: parsed?.text || '' } } as Block;
            case 'HEADING_ONLY':
                return { id: b.id, type: 'heading-only', content: { heading: parsed?.heading || '' } } as Block;
            case 'TEXT':
                if (parsed?.subheading) {
                    return { id: b.id, type: 'subheading-with-paragraph', content: { heading: parsed.subheading, text: parsed.text || '' } } as Block;
                }
                const textContent = typeof parsed === 'string' ? parsed : (parsed?.text || '');
                return { id: b.id, type: 'text', content: textContent } as Block;
            case 'TWO_COLUMN_TEXT':
                return { id: b.id, type: 'two-column-text', content: { column1: parsed?.column1 || '', column2: parsed?.column2 || '' } } as Block;
            case 'THREE_COLUMN_TEXT':
                return { id: b.id, type: 'three-column-text', content: { column1: parsed?.column1 || '', column2: parsed?.column2 || '', column3: parsed?.column3 || '' } } as Block;
            case 'SUMMARY':
                return { id: b.id, type: 'summary', content: { summary: parsed?.text || '' } } as Block;
            case 'BANNER_IMAGE': {
                const img = parsed?.image || {};
                return { id: b.id, type: 'BANNER_IMAGE', content: { image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : '', altText: img.altText || '', fileId: img.fileId }, caption: parsed?.caption || '' } } as unknown as Block;
            }
            case 'IMAGE':
                return { id: b.id, type: 'image', content: { url: parsed?.fileId ? `${baseUrl}/api/files/${parsed?.fileId}` : '', alt: parsed?.altText || '', fileId: parsed?.fileId } } as Block;
            case 'TWO_COLUMN_IMAGE': {
                const img1 = parsed?.image1 || {};
                const img2 = parsed?.image2 || {};
                return { id: b.id, type: 'two-column-image', content: { images: [{ url: img1.fileId ? `${baseUrl}/api/files/${img1.fileId}` : '', alt: img1.altText || '', fileId: img1.fileId }, { url: img2.fileId ? `${baseUrl}/api/files/${img2.fileId}` : '', alt: img2.altText || '', fileId: img2.fileId }] } } as unknown as Block;
            }
            case 'THREE_COLUMN_IMAGE': {
                const img1 = parsed?.image1 || {};
                const img2 = parsed?.image2 || {};
                const img3 = parsed?.image3 || {};
                return { id: b.id, type: 'three-column-image', content: { images: [{ url: img1.fileId ? `${baseUrl}/api/files/${img1.fileId}` : '', alt: img1.altText || '', fileId: img1.fileId }, { url: img2.fileId ? `${baseUrl}/api/files/${img2.fileId}` : '', alt: img2.altText || '', fileId: img2.fileId }, { url: img3.fileId ? `${baseUrl}/api/files/${img3.fileId}` : '', alt: img3.altText || '', fileId: img3.fileId }] } } as unknown as Block;
            }
            case 'IMAGE_TEXT_BOTTOM': {
                const img = parsed?.image || {};
                return { id: b.id, type: 'image-text-bottom', content: { image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : '', alt: img.altText || '', fileId: img.fileId }, text: parsed?.text || '' } } as unknown as Block;
            }
            case 'TEXT_IMAGE_BOTTOM': {
                const img = parsed?.image || {};
                return { id: b.id, type: 'text-image-bottom', content: { text: parsed?.text || '', image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : '', alt: img.altText || '', fileId: img.fileId } } } as unknown as Block;
            }
            case 'IMAGE_TEXT_RIGHT': {
                const img = parsed?.image || {};
                return { id: b.id, type: 'image-text-right', content: { image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : '', alt: img.altText || '', fileId: img.fileId }, text: parsed?.text || '' } } as unknown as Block;
            }
            case 'TEXT_IMAGE_LEFT': {
                const img = parsed?.image || {};
                return { id: b.id, type: 'text-image-left', content: { text: parsed?.text || '', image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : '', alt: img.altText || '', fileId: img.fileId } } } as unknown as Block;
            }
            case 'VIDEO':
                return { id: b.id, type: 'video', content: { url: parsed?.fileId ? `${baseUrl}/api/files/${parsed?.fileId}` : '', title: parsed?.title || '', fileId: parsed?.fileId } } as Block;
            case 'TWO_COLUMN_VIDEO': {
                const v1 = parsed?.video1 || {};
                const v2 = parsed?.video2 || {};
                return { id: b.id, type: 'two-column-video', content: { videos: [{ url: v1.fileId ? `${baseUrl}/api/files/${v1.fileId}` : '', title: v1.title || '', fileId: v1.fileId }, { url: v2.fileId ? `${baseUrl}/api/files/${v2.fileId}` : '', title: v2.title || '', fileId: v2.fileId }] } } as unknown as Block;
            }
            case 'THREE_COLUMN_VIDEO': {
                const v1 = parsed?.video1 || {};
                const v2 = parsed?.video2 || {};
                const v3 = parsed?.video3 || {};
                return { id: b.id, type: 'three-column-video', content: { videos: [{ url: v1.fileId ? `${baseUrl}/api/files/${v1.fileId}` : '', title: v1.title || '', fileId: v1.fileId }, { url: v2.fileId ? `${baseUrl}/api/files/${v2.fileId}` : '', title: v2.title || '', fileId: v2.fileId }, { url: v3.fileId ? `${baseUrl}/api/files/${v3.fileId}` : '', title: v3.title || '', fileId: v3.fileId }] } } as unknown as Block;
            }
            case 'VIDEO_TEXT_BOTTOM': {
                const vid = parsed?.video || {};
                return { id: b.id, type: 'video-text-bottom', content: { video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : '', title: vid.title || '', fileId: vid.fileId }, text: parsed?.text || '' } } as unknown as Block;
            }
            case 'TEXT_VIDEO_BOTTOM': {
                const vid = parsed?.video || {};
                return { id: b.id, type: 'text-video-bottom', content: { text: parsed?.text || '', video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : '', title: vid.title || '', fileId: vid.fileId } } } as unknown as Block;
            }
            case 'VIDEO_TEXT_RIGHT': {
                const vid = parsed?.video || {};
                return { id: b.id, type: 'video-text-right', content: { video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : '', title: vid.title || '', fileId: vid.fileId }, text: parsed?.text || '' } } as unknown as Block;
            }
            case 'TEXT_VIDEO_LEFT': {
                const vid = parsed?.video || {};
                return { id: b.id, type: 'text-video-left', content: { text: parsed?.text || '', video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : '', title: vid.title || '', fileId: vid.fileId } } } as unknown as Block;
            }
            case 'QUOTE':
                return { id: b.id, type: 'quote', content: { text: parsed?.text || '', author: parsed?.author || '', image: parsed?.image ? { ...parsed.image, url: parsed.image.fileId ? `${baseUrl}/api/files/${parsed.image.fileId}` : (parsed.image.url || '') } : undefined } } as Block;
            case 'QUOTE_LARGE_TEXT':
                return { id: b.id, type: 'quote-large-text', content: { text: parsed?.text || '', author: parsed?.author || '', image: parsed?.image ? { ...parsed.image, url: parsed.image.fileId ? `${baseUrl}/api/files/${parsed.image.fileId}` : (parsed.image.url || '') } : undefined } } as Block;
            case 'QUOTE_BOXED':
                return { id: b.id, type: 'quote-boxed', content: { text: parsed?.text || '', author: parsed?.author || '', image: parsed?.image ? { ...parsed.image, url: parsed.image.fileId ? `${baseUrl}/api/files/${parsed.image.fileId}` : (parsed.image.url || '') } : undefined } } as Block;
            case 'QUOTE_CAROUSEL': {
                const quotes = (parsed?.quotes || []).map((q: any) => ({
                    text: q.text || '',
                    author: q.author || '',
                    image: q.image ? { ...q.image, url: q.image.fileId ? `${baseUrl}/api/files/${q.image.fileId}` : (q.image.url || '') } : undefined
                }));
                return { id: b.id, type: 'quote-carousel', content: { quotes } } as Block;
            }
            case 'QUIZ': {
                let questions: any[] = [];
                if (Array.isArray(parsed)) {
                    questions = parsed.map((q: any, idx: number) => ({
                        id: q.id || `q-${b.id}-${idx}`,
                        question: q.question || '',
                        options: q.options || [],
                        answer: q.correctAnswer ?? q.answer ?? '',
                        quizType: q.quizType || (Array.isArray(q?.answer || q?.correctAnswer) ? 'multiple-choice' : 'single-choice'),
                        targetItems: q.targetItems || [],
                        draggableItems: q.draggableItems || [],
                        answerMappings: q.answerMappings || [],
                    }));
                } else if (parsed && typeof parsed === 'object') {
                    questions = [{
                        id: `q-${b.id}`,
                        quizType: parsed?.quizType || 'single-choice',
                        question: parsed.question || '',
                        options: parsed.options || [],
                        answer: parsed.correctAnswer || parsed.answer || '',
                        targetItems: parsed.targetItems || [],
                        draggableItems: parsed.draggableItems || [],
                        answerMappings: parsed.answerMappings || [],
                    }];
                }
                return { id: b.id, type: 'quiz', content: questions } as Block;
            }
            case 'FLASH_CARDS':
            case 'FLASHCARD':
            case 'FLASH_CARDS_GRID':
                return { id: b.id, type: 'flash_cards_grid', content: parsed || {} } as Block;
            case 'FLASH_CARDS_STACK':
                return { id: b.id, type: 'flash_cards_stack', content: parsed || {} } as Block;
            case 'ACCORDION':
                return { id: b.id, type: 'accordion', content: Array.isArray(parsed) ? parsed : [] } as Block;
            case 'SUBHEADING_ONLY':
                return { id: b.id, type: 'subheading', content: { heading: parsed?.subheading || parsed?.heading || '', text: parsed?.text || '' } } as Block;
            case 'PARAGRAPH_WITH_SUBHEADING':
                return { id: b.id, type: 'subheading-with-paragraph', content: { heading: parsed?.subheading || parsed?.heading || '', text: parsed?.text || '' } } as Block;
            case 'TAB':
            case 'TABS':
                return { id: b.id, type: 'tabs', content: parsed || {} } as Block;
            case 'FOUR_COLUMN_IMAGE': {
                const img1 = parsed?.image1 || {};
                const img2 = parsed?.image2 || {};
                const img3 = parsed?.image3 || {};
                const img4 = parsed?.image4 || {};
                return {
                    id: b.id,
                    type: 'four-column-image',
                    content: {
                        images: [
                            { url: img1.fileId ? `${baseUrl}/api/files/${img1.fileId}` : '', alt: img1.altText || '', fileId: img1.fileId },
                            { url: img2.fileId ? `${baseUrl}/api/files/${img2.fileId}` : '', alt: img2.altText || '', fileId: img2.fileId },
                            { url: img3.fileId ? `${baseUrl}/api/files/${img3.fileId}` : '', alt: img3.altText || '', fileId: img3.fileId },
                            { url: img4.fileId ? `${baseUrl}/api/files/${img4.fileId}` : '', alt: img4.altText || '', fileId: img4.fileId }
                        ]
                    }
                } as unknown as Block;
            }
            case 'IMAGE_CAROUSEL': {
                const rawItems = parsed?.items || parsed?.images || [];
                const items = rawItems.map((img: any) => ({
                    url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : (img.url || ''),
                    alt: img.altText || img.alt || '',
                    fileId: img.fileId
                }));
                return { id: b.id, type: 'image-carousel', content: { items } } as Block;
            }
            case "INTERACTIVE_IMAGE": {
                const bg = parsed?.backgroundImage || parsed?.image || {};
                const markers = (parsed?.markers || []).map((marker: any) => ({
                    ...marker,
                    icon: marker.icon || marker.style || 'plus',
                    media: marker.media ? {
                        ...marker.media,
                        url: (marker.media.image?.fileId || marker.media.fileId)
                            ? `${baseUrl}/api/files/${marker.media.image?.fileId || marker.media.fileId}`
                            : (marker.media.image?.url || marker.media.url || ''),
                        image: marker.media.image ? {
                            ...marker.media.image,
                            url: marker.media.image.fileId ? `${baseUrl}/api/files/${marker.media.image.fileId}` : (marker.media.image.url || '')
                        } : undefined
                    } : null
                }));
                return {
                    id: b.id,
                    type: 'interactive-image',
                    content: {
                        backgroundImage: {
                            url: bg.fileId ? `${baseUrl}/api/files/${bg.fileId}` : (bg.url || ''),
                            altText: bg.altText || '',
                            fileId: bg.fileId
                        },
                        markers
                    }
                } as Block;
            }
            case 'TIMELINE': {
                const items = (parsed?.items || (Array.isArray(parsed) ? parsed : [])).map((it: any) => ({
                    ...it,
                    media: it.media ? {
                        ...it.media,
                        url: it.media.fileId ? `${baseUrl}/api/files/${it.media.fileId}` : (it.media.url || '')
                    } : null
                }));
                return { id: b.id, type: 'timeline', content: items } as Block;
            }
            case 'STEP_FLOW': {
                let processItems: any[] = [];
                if (Array.isArray(parsed)) {
                    processItems = parsed;
                } else if (parsed && typeof parsed === 'object') {
                    const intro = parsed.introduction || { title: "Introduction", text: "", isHidden: false, type: 'intro' };
                    const summary = parsed.summary || { title: "Summary", text: "", isHidden: false, type: 'summary' };
                    const steps = (parsed.steps || []).map((s: any) => ({ ...s, type: 'step' }));

                    processItems = [
                        { ...intro, type: 'intro', id: 'intro', orderIndex: 1 },
                        ...steps.map((s: any, i: number) => ({ ...s, orderIndex: i + 2 })),
                        { ...summary, type: 'summary', id: 'summary', orderIndex: steps.length + 2 }
                    ];
                }

                const normalizedItems = processItems.map((item: any) => ({
                    ...item,
                    media: item.media ? {
                        ...item.media,
                        url: item.media.fileId ? `${baseUrl}/api/files/${item.media.fileId}` : (item.media.url || '')
                    } : null
                }));

                return {
                    id: b.id,
                    type: 'STEP_FLOW',
                    content: normalizedItems,
                } as Block;
            }
            case 'SECTION_BREAK':
                return { id: b.id, type: 'section-break', content: {} } as Block;
            case 'STEP_MARKER':
                return { id: b.id, type: 'step-marker', content: {} } as Block;
            case 'SPACING':
                return { id: b.id, type: 'spacing', content: normalizeSpacingContent(parsed) } as Block;
            case 'CHECKPOINT':
                return {
                    id: b.id,
                    type: 'checkpoint',
                    content: { ...parsed, ...normalizeCheckpointContent(parsed) },
                } as Block;
            case 'BAR_CHART':
                return {
                    id: b.id,
                    type: 'bar-chart',
                    content: normalizeChartContent(parsed),
                } as Block;
            case 'LINE_CHART':
                return {
                    id: b.id,
                    type: 'line-chart',
                    content: normalizeChartContent(parsed),
                } as Block;
            case 'PIE_CHART':
                return {
                    id: b.id,
                    type: 'pie-chart',
                    content: normalizeChartContent(parsed),
                } as Block;
            case 'BULLETED_LIST':
            case 'NUMBERED_LIST':
            case 'CHECKBOX_LIST':
            case 'LIST': {
                const listItems = Array.isArray(parsed?.items) ? parsed.items : (Array.isArray(parsed) ? parsed : []);
                const normalizedListType = String(parsed?.listType || parsed?.style || '').toLowerCase();
                const blockType =
                    b.type === 'CHECKBOX_LIST' || normalizedListType === 'checkbox'
                        ? 'checkbox-list'
                        : b.type === 'NUMBERED_LIST' || normalizedListType === 'number' || normalizedListType === 'numbered'
                            ? 'number-list'
                            : b.type === 'BULLETED_LIST' || normalizedListType === 'bullet' || normalizedListType === 'bulleted'
                                ? 'bulleted-list'
                                : 'bulleted-list';
                return {
                    id: b.id,
                    type: blockType,
                    content: {
                        listType: normalizedListType || (b.type === 'NUMBERED_LIST' ? 'number' : (b.type === 'CHECKBOX_LIST' ? 'checkbox' : 'bullet')),
                        items: listItems.map((it: any) => {
                            if (typeof it === 'string') return it;
                            return String(it?.text ?? it?.listItem ?? it?.content ?? '');
                        }).filter((item: string) => item.trim().length > 0),
                    },
                } as Block;
            }
            case 'ACTION_BUTTON':
                return {
                    id: b.id,
                    type: 'ACTION_BUTTON',
                    content: {
                        buttonText: parsed?.buttonText || "",
                        supportingText: parsed?.supportingText || "",
                        actionType: parsed?.actionType || "WEB_LINK",
                        destination: parsed?.destination || "",
                    }
                } as Block;
            case 'ACTION_BUTTON_GROUP':
                return {
                    id: b.id,
                    type: 'ACTION_BUTTON_GROUP',
                    content: {
                        items: Array.isArray(parsed?.items) ? parsed.items : []
                    }
                } as Block;
            case 'SORT_AND_LEARN':
                return {
                    id: b.id,
                    type: 'SORT_AND_LEARN',
                    content: parsed || {}
                } as Block;
            case 'TABLE':
            case 'table':
                return {
                    id: b.id,
                    type: 'TABLE',
                    content: parsed || {}
                } as Block;
            default:
                return { id: b.id, type: 'text', content: '' } as Block;
        }
    });
};

export const makeBlockPayload = (b: any, orderIndex: number, excludeId: boolean = false) => {
    const basePayload: any = {
        orderIndex,
        order: orderIndex,
    };

    if (!excludeId) {
        const sid = b.serverId || (b.id && !b.id.startsWith("blk-") ? b.id : null);
        basePayload.id = sid || null;
    }

    const content = b.content || {};

    switch (b.type) {
        case "FLASH_CARDS_GRID": {
            const cards = Array.isArray(b.content?.cards) ? b.content.cards : (Array.isArray(b.content) ? b.content : []);
            return {
                ...basePayload,
                type: "FLASH_CARDS_GRID",
                content: cards.map((c: any, idx: number) => ({ ...c, orderIndex: idx + 1 })),
            } as any;
        }
        case "FLASH_CARDS_STACK": {
            const cards = Array.isArray(b.content?.cards) ? b.content.cards : (Array.isArray(b.content) ? b.content : []);
            return {
                ...basePayload,
                type: "FLASH_CARDS_STACK",
                content: cards.map((c: any, idx: number) => ({ ...c, orderIndex: idx + 1 })),
            } as any;
        }
        case "ACCORDION": {
            const iconStyleRaw = b.content?.iconStyle || "arrow-up-down";
            const iconStyle = iconStyleRaw === "plus-minus" ? "PlusMinus" : "Arrow";
            const iconPositionRaw = b.content?.iconPosition || "left";
            const iconPosition = iconPositionRaw === "right" ? "Right" : "Left";

            const items = Array.isArray(b.content?.items) ? b.content.items : [];

            return {
                ...basePayload,
                type: "ACCORDION",
                content: items.map((it: any, idx: number) => ({
                    title: it.title || "",
                    content: it.description || "",
                    iconStyle,
                    orderIndex: idx + 1,
                    iconPosition,
                })),
            } as any;
        }
        case "TAB": {
            const tabs = Array.isArray(b.content?.tabs) ? b.content.tabs : [];
            const transformedTabs = tabs.map((tab: any, idx: number) => ({
                title: tab.title || "",
                content: tab.content || "",
                orderIndex: idx + 1,
                id: tab.id || `tab-${Date.now()}-${idx}`,
            }));

            return {
                ...basePayload,
                type: "TAB",
                content: transformedTabs,
            } as any;
        }
        case "TITLE":
            return {
                ...basePayload,
                type: "TITLE",
                content: { text: typeof b.content === "string" ? b.content : (b.content?.text || "") },
            };
        case "TEXT":
            return {
                ...basePayload,
                type: "TEXT",
                content: { text: typeof b.content === "string" ? b.content : (b.content?.text || "") },
            };
        case "IMAGE":
            return {
                ...basePayload,
                type: "IMAGE",
                content: {
                    altText: b.content?.alt || "Alt text for the image",
                    ...(b.content?.fileId && b.content.fileId !== "placeholder" ? { fileId: b.content.fileId } : {}),
                },
            } as any;
        case "TWO_COLUMN_IMAGE": {
            const img1 = Array.isArray(b.content?.images) ? b.content.images[0] : undefined;
            const img2 = Array.isArray(b.content?.images) ? b.content.images[1] : undefined;
            return {
                ...basePayload,
                type: "TWO_COLUMN_IMAGE",
                content: {
                    image1: { altText: img1?.alt || "", ...(img1?.fileId && img1.fileId !== "placeholder" ? { fileId: img1.fileId } : {}) },
                    image2: { altText: img2?.alt || "", ...(img2?.fileId && img2.fileId !== "placeholder" ? { fileId: img2.fileId } : {}) },
                },
            } as any;
        }
        case "THREE_COLUMN_IMAGE": {
            const img1 = Array.isArray(b.content?.images) ? b.content.images[0] : undefined;
            const img2 = Array.isArray(b.content?.images) ? b.content.images[1] : undefined;
            const img3 = Array.isArray(b.content?.images) ? b.content.images[2] : undefined;
            return {
                ...basePayload,
                type: "THREE_COLUMN_IMAGE",
                content: {
                    image1: { altText: img1?.alt || "", ...(img1?.fileId && img1.fileId !== "placeholder" ? { fileId: img1.fileId } : {}) },
                    image2: { altText: img2?.alt || "", ...(img2?.fileId && img2.fileId !== "placeholder" ? { fileId: img2.fileId } : {}) },
                    image3: { altText: img3?.alt || "", ...(img3?.fileId && img3.fileId !== "placeholder" ? { fileId: img3.fileId } : {}) },
                },
            } as any;
        }
        case "IMAGE_GRID": {
            const imgs = Array.isArray(b.content?.images) ? b.content.images : [];
            const payload: any = { ...basePayload, type: "IMAGE_GRID", content: {} };
            imgs.forEach((img: any, idx: number) => {
                payload.content[`image${idx + 1}`] = {
                    altText: img.alt || "",
                    caption: img.caption || "",
                    ...(img.fileId && img.fileId !== "placeholder" ? { fileId: img.fileId } : {})
                };
            });
            return payload;
        }
        case "IMAGE_CAROUSEL": {
            const carouselItems = Array.isArray(b.content?.items) ? b.content.items : [];
            return {
                ...basePayload,
                type: "IMAGE_CAROUSEL",
                content: {
                    items: carouselItems.map((img: any, idx: number) => ({
                        altText: img.alt || "",
                        caption: img.caption || "",
                        orderIndex: idx + 1,
                        ...(img.fileId && img.fileId !== "placeholder" ? { fileId: img.fileId } : {})
                    }))
                }
            };
        }
        case "IMAGE_TEXT_BOTTOM": {
            const img = b.content?.image || {};
            return {
                ...basePayload,
                type: "IMAGE_TEXT_BOTTOM",
                content: {
                    image: { altText: img.alt || "", ...(img.fileId && img.fileId !== "placeholder" ? { fileId: img.fileId } : {}) },
                    text: b.content?.text || ""
                }
            };
        }
        case "TEXT_IMAGE_BOTTOM": {
            const img = b.content?.image || {};
            return {
                ...basePayload,
                type: "TEXT_IMAGE_BOTTOM",
                content: {
                    text: b.content?.text || "",
                    image: { altText: img.alt || "", ...(img.fileId && img.fileId !== "placeholder" ? { fileId: img.fileId } : {}) }
                }
            };
        }
        case "IMAGE_TEXT_RIGHT": {
            const img = b.content?.image || {};
            return {
                ...basePayload,
                type: "IMAGE_TEXT_RIGHT",
                content: {
                    image: { altText: img.alt || "", ...(img.fileId && img.fileId !== "placeholder" ? { fileId: img.fileId } : {}) },
                    text: b.content?.text || ""
                }
            };
        }
        case "TEXT_IMAGE_LEFT": {
            const img = b.content?.image || {};
            return {
                ...basePayload,
                type: "TEXT_IMAGE_LEFT",
                content: {
                    text: b.content?.text || "",
                    image: { altText: img.alt || "", ...(img.fileId && img.fileId !== "placeholder" ? { fileId: img.fileId } : {}) }
                }
            };
        }
        case "RESOURCE_FILE":
            return {
                ...basePayload,
                type: "RESOURCE_FILE",
                content: {
                    fileId: b.content?.fileId || "",
                    displayName: b.content?.displayName || "",
                    description: b.content?.description || "",
                    allowDownload: b.content?.allowDownload ?? true,
                },
            } as any;
        case "VIDEO":
            return {
                ...basePayload,
                type: "VIDEO",
                content: {
                    title: b.content?.title || "",
                    ...(b.content?.fileId && b.content.fileId !== "placeholder" ? { fileId: b.content.fileId } : {}),
                },
            } as any;
        case "TWO_COLUMN_VIDEO": {
            const vids = Array.isArray(b.content?.videos) ? b.content.videos : [];
            return {
                ...basePayload,
                type: "TWO_COLUMN_VIDEO",
                content: {
                    video1: { title: vids[0]?.title || "", ...(vids[0]?.fileId && vids[0].fileId !== "placeholder" ? { fileId: vids[0].fileId } : {}) },
                    video2: { title: vids[1]?.title || "", ...(vids[1]?.fileId && vids[1].fileId !== "placeholder" ? { fileId: vids[1].fileId } : {}) },
                },
            } as any;
        }
        case "THREE_COLUMN_VIDEO": {
            const vids = Array.isArray(b.content?.videos) ? b.content.videos : [];
            return {
                ...basePayload,
                type: "THREE_COLUMN_VIDEO",
                content: {
                    video1: { title: vids[0]?.title || "", ...(vids[0]?.fileId && vids[0].fileId !== "placeholder" ? { fileId: vids[0].fileId } : {}) },
                    video2: { title: vids[1]?.title || "", ...(vids[1]?.fileId && vids[1].fileId !== "placeholder" ? { fileId: vids[1].fileId } : {}) },
                    video3: { title: vids[2]?.title || "", ...(vids[2]?.fileId && vids[2].fileId !== "placeholder" ? { fileId: vids[2].fileId } : {}) },
                },
            } as any;
        }
        case "VIDEO_TEXT_BOTTOM": {
            const vid = b.content?.video || {};
            return {
                ...basePayload,
                type: "VIDEO_TEXT_BOTTOM",
                content: {
                    video: { title: vid.title || "", ...(vid.fileId && vid.fileId !== "placeholder" ? { fileId: vid.fileId } : {}) },
                    text: b.content?.text || ""
                }
            };
        }
        case "TEXT_VIDEO_BOTTOM": {
            const vid = b.content?.video || {};
            return {
                ...basePayload,
                type: "TEXT_VIDEO_BOTTOM",
                content: {
                    text: b.content?.text || "",
                    video: { title: vid.title || "", ...(vid.fileId && vid.fileId !== "placeholder" ? { fileId: vid.fileId } : {}) }
                }
            };
        }
        case "VIDEO_TEXT_RIGHT": {
            const vid = b.content?.video || {};
            return {
                ...basePayload,
                type: "VIDEO_TEXT_RIGHT",
                content: {
                    video: { title: vid.title || "", ...(vid.fileId && vid.fileId !== "placeholder" ? { fileId: vid.fileId } : {}) },
                    text: b.content?.text || ""
                }
            };
        }
        case "TEXT_VIDEO_LEFT": {
            const vid = b.content?.video || {};
            return {
                ...basePayload,
                type: "TEXT_VIDEO_LEFT",
                content: {
                    text: b.content?.text || "",
                    video: { title: vid.title || "", ...(vid.fileId && vid.fileId !== "placeholder" ? { fileId: vid.fileId } : {}) }
                }
            };
        }
        case "AUDIO_PLAYER":
            return {
                ...basePayload,
                type: "AUDIO_PLAYER",
                content: {
                    title: b.content?.title || "",
                    caption: b.content?.caption || "",
                    ...(b.content?.fileId && b.content.fileId !== "placeholder" ? { fileId: b.content.fileId } : {}),
                },
            } as any;
        case "EMBED":
            return {
                ...basePayload,
                type: "EMBED",
                content: {
                    input: b.content?.input || "",
                    originalUrl: b.content?.originalUrl || "",
                    embedUrl: b.content?.embedUrl || "",
                    title: b.content?.title || "",
                    description: b.content?.description || "",
                    thumbnail: b.content?.thumbnail || "",
                    provider: b.content?.provider || "",
                    providerUrl: b.content?.providerUrl || "",
                    favicon: b.content?.favicon || "",
                    showMetaData: b.content?.showMetaData ?? true,
                },
            } as any;
        case "QUOTE":
        case "QUOTE_LARGE_TEXT":
        case "QUOTE_BOXED":
            return {
                ...basePayload,
                type: b.type,
                content: {
                    text: b.content?.text || "",
                    author: b.content?.author || "",
                    image: b.content?.image?.fileId ? {
                        altText: b.content.image.alt || "",
                        fileId: b.content.image.fileId
                    } : undefined
                },
            } as any;
        case "QUOTE_CAROUSEL":
            return {
                ...basePayload,
                type: "QUOTE_CAROUSEL",
                content: {
                    quotes: (b.content?.quotes || []).map((q: any) => ({
                        text: q.text || "",
                        author: q.author || "",
                        image: q.image?.fileId ? {
                            altText: q.image.alt || "",
                            fileId: q.image.fileId
                        } : undefined
                    }))
                },
            } as any;
        case "QUOTE_WITH_IMAGE":
            return {
                ...basePayload,
                type: "QUOTE_WITH_IMAGE",
                content: {
                    quoteText: b.content?.quoteText || "",
                    authorName: b.content?.authorName || "",
                    avatar: {
                        altText: b.content?.avatar?.altText || "",
                        fileId: b.content?.avatar?.fileId || null
                    },
                    backgroundImage: {
                        altText: b.content?.backgroundImage?.altText || "",
                        fileId: b.content?.backgroundImage?.fileId || null
                    },
                    overlay: b.content?.overlay || { type: "DARK", opacity: 0.5 }
                },
            } as any;
        case "QUIZ":
            return {
                ...basePayload,
                type: "QUIZ",
                content: b.content,
            } as any;
        case "SUMMARY":
            return {
                ...basePayload,
                type: "SUMMARY",
                content: { text: b.content?.summary || "" },
            } as any;
        case "HEADING_ONLY":
            return {
                ...basePayload,
                type: "HEADING_ONLY",
                content: { heading: b.content?.heading || "" },
            } as any;
        case "HEADING_TEXT":
            return {
                ...basePayload,
                type: "HEADING_TEXT",
                content: {
                    heading: b.content?.heading || "",
                    text: b.content?.text || "",
                },
            } as any;
        case "SUBHEADING_ONLY":
            return {
                ...basePayload,
                type: "SUBHEADING_ONLY",
                content: { subheading: b.content?.heading || "" },
            } as any;
        case "TEXT_WITH_SUBHEADING":
            return {
                ...basePayload,
                type: "TEXT",
                content: {
                    subheading: b.content?.heading || "",
                    text: b.content?.text || "",
                },
            } as any;
        case "TWO_COLUMN_TEXT":
            return {
                ...basePayload,
                type: "TWO_COLUMN_TEXT",
                content: {
                    column1: b.content?.column1 || "",
                    column2: b.content?.column2 || "",
                },
            } as any;
        case "THREE_COLUMN_TEXT":
            return {
                ...basePayload,
                type: "THREE_COLUMN_TEXT",
                content: {
                    column1: b.content?.column1 || "",
                    column2: b.content?.column2 || "",
                    column3: b.content?.column3 || "",
                },
            } as any;
        case "CHECKPOINT":
            return {
                ...basePayload,
                type: "CHECKPOINT",
                content: mapCheckpointContentToApi(b.content),
            } as any;
        case "ANNOUNCEMENT":
            return {
                ...basePayload,
                type: "ANNOUNCEMENT",
                content: { text: b.content?.text || "" },
            } as any;
        case "ANNOUNCEMENT_NOTE":
            return {
                ...basePayload,
                type: "ANNOUNCEMENT_NOTE",
                content: {
                    text: b.content?.text || "",
                    icon: b.content?.icon || "info",
                },
            } as any;
        case "BAR_CHART":
        case "LINE_CHART":
        case "TREND_CHAT":
        case "PIE_CHART":
        case "DISTRIBUTION_CHAT":
            return {
                ...basePayload,
                type: b.type,
                content: b.content,
            } as any;
        case "BULLETED_LIST":
        case "NUMBERED_LIST":
        case "CHECKBOX_LIST":
            return {
                ...basePayload,
                type: "LIST",
                content: {
                    items: b.content?.items || [],
                    listType: b.type === "BULLETED_LIST" ? "bulleted" : b.type === "NUMBERED_LIST" ? "numbered" : "checkbox",
                },
            } as any;
        case "SECTION_BREAK":
            return {
                ...basePayload,
                type: "SECTION_BREAK",
                content: {},
            } as any;
        case "STEP_MARKER":
            return {
                ...basePayload,
                type: "STEP_MARKER",
                content: {},
            } as any;
        case "SPACING":
            return {
                ...basePayload,
                type: "SPACING",
                content: b.content,
            } as any;
        case "ACTION_BUTTON":
            return {
                ...basePayload,
                type: "ACTION_BUTTON",
                content: b.content,
            } as any;
        case "ACTION_BUTTON_GROUP":
            return {
                ...basePayload,
                type: "ACTION_BUTTON_GROUP",
                content: b.content,
            } as any;
        case "INTERACTIVE_IMAGE": {
            const bg = b.content?.backgroundImage || {};
            const markers = (b.content?.markers || []).map((m: any) => {
                const marker = { ...m };
                if (marker.media && marker.media.url) {
                    delete marker.media.url;
                }
                return marker;
            });
            return {
                ...basePayload,
                type: "INTERACTIVE_IMAGE",
                content: {
                    backgroundImage: {
                        altText: bg.altText || "",
                        fileId: bg.fileId || null
                    },
                    markers
                }
            };
        }
        case "BANNER_IMAGE": {
            const img = b.content?.image || {};
            return {
                ...basePayload,
                type: "BANNER_IMAGE",
                content: {
                    image: {
                        altText: img.altText || "",
                        fileId: img.fileId || null
                    },
                    caption: b.content?.caption || ""
                }
            };
        }
        case "CODE_EXAMPLE":
            return {
                ...basePayload,
                type: "CODE_EXAMPLE",
                content: b.content,
            };
        case "SORT_AND_LEARN":
            return {
                ...basePayload,
                type: "SORT_AND_LEARN",
                content: b.content,
            };
        case "TIMELINE_VIEW":
            return {
                ...basePayload,
                type: "TIMELINE",
                content: (b.content || []).map((item: any) => {
                    const it = { ...item };
                    if (it.media && it.media.url) {
                        delete it.media.url;
                    }
                    return it;
                }),
            };
        case "STEP_FLOW":
            return {
                ...basePayload,
                type: "STEP_FLOW",
                content: (b.content || []).map((item: any) => {
                    const it = { ...item };
                    if (it.media && it.media.url) {
                        delete it.media.url;
                    }
                    return it;
                }),
            };
        case "TABLE":
            return {
                ...basePayload,
                type: "TABLE",
                content: b.content,
            };
        case "SCENARIO":
        case "scenario":
            return {
                ...basePayload,
                type: "SCENARIO",
                content: serializeScenarioApiPayload(normalizeScenario(content), {
                    blockId: basePayload.id ?? null,
                }),
            };
        default:
            return {
                ...basePayload,
                type: "TEXT",
                content: { text: "" },
            };
    }
};

/**
 * Returns the initial content structure for a new block of the given type.
 * This prevents UI issues like "[object Object]" by providing correct default types (string vs object).
 */
export const getInitialBlockContent = (type: string): any => {
    const normalizedType = type.toUpperCase().replace(/-/g, "_");

    switch (normalizedType) {
        case "TITLE":
            return "Lesson Title";
        case "TEXT":
            return "";
        case "HEADING_ONLY":
            return { heading: "" };
        case "HEADING_TEXT":
            return { heading: "", text: "" };
        case "SUBHEADING_ONLY":
        case "SUBHEADING_ONLY":
            return { heading: "" };
        case "TEXT_WITH_SUBHEADING":
        case "SUBHEADING_WITH_PARAGRAPH":
        case "PARAGRAPH_WITH_SUBHEADING":
            return { heading: "", text: "" };
        case "IMAGE":
            return { url: "", alt: "", fileId: "" };
        case "BANNER_IMAGE":
            return { image: { url: "", altText: "", fileId: "" }, caption: "" };
        case "TWO_COLUMN_IMAGE":
            return { images: [{ url: "", alt: "", fileId: "" }, { url: "", alt: "" }] };
        case "THREE_COLUMN_IMAGE":
            return { images: [{ url: "", alt: "" }, { url: "", alt: "" }, { url: "", alt: "" }] };
        case "IMAGE_GRID":
        case "FOUR_COLUMN_IMAGE":
            return { images: Array(4).fill(null).map(() => ({ url: "", alt: "", caption: "" })) };
        case "IMAGE_CAROUSEL":
            return { items: [] };
        case "IMAGE_TEXT_BOTTOM":
        case "TEXT_IMAGE_BOTTOM":
        case "IMAGE_TEXT_RIGHT":
        case "TEXT_IMAGE_LEFT":
            return { image: { url: "", alt: "" }, text: "" };
        case "VIDEO":
            return { url: "", title: "" };
        case "AUDIO":
        case "AUDIO_PLAYER":
            return { url: "", title: "", caption: "" };
        case "QUIZ":
            return [];
        case "SUMMARY":
            return { summary: "" };
        case "FLASH_CARDS_GRID":
        case "FLASH_CARDS_STACK":
        case "FLASH_CARDS":
        case "FLASHCARD":
            return { cards: [] };
        case "ACCORDION":
            return { items: [], iconStyle: "arrow-up-down", iconPosition: "left" };
        case "TAB":
        case "TABS":
            return { tabs: [] };
        case "TIMELINE":
        case "TIMELINE_VIEW":
            return [];
        case "STEP_FLOW":
            return [];
        case "BAR_CHART":
        case "LINE_CHART":
        case "TREND_CHAT":
        case "PIE_CHART":
        case "DISTRIBUTION_CHAT":
            return { title: "", description: "", series: [] };
        case "BULLETED_LIST":
        case "NUMBERED_LIST":
        case "CHECKBOX_LIST":
        case "LIST":
            return { items: [] };
        case "QUOTE":
        case "QUOTE_LARGE_TEXT":
        case "QUOTE_BOXED":
            return { text: "", author: "" };
        case "QUOTE_CAROUSEL":
            return { quotes: [] };
        case "QUOTE_WITH_IMAGE":
        case "QUOTE_BG_IMAGE":
            return { quoteText: "", authorName: "", avatar: {}, backgroundImage: {}, overlay: { type: "DARK", opacity: 0.5 } };
        case "ANNOUNCEMENT":
            return { text: "" };
        case "ANNOUNCEMENT_NOTE":
        case "CALLOUT_NOTE":
            return { text: "", icon: "info" };
        case "ACTION_BUTTON":
            return { buttonText: "", supportingText: "", actionType: "WEB_LINK", destination: "" };
        case "ACTION_BUTTON_GROUP":
            return { buttons: [] };
        case "INTERACTIVE_IMAGE":
            return { backgroundImage: { url: "", altText: "" }, markers: [] };
        case "CODE_EXAMPLE":
            return { code: "", supportingText: "" };
        case "SORT_AND_LEARN":
            return { groups: [], cards: [] };
        case "TABLE":
            return { rows: [] };
        case "EMBED":
            return { originalUrl: "", embedUrl: "", title: "", showMetaData: true };
        case "CHECKPOINT":
            return { labelText: "Continue", completionRule: "none" };
        case "SCENARIO":
            return normalizeScenario({
                version: 1,
                settings: { allowBackNavigation: true },
                scenes: [],
            });
        case "SPACING":
            return { height: "medium" };
        case "SECTION_BREAK":
        case "STEP_MARKER":
            return {};
        default:
            return "";
    }
};
