"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Lesson, Block, BlockType } from "@/types/course";
// Removed local db usage; migrated to API
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Save,
  Image as ImageIcon,
  ArrowLeft,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

import { DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import {
  useBlocksByLesson,
  useSaveBlocks,
  useUpdateBlocks,
} from "@/hooks/use-blocks";
import { useLessonById } from "@/hooks/use-lessons";
import { deleteBlock } from "@/store/feature/api/blocks";

import { uploadFile } from "@/store/feature/api/files";
import { getFileObjectUrl } from "@/store/feature/api/files";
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
import { useModuleById } from "@/hooks/use-modules";
import { useCourseById } from "@/hooks/use-courses";
import EditorCanvas from "@/components/blocks/editorCanvas";
import BlockSettings from "@/components/blocks/blockSetting";
const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const { lessonId } = params;
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [courseId, setCourseId] = useState<string | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [pendingBlock, setPendingBlock] = useState<Block | null>(null);
  const [pendingBlockIndex, setPendingBlockIndex] = useState<number | null>(
    null,
  );

  useEffect(() => {
    if (selectedBlockId) {
      setIsSettingsOpen(true);
      setPendingBlock(null);
      setPendingBlockIndex(null);
    }
  }, [selectedBlockId]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [isDirty, setIsDirty] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [loadingBlocks, setLoadingBlocks] = useState<Set<string>>(new Set());
  const { data: serverBlocks, isLoading: blocksLoading } = useBlocksByLesson(
    typeof lessonId === "string" ? lessonId : undefined,
  );
  const saveBlocksMutation = useSaveBlocks();
  const updateBlocksMutation = useUpdateBlocks();
  const { data: lessonMeta } = useLessonById(
    typeof lessonId === "string" ? (lessonId as string) : undefined,
  );
  const isSaving = Boolean(
    updateBlocksMutation?.isPending || saveBlocksMutation?.isPending,
  );
  const isBusy = isSaving || isUploading;
  const [blockToDelete, setBlockToDelete] = useState<{
    id: string;
    serverId?: string;
  } | null>(null);
  const [deleteConfirmationInput, setDeleteConfirmationInput] = useState("");
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(
    null,
  );
  const {
    data: module,
    isLoading: moduleLoading,
    error: moduleError,
  } = useModuleById(lessonMeta?.moduleId as string);
  const {
    data: course,
    isLoading: courseLoading,
    error: courseError,
  } = useCourseById(module?.courseId as string);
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

  const handleBack = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isDirty) {
      e.preventDefault();
      setPendingNavigation("/courses");
      setShowExitDialog(true);
    }
    // else allow navigation
  };
  const confirmExit = () => {
    setShowExitDialog(false);
    if (pendingNavigation) {
      router.push(pendingNavigation);
    }
  };

  // Cancel navigation
  const cancelExit = () => {
    setShowExitDialog(false);
    setPendingNavigation(null);
  };

  useEffect(() => {
    if (isDirty) return; // skip reinitializing while editing
    // Derive lesson model from server blocks
    const initializedRef =
      (EditorPage as any)._initRef ||
      ((EditorPage as any)._initRef = {
        initialized: false,
        hash: null as string | null,
      });
    const init = () => {
      // wait until query has data or is settled to avoid seeding prematurely
      if (blocksLoading) return;
      if (typeof lessonId !== "string") return;
      const blocks = serverBlocks || [];
      const hash = JSON.stringify(blocks);
      if (initializedRef.initialized && initializedRef.hash === hash) {
        setLoading(false);
        return;
      }
      // Do not overwrite local edits while there are unsaved changes
      if (initializedRef.initialized && isDirty) {
        setLoading(false);
        return;
      }

      let normalizedBlocks: Block[];
      if (blocks.length === 0) {
        // Seed a full set of starter blocks when empty
        const newId = () => `blk-${crypto.randomUUID()}`;
        normalizedBlocks = [
          { id: newId(), type: "title", content: "Lesson Title" } as Block,
          {
            id: newId(),
            type: "text",
            content: "This is text block. Edit your lesson content here.",
          } as Block,
          {
            id: newId(),
            type: "image",
            content: { url: "", alt: "Alt text for the image" },
          } as unknown as Block,
          {
            id: newId(),
            type: "video",
            content: { url: "" },
          } as unknown as Block,
          {
            id: newId(),
            type: "quiz",
            content: [
              {
                id: `q-${Date.now()}`,
                quizType: "single-choice",
                question: "Your new question here",
                options: ["Option 1", "Option 2", "Option 3", "Option 4"],
                answer: "Option 1",
              },
            ],
          } as unknown as Block,
          {
            id: newId(),
            type: "summary",
            content: {
              summary: "This is a summary block. Summarize the key takeaways.",
            },
          } as unknown as Block,
        ];
      } else {
        normalizedBlocks = blocks
          .sort((a: any, b: any) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
          .map((b: any) => {
            // Safely parse content if backend returns JSON string
            let parsed: any = b?.content;
            if (typeof parsed === "string") {
              try {
                parsed = JSON.parse(parsed);
              } catch {
                parsed = {};
              }
            }
            switch (b.type) {
              case "TITLE": {
                const text =
                  typeof parsed?.text === "string"
                    ? parsed.text
                    : "Lesson Title";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "title",
                  content: text,
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "HEADING_ONLY": {
                const heading =
                  typeof parsed?.heading === "string" ? parsed.heading : "";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "heading-only",
                  content: { heading },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "HEADING_TEXT": {
                const heading =
                  typeof parsed?.heading === "string" ? parsed.heading : "";
                const text =
                  typeof parsed?.text === "string" ? parsed.text : "";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "heading-text",
                  content: { heading, text },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "TEXT": {
                const text =
                  typeof parsed?.text === "string" ? parsed.text : "";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "text",
                  content: text,
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "TWO_COLUMN_TEXT": {
                const column1 =
                  typeof parsed?.column1 === "string" ? parsed.column1 : "";
                const column2 =
                  typeof parsed?.column2 === "string" ? parsed.column2 : "";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "two-column-text",
                  content: { column1, column2 },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "THREE_COLUMN_TEXT": {
                const column1 =
                  typeof parsed?.column1 === "string" ? parsed.column1 : "";
                const column2 =
                  typeof parsed?.column2 === "string" ? parsed.column2 : "";
                const column3 =
                  typeof parsed?.column3 === "string" ? parsed.column3 : "";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "three-column-text",
                  content: { column1, column2, column3 },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "IMAGE": {
                const url = parsed?.fileId
                  ? `${baseUrl}/api/files/${parsed?.fileId}`
                  : "";
                const alt = parsed?.altText || "";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "image",
                  content: { url, alt, fileId: parsed?.fileId },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "TWO_COLUMN_IMAGE": {
                const i1 = parsed?.image1 || {};
                const i2 = parsed?.image2 || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "two-column-image",
                  content: {
                    images: [
                      {
                        url: i1.fileId
                          ? `${baseUrl}/api/files/${i1.fileId}`
                          : "",
                        alt: i1.altText || "",
                        fileId: i1.fileId,
                      },
                      {
                        url: i2.fileId
                          ? `${baseUrl}/api/files/${i2.fileId}`
                          : "",
                        alt: i2.altText || "",
                        fileId: i2.fileId,
                      },
                    ],
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "THREE_COLUMN_IMAGE": {
                const i1 = parsed?.image1 || {};
                const i2 = parsed?.image2 || {};
                const i3 = parsed?.image3 || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "three-column-image",
                  content: {
                    images: [
                      {
                        url: i1.fileId
                          ? `${baseUrl}/api/files/${i1.fileId}`
                          : "",
                        alt: i1.altText || "",
                        fileId: i1.fileId,
                      },
                      {
                        url: i2.fileId
                          ? `${baseUrl}/api/files/${i2.fileId}`
                          : "",
                        alt: i2.altText || "",
                        fileId: i2.fileId,
                      },
                      {
                        url: i3.fileId
                          ? `${baseUrl}/api/files/${i3.fileId}`
                          : "",
                        alt: i3.altText || "",
                        fileId: i3.fileId,
                      },
                    ],
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "IMAGE_TEXT_BOTTOM": {
                const img = parsed?.image || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "image-text-bottom",
                  content: {
                    image: {
                      url: img.fileId
                        ? `${baseUrl}/api/files/${img.fileId}`
                        : "",
                      alt: img.altText || "",
                      fileId: img.fileId,
                    },
                    text: parsed?.text || "",
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "TEXT_IMAGE_BOTTOM": {
                const img = parsed?.image || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "text-image-bottom",
                  content: {
                    text: parsed?.text || "",
                    image: {
                      url: img.fileId
                        ? `${baseUrl}/api/files/${img.fileId}`
                        : "",
                      alt: img.altText || "",
                      fileId: img.fileId,
                    },
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "IMAGE_TEXT_RIGHT": {
                const img = parsed?.image || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "image-text-right",
                  content: {
                    image: {
                      url: img.fileId
                        ? `${baseUrl}/api/files/${img.fileId}`
                        : "",
                      alt: img.altText || "",
                      fileId: img.fileId,
                    },
                    text: parsed?.text || "",
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "TEXT_IMAGE_LEFT": {
                const img = parsed?.image || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "text-image-left",
                  content: {
                    text: parsed?.text || "",
                    image: {
                      url: img.fileId
                        ? `${baseUrl}/api/files/${img.fileId}`
                        : "",
                      alt: img.altText || "",
                      fileId: img.fileId,
                    },
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "VIDEO": {
                const url = parsed?.fileId
                  ? `${baseUrl}/api/files/${parsed?.fileId}`
                  : "";
                const title = parsed?.title || "";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "video",
                  content: { url, title, fileId: parsed?.fileId },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "TWO_COLUMN_VIDEO": {
                const v1 = parsed?.video1 || {};
                const v2 = parsed?.video2 || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "two-column-video",
                  content: {
                    videos: [
                      {
                        url: v1.fileId
                          ? `${baseUrl}/api/files/${v1.fileId}`
                          : "",
                        title: v1.title || "",
                        fileId: v1.fileId,
                      },
                      {
                        url: v2.fileId
                          ? `${baseUrl}/api/files/${v2.fileId}`
                          : "",
                        title: v2.title || "",
                        fileId: v2.fileId,
                      },
                    ],
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "THREE_COLUMN_VIDEO": {
                const v1 = parsed?.video1 || {};
                const v2 = parsed?.video2 || {};
                const v3 = parsed?.video3 || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "three-column-video",
                  content: {
                    videos: [
                      {
                        url: v1.fileId
                          ? `${baseUrl}/api/files/${v1.fileId}`
                          : "",
                        title: v1.title || "",
                        fileId: v1.fileId,
                      },
                      {
                        url: v2.fileId
                          ? `${baseUrl}/api/files/${v2.fileId}`
                          : "",
                        title: v2.title || "",
                        fileId: v2.fileId,
                      },
                      {
                        url: v3.fileId
                          ? `${baseUrl}/api/files/${v3.fileId}`
                          : "",
                        title: v3.title || "",
                        fileId: v3.fileId,
                      },
                    ],
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "VIDEO_TEXT_BOTTOM": {
                const vid = parsed?.video || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "video-text-bottom",
                  content: {
                    video: {
                      url: vid.fileId
                        ? `${baseUrl}/api/files/${vid.fileId}`
                        : "",
                      title: vid.title || "",
                      fileId: vid.fileId,
                    },
                    text: parsed?.text || "",
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "TEXT_VIDEO_BOTTOM": {
                const vid = parsed?.video || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "text-video-bottom",
                  content: {
                    text: parsed?.text || "",
                    video: {
                      url: vid.fileId
                        ? `${baseUrl}/api/files/${vid.fileId}`
                        : "",
                      title: vid.title || "",
                      fileId: vid.fileId,
                    },
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "VIDEO_TEXT_RIGHT": {
                const vid = parsed?.video || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "video-text-right",
                  content: {
                    video: {
                      url: vid.fileId
                        ? `${baseUrl}/api/files/${vid.fileId}`
                        : "",
                      title: vid.title || "",
                      fileId: vid.fileId,
                    },
                    text: parsed?.text || "",
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "TEXT_VIDEO_LEFT": {
                const vid = parsed?.video || {};
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "text-video-left",
                  content: {
                    text: parsed?.text || "",
                    video: {
                      url: vid.fileId
                        ? `${baseUrl}/api/files/${vid.fileId}`
                        : "",
                      title: vid.title || "",
                      fileId: vid.fileId,
                    },
                  },
                } as unknown as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "QUOTE": {
                const text =
                  typeof parsed?.text === "string" ? parsed.text : "";
                const author =
                  typeof parsed?.author === "string" ? parsed.author : "";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "quote",
                  content: { text, author },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "QUOTE_LARGE_TEXT": {
                const text =
                  typeof parsed?.text === "string" ? parsed.text : "";
                const author =
                  typeof parsed?.author === "string" ? parsed.author : "";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "quote-large-text",
                  content: { text, author },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "QUOTE_BOXED": {
                const text =
                  typeof parsed?.text === "string" ? parsed.text : "";
                const author =
                  typeof parsed?.author === "string" ? parsed.author : "";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "quote-boxed",
                  content: { text, author },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "QUIZ": {
                let quizArray: any[] = [];
                if (Array.isArray(parsed)) {
                  quizArray = parsed;
                } else if (
                  parsed &&
                  typeof parsed === "object" &&
                  (parsed.question || parsed.options)
                ) {
                  quizArray = [
                    {
                      id: `q-${b.id}`,
                      quizType: parsed.quizType || "single-choice",
                      question: parsed.question || "",
                      options: Array.isArray(parsed.options)
                        ? parsed.options
                        : [],
                      answer:
                        parsed.correctAnswer ||
                        (Array.isArray(parsed.options)
                          ? parsed.options[0]
                          : ""),
                      targetItems: parsed.targetItems || [],
                      draggableItems: parsed.draggableItems || [],
                      answerMappings:
                        parsed.answerMappings &&
                        parsed.answerMappings.length > 0
                          ? parsed.answerMappings
                          : parsed.quizType === "drag-and-drop" &&
                              parsed.targetItems &&
                              parsed.draggableItems
                            ? parsed.targetItems
                                .map((t: any, i: number) => ({
                                  targetId: t.id,
                                  itemId: parsed.draggableItems[i]?.id,
                                }))
                                .filter((m: any) => m.itemId)
                            : [],
                    },
                  ];
                }
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "quiz",
                  content: quizArray,
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "SUMMARY": {
                const text =
                  typeof parsed?.text === "string" ? parsed.text : "";
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "summary",
                  content: { summary: text },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "FLASH_CARDS": {
                // Handle various potential backend structures (Array or Object)
                const cards = Array.isArray(parsed)
                  ? parsed
                  : parsed?.cards || [];
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "flashcard",
                  content: { cards },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "ACCORDION": {
                // Backend sends accordion as an array of items:
                // [{ title, content, iconStyle, orderIndex, iconPosition }, ...]
                const rawItems = Array.isArray(parsed)
                  ? parsed
                  : parsed?.items || [];
                const sorted = [...rawItems].sort(
                  (a: any, b: any) =>
                    (a?.orderIndex ?? 0) - (b?.orderIndex ?? 0),
                );

                const first = sorted[0] || {};
                const iconStyleServer = String(first?.iconStyle ?? "Arrow");
                const iconStyle =
                  iconStyleServer === "PlusMinus"
                    ? "plus-minus"
                    : "arrow-up-down";
                const iconPositionServer = String(
                  first?.iconPosition ?? "Left",
                );
                const iconPosition =
                  iconPositionServer === "Right" ? "right" : "left";

                const items = sorted.map((i: any, idx: number) => ({
                  id: i?.id || `item-${crypto.randomUUID()}-${idx}`,
                  title: i?.title || "",
                  description: i?.content || "",
                }));

                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "accordion",
                  content: { items, iconStyle, iconPosition },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "TAB": {
                const apiTabs = Array.isArray(parsed)
                  ? parsed
                  : parsed?.tabs || [];
                // Transform API format [{ title, content, orderIndex, id }] to internal format [{ id, title, content }]
                // Sort by orderIndex first, then map to internal format
                const sortedTabs = [...apiTabs]
                  .sort(
                    (a: any, b: any) =>
                      (a.orderIndex || 0) - (b.orderIndex || 0),
                  )
                  .map((tab: any) => ({
                    id: tab.id || `tab-${Date.now()}-${tab.orderIndex || 0}`,
                    title: tab.title || "",
                    content: tab.content || "",
                  }));
                const block = {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "tabs",
                  content: { tabs: sortedTabs },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              default:
                return {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "text",
                  content: "",
                } as Block;
            }
          });

        // Ensure first block is a title
        if (normalizedBlocks[0]?.type !== "title") {
          normalizedBlocks.unshift({
            id: `blk-${crypto.randomUUID()}`,
            type: "title",
            content: "Lesson Title",
          });
        }
      }

      // If user started editing while we were normalizing, don't apply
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

      // Recheck before applying
      if (!isDirty) setLesson(model);
      initializedRef.initialized = true;
      initializedRef.hash = hash;
      setLoading(false);
    };
    init();
    return () => {
      // reset init flag when leaving editor so we rebuild fresh on return
      initializedRef.initialized = false;
      initializedRef.hash = null;
    };
  }, [lessonId, serverBlocks]);

  // Force refetch when navigating back to this page to avoid stale cache
  useEffect(() => {
    try {
      if (typeof lessonId === "string") {
        const key = ["blocks", "byLesson", lessonId];
        // React Query will refetch on mount due to hook settings; this ensures on client nav too
        (window as any).___rqForceRefetch?.(key);
      }
    } catch {
      /* noop */
    }
  }, [lessonId]);

  const handleSave = async () => {
    if (isBusy) return; // prevent re-entry while saving or uploading
    if (!lesson) return;

    // Validate heading blocks before saving
    const headingBlocks = lesson.blocks.filter(
      (b) => b.type === "heading-only" || b.type === "heading-text",
    );

    // Helper function to strip HTML tags and check for actual content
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

      if (!plainHeading) {
        // Select the problematic block so user can see which one needs fixing
        setSelectedBlockId(block.id);

        const blockType =
          block.type === "heading-only" ? "Heading Only" : "Heading with Text";
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: `${blockType} block cannot have an empty heading. Please add a heading before saving.`,
        });
        return;
      }
    }

    // Validate Quiz Blocks
    const quizBlocks = lesson.blocks.filter((b) => b.type === "quiz");
    for (const block of quizBlocks) {
      const questions = Array.isArray(block.content) ? block.content : [];
      let qIndex = 0;
      for (const q of questions) {
        qIndex++;
        if (q.quizType === "drag-and-drop") {
          // Check empty inputs
          const hasEmptyTarget = q.targetItems?.some(
            (t: any) => !t.label?.trim(),
          );
          const hasEmptyDraggable = q.draggableItems?.some(
            (d: any) => !d.label?.trim(),
          );

          if (hasEmptyTarget || hasEmptyDraggable) {
            setSelectedBlockId(block.id);
            toast({
              variant: "destructive",
              title: "Validation Error",
              description: `Question ${qIndex}: Drag and drop choices/matches cannot be empty.`,
            });
            return;
          }

          // Check mappings
          const draggableIds = Array.from(
            new Set(q.draggableItems?.map((d: any) => d.id) || []),
          );
          const mappedItemIds = new Set(
            q.answerMappings?.map((m: any) => m.itemId) || [],
          );

          // Every draggable item must be mapped
          const unmapped = draggableIds.some(
            (dId: any) => !mappedItemIds.has(dId),
          );
          if (unmapped) {
            setSelectedBlockId(block.id);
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

    try {
      // Map editor blocks to server payload schema
      const makeBlockPayload = (b: any, orderIndex: number) => {
        switch (b.type) {
          case "title":
            return {
              id: b.serverId,
              type: "TITLE",
              content: { text: String(b.content) },
              orderIndex,
            };
          case "text":
            return {
              id: b.serverId,
              type: "TEXT",
              content: { text: String(b.content) },
              orderIndex,
            };
          case "image":
            return {
              id: b.serverId,
              type: "IMAGE",
              content: {
                altText: b.content?.alt || "Alt text for the image",
                fileId: b.content?.fileId,
              },
              orderIndex,
            } as any;
          case "two-column-image": {
            const img1 = Array.isArray(b.content?.images)
              ? b.content.images[0]
              : undefined;
            const img2 = Array.isArray(b.content?.images)
              ? b.content.images[1]
              : undefined;
            return {
              id: b.serverId,
              type: "TWO_COLUMN_IMAGE",
              content: {
                image1: {
                  altText: img1?.alt || "",
                  fileId: img1?.fileId,
                },
                image2: {
                  altText: img2?.alt || "",
                  fileId: img2?.fileId,
                },
              },
              orderIndex,
            } as any;
          }
          case "three-column-image": {
            const img1 = Array.isArray(b.content?.images)
              ? b.content.images[0]
              : undefined;
            const img2 = Array.isArray(b.content?.images)
              ? b.content.images[1]
              : undefined;
            const img3 = Array.isArray(b.content?.images)
              ? b.content.images[2]
              : undefined;
            return {
              id: b.serverId,
              type: "THREE_COLUMN_IMAGE",
              content: {
                image1: {
                  altText: img1?.alt || "",
                  fileId: img1?.fileId,
                },
                image2: {
                  altText: img2?.alt || "",
                  fileId: img2?.fileId,
                },
                image3: {
                  altText: img3?.alt || "",
                  fileId: img3?.fileId,
                },
              },
              orderIndex,
            } as any;
          }
          case "image-text-bottom":
            return {
              id: b.serverId,
              type: "IMAGE_TEXT_BOTTOM",
              content: {
                image: {
                  altText: b.content?.image?.alt || "",
                  fileId: b.content?.image?.fileId,
                },
                text: b.content?.text || "",
              },
              orderIndex,
            } as any;
          case "text-image-bottom":
            return {
              id: b.serverId,
              type: "TEXT_IMAGE_BOTTOM",
              content: {
                text: b.content?.text || "",
                image: {
                  altText: b.content?.image?.alt || "",
                  fileId: b.content?.image?.fileId,
                },
              },
              orderIndex,
            } as any;
          case "image-text-right":
            return {
              id: b.serverId,
              type: "IMAGE_TEXT_RIGHT",
              content: {
                image: {
                  altText: b.content?.image?.alt || "",
                  fileId: b.content?.image?.fileId,
                },
                text: b.content?.text || "",
              },
              orderIndex,
            } as any;
          case "text-image-left":
            return {
              id: b.serverId,
              type: "TEXT_IMAGE_LEFT",
              content: {
                text: b.content?.text || "",
                image: {
                  altText: b.content?.image?.alt || "",
                  fileId: b.content?.image?.fileId,
                },
              },
              orderIndex,
            } as any;
          case "video":
            return {
              id: b.serverId,
              type: "VIDEO",
              content: {
                title: b.content?.title || "",
                fileId: b.content?.fileId,
              },
              orderIndex,
            };
          case "two-column-video": {
            const v1 = Array.isArray(b.content?.videos)
              ? b.content.videos[0]
              : undefined;
            const v2 = Array.isArray(b.content?.videos)
              ? b.content.videos[1]
              : undefined;
            return {
              id: b.serverId,
              type: "TWO_COLUMN_VIDEO",
              content: {
                video1: {
                  title: v1?.title || "",
                  fileId: v1?.fileId,
                },
                video2: {
                  title: v2?.title || "",
                  fileId: v2?.fileId,
                },
              },
              orderIndex,
            } as any;
          }
          case "three-column-video": {
            const v1 = Array.isArray(b.content?.videos)
              ? b.content.videos[0]
              : undefined;
            const v2 = Array.isArray(b.content?.videos)
              ? b.content.videos[1]
              : undefined;
            const v3 = Array.isArray(b.content?.videos)
              ? b.content.videos[2]
              : undefined;
            return {
              id: b.serverId,
              type: "THREE_COLUMN_VIDEO",
              content: {
                video1: {
                  title: v1?.title || "",
                  fileId: v1?.fileId,
                },
                video2: {
                  title: v2?.title || "",
                  fileId: v2?.fileId,
                },
                video3: {
                  title: v3?.title || "",
                  fileId: v3?.fileId,
                },
              },
              orderIndex,
            } as any;
          }
          case "video-text-bottom":
            return {
              id: b.serverId,
              type: "VIDEO_TEXT_BOTTOM",
              content: {
                video: {
                  title: b.content?.video?.title || "",
                  fileId: b.content?.video?.fileId,
                },
                text: b.content?.text || "",
              },
              orderIndex,
            } as any;
          case "text-video-bottom":
            return {
              id: b.serverId,
              type: "TEXT_VIDEO_BOTTOM",
              content: {
                text: b.content?.text || "",
                video: {
                  title: b.content?.video?.title || "",
                  fileId: b.content?.video?.fileId,
                },
              },
              orderIndex,
            } as any;
          case "video-text-right":
            return {
              id: b.serverId,
              type: "VIDEO_TEXT_RIGHT",
              content: {
                video: {
                  title: b.content?.video?.title || "",
                  fileId: b.content?.video?.fileId,
                },
                text: b.content?.text || "",
              },
              orderIndex,
            } as any;
          case "text-video-left":
            return {
              id: b.serverId,
              type: "TEXT_VIDEO_LEFT",
              content: {
                text: b.content?.text || "",
                video: {
                  title: b.content?.video?.title || "",
                  fileId: b.content?.video?.fileId,
                },
              },
              orderIndex,
            } as any;
          case "quote":
            return {
              id: b.serverId,
              type: "QUOTE",
              content: {
                text: b.content?.text || "",
                author: b.content?.author || "",
              },
              orderIndex,
            };
          case "quote-large-text":
            return {
              id: b.serverId,
              type: "QUOTE_LARGE_TEXT",
              content: {
                text: b.content?.text || "",
                author: b.content?.author || "",
              },
              orderIndex,
            };
          case "quote-boxed":
            return {
              id: b.serverId,
              type: "QUOTE_BOXED",
              content: {
                text: b.content?.text || "",
                author: b.content?.author || "",
              },
              orderIndex,
            };
          case "quiz": {
            const questions = Array.isArray(b.content) ? b.content : [];
            const payloadArray = questions.map((q: any) => {
              if (q?.quizType === "drag-and-drop") {
                return {
                  question: q?.question || "",
                  quizType: "drag-and-drop",
                  targetItems: q?.targetItems || [],
                  draggableItems: q?.draggableItems || [],
                  answerMappings: q?.answerMappings || [],
                };
              }
              return {
                question: q?.question || "",
                options: Array.isArray(q?.options) ? q.options : [],
                correctAnswer: q?.answer || q?.correctAnswer || "",
                quizType: q?.quizType || "single-choice",
              };
            });
            return {
              id: b.serverId,
              type: "QUIZ",
              content: payloadArray,
              orderIndex,
              status: "ACTIVE",
            } as any;
          }
          case "summary":
            return {
              id: b.serverId,
              type: "SUMMARY",
              content: { text: b.content?.summary || "" },
              orderIndex,
            };
          case "heading-only":
            return {
              id: b.serverId,
              type: "HEADING_ONLY",
              content: { heading: b.content?.heading || "" },
              orderIndex,
            };
          case "heading-text":
            return {
              id: b.serverId,
              type: "HEADING_TEXT",
              content: {
                text: b.content?.text || "",
                heading: b.content?.heading || "",
              },
              orderIndex,
            };
          case "two-column-text":
            return {
              id: b.serverId,
              type: "TWO_COLUMN_TEXT",
              content: {
                column1: b.content?.column1 || "",
                column2: b.content?.column2 || "",
              },
              orderIndex,
            };
          case "three-column-text":
            return {
              id: b.serverId,
              type: "THREE_COLUMN_TEXT",
              content: {
                column1: b.content?.column1 || "",
                column2: b.content?.column2 || "",
                column3: b.content?.column3 || "",
              },
              orderIndex,
            };
          case "flashcard": {
            const cards = Array.isArray(b.content?.cards)
              ? b.content.cards
              : Array.isArray(b.content)
                ? b.content
                : [];
            return {
              id: b.serverId,
              type: "FLASH_CARDS",
              content: cards.map((c: any, idx: number) => ({
                ...c,
                orderIndex: c.orderIndex !== undefined ? c.orderIndex : idx,
              })),
              orderIndex,
            } as any;
          }
          case "accordion": {
            const iconStyleRaw = b.content?.iconStyle || "arrow-up-down";
            const iconStyle =
              iconStyleRaw === "plus-minus" ? "PlusMinus" : "Arrow";
            const iconPositionRaw = b.content?.iconPosition || "left";
            const iconPosition = iconPositionRaw === "right" ? "Right" : "Left";

            const items = Array.isArray(b.content?.items)
              ? b.content.items
              : [];
            return {
              id: b.serverId,
              type: "ACCORDION",
              content: items.map((it: any) => ({
                title: it.title || "",
                content: it.description || "",
                iconStyle,
                iconPosition,
                orderIndex: it.orderIndex + 1,
              })),
              orderIndex,
            } as any;
          }
          case "tabs": {
            const tabs = Array.isArray(b.content?.tabs) ? b.content.tabs : [];
            const transformedTabs = tabs.map((tab: any, idx: number) => ({
              title: tab.title || "",
              content: tab.content || "",
              id: tab.id || `tab-${Date.now()}-${idx}`,
              orderIndex: idx + 1,
            }));

            return {
              id: b.serverId,
              type: "TAB",
              content: transformedTabs,
              orderIndex,
            } as any;
          }
          default:
            return {
              id: b.serverId,
              type: "TEXT",
              content: { text: "" },
              orderIndex,
            };
        }
      };
      const allPayload = lesson.blocks.map((b: any, idx) =>
        makeBlockPayload(b, idx + 1),
      );
      const updatePayload = allPayload.filter((p) => Boolean(p.id));
      const createPayload = allPayload
        .filter((p) => !p.id)
        .map(({ id, ...rest }) => rest) as any[];
      if (updatePayload.length > 0) {
        await updateBlocksMutation.mutateAsync({
          lessonId: String(lessonId),
          blocks: updatePayload as any,
        });
      }
      if (createPayload.length > 0) {
        await saveBlocksMutation.mutateAsync({
          lessonId: String(lessonId),
          blocks: createPayload as any,
        });
      }

      setIsDirty(false);
      // toast({
      //   title: "Lesson Saved!",
      //   description: "Changes have been saved.",
      // });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Save failed",
        description: err?.message || "Unable to save lesson.",
      });
    } finally {
      setTimeout(() => {
        window.open(`/preview/${lesson.id}`, "_blank");
      }, 3000);
    }
  };

  const handleBlockUpdate = (updatedBlock: Block) => {
    setLesson((prevLesson) => {
      if (!prevLesson) return null;
      const newBlocks = prevLesson.blocks.map((b) =>
        b.id === updatedBlock.id ? updatedBlock : b,
      );
      return { ...prevLesson, blocks: newBlocks };
    });
    setIsDirty(true);
  };

  const handleLessonUpdate = (updatedLesson: Lesson) => {
    setLesson(updatedLesson);
    setIsDirty(true);
  };

  const handleAddBlock = (type: BlockType, index: number) => {
    const generatedId = `blk-${crypto.randomUUID()}`;

    const newId = generatedId;
    let newBlock: Block;

    switch (type) {
      case "title":
        newBlock = { id: newId, type: "title", content: "Lesson Title" };
        break;
      case "text":
        newBlock = {
          id: newId,
          type: "text",
          content: "This is text block. Edit your lesson content here",
        };
        break;
      case "heading-only":
        newBlock = {
          id: newId,
          type: "heading-only",
          content: {
            heading: "New Heading",
          },
        };
        break;
      case "heading-text":
        newBlock = {
          id: newId,
          type: "heading-text",
          content: {
            heading: "New Heading",
            text: "This is the supporting text.",
          },
        };
        break;
      case "quote":
        newBlock = {
          id: newId,
          type: "quote",
          content: { text: "This is a new quote.", author: "Author" },
        };
        break;
      case "quote-large-text":
        newBlock = {
          id: newId,
          type: "quote-large-text",
          content: { text: "This is a large quote.", author: "Author" },
        };
        break;
      case "quote-boxed":
        newBlock = {
          id: newId,
          type: "quote-boxed",
          content: { text: "This is a boxed quote.", author: "Author" },
        };
        break;
      case "two-column-text":
        newBlock = {
          id: newId,
          type: "two-column-text",
          content: { column1: "Column 1 text.", column2: "Column 2 text." },
        };
        break;
      case "three-column-text":
        newBlock = {
          id: newId,
          type: "three-column-text",
          content: {
            column1: "Column 1 text.",
            column2: "Column 2 text.",
            column3: "Column 3 text.",
          },
        };
        break;
      case "image":
        newBlock = {
          id: newId,
          type: "image",
          content: { url: "", alt: "Alt text for the image" },
        };
        break;
      case "two-column-image":
        newBlock = {
          id: newId,
          type: "two-column-image",
          content: {
            images: [
              { url: "", alt: "Alt text for the image1" },
              { url: "", alt: "Alt text for the image2" },
            ],
          },
        };
        break;
      case "three-column-image":
        newBlock = {
          id: newId,
          type: "three-column-image",
          content: {
            images: [
              { url: "", alt: "Alt text for the image1" },
              { url: "", alt: "Alt text for the image2" },
              { url: "", alt: "Alt text for the image3" },
            ],
          },
        };
        break;
      case "image-text-bottom":
        newBlock = {
          id: newId,
          type: "image-text-bottom",
          content: {
            image: { url: "", alt: "Alt text for the image" },
            text: "Supporting text for the image above.",
          },
        };
        break;
      case "text-image-bottom":
        newBlock = {
          id: newId,
          type: "text-image-bottom",
          content: {
            text: "Introductory text for the image below.",
            image: { url: "", alt: "Alt text for the image" },
          },
        };
        break;
      case "image-text-right":
        newBlock = {
          id: newId,
          type: "image-text-right",
          content: {
            image: { url: "", alt: "Alt text for the image" },
            text: "Text accompanying the image on the left.",
          },
        };
        break;
      case "text-image-left":
        newBlock = {
          id: newId,
          type: "text-image-left",
          content: {
            text: "Text accompanying the image on the right.",
            image: { url: "", alt: "Alt text for the image" },
          },
        };
        break;
      case "video":
        newBlock = { id: newId, type: "video", content: { url: "" } };
        break;
      case "two-column-video":
        newBlock = {
          id: newId,
          type: "two-column-video",
          content: { videos: [{ url: "" }, { url: "" }] },
        };
        break;
      case "three-column-video":
        newBlock = {
          id: newId,
          type: "three-column-video",
          content: { videos: [{ url: "" }, { url: "" }, { url: "" }] },
        };
        break;
      case "video-text-bottom":
        newBlock = {
          id: newId,
          type: "video-text-bottom",
          content: {
            video: { url: "" },
            text: "Supporting text for the video above.",
          },
        };
        break;
      case "text-video-bottom":
        newBlock = {
          id: newId,
          type: "text-video-bottom",
          content: {
            text: "Introductory text for the video below.",
            video: { url: "" },
          },
        };
        break;
      case "video-text-right":
        newBlock = {
          id: newId,
          type: "video-text-right",
          content: {
            video: { url: "" },
            text: "Text accompanying the video on the left.",
          },
        };
        break;
      case "text-video-left":
        newBlock = {
          id: newId,
          type: "text-video-left",
          content: {
            text: "Text accompanying the image on the right.",
            video: { url: "" },
          },
        };
        break;
      case "quiz-single-choice":
        newBlock = {
          id: newId,
          type: "quiz",
          content: [
            {
              id: `q-${Date.now()}`,
              quizType: "single-choice",
              question: "Your new question here",
              options: ["Option 1", "Option 2", "Option 3", "Option 4"],
              answer: "Option 1",
            },
          ],
        };
        break;
      case "quiz-multiple-choice":
        newBlock = {
          id: newId,
          type: "quiz",
          content: [
            {
              id: `q-${Date.now()}`,
              quizType: "multiple-choice",
              question: "Your new question here",
              options: ["Option 1", "Option 2", "Option 3", "Option 4"],
              answer: ["Option 1"],
            },
          ],
        };
        break;
      case "quiz-true-false":
        newBlock = {
          id: newId,
          type: "quiz",
          content: [
            {
              id: `q-${Date.now()}`,
              quizType: "true-false",
              question: "Your new question here",
              options: ["True", "False"],
              answer: "True",
            },
          ],
        };
        break;
      case "quiz-fill-in-the-blanks":
        newBlock = {
          id: newId,
          type: "quiz",
          content: [
            {
              id: `q-${Date.now()}`,
              quizType: "fill-in-the-blanks",
              question: "Your new question here",
              options: [],
              answer: "",
            },
          ],
        };
        break;
      case "quiz-drag-and-drop": {
        const targets = [
          { id: `target-${Date.now()}-${Math.random()}`, label: "Match 1" },
          { id: `target-${Date.now()}-${Math.random()}`, label: "Match 2" },
        ];
        const draggables = [
          { id: `item-${Date.now()}-${Math.random()}`, label: "Choice 1" },
          { id: `item-${Date.now()}-${Math.random()}`, label: "Choice 2" },
        ];
        newBlock = {
          id: newId,
          type: "quiz",
          content: [
            {
              id: `q-${Date.now()}`,
              quizType: "drag-and-drop",
              question: "Match the following items",
              targetItems: targets,
              draggableItems: draggables,
              answerMappings: targets.map((t, i) => ({
                targetId: t.id,
                itemId: draggables[i].id,
              })),
            },
          ],
        };
        break;
      }
      case "summary":
        newBlock = {
          id: newId,
          type: "summary",
          content: {
            summary: "This is a summary block. Summarize the key takeaways.",
          },
        };
        break;
      case "flashcard":
        newBlock = {
          id: newId,
          type: "flashcard",
          content: {
            cards: [
              {
                back: "Definition 1",
                front: "Term 1",
                orderIndex: 0,
              },
              {
                back: "Definition 2",
                front: "Term 2",
                orderIndex: 1,
              },
            ],
          },
        };
        break;
      case "accordion":
        newBlock = {
          id: newId,
          type: "accordion",
          content: {
            items: [
              {
                id: `item-${newId}-0`,
                orderIndex: 0,
                description: "Accordion item content 1",
                title: "Accordion item title 1",
                iconPosition: "Left",
                iconStyle: "Arrow",
              },
              {
                id: `item-${newId}-1`,
                orderIndex: 1,
                description: "Accordion item content 2",
                title: "Accordion item title 2",
                iconPosition: "Left",
                iconStyle: "Arrow",
              },
              {
                id: `item-${newId}-2`,
                orderIndex: 2,
                description: "Accordion item content 3",
                title: "Accordion item title 3",
                iconPosition: "Left",
                iconStyle: "Arrow",
              },
            ],
            iconStyle: "arrow-up-down",
            iconPosition: "left",
          },
        };
        break;
      case "tabs":
        newBlock = {
          id: newId,
          type: "tabs",
          content: {
            tabs: Array.from({ length: 3 }).map((_, idx) => ({
              id: `tab-${Date.now()}-${idx}`,
              title: `Tab ${idx + 1}`,
              content: `Content for ${idx + 1}`,
            })),
          },
        };
        break;
      default:
        return; // Do nothing if unknown type
    }

    setPendingBlock(newBlock);
    setPendingBlockIndex(index);
    setIsSettingsOpen(true);
    // Ensure no existing block is selected
    setSelectedBlockId(null);
  };

  const confirmAddBlock = (finalBlock: Block) => {
    if (pendingBlockIndex === null || !lesson) return;

    setLesson((prevLesson) => {
      if (!prevLesson) return null;
      const updatedBlocks = [...prevLesson.blocks];
      updatedBlocks.splice(pendingBlockIndex, 0, finalBlock);
      return { ...prevLesson, blocks: updatedBlocks };
    });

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

    // Store the block info and open confirmation modal
    setBlockToDelete({
      id: blockId,
      serverId: (blockToRemove as any)?.serverId,
    });
    setDeleteConfirmationInput(""); // Reset confirmation input
  };
  const confirmDeleteBlock = async () => {
    if (!blockToDelete || !lesson) return;

    try {
      // If block has serverId (already saved), call delete API
      if (blockToDelete.serverId) {
        await deleteBlock(blockToDelete.serverId);
        toast({
          title: "Block Deleted",
          description: "The block has been deleted from the server.",
        });
      }

      // Remove from UI state
      setLesson((prev) => {
        if (!prev) return null;
        const updatedBlocks = prev.blocks.filter(
          (b) => b.id !== blockToDelete.id,
        );

        if (selectedBlockId === blockToDelete.id) {
          setSelectedBlockId(null);
        }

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
      setDeleteConfirmationInput("");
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

  const selectedBlock =
    lesson?.blocks.find((b) => b.id === selectedBlockId) || null;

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
      <header className="sticky top-0 z-20 bg-[#e0ebed] print:hidden">
        <div className="flex-1 p-4 flex items-center">
          <nav className="text-sm text-muted-foreground flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center gap-2">
            <Link href="/courses" className="hover:underline text-foreground">
              Courses
            </Link>
            {course &&
              typeof course === "object" &&
              "id" in course &&
              "title" in course && (
                <>
                  <span>›</span>
                  <a
                    href={`/courses/${course?.id}`}
                    className="hover:underline"
                  >
                    {course.title || "Loading ..."}
                  </a>
                </>
              )}
            {course && typeof course === "object" && "id" in course && (
              <>
                <span>›</span>
                <span>{lessonMeta?.title || "Loading ..."}</span>
              </>
            )}
          </nav>
        </div>
        <div className="p-4 flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center justify-between gap-4">
          <div className="flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center gap-4">
            <Button
              asChild
              variant="outline"
              size="sm"
              disabled={!lessonMeta?.courseId}
            >
              <Link href={`/courses/${course?.id}`}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Course
              </Link>
            </Button>
            <h1 className="text-xl font-bold">
              {lessonMeta?.title || lesson.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 me-5">
            {/* <Button variant="outline" size="sm" onClick={handlePreview}>
            <Eye className="mr-2 h-4 w-4" /> Preview
          </Button> */}
            <Button
              variant={"secondary"}
              size="sm"
              onClick={handleSave}
              disabled={isBusy}
            >
              <Save className="mr-2 h-4 w-4" />{" "}
              {isSaving ? "Saving ..." : "Save & Preview"}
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
          block={pendingBlock || selectedBlock}
          isOpen={isSettingsOpen || !!pendingBlock}
          onOpenChange={(open) => {
            if (!open) {
              if (pendingBlock) {
                cancelAddBlock();
              } else {
                setIsSettingsOpen(false);
              }
            } else {
              setIsSettingsOpen(true);
            }
          }}
          onBlockUpdate={pendingBlock ? confirmAddBlock : handleBlockUpdate}
          onLessonUpdate={handleLessonUpdate}
          onUploadingChange={setIsUploading}
          isPending={!!pendingBlock}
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
                <br />
                <br />
                To confirm, please type <strong>DELETE</strong> in the box
                below.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <Input
              value={deleteConfirmationInput}
              onChange={(e) => setDeleteConfirmationInput(e.target.value)}
              placeholder="DELETE"
              className="my-2"
              autoFocus
            />
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setBlockToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive hover:bg-destructive/90"
                onClick={confirmDeleteBlock}
                disabled={deleteConfirmationInput !== "DELETE"}
              >
                Delete Forever
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Exit confirmation dialog */}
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
