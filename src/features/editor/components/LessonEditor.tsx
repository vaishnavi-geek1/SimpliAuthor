"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lesson, Block, BlockType } from "@/types/course";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Save, ArrowLeft, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import EditorCanvas from "@/features/editor/components/blocks/editorCanvas";
import BlockSettings from "@/features/editor/components/blocks/blockSetting";
import { getLastTrigger } from "@/lib/focus-tracker";
import { normalizeChartContent } from "@/features/editor/components/blocks/chart/chartUtils";
import {
    normalizeCheckpointContent,
    mapCheckpointContentToApi,
    isTrackableBlockType,
    readCheckpointAuthoringDraft,
    writeCheckpointAuthoringDraft,
} from "@/lib/checkpointUtils";
import { normalizeSpacingContent } from "@/lib/spacingUtils";
import { useModuleLessonsByCourseId } from "@/features/courses/api/use-courses";
import { useLessonById } from "@/features/courses/api/use-lessons";
import { useModuleById } from "@/features/courses/api/use-modules";
const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface LessonEditorProps {
    lessonId: string;
    lessonTitle: string;
    breadcrumbs: { label: string; href?: string }[];
    backUrl: string;
    backLabel: string;
    previewUrl: string;
    serverBlocks: any[] | undefined;
    blocksLoading: boolean;
    isSaving: boolean;
    onSaveBlocks: (payload: any[]) => Promise<void>;
    onUpdateBlocks: (payload: any[]) => Promise<void>;
    onDeleteBlock: (serverId: string) => Promise<void>;
    isLessonTemplate?: boolean;
}

export default function LessonEditor({
    lessonId,
    lessonTitle,
    breadcrumbs,
    backUrl,
    backLabel,
    previewUrl,
    serverBlocks,
    blocksLoading,
    isSaving,
    onSaveBlocks,
    onUpdateBlocks,
    onDeleteBlock,
    isLessonTemplate = false,
}: LessonEditorProps) {
    const router = useRouter();
    const [lesson, setLesson] = useState<Lesson | null>(null);
    const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [checkpointSlideoutError, setCheckpointSlideoutError] = useState<string | null>(null);
    const [pendingBlock, setPendingBlock] = useState<Block | null>(null);
    const [pendingBlockIndex, setPendingBlockIndex] = useState<number | null>(null);
    const prevSettingsOpen = useRef(isSettingsOpen);

    useEffect(() => {
        if (prevSettingsOpen.current && !isSettingsOpen) {
            // Modal just closed, restore focus
            const trigger = getLastTrigger();
            if (trigger) {
                setTimeout(() => {
                    trigger.focus();
                }, 100);
            }
        }
        prevSettingsOpen.current = isSettingsOpen;
    }, [isSettingsOpen]);



    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const [isDirty, setIsDirty] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [loadingBlocks, setLoadingBlocks] = useState<Set<string>>(new Set());
    const isBusy = isSaving || isUploading;
    const [blockToDelete, setBlockToDelete] = useState<{ id: string; serverId?: string } | null>(null);
    const [showExitDialog, setShowExitDialog] = useState(false);

    const { data: lessonMeta } = useLessonById(lessonId);
    const { data: module } = useModuleById(lessonMeta?.moduleId);
    const courseId = lessonMeta?.courseId || module?.courseId;
    const { data: moduleLessons } = useModuleLessonsByCourseId(courseId);

    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = "";
                return "";
            }
        };
        if (isDirty) {
            window.addEventListener("beforeunload", handleBeforeUnload);
        } else {
            window.removeEventListener("beforeunload", handleBeforeUnload);
        }
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [isDirty]);

    const handleBack = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
        e.preventDefault();
        if (isDirty) {
            setShowExitDialog(true);
        } else {
            router.push(backUrl);
        }
    };

    const confirmExit = () => {
        setShowExitDialog(false);
        router.push(backUrl);
    };

    const cancelExit = () => {
        setShowExitDialog(false);
    };

    useEffect(() => {
        if (isDirty) return;
        const initializedRef =
            (LessonEditor as any)._initRef ||
            ((LessonEditor as any)._initRef = {
                initialized: false,
                hash: null as string | null,
            });

        const init = () => {
            if (blocksLoading) return;
            if (typeof lessonId !== "string") return;
            const blocks = serverBlocks || [];
            const hash = JSON.stringify(blocks);
            if (initializedRef.initialized && initializedRef.hash === hash) {
                setLoading(false);
                return;
            }
            if (initializedRef.initialized && isDirty) {
                setLoading(false);
                return;
            }

            let normalizedBlocks: Block[];
            if (blocks.length === 0) {
                normalizedBlocks = [
                    { id: `blk-${crypto.randomUUID()}`, type: "TITLE", content: "Lesson Title" } as Block,
                    { id: `blk-${crypto.randomUUID()}`, type: "TEXT", content: "Start typing your lesson content here." } as Block,
                ];
            } else {
                const checkpointDraft = readCheckpointAuthoringDraft(lessonId);
                normalizedBlocks = blocks
                    .sort((a: any, b: any) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
                    .map((b: any) => {
                        let parsed: any = b?.content;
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
                                } as Block & { serverId?: string };
                            }
                            case "HEADING_ONLY": {
                                return {
                                    id: b.id || `blk-${crypto.randomUUID()}`,
                                    type: "HEADING_ONLY",
                                    content: { heading: typeof parsed?.heading === "string" ? parsed.heading : "" },
                                    serverId: b.id,
                                } as Block & { serverId?: string };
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
                                } as Block & { serverId?: string };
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
                                    } as Block & { serverId?: string };
                                }
                                return {
                                    id: b.id || `blk-${crypto.randomUUID()}`,
                                    type: "TEXT",
                                    content: typeof parsed?.text === "string" ? parsed.text : "",
                                    serverId: b.id,
                                } as Block & { serverId?: string };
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
                                } as Block & { serverId?: string };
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
                                } as Block & { serverId?: string };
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
                                } as Block & { serverId?: string };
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
                            case "SUBHEADING":
                            case "SUBHEADING_ONLY":
                            case "PARAGRAPH_WITH_SUBHEADING":
                            case "TEXT_WITH_SUBHEADING": {
                                return {
                                    id: b.id || `blk-${crypto.randomUUID()}`,
                                    type: (b.type === "SUBHEADING" || b.type === "SUBHEADING_ONLY") ? "SUBHEADING_ONLY" : "TEXT_WITH_SUBHEADING",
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
                                    // Handle legacy structure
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
                                // Use centralized normalization to handle both old and new schemas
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
                                    // Handle new nested media image structure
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
                                        // Legacy media structure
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
            }

            if (isDirty) {
                setLoading(false);
                return;
            }

            const model: Lesson = {
                id: lessonId,
                moduleId: "unknown",
                title: "Untitled Lesson",
                blocks: normalizedBlocks,
            } as any;

            if (!isDirty) setLesson(model);
            initializedRef.initialized = true;
            initializedRef.hash = hash;
            setLoading(false);
        };
        init();
        return () => {
            initializedRef.initialized = false;
            initializedRef.hash = null;
        };
    }, [lessonId, serverBlocks, blocksLoading]);

    useEffect(() => {
        try {
            if (typeof lessonId === "string") {
                const key = ["blocks", "byLesson", lessonId];
                (window as any).___rqForceRefetch?.(key);
            }
        } catch { }
    }, [lessonId]);

    const handleSave = async () => {
        if (isBusy) return;
        if (!lesson) return;
        let checkpointOrder = 0;
        const checkpointDraft = lesson.blocks.reduce<Record<string, { hintText: string }>>((acc, block, index) => {
            if (block.type === "CHECKPOINT") {
                const normalized = normalizeCheckpointContent(block.content);
                acc[block.id] = { hintText: normalized.hintText || "" };
                // Keep an order-based fallback for newly created blocks
                // whose temporary client id changes after save.
                acc[`order:${index}`] = { hintText: normalized.hintText || "" };
                acc[`checkpoint-order:${checkpointOrder}`] = { hintText: normalized.hintText || "" };
                checkpointOrder += 1;
            }
            return acc;
        }, {});
        writeCheckpointAuthoringDraft(lessonId, checkpointDraft);

        const headingBlocks = lesson.blocks.filter(
            (b) => b.type === "HEADING_ONLY" || b.type === "HEADING_TEXT" || b.type === "TEXT_WITH_SUBHEADING"
        );

        const htmlToPlainText = (html: string) => {
            if (typeof window !== "undefined") {
                const div = document.createElement("div");
                div.innerHTML = html;
                return (div.textContent || div.innerText || "").trim();
            }
            return html.replace(/<[^>]*>/g, "").trim();
        };

        for (const block of headingBlocks) {
            const headingContent = (block.content as any)?.heading || "";
            const plainHeading = htmlToPlainText(String(headingContent));

            if (!plainHeading && block.type !== "TEXT_WITH_SUBHEADING") {
                setSelectedBlockId(block.id);
                setIsSettingsOpen(true);
                const blockType =
                    block.type === "HEADING_ONLY" ? "Heading Only" :
                        block.type === "HEADING_TEXT" ? "Heading with Text" : "Subheading with Text";
                toast({
                    variant: "destructive",
                    title: "Validation Error",
                    description: `${blockType} block cannot have an empty heading. Please add content before saving.`,
                });
                return;
            }

            // Also check text content for types that require it
            if (block.type === "HEADING_TEXT" || block.type === "TEXT_WITH_SUBHEADING") {
                const textContent = (block.content as any)?.text || "";
                const plainText = htmlToPlainText(String(textContent));
                if (!plainText) {
                    setSelectedBlockId(block.id);
                    setIsSettingsOpen(true);
                    const blockType = block.type === "HEADING_TEXT" ? "Heading with Text" : "Subheading with Text";
                    toast({
                        variant: "destructive",
                        title: "Validation Error",
                        description: `${blockType} block cannot have empty text content. Please add content before saving.`,
                    });
                    return;
                }
            }
        }

        // Checkpoint configuration validation before save/preview.
        // This prevents silent runtime lock states for invalid prerequisite setups.
        for (let i = 0; i < lesson.blocks.length; i++) {
            const block = lesson.blocks[i];
            if (block.type !== "CHECKPOINT" && block.type !== "checkpoint") continue;
            const c = normalizeCheckpointContent(block.content);
            if (c.locked === false || c.completionType === "none") continue;
            const previous = i > 0 ? lesson.blocks[i - 1] : null;
            const blocksAbove = i > 0 ? lesson.blocks.slice(0, i) : [];
            if (c.completionType === "complete-previous" && !(previous && isTrackableBlockType(previous.type))) {
                setSelectedBlockId(block.id);
                setIsSettingsOpen(true);
                setCheckpointSlideoutError("Complete block directly above requires a supported interactive block immediately above.");
                return;
            }
            if (c.completionType === "complete-all-above" && !blocksAbove.some((b) => isTrackableBlockType(b.type))) {
                setSelectedBlockId(block.id);
                setIsSettingsOpen(true);
                setCheckpointSlideoutError("Complete all blocks above requires at least one supported interactive block above.");
                return;
            }
        }

        const quizBlocks = lesson.blocks.filter((b) => b.type === "QUIZ");
        for (const block of quizBlocks) {
            const questions = Array.isArray(block.content) ? block.content : [];
            let qIndex = 0;
            for (const q of questions) {
                qIndex++;
                if (q.quizType === 'drag-and-drop') {
                    const hasEmptyTarget = q.targetItems?.some((t: any) => !t.label?.trim());
                    const hasEmptyDraggable = q.draggableItems?.some((d: any) => !d.label?.trim());

                    if (hasEmptyTarget || hasEmptyDraggable) {
                        setSelectedBlockId(block.id);
                        setIsSettingsOpen(true);
                        toast({
                            variant: "destructive",
                            title: "Validation Error",
                            description: `Question ${qIndex}: Drag and drop choices/matches cannot be empty.`,
                        });
                        return;
                    }

                    const draggableIds = Array.from(new Set(q.draggableItems?.map((d: any) => d.id) || []));
                    const mappedItemIds = new Set(q.answerMappings?.map((m: any) => m.itemId) || []);

                    const unmapped = draggableIds.some((dId: any) => !mappedItemIds.has(dId));
                    if (unmapped) {
                        setSelectedBlockId(block.id);
                        setIsSettingsOpen(true);
                        toast({
                            variant: "destructive",
                            title: "Validation Error",
                            description: `Question ${qIndex}: Please map all choices to their correct targets in Drag and drop Quiz block.`,
                        });
                        return;
                    }
                }
            }
        }

        const quoteBlocks = lesson.blocks.filter((b) =>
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
                    setSelectedBlockId(block.id);
                    setIsSettingsOpen(true);
                    toast({
                        variant: "destructive",
                        title: "Validation Error",
                        description: "Quote Carousel must have at least one quote, and all quotes must have text and an author.",
                    });
                    return;
                }
            } else if (type === "QUOTE_WITH_IMAGE" || type === "QUOTE_BG_IMAGE" || block.type === "quote-bg-image") {
                if (!content?.quoteText?.trim() || !content?.authorName?.trim() || !content?.backgroundImage?.fileId || content.backgroundImage.fileId === "placeholder") {
                    setSelectedBlockId(block.id);
                    setIsSettingsOpen(true);
                    toast({
                        variant: "destructive",
                        title: "Validation Error",
                        description: "Quote with Image requires quote text, author name, and a background image.",
                    });
                    return;
                }
            } else {
                if (!htmlToPlainText(content?.text || "") || !String(content?.author || "").trim()) {
                    setSelectedBlockId(block.id);
                    setIsSettingsOpen(true);
                    toast({
                        variant: "destructive",
                        title: "Validation Error",
                        description: "Quote block requires both quote text and an author name.",
                    });
                    return;
                }
            }
        }

        const imageVideoBlocks = lesson.blocks.filter((b) =>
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
                setSelectedBlockId(block.id);
                setIsSettingsOpen(true);
                toast({
                    variant: "destructive",
                    title: "Validation Error",
                    description: `Please select a valid image or video for the ${block.type.replace(/-/g, " ")} block before saving.`,
                });
                return;
            }
        }

        const actionButtonBlocks = lesson.blocks.filter((b) =>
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
                    setSelectedBlockId(block.id);
                    setIsSettingsOpen(true);
                    toast({
                        variant: "destructive",
                        title: "Validation Error",
                        description: `${buttonLabel} label cannot be empty.`,
                    });
                    return;
                }

                if (button.actionType !== "EXIT_COURSE" && !button.destination?.trim()) {
                    setSelectedBlockId(block.id);
                    setIsSettingsOpen(true);
                    toast({
                        variant: "destructive",
                        title: "Validation Error",
                        description: `Please configure a destination for ${buttonLabel}.`,
                    });
                    return;
                }

                if (button.actionType === "WEB_LINK") {
                    const urlRegex = /^(https?:\/\/)?([\w\-]+\.)+[\w\-]+(\/[\w\-\.\/?%&=]*)?$/i;
                    if (!urlRegex.test(button.destination)) {
                        setSelectedBlockId(block.id);
                        setIsSettingsOpen(true);
                        toast({
                            variant: "destructive",
                            title: "Validation Error",
                            description: `Invalid URL format for ${buttonLabel}.`,
                        });
                        return;
                    }
                }

                if (button.actionType === "EMAIL") {
                    const emails = button.destination.split(',').map((e: string) => {
                        const trimmed = e.trim();
                        return trimmed.startsWith("mailto:") ? trimmed.substring(7) : trimmed;
                    }).filter(Boolean);

                    button.destination = emails.join(', ');

                    if (emails.length === 0) {
                        setSelectedBlockId(block.id);
                        setIsSettingsOpen(true);
                        toast({
                            variant: "destructive",
                            title: "Validation Error",
                            description: `Please provide at least one email for ${buttonLabel}.`,
                        });
                        return;
                    }

                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    const invalidEmail = emails.find((e: string) => !emailRegex.test(e));
                    if (invalidEmail) {
                        setSelectedBlockId(block.id);
                        setIsSettingsOpen(true);
                        toast({
                            variant: "destructive",
                            title: "Validation Error",
                            description: `Invalid email format (${invalidEmail}) for ${buttonLabel}.`,
                        });
                        return;
                    }
                }
            }
        }

        const chartBlocks = lesson.blocks.filter((b) =>
            ["BAR_CHART", "LINE_CHART", "PIE_CHART", "TREND_CHAT", "DISTRIBUTION_CHAT"].includes(b.type)
        );

        for (const block of chartBlocks) {
            const content = block.content || {};
            if (!content.chartTitle?.trim()) {
                setSelectedBlockId(block.id);
                setIsSettingsOpen(true);
                toast({
                    variant: "destructive",
                    title: "Validation Error",
                    description: "Chart Title is required. Please enter a title before saving.",
                });
                return;
            }

            const items = Array.isArray(content.items) ? content.items : [];
            if (items.length === 0) {
                setSelectedBlockId(block.id);
                setIsSettingsOpen(true);
                toast({
                    variant: "destructive",
                    title: "Validation Error",
                    description: "At least one chart item is required.",
                });
                return;
            }

            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                if (!String(item?.title ?? item?.label ?? "").trim()) {
                    setSelectedBlockId(block.id);
                    setIsSettingsOpen(true);
                    toast({
                        variant: "destructive",
                        title: "Validation Error",
                        description: `Item ${i + 1} title is required for the chart.`,
                    });
                    return;
                }
                if (!Number.isFinite(Number(item?.value))) {
                    setSelectedBlockId(block.id);
                    setIsSettingsOpen(true);
                    toast({
                        variant: "destructive",
                        title: "Validation Error",
                        description: `Item ${i + 1} must have a numeric value.`,
                    });
                    return;
                }
            }
        }

        const checkpointBlocks = lesson.blocks.filter((b) => b.type === "CHECKPOINT");
        for (const block of checkpointBlocks) {
            const checkpointContent = normalizeCheckpointContent(block.content);
            if (checkpointContent.locked === false) continue;
            if (checkpointContent.completionType !== "complete-previous") continue;

            const checkpointIndex = lesson.blocks.findIndex((candidate) => candidate.id === block.id);
            const previousBlock = checkpointIndex > 0 ? lesson.blocks[checkpointIndex - 1] : null;
            if (previousBlock && isTrackableBlockType(previousBlock.type)) continue;

            setSelectedBlockId(block.id);
            setIsSettingsOpen(true);
            toast({
                variant: "destructive",
                title: "Validation Error",
                description: "Complete block directly above requires a supported interactive block immediately above.",
            });
            return;
        }

        try {

            const makeBlockPayload = (b: any, orderIndex: number, isUpdate: boolean = false) => {
                const basePayload = {
                    id: b.serverId,
                    orderIndex,
                    order: orderIndex,
                };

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
                    case "IMAGE_TEXT_BOTTOM":
                        return {
                            ...basePayload,
                            type: "IMAGE_TEXT_BOTTOM",
                            content: {
                                image: { altText: b.content?.image?.alt || "", ...(b.content?.image?.fileId && b.content.image.fileId !== "placeholder" ? { fileId: b.content.image.fileId } : {}) },
                                text: b.content?.text || "",
                            },
                        } as any;
                    case "TEXT_IMAGE_BOTTOM":
                        return {
                            ...basePayload,
                            type: "TEXT_IMAGE_BOTTOM",
                            content: {
                                text: b.content?.text || "",
                                image: { altText: b.content?.image?.alt || "", ...(b.content?.image?.fileId && b.content.image.fileId !== "placeholder" ? { fileId: b.content.image.fileId } : {}) },
                            },
                        } as any;
                    case "IMAGE_TEXT_RIGHT":
                        return {
                            ...basePayload,
                            type: "IMAGE_TEXT_RIGHT",
                            content: {
                                image: { altText: b.content?.image?.alt || "", ...(b.content?.image?.fileId && b.content.image.fileId !== "placeholder" ? { fileId: b.content.image.fileId } : {}) },
                                text: b.content?.text || "",
                            },
                        } as any;
                    case "TEXT_IMAGE_LEFT":
                        return {
                            ...basePayload,
                            type: "TEXT_IMAGE_LEFT",
                            content: {
                                text: b.content?.text || "",
                                image: { altText: b.content?.image?.alt || "", ...(b.content?.image?.fileId && b.content.image.fileId !== "placeholder" ? { fileId: b.content.image.fileId } : {}) },
                            },
                        } as any;
                    case "AUDIO_PLAYER":
                        return {
                            ...basePayload,
                            type: "AUDIO_PLAYER",
                            content: {
                                title: b.content?.title || "",
                                caption: b.content?.caption || "",
                                ...(b.content?.fileId && b.content.fileId !== "placeholder" ? { fileId: b.content.fileId } : {}),
                            },
                        };
                    case "VIDEO":
                        return {
                            ...basePayload,
                            type: "VIDEO",
                            content: {
                                title: b.content?.title || "",
                                ...(b.content?.fileId && b.content.fileId !== "placeholder" ? { fileId: b.content.fileId } : {}),
                            },
                        };
                    case "RESOURCE_FILE":
                        return {
                            ...basePayload,
                            type: "RESOURCE_FILE",
                            content: {
                                fileId: b.content?.fileId || "",
                                displayName: b.content?.displayName || "",
                                description: b.content?.description || "Download file",
                                allowDownload: b.content?.allowDownload ?? true,
                            },
                        } as any;
                    case "TWO_COLUMN_VIDEO": {
                        const v1 = Array.isArray(b.content?.videos) ? b.content.videos[0] : undefined;
                        const v2 = Array.isArray(b.content?.videos) ? b.content.videos[1] : undefined;
                        return {
                            ...basePayload,
                            type: "TWO_COLUMN_VIDEO",
                            content: {
                                video1: { title: v1?.title || "", ...(v1?.fileId && v1.fileId !== "placeholder" ? { fileId: v1.fileId } : {}) },
                                video2: { title: v2?.title || "", ...(v2?.fileId && v2.fileId !== "placeholder" ? { fileId: v2.fileId } : {}) },
                            },
                        } as any;
                    }
                    case "THREE_COLUMN_VIDEO": {
                        const v1 = Array.isArray(b.content?.videos) ? b.content.videos[0] : undefined;
                        const v2 = Array.isArray(b.content?.videos) ? b.content.videos[1] : undefined;
                        const v3 = Array.isArray(b.content?.videos) ? b.content.videos[2] : undefined;
                        return {
                            ...basePayload,
                            type: "THREE_COLUMN_VIDEO",
                            content: {
                                video1: { title: v1?.title || "", ...(v1?.fileId && v1.fileId !== "placeholder" ? { fileId: v1.fileId } : {}) },
                                video2: { title: v2?.title || "", ...(v2?.fileId && v2.fileId !== "placeholder" ? { fileId: v2.fileId } : {}) },
                                video3: { title: v3?.title || "", ...(v3?.fileId && v3.fileId !== "placeholder" ? { fileId: v3.fileId } : {}) },
                            },
                        } as any;
                    }
                    case "VIDEO_TEXT_BOTTOM":
                        return {
                            ...basePayload,
                            type: "VIDEO_TEXT_BOTTOM",
                            content: {
                                video: { title: b.content?.video?.title || "", ...(b.content?.video?.fileId && b.content.video.fileId !== "placeholder" ? { fileId: b.content.video.fileId } : {}) },
                                text: b.content?.text || "",
                            },
                        } as any;
                    case "TEXT_VIDEO_BOTTOM":
                        return {
                            ...basePayload,
                            type: "TEXT_VIDEO_BOTTOM",
                            content: {
                                text: b.content?.text || "",
                                video: { title: b.content?.video?.title || "", ...(b.content?.video?.fileId && b.content.video.fileId !== "placeholder" ? { fileId: b.content.video.fileId } : {}) },
                            },
                        } as any;
                    case "VIDEO_TEXT_RIGHT":
                        return {
                            ...basePayload,
                            type: "VIDEO_TEXT_RIGHT",
                            content: {
                                video: { title: b.content?.video?.title || "", ...(b.content?.video?.fileId && b.content.video.fileId !== "placeholder" ? { fileId: b.content.video.fileId } : {}) },
                                text: b.content?.text || "",
                            },
                        } as any;
                    case "TEXT_VIDEO_LEFT":
                        return {
                            ...basePayload,
                            type: "TEXT_VIDEO_LEFT",
                            content: {
                                text: b.content?.text || "",
                                video: { title: b.content?.video?.title || "", ...(b.content?.video?.fileId && b.content.video.fileId !== "placeholder" ? { fileId: b.content.video.fileId } : {}) },
                            },
                        } as any;
                    case "QUOTE":
                        return {
                            ...basePayload,
                            type: "QUOTE",
                            content: {
                                text: b.content?.text || "",
                                author: b.content?.author || "",
                                image: b.content?.image?.fileId ? {
                                    fileId: b.content.image.fileId,
                                    altText: b.content.image.alt || ""
                                } : undefined
                            },
                        };
                    case "QUOTE_LARGE_TEXT":
                        return {
                            ...basePayload,
                            type: "QUOTE_LARGE_TEXT",
                            content: {
                                text: b.content?.text || "",
                                author: b.content?.author || "",
                                image: b.content?.image?.fileId ? {
                                    fileId: b.content.image.fileId,
                                    altText: b.content.image.alt || ""
                                } : undefined
                            },
                        };
                    case "QUOTE_BOXED":
                        return {
                            ...basePayload,
                            type: "QUOTE_BOXED",
                            content: {
                                text: b.content?.text || "",
                                author: b.content?.author || "",
                                image: b.content?.image?.fileId ? {
                                    fileId: b.content.image.fileId,
                                    altText: b.content.image.alt || ""
                                } : undefined
                            },
                        };
                    case "QUOTE_CAROUSEL": {
                        const quotesArray = Array.isArray(b.content?.quotes) ? b.content.quotes : [];
                        return {
                            ...basePayload,
                            type: "QUOTE_CAROUSEL",
                            content: {
                                quotes: quotesArray.map((q: any) => ({
                                    text: q.text || "",
                                    author: q.author || "",
                                    image: q.image?.fileId ? {
                                        fileId: q.image.fileId,
                                        altText: q.image.alt || ""
                                    } : undefined
                                }))
                            },
                        } as any;
                    }
                    case "QUIZ": {
                        const questions = Array.isArray(b.content) ? b.content : [];
                        const payloadArray = questions.map((q: any) => {
                            if (q?.quizType === 'drag-and-drop') {
                                return {
                                    question: q?.question || "",
                                    quizType: 'drag-and-drop',
                                    targetItems: q?.targetItems || [],
                                    draggableItems: q?.draggableItems || [],
                                    answerMappings: q?.answerMappings || [],
                                };
                            }
                            return {
                                question: q?.question || "",
                                options: Array.isArray(q?.options) ? q.options : [],
                                correctAnswer: q?.answer || q?.correctAnswer || "",
                                quizType: q?.quizType || 'single-choice',
                            };
                        });
                        return {
                            ...basePayload,
                            type: "QUIZ",
                            content: payloadArray,
                            status: "ACTIVE",
                        } as any;
                    }
                    case "SUMMARY":
                        return {
                            ...basePayload,
                            type: "SUMMARY",
                            content: { text: b.content?.summary || "" },
                        };
                    case "HEADING_TEXT":
                        return {
                            ...basePayload,
                            type: "HEADING_TEXT",
                            content: {
                                text: b.content?.text || "",
                                heading: b.content?.heading || "",
                            },
                        };
                    case "HEADING_ONLY":
                        return {
                            ...basePayload,
                            type: "HEADING_ONLY",
                            content: { heading: b.content?.heading || "" },
                        };
                    case "IMAGE_GRID": {
                        const img1 = Array.isArray(b.content?.images) ? b.content.images[0] : undefined;
                        const img2 = Array.isArray(b.content?.images) ? b.content.images[1] : undefined;
                        const img3 = Array.isArray(b.content?.images) ? b.content.images[2] : undefined;
                        const img4 = Array.isArray(b.content?.images) ? b.content.images[3] : undefined;
                        return {
                            ...basePayload,
                            type: "IMAGE_GRID",
                            content: {
                                image1: { altText: img1?.alt || "", caption: img1?.caption || "", ...(img1?.fileId && img1.fileId !== "placeholder" ? { fileId: img1.fileId } : {}) },
                                image2: { altText: img2?.alt || "", caption: img2?.caption || "", ...(img2?.fileId && img2.fileId !== "placeholder" ? { fileId: img2.fileId } : {}) },
                                image3: { altText: img3?.alt || "", caption: img3?.caption || "", ...(img3?.fileId && img3.fileId !== "placeholder" ? { fileId: img3.fileId } : {}) },
                                image4: { altText: img4?.alt || "", caption: img4?.caption || "", ...(img4?.fileId && img4.fileId !== "placeholder" ? { fileId: img4.fileId } : {}) },
                            },
                        } as any;
                    }
                    case "IMAGE_CAROUSEL": {
                        const items = Array.isArray(b.content?.items) ? b.content.items : [];
                        return {
                            ...basePayload,
                            type: "IMAGE_CAROUSEL",
                            content: {
                                items: items.map((img: any, idx: number) => ({
                                    url: img.url || "",
                                    altText: img.alt || img.altText || "",
                                    caption: img.caption || "",
                                    ...(img.fileId && img.fileId !== "placeholder" ? { fileId: img.fileId } : {}),
                                    orderIndex: idx + 1
                                }))
                            }
                        } as any;
                    }
                    case "SUBHEADING_ONLY":
                        return {
                            ...basePayload,
                            type: "SUBHEADING_ONLY",
                            content: {
                                subheading: b.content?.heading || "",
                            },
                        };
                    case "TEXT_WITH_SUBHEADING":
                        return {
                            ...basePayload,
                            type: "TEXT_WITH_SUBHEADING",
                            content: {
                                text: b.content?.text || "",
                                subheading: b.content?.heading || "",
                            },
                        };
                    case "TWO_COLUMN_TEXT":
                        return {
                            ...basePayload,
                            type: "TWO_COLUMN_TEXT",
                            content: {
                                column1: b.content?.column1 || "",
                                column2: b.content?.column2 || "",
                            },
                        };
                    case "THREE_COLUMN_TEXT":
                        return {
                            ...basePayload,
                            type: "THREE_COLUMN_TEXT",
                            content: {
                                column1: b.content?.column1 || "",
                                column2: b.content?.column2 || "",
                                column3: b.content?.column3 || "",
                            },
                        };
                    case "QUOTE_WITH_IMAGE":
                        return {
                            ...basePayload,
                            type: "QUOTE_WITH_IMAGE",
                            content: {
                                quoteText: b.content?.quoteText || "",
                                authorName: b.content?.authorName || "",
                                avatar: {
                                    fileId: b.content?.avatar?.fileId || null,
                                    url: b.content?.avatar?.url || "",
                                    altText: b.content?.avatar?.altText || b.content?.avatar?.alt || ""
                                },
                                backgroundImage: {
                                    fileId: b.content?.backgroundImage?.fileId || null,
                                    url: b.content?.backgroundImage?.url || "",
                                    altText: b.content?.backgroundImage?.altText || b.content?.backgroundImage?.alt || ""
                                },
                                overlay: {
                                    type: b.content?.overlay?.type || "DARK",
                                    opacity: typeof b.content?.overlay?.opacity === 'number' ? b.content.overlay.opacity : 0.5
                                }
                            }
                        };
                    case "TIMELINE_VIEW": {
                        const items = Array.isArray(b.content) ? b.content : [];
                        const payloadItems = items.map((it: any) => ({
                            ...it,
                            media: it.media ? {
                                type: it.media.type,
                                url: it.media.url || '',
                                ...(it.media.fileId && it.media.fileId !== 'placeholder' ? { fileId: it.media.fileId } : {})
                            } : null
                        }));
                        return {
                            ...basePayload,
                            type: "TIMELINE_VIEW",
                            content: payloadItems,
                        };
                    }

                    case "STEP_FLOW": {
                        const items = Array.isArray(b.content) ? b.content : [];
                        const payloadItems = items.map((item: any) => ({
                            ...item,
                            media: item.media ? {
                                type: item.media.type,
                                url: item.media.url || '',
                                ...(item.media.fileId && item.media.fileId !== 'placeholder' ? { fileId: item.media.fileId } : {})
                            } : null
                        }));

                        return {
                            ...basePayload,
                            type: "STEP_FLOW",
                            content: payloadItems,
                        };
                    }

                    case "BAR_CHART":
                    case "TREND_CHAT":
                    case "DISTRIBUTION_CHAT": {
                        const typeMap: Record<string, string> = {
                            "BAR_CHART": "BAR_CHART",
                            "TREND_CHAT": "TREND_CHAT",
                            "DISTRIBUTION_CHAT": "DISTRIBUTION_CHAT",
                        };
                        const items = Array.isArray(b.content?.items) ? b.content.items : [];
                        return {
                            ...basePayload,
                            type: typeMap[b.type] || "BAR_CHART",
                            content: {
                                chartTitle: b.content?.chartTitle || b.content?.title || "Chart Title",
                                xAxisLabel: b.content?.xAxisLabel || b.content?.itemsLabel || "Items",
                                yAxisLabel: b.content?.yAxisLabel || b.content?.valuesLabel || "Values",
                                items: items.map((it: any, idx: number) => ({
                                    id: it?.id || `chart-item-${Date.now()}-${idx}`,
                                    title: it?.title || it?.label || "",
                                    value: Number.isFinite(Number(it?.value)) ? Number(it.value) : 0,
                                    ...(typeof it?.color === "string" && it.color.trim().length > 0 ? { color: it.color } : {}),
                                    orderIndex: it.orderIndex || idx + 1,
                                })),
                            },
                        } as any;
                    }
                    case "BULLETED_LIST":
                    case "CHECKBOX_LIST":
                    case "NUMBERED_LIST": {
                        const items = Array.isArray(b.content)
                            ? b.content
                            : Array.isArray(b.content?.items)
                                ? b.content.items
                                : [];
                        return {
                            ...basePayload,
                            type: b.type,
                            content: {
                                items: items.map((item: any, idx: number) => ({
                                    orderIndex: idx + 1,
                                    text: typeof item === "string" ? item : String(item?.text ?? item?.listItem ?? item ?? ""),
                                })),
                            },
                        } as any;
                    }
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
                            content: normalizeSpacingContent(b.content),
                        } as any;
                    case "CHECKPOINT":
                        return {
                            ...basePayload,
                            type: "CHECKPOINT",
                            content: mapCheckpointContentToApi(b.content),
                        } as any;
                    case "BANNER_IMAGE": {
                        const img = b.content?.image || {};
                        return {
                            ...basePayload,
                            type: "BANNER_IMAGE",
                            content: {
                                image: {
                                    altText: img.altText || "",
                                    ...(img.fileId && img.fileId !== "placeholder" ? { fileId: img.fileId } : {})
                                },
                                caption: b.content?.caption || "",
                            },
                        } as any;
                    }
                    case "INTERACTIVE_IMAGE": {
                        const markers = Array.isArray(b.content?.markers) ? b.content.markers : [];
                        return {
                            ...basePayload,
                            type: "INTERACTIVE_IMAGE",
                            content: {
                                backgroundImage: {
                                    altText: b.content?.backgroundImage?.altText || b.content?.image?.altText || "",
                                    ...((b.content?.backgroundImage?.fileId || b.content?.image?.fileId) && (b.content?.backgroundImage?.fileId || b.content?.image?.fileId) !== "placeholder"
                                        ? { fileId: b.content?.backgroundImage?.fileId || b.content?.image?.fileId }
                                        : {})
                                },
                                markers: markers.map((m: any) => ({
                                    id: m.id,
                                    x: m.x,
                                    y: m.y,
                                    icon: m.icon || m.style || "plus",
                                    title: m.title || "",
                                    description: m.description || "",
                                    media: m.media?.type === "image" ? {
                                        type: "image",
                                        image: {
                                            fileId: m.media.image?.fileId || m.media.fileId,
                                            altText: m.media.image?.altText || m.media.altText || ""
                                        }
                                    } : { type: "none" }
                                }))
                            },
                        } as any;
                    }
                    case "ACTION_BUTTON":
                        return {
                            ...basePayload,
                            type: "ACTION_BUTTON",
                            content: {
                                buttonText: b.content?.buttonText || "",
                                supportingText: b.content?.supportingText || "",
                                actionType: b.content?.actionType || "WEB_LINK",
                                destination: b.content?.destination || "",
                            },
                        } as any;
                    case "ACTION_BUTTON_GROUP":
                        return {
                            ...basePayload,
                            type: "ACTION_BUTTON_GROUP",
                            content: {
                                buttons: (b.content?.buttons || b.content?.items || []).map((item: any, idx: number) => ({
                                    buttonText: item.buttonText || "",
                                    supportingText: item.supportingText || "",
                                    actionType: item.actionType || "WEB_LINK",
                                    destination: item.destination || "",
                                    orderIndex: typeof item.orderIndex === 'number' ? item.orderIndex : idx
                                })),
                            },
                        } as any;
                    case "CODE_EXAMPLE": {
                        const payload: any = {
                            ...basePayload,
                            type: "CODE_EXAMPLE",
                            content: {
                                code: b.content?.code || "",
                            },
                        };
                        if (b.content?.supportingText?.trim()) {
                            payload.content.supportingText = b.content.supportingText;
                        }
                        return payload;
                    }
                    case "EMBED":
                        return {
                            ...basePayload,
                            type: "EMBED",
                            content: {
                                originalUrl: b.content?.originalUrl || "",
                                embedUrl: b.content?.embedUrl || "",
                                input: b.content?.input || "",
                                title: b.content?.title || "",
                                description: b.content?.description || "",
                                thumbnail: b.content?.thumbnail || "",
                                provider: b.content?.provider || "",
                                providerUrl: b.content?.providerUrl || "",
                                favicon: b.content?.favicon || "",
                                showMetaData: b.content?.showMetaData ?? true,
                            },
                        };
                    case "TABLE":
                        return {
                            ...basePayload,
                            type: "TABLE",
                            content: {
                                rows: b.content?.rows || 0,
                                columns: b.content?.columns || 0,
                                data: Array.isArray(b.content?.data) ? b.content.data : [],
                                config: {
                                    hasHeaderRow: b.content?.config?.hasHeaderRow ?? true,
                                    hasHeaderColumn: b.content?.config?.hasHeaderColumn ?? false,
                                    bordered: b.content?.config?.bordered ?? true,
                                }
                            }
                        } as any;
                    case "announcement":
                        return {
                            ...basePayload,
                            type: "ANNOUNCEMENT",
                            content: {
                                text: b.content?.text || "",
                            }
                        };
                    case "callout-note":
                        return {
                            ...basePayload,
                            type: "ANNOUNCEMENT_NOTE",
                            content: {
                                text: b.content?.text || "",
                                icon: b.content?.icon || "info",
                            }
                        };
                    case "SORT_AND_LEARN": {
                        const groups = Array.isArray(b.content?.groups) ? b.content.groups : [];
                        const cards = Array.isArray(b.content?.cards) ? b.content.cards : [];
                        return {
                            ...basePayload,
                            type: "SORT_AND_LEARN",
                            content: {
                                groups: groups.map((g: any, idx: number) => ({
                                    id: g.id,
                                    title: g.title || "",
                                    orderIndex: typeof g.orderIndex === 'number' ? g.orderIndex : idx
                                })),
                                cards: cards.map((c: any, idx: number) => ({
                                    id: c.id,
                                    text: c.text || "",
                                    groupId: c.groupId || "",
                                    orderIndex: typeof c.orderIndex === 'number' ? c.orderIndex : idx
                                }))
                            }
                        } as any;
                    }
                    default:
                        return {
                            ...basePayload,
                            type: "TEXT",
                            content: { text: "" },
                        };
                }
            };

            const updatePayload = lesson.blocks
                .map((b, idx) => ({ block: b, order: idx + 1 }))
                .filter(({ block }) => Boolean((block as any).serverId))
                .map(({ block, order }) => makeBlockPayload(block, order, true));

            const createPayload = lesson.blocks
                .map((b, idx) => ({ block: b, order: idx + 1 }))
                .filter(({ block }) => !Boolean((block as any).serverId))
                .map(({ block, order }) => makeBlockPayload(block, order, false))
                .map(({ id, ...rest }) => rest) as any[];

            if (createPayload.length > 0) {
                await onSaveBlocks(createPayload);
            }
            if (updatePayload.length > 0) {
                await onUpdateBlocks(updatePayload);
            }

            setIsDirty(false);
            router.push(previewUrl);
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Save failed",
                description: err?.message || "Unable to save lesson.",
            });
        }
    };

    const handleBlockUpdate = (updatedBlock: Block) => {
        setLesson((prevLesson) => {
            if (!prevLesson) return null;
            const newBlocks = prevLesson.blocks.map((b) =>
                b.id === updatedBlock.id ? updatedBlock : b
            );
            return { ...prevLesson, blocks: newBlocks };
        });
        if (updatedBlock.type === "CHECKPOINT") {
            const normalized = normalizeCheckpointContent(updatedBlock.content);
            const currentDraft = readCheckpointAuthoringDraft(lessonId);
            currentDraft[updatedBlock.id] = { hintText: normalized.hintText || "" };
            writeCheckpointAuthoringDraft(lessonId, currentDraft);
        }
        setIsDirty(true);
    };

    const handleLessonUpdate = (updatedLesson: Lesson) => {
        setLesson(updatedLesson);
        setIsDirty(true);
    };

    const handleAddBlock = (type: BlockType, index: number) => {
        const newId = `blk-${crypto.randomUUID()}`;
        let newBlock: Block;

        switch (type) {
            case "TITLE":
                newBlock = { id: newId, type: "TITLE", content: "" };
                break;
            case "TEXT":
                newBlock = {
                    id: newId,
                    type: "TEXT",
                    content: "",
                };
                break;
            case "HEADING_TEXT":
                newBlock = {
                    id: newId,
                    type: "HEADING_TEXT",
                    content: { heading: "", text: "" },
                };
                break;
            case "HEADING_ONLY":
                newBlock = {
                    id: newId,
                    type: "HEADING_ONLY",
                    content: { heading: "" },
                };
                break;
            case "QUOTE":
                newBlock = {
                    id: newId,
                    type: "QUOTE",
                    content: { text: "", author: "" },
                };
                break;
            case "QUOTE_LARGE_TEXT":
                newBlock = {
                    id: newId,
                    type: "QUOTE_LARGE_TEXT",
                    content: { text: "", author: "" },
                };
                break;
            case "QUOTE_BOXED":
                newBlock = {
                    id: newId,
                    type: "QUOTE_BOXED",
                    content: { text: "", author: "" },
                };
                break;
            case "QUOTE_CAROUSEL":
                newBlock = {
                    id: newId,
                    type: "QUOTE_CAROUSEL",
                    content: {
                        quotes: [
                            { id: `quote-${crypto.randomUUID()}`, text: "", author: "" }
                        ]
                    },
                };
                break;
            case "TWO_COLUMN_TEXT":
                newBlock = {
                    id: newId,
                    type: "TWO_COLUMN_TEXT",
                    content: { column1: "", column2: "" },
                };
                break;
            case "THREE_COLUMN_TEXT":
                newBlock = {
                    id: newId,
                    type: "THREE_COLUMN_TEXT",
                    content: {
                        column1: "",
                        column2: "",
                        column3: "",
                    },
                };
                break;
            case "IMAGE":
                newBlock = {
                    id: newId,
                    type: "IMAGE",
                    content: { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                };
                break;
            case "TWO_COLUMN_IMAGE":
                newBlock = {
                    id: newId,
                    type: "TWO_COLUMN_IMAGE",
                    content: {
                        images: [
                            { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                            { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                        ],
                    },
                };
                break;
            case "THREE_COLUMN_IMAGE":
                newBlock = {
                    id: newId,
                    type: "THREE_COLUMN_IMAGE",
                    content: {
                        images: [
                            { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                            { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                            { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                        ],
                    },
                };
                break;
            case "IMAGE_GRID":
                newBlock = {
                    id: newId,
                    type: "IMAGE_GRID",
                    content: {
                        images: [
                            { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                            { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                            { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                            { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                        ],
                    },
                };
                break;
            case "BANNER_IMAGE":
                newBlock = {
                    id: newId,
                    type: "BANNER_IMAGE",
                    content: {
                        image: { url: "/polar-lights-5858656_1280.jpg", altText: "", fileId: null },
                        caption: "",
                    },
                };
                break;
            case "IMAGE_CAROUSEL":
                newBlock = {
                    id: newId,
                    type: "IMAGE_CAROUSEL",
                    content: {
                        items: [
                            { url: "/polar-lights-5858656_1280.jpg", alt: "", caption: "", fileId: null, orderIndex: 1 },
                            { url: "/polar-lights-5858656_1280.jpg", alt: "", caption: "", fileId: null, orderIndex: 2 },
                        ],
                    },
                };
                break;
            case "SUBHEADING_ONLY":
                newBlock = {
                    id: newId,
                    type: "SUBHEADING_ONLY",
                    content: { heading: "" },
                };
                break;
            case "TEXT_WITH_SUBHEADING":
                newBlock = {
                    id: newId,
                    type: "TEXT_WITH_SUBHEADING",
                    content: { heading: "", text: "" },
                };
                break;
            case "QUOTE_WITH_IMAGE":
                newBlock = {
                    id: newId,
                    type: "QUOTE_WITH_IMAGE",
                    content: {
                        quoteText: "",
                        authorName: "",
                        avatar: { url: "", fileId: null, altText: "" },
                        backgroundImage: { url: "", fileId: null, altText: "" },
                        overlay: {
                            type: "DARK",
                            opacity: 0.5
                        }
                    },
                };
                break;
            case "TABLE":
                newBlock = {
                    id: newId,
                    type: "TABLE",
                    content: {
                        rows: 5,
                        columns: 3,
                        data: Array(5).fill(0).map(() =>
                            Array(3).fill(0).map(() => ({ content: "", hAlign: "left", vAlign: "middle" }))
                        ),
                        config: {
                            hasHeaderRow: true,
                            hasHeaderColumn: false,
                            bordered: true
                        }
                    },
                };
                break;
            case "IMAGE_TEXT_BOTTOM":
                newBlock = {
                    id: newId,
                    type: "IMAGE_TEXT_BOTTOM",
                    content: {
                        image: { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                        text: "",
                    },
                };
                break;
            case "TEXT_IMAGE_BOTTOM":
                newBlock = {
                    id: newId,
                    type: "TEXT_IMAGE_BOTTOM",
                    content: {
                        text: "",
                        image: { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                    },
                };
                break;
            case "IMAGE_TEXT_RIGHT":
                newBlock = {
                    id: newId,
                    type: "IMAGE_TEXT_RIGHT",
                    content: {
                        image: { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                        text: "",
                    },
                };
                break;
            case "TEXT_IMAGE_LEFT":
                newBlock = {
                    id: newId,
                    type: "TEXT_IMAGE_LEFT",
                    content: {
                        text: "",
                        image: { url: "/polar-lights-5858656_1280.jpg", alt: "", fileId: null },
                    },
                };
                break;
            case "VIDEO":
                newBlock = { id: newId, type: "VIDEO", content: { url: "/283431_tiny.mp4", fileId: null } };
                break;
            case "AUDIO_PLAYER":
                newBlock = { id: newId, type: "AUDIO_PLAYER", content: { fileId: "", url: "", title: "", caption: "" } };
                break;
            case "TWO_COLUMN_VIDEO":
                newBlock = {
                    id: newId,
                    type: "TWO_COLUMN_VIDEO",
                    content: { videos: [{ url: "/283431_tiny.mp4", fileId: null }, { url: "/283431_tiny.mp4", fileId: null }] },
                };
                break;
            case "THREE_COLUMN_VIDEO":
                newBlock = {
                    id: newId,
                    type: "THREE_COLUMN_VIDEO",
                    content: { videos: [{ url: "/283431_tiny.mp4", fileId: null }, { url: "/283431_tiny.mp4", fileId: null }, { url: "/283431_tiny.mp4", fileId: null }] },
                };
                break;
            case "VIDEO_TEXT_BOTTOM":
                newBlock = {
                    id: newId,
                    type: "VIDEO_TEXT_BOTTOM",
                    content: {
                        video: { url: "/283431_tiny.mp4", fileId: null },
                        text: "",
                    },
                };
                break;
            case "TEXT_VIDEO_BOTTOM":
                newBlock = {
                    id: newId,
                    type: "TEXT_VIDEO_BOTTOM",
                    content: {
                        text: "",
                        video: { url: "/283431_tiny.mp4", fileId: null },
                    },
                };
                break;
            case "VIDEO_TEXT_RIGHT":
                newBlock = {
                    id: newId,
                    type: "VIDEO_TEXT_RIGHT",
                    content: {
                        video: { url: "/283431_tiny.mp4", fileId: null },
                        text: "",
                    },
                };
                break;
            case "TEXT_VIDEO_LEFT":
                newBlock = {
                    id: newId,
                    type: "TEXT_VIDEO_LEFT",
                    content: {
                        text: "",
                        video: { url: "/283431_tiny.mp4", fileId: null },
                    },
                };
                break;
            case "QUIZ":
            case "quiz-single-choice":
            case "quiz-multiple-choice":
            case "quiz-true-false":
            case "quiz-fill-in-the-blanks":
            case "quiz-drag-and-drop": {
                const quizType = type === "quiz-multiple-choice" ? "multiple-choice" :
                    type === "quiz-true-false" ? "true-false" :
                        type === "quiz-fill-in-the-blanks" ? "fill-in-the-blanks" :
                            type === "quiz-drag-and-drop" ? "drag-and-drop" : "single-choice";

                newBlock = {
                    id: newId,
                    type: "QUIZ",
                    content: [
                        quizType === 'drag-and-drop' ? {
                            id: `q-${Date.now()}`,
                            quizType: "drag-and-drop",
                            question: "",
                            targetItems: [{ id: `target-${Date.now()}-${Math.random()}`, label: "" }],
                            draggableItems: [{ id: `item-${Date.now()}-${Math.random()}`, label: "" }],
                            answerMappings: [],
                        } : {
                            id: `q-${Date.now()}`,
                            quizType,
                            question: "",
                            options: quizType === 'true-false' ? ["True", "False"] : [""],
                            answer: quizType === 'true-false' ? "True" : (quizType === 'multiple-choice' ? [""] : ""),
                        },
                    ],
                };
                break;
            }
            case "SUMMARY":
                newBlock = {
                    id: newId,
                    type: "SUMMARY",
                    content: {
                        summary: "",
                    },
                };
                break;
            case "FLASH_CARDS_GRID":
                newBlock = {
                    id: newId,
                    type: "FLASH_CARDS_GRID",
                    content: {
                        cards: [
                            {
                                id: `card-${Date.now()}`,
                                back: "",
                                front: "",
                                orderIndex: 0,
                            }
                        ]
                    },
                };
                break;
            case "FLASH_CARDS_STACK":
                newBlock = {
                    id: newId,
                    type: "FLASH_CARDS_STACK",
                    content: {
                        cards: [
                            {
                                id: `card-${Date.now()}`,
                                back: "",
                                front: "",
                                orderIndex: 0,
                            }
                        ]
                    },
                };
                break;
            case "ACCORDION":
                newBlock = {
                    id: newId,
                    type: "ACCORDION",
                    content: {
                        iconStyle: "arrow-up-down",
                        iconPosition: "left",
                        items: [
                            {
                                id: `item-${newId}-0`,
                                orderIndex: 0,
                                description: "",
                                title: "",
                                iconPosition: "Left",
                                iconStyle: "Arrow",
                            }
                        ]
                    },
                };
                break;
            case "TAB":
                newBlock = {
                    id: newId,
                    type: "TAB",
                    content: {
                        tabs: Array.from({ length: 1 }).map((_, idx) => ({
                            id: `tab-${Date.now()}-${idx}`,
                            title: ``,
                            content: ``,
                        })),
                    },
                };
                break;
            case "BAR_CHART":
            case "TREND_CHAT":
            case "DISTRIBUTION_CHAT":
            case "bar-chart":
            case "line-chart":
            case "pie-chart":
                newBlock = {
                    id: newId,
                    type: (type === "line-chart" || type === "TREND_CHAT") ? "TREND_CHAT" : (type === "pie-chart" || type === "DISTRIBUTION_CHAT" ? "DISTRIBUTION_CHAT" : "BAR_CHART"),
                    content: {
                        chartTitle: "Chart Title",
                        xAxisLabel: "xaxis label",
                        yAxisLabel: "yaxis label",
                        items: [
                            { id: `chart-item-${crypto.randomUUID()}`, title: "Item 1", value: 42, color: "hsl(var(--chart-1))", orderIndex: 1 },
                            { id: `chart-item-${crypto.randomUUID()}`, title: "Item 2", value: 81, color: "hsl(var(--chart-2))", orderIndex: 2 },
                            { id: `chart-item-${crypto.randomUUID()}`, title: "Item 3", value: 17, color: "hsl(var(--chart-3))", orderIndex: 3 },
                            { id: `chart-item-${crypto.randomUUID()}`, title: "Item 4", value: 64, color: "hsl(var(--chart-4))", orderIndex: 4 },
                            { id: `chart-item-${crypto.randomUUID()}`, title: "Item 5", value: 82, color: "hsl(var(--chart-5))", orderIndex: 5 },
                        ],
                    },
                };
                break;
            case "BULLETED_LIST":
            case "CHECKBOX_LIST":
            case "NUMBERED_LIST":
            case "bulleted-list":
            case "checkbox-list":
            case "number-list":
                newBlock = {
                    id: newId,
                    type:
                        type === "BULLETED_LIST" || type === "bulleted-list"
                            ? "BULLETED_LIST"
                            : type === "checkbox-list" || type === "CHECKBOX_LIST"
                                ? "CHECKBOX_LIST"
                                : "NUMBERED_LIST",
                    content: {
                        items: [""],
                    },
                };
                break;
            case "TIMELINE_VIEW":
            case "timeline":
                newBlock = {
                    id: newId,
                    type: "TIMELINE_VIEW",
                    content: [
                        {
                            id: `item-${crypto.randomUUID()}`,
                            orderIndex: 1,
                            date: "",
                            title: "",
                            description: "",
                            media: null
                        }

                    ]
                };
                break;
            case "STEP_FLOW":
                newBlock = {
                    id: newId,
                    type: "STEP_FLOW",
                    content: [
                        { id: 'intro', type: 'intro', title: "Introduction", description: "", isHidden: false, orderIndex: 1 },
                        { id: `step-${crypto.randomUUID()}`, type: 'step', title: "Step 1", description: "", media: null, orderIndex: 2 },
                        { id: 'summary', type: 'summary', title: "Summary", description: "", isHidden: false, orderIndex: 3 }

                    ]
                };
                break;
            case "ANNOUNCEMENT":
            case "announcement":
                newBlock = {
                    id: newId,
                    type: "ANNOUNCEMENT",
                    content: {
                        text: "<p style=\"text-align: left;\">Announcement text goes here</p>",
                    },
                };
                break;
            case "ANNOUNCEMENT_NOTE":
            case "callout-note":
                newBlock = {
                    id: newId,
                    type: "ANNOUNCEMENT_NOTE",
                    content: {
                        text: "<p>Important note goes here</p>",
                        icon: "info",
                    },
                };
                break;
            case "SECTION_BREAK":
            case "section-break":
                newBlock = { id: newId, type: "SECTION_BREAK", content: {} };
                break;
            case "STEP_MARKER":
            case "step-marker":
                newBlock = { id: newId, type: "STEP_MARKER", content: {} };
                break;
            case "SPACING":
            case "spacing":
                newBlock = { id: newId, type: "SPACING", content: { height: "medium" } };
                break;
            case "CHECKPOINT":
            case "checkpoint":
                newBlock = {
                    id: newId,
                    type: "CHECKPOINT",
                    content: {
                        completionRule: "none",
                        labelText: "",
                        hintText: "Complete the content above before moving on.",
                        locked: true,
                    },
                };
                break;
            case "ACTION_BUTTON_GROUP":
                newBlock = {
                    id: newId,
                    type: "ACTION_BUTTON_GROUP",
                    content: {
                        buttons: [
                            {
                                id: crypto.randomUUID(),
                                buttonText: "Button 1",
                                supportingText: "",
                                actionType: "WEB_LINK",
                                destination: "",
                                orderIndex: 0
                            },
                            {
                                id: crypto.randomUUID(),
                                buttonText: "Button 2",
                                supportingText: "",
                                actionType: "WEB_LINK",
                                destination: "",
                                orderIndex: 1
                            }
                        ],
                    },
                };
                break;
            case "RESOURCE_FILE":
                newBlock = {
                    id: newId,
                    type: "RESOURCE_FILE",
                    content: { fileId: "", displayName: "", description: "", allowDownload: true },
                };
                break;
            case "CODE_EXAMPLE":
                newBlock = {
                    id: newId,
                    type: "CODE_EXAMPLE",
                    content: {
                        code: `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <title>Title</title>\n  </head>\n  <body>\n    <!-- page content -->\n  </body>\n</html>`,
                        supportingText: ""
                    }
                };
                break;
            case "EMBED":
                newBlock = {
                    id: newId,
                    type: "EMBED",
                    content: {
                        originalUrl: "",
                        embedUrl: "",
                        input: "",
                        title: "",
                        description: "",
                        thumbnail: "",
                        provider: "",
                        providerUrl: "",
                        favicon: "",
                        showMetaData: true,
                    }
                };
                break;
            case "INTERACTIVE_IMAGE":
            case "interactive-image":
                newBlock = {
                    id: newId,
                    type: "INTERACTIVE_IMAGE",
                    content: {
                        backgroundImage: { url: "/polar-lights-5858656_1280.jpg", altText: "", fileId: null },
                        markers: []
                    },
                };
                break;
            case "ACTION_BUTTON":
                newBlock = {
                    id: newId,
                    type: "ACTION_BUTTON",
                    content: {
                        buttonText: "Click Here",
                        supportingText: "",
                        actionType: "WEB_LINK",
                        destination: "",
                    },
                };
                break;
            case "SORT_AND_LEARN":
                newBlock = {
                    id: newId,
                    type: "SORT_AND_LEARN",
                    content: {
                        groups: [
                            { id: crypto.randomUUID(), title: "Category A", orderIndex: 0 },
                            { id: crypto.randomUUID(), title: "Category B", orderIndex: 1 }
                        ],
                        cards: [
                            { id: crypto.randomUUID(), text: "Item belonging to Category A", groupId: "", orderIndex: 0 },
                            { id: crypto.randomUUID(), text: "Item belonging to Category B", groupId: "", orderIndex: 1 }
                        ]
                    }
                };
                // Link items to groups
                (newBlock.content as any).cards[0].groupId = (newBlock.content as any).groups[0].id;
                (newBlock.content as any).cards[1].groupId = (newBlock.content as any).groups[1].id;
                break;
            case "SCENARIO":
            case "scenario":
                newBlock = {
                    id: newId,
                    type: "SCENARIO",
                    content: {
                        version: 1,
                        settings: { allowBackNavigation: true },
                        scenes: [
                            {
                                id: `scene_${crypto.randomUUID()}`,
                                title: "Scene 1",
                                orderIndex: 1,
                                persona: "female",
                                defaultExpression: "neutral",
                                showCharacter: true,
                                blurBackground: false,
                                description: "",
                                background: { fileId: null, url: "", altText: "" },
                                character: { fileId: null, url: "", altText: "" },
                                contents: [
                                    {
                                        id: `content_${crypto.randomUUID()}`,
                                        orderIndex: 1,
                                        type: "dialogue",
                                        heading: "",
                                        text: "",
                                        showCharacter: true,
                                        expression: "neutral",
                                        description: "",
                                        responses: [
                                            {
                                                id: `res_${crypto.randomUUID()}`,
                                                orderIndex: 1,
                                                text: "",
                                                expression: "neutral",
                                                feedback: "",
                                                description: "",
                                                nextAction: { type: "NEXT_CONTENT", targetSceneId: null, targetContentId: null }
                                            }
                                        ]
                                    }
                                ]
                            }
                        ]
                    }
                };
                break;
            default:
                return;
        }

        const shouldBypassSlideout =
            type === "SECTION_BREAK" ||
            type === "section-break" ||
            type === "STEP_MARKER" ||
            type === "step-marker" ||
            type === "SPACING" ||
            type === "spacing";

        if (shouldBypassSlideout) {
            setLesson((prevLesson) => {
                if (!prevLesson) return null;
                const updatedBlocks = [...prevLesson.blocks];
                updatedBlocks.splice(index, 0, newBlock!);
                return { ...prevLesson, blocks: updatedBlocks };
            });
            setIsDirty(true);
            setSelectedBlockId(newBlock!.id);
            toast({
                title: "Block Added",
                description: "New block has been added to the lesson.",
            });
            return;
        }

        setPendingBlock(newBlock!);
        setPendingBlockIndex(index);
        setIsSettingsOpen(true);
        setSelectedBlockId(null);
    };

    const confirmAddBlock = (finalBlock: Block) => {
        if (pendingBlockIndex === null || !lesson) return;
        if (finalBlock.type === "CHECKPOINT" || finalBlock.type === "checkpoint") {
            const c = normalizeCheckpointContent(finalBlock.content);
            if (c.locked !== false) {
                const previous = pendingBlockIndex > 0 ? lesson.blocks[pendingBlockIndex - 1] : null;
                const blocksAbove = pendingBlockIndex > 0 ? lesson.blocks.slice(0, pendingBlockIndex) : [];
                if (c.completionType === "complete-previous" && !(previous && isTrackableBlockType(previous.type))) {
                    setCheckpointSlideoutError("Complete block directly above requires a supported interactive block immediately above.");
                    return;
                }
                if (c.completionType === "complete-all-above" && !blocksAbove.some((b) => isTrackableBlockType(b.type))) {
                    setCheckpointSlideoutError("Complete all blocks above requires at least one supported interactive block above.");
                    return;
                }
            }
        }

        setLesson((prevLesson) => {
            if (!prevLesson) return null;
            const updatedBlocks = [...prevLesson.blocks];
            updatedBlocks.splice(pendingBlockIndex, 0, finalBlock);
            return { ...prevLesson, blocks: updatedBlocks };
        });

        setCheckpointSlideoutError(null);
        setIsDirty(true);
        setPendingBlock(null);
        setPendingBlockIndex(null);
        setIsSettingsOpen(false);
        toast({
            title: "Block Added",
            description: "New block has been added to the lesson.",
        });
    };

    const cancelAddBlock = () => {
        setPendingBlock(null);
        setPendingBlockIndex(null);
        setIsSettingsOpen(false);
    };

    const handleRemoveBlock = async (blockId: string) => {
        if (!lesson) return;
        const blockToRemove = lesson.blocks.find((b) => b.id === blockId);
        if (blockToRemove?.type === "title") {
            toast({
                variant: "destructive",
                title: "Cannot Remove Title",
                description: "The title block cannot be removed from the lesson.",
            });
            return;
        }

        setBlockToDelete({
            id: blockId,
            serverId: (blockToRemove as any)?.serverId,
        });
    };

    const confirmDeleteBlock = async () => {
        if (!blockToDelete || !lesson) return;

        try {
            if (blockToDelete.serverId) {
                await onDeleteBlock(blockToDelete.serverId);
                toast({
                    title: "Block Deleted",
                    description: "The block has been deleted from the server.",
                });
            }

            setLesson((prev) => {
                if (!prev) return null;
                const updatedBlocks = prev.blocks.filter((b) => b.id !== blockToDelete.id);

                if (selectedBlockId === blockToDelete.id) {
                    setSelectedBlockId(null);
                }

                setIsSettingsOpen(false);
                setIsDirty(true);
                return { ...prev, blocks: updatedBlocks };
            });

            if (!blockToDelete.serverId) {
                toast({
                    title: "Block Removed",
                    description: "The unsaved block has been removed.",
                });
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Delete Failed",
                description: error?.message || "Could not delete the block.",
            });
        } finally {
            setBlockToDelete(null);
        }
    };

    const handleSortEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (lesson && over && active.id !== over.id) {
            const oldIndex = lesson.blocks.findIndex((b) => b.id === active.id);
            const newIndex = lesson.blocks.findIndex((b) => b.id === over.id);

            if (
                lesson.blocks[oldIndex].type === "title" ||
                lesson.blocks[newIndex].type === "title"
            ) {
                toast({
                    variant: "destructive",
                    title: "Action not allowed",
                    description: "The title block cannot be moved.",
                });
                return;
            }

            const newBlocks = arrayMove(lesson.blocks, oldIndex, newIndex);
            setLesson({ ...lesson, blocks: newBlocks });
            setIsDirty(true);
        }
    };

    const selectedBlock = lesson?.blocks.find((b) => b.id === selectedBlockId) || null;

    if (loading || blocksLoading) {
        return (
            <div className="p-8">
                <Skeleton className="h-10 w-1/3" />
                <div className="mt-8 flex flex-col lg:flex-row gap-8">
                    <Skeleton className="flex-1 h-[600px]" />
                    <Skeleton className="w-full lg:w-96 h-[600px]" />
                </div>
            </div>
        );
    }

    if (!lesson) {
        return null;
    }

    return (
        <div className="flex h-full flex-col">
            <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-sm print:hidden">
                <div className="flex-1 p-4 flex items-center">
                    <nav className="text-sm text-muted-foreground flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center gap-2">
                        {breadcrumbs.map((crumb, idx) => (
                            <span key={idx} className="flex items-center gap-2">
                                {idx > 0 && <span>›</span>}
                                {crumb.href ? (
                                    <Link href={crumb.href} className="hover:underline text-foreground inline-block max-w-[150px] truncate align-middle">
                                        {crumb.label}
                                    </Link>
                                ) : (
                                    <span>{crumb.label}</span>
                                )}
                            </span>
                        ))}
                    </nav>
                </div>
                <div className="p-4 flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center justify-between gap-4">
                    <div className="flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center gap-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleBack}
                            aria-label={backLabel}
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {backLabel}
                        </Button>
                        <h1 className="text-xl font-bold">
                            {lessonTitle || lesson.title}
                        </h1>
                    </div>

                    <div className="flex items-center gap-2 me-5">
                        <Button variant={"secondary"} size="sm" onClick={handleSave} disabled={isBusy}>
                            <Save className="mr-2 h-4 w-4" />{" "}
                            {isSaving ? "Saving" : "Save & Preview"}
                        </Button>
                    </div>
                </div>
            </header>
            <main className="flex flex-1 flex-col lg:flex-row overflow-hidden p-4 md:p-6 gap-6">
                <div className="flex-1 flex flex-col">
                    <EditorCanvas
                        lesson={lesson}
                        selectedBlockId={selectedBlockId}
                        onSelectBlock={(id) => {
                            setCheckpointSlideoutError(null);
                            setSelectedBlockId(id);
                            setIsSettingsOpen(true);
                        }}
                        onRemoveBlock={handleRemoveBlock}
                        onAddBlock={handleAddBlock}
                        onBlockUpdate={handleBlockUpdate}
                        onSortEnd={handleSortEnd}
                        loadingBlocks={loadingBlocks}
                    />
                </div>
                <BlockSettings
                    lesson={lesson}
                    block={pendingBlock || (selectedBlock as any)}
                    isOpen={isSettingsOpen || !!pendingBlock}
                    onOpenChange={(open: boolean) => {
                        if (!open) {
                            setCheckpointSlideoutError(null);
                            if (pendingBlock) {
                                cancelAddBlock();
                            } else {
                                setIsSettingsOpen(false);
                            }
                        } else {
                            setCheckpointSlideoutError(null);
                            setIsSettingsOpen(true);
                        }
                    }}
                    onBlockUpdate={pendingBlock ? confirmAddBlock : handleBlockUpdate}
                    onLessonUpdate={handleLessonUpdate}
                    onUploadingChange={setIsUploading}
                    isPending={!!pendingBlock}
                    pendingInsertIndex={pendingBlockIndex}
                    moduleLessons={moduleLessons}
                    isLessonTemplate={isLessonTemplate}
                    externalValidationError={checkpointSlideoutError}
                />
                <AlertDialog
                    open={!!blockToDelete}
                    onOpenChange={() => setBlockToDelete(null)}
                >
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle className="flex items-center gap-2">
                                <AlertTriangle className="text-destructive" /> Confirm Delete
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the
                                block
                                {blockToDelete && (blockToDelete as any).serverId
                                    ? " from the server"
                                    : " from the editor"}
                                .
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setBlockToDelete(null)}>
                                Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                                className="bg-destructive hover:bg-destructive/90"
                                onClick={confirmDeleteBlock}
                            >
                                Delete Forever
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <AlertDialog open={showExitDialog} onOpenChange={cancelExit}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle className="flex items-center gap-2">
                                <AlertTriangle className="text-destructive" /> Unsaved Changes
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                You have unsaved changes. Are you sure you want to leave this
                                page? All unsaved changes will be lost.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={cancelExit}>Stay</AlertDialogCancel>
                            <AlertDialogAction
                                className="bg-destructive hover:bg-destructive/90"
                                onClick={confirmExit}
                            >
                                Leave Anyway
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </main>
        </div>
    );
}
