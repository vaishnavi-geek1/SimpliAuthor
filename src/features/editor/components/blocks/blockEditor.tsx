"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Lesson, Block, QuizQuestion, QuizQuestionType } from "@/types/course";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Wand2,
  PlusCircle,
  Type,
  Trash2,
  Library,
  CheckCircle2,
  Terminal,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "@/components/ui/rich-text-editor";
import { generateAiText } from "@/features/ai/api/ai-text.api";
import { cn } from "@/lib/utils";
import DOMPurify from "dompurify";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  uploadFile,
  generateImage,
  saveAiGeneratedImage,
} from "@/features/file-library/api/files.api";
import { AlertTriangle, Loader2 } from "lucide-react";
import { blockIcons } from "./common/block-icons";
import ImageLibrary from "@/features/file-library/components/ImageLibrary";
import { Separator } from "@radix-ui/react-separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import FlashCardsGridEditor from "./editor/flash_cards_grid/FlashCardsGridEditor";
import FlashCardsStackEditor from "./editor/flash_cards_stack/FlashCardsStackEditor";
import AccordionEditor from "./editor/accordion/AccordionEditor";
import TabEditor from "./editor/tab/TabEditor";
import QuoteCarouselEditor from "./editor/quote-carousel/QuoteCarouselEditor";
import ImageCarouselEditor from "./editor/image-carousel/ImageCarouselEditor";
import TimelineEditor from "./editor/timeline/TimelineEditor";
import ProcessEditor from "./editor/process/ProcessEditor";
import QuizSettingEditor from "./editor/quiz/QuizSettingEditor";
import ChartEditor from "./editor/chart/ChartEditor";
import ListEditor from "./editor/list/ListEditor";
import QuoteWithBgImageEditor from "./editor/quote/QuoteWithBgImageEditor";
import TableBlockEditor from "./editor/table/TableBlockEditor";
import AnnouncementEditor from "./editor/announcement/AnnouncementEditor";
import CalloutNoteEditor from "./editor/callout/CalloutNoteEditor";
import { AiTextTools } from "./editor/common/AiTextTools";
import { getLowCreditStatus } from '@/features/billing/api/usage.api';
import HeadingEditor from "./editor/heading/HeadingEditor";
import TextEditor from "./editor/text/TextEditor";
import BannerImageEditor from "./editor/banner-image/BannerImageEditor";
import InteractiveImageEditor from "./editor/interactive-image/InteractiveImageEditor";
import ActionButtonEditor from "./editor/interactive/ActionButtonEditor";
import ButtonStackEditor from "./editor/interactive/ButtonStackEditor";
import SortAndLearnEditor from "./editor/practice/SortAndLearnEditor";
import ScenarioEditor from "./editor/scenario/ScenarioEditor";
import CodeExampleEditor from "./editor/media/CodeExampleEditor";
import AttachmentEditor from "./editor/media/AttachmentEditor";
import { isTrackableBlockType, normalizeCheckpointContent } from "@/lib/checkpointUtils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import AudioBlockEditor from "./editor/audio/AudioBlockEditor";
import EmbedBlockEditor from "./editor/interactive/EmbedBlockEditor";
import { spacingBlockClassName } from "@/lib/spacingUtils";


import { LowCreditModal } from '@/components/common/LowCreditModal';

export default function BlockEditor({
  lesson,
  block,
  onBlockUpdate,
  onLessonUpdate,
  onUploadingChange,
  showErrors = false,
  pendingInsertIndex,
  moduleLessons = [],
  isLessonTemplate = false,
}: {
  lesson: Lesson;
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onLessonUpdate: (updatedLesson: Lesson) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  showErrors?: boolean;
  pendingInsertIndex?: number | null;
  moduleLessons?: any[];
  isLessonTemplate?: boolean;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [wordCount, setWordCount] = useState<number | undefined>(100);
  const [aiPerBlock, setAiPerBlock] = useState<
    Record<string, { prompt: string; wordCount?: number }>
  >({});
  const blockKey = String((block as any)?.id ?? `${block.type}`);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const { toast } = useToast();
  const [showSummaryConfirm, setShowSummaryConfirm] = useState(false);
  const [showAiConfirmTextSection, setShowAiConfirmTextSection] =
    useState(false);
  const [showAiConfirm2Col, setShowAiConfirm2Col] = useState(false);
  const [showAiConfirm3Col, setShowAiConfirm3Col] = useState(false);
  const [openImageLibrayModal, setOpenImageLibrayModal] = useState(false);
  const [aiPreviewText, setAiPreviewText] = useState<string | null>(null);
  const [aiUsageMode, setAiUsageMode] = useState<
    "enhanceText" | "generateTextAI"
  >("enhanceText");
  const [tone, setTone] = useState("");

  const [audience, setAudience] = useState("");
  const [instructions, setInstructions] = useState("");
  const [imageLibraryTarget, setImageLibraryTarget] = useState<
    | { type: "root" }
    | { type: "images"; index: number }
    | { type: "nestedImage" }
    | { type: "carousel"; index: number }
    | { type: "STEP_FLOW"; subType: "intro" | "summary" | number }
    | { type: "avatar" }
    | { type: "bgImage" }
    | null
  >(null);
  const [newAssetImage, setNewAssetImage] = useState<string>("");
  const [newAssetImageId, setNewAssetImageId] = useState<string>("");
  const [openVideoLibraryModal, setOpenVideoLibraryModal] = useState(false);
  const [videoLibraryTarget, setVideoLibraryTarget] = useState<
    | { type: "root" }
    | { type: "videos"; index: number }
    | { type: "nestedVideo" }
    | null
  >(null);
  const [newAssetVideo, setNewAssetVideo] = useState<string>("");
  const [newAssetVideoId, setNewAssetVideoId] = useState<string>("");
  const [openAudioLibraryModal, setOpenAudioLibraryModal] = useState(false);
  const [audioLibraryTarget, setAudioLibraryTarget] = useState<
    | { type: "root" }
    | null
  >(null);
  const [newAssetAudio, setNewAssetAudio] = useState<string>("");
  const [newAssetAudioId, setNewAssetAudioId] = useState<string>("");

  // AI Image Generation State
  type AiColumnState = {
    prompt: string;
    isGenerating: boolean;
    generatedImages: string[];
    selectedImage: string | null;
    isSaving: boolean;
    size: "256x256" | "512x512" | "1024x1024";
    numImages: string;
    sessionId: string | null;
  };

  const [aiColumnStates, setAiColumnStates] = useState<
    Record<string, AiColumnState>
  >({});

  // Low Credit State
  const [lowCreditState, setLowCreditState] = useState<{
    isOpen: boolean;
    type: 'warn' | 'block';
    balance: number;
  }>({ isOpen: false, type: 'warn', balance: 0 });
  const [pendingAiImageAction, setPendingAiImageAction] = useState<{
    field: string | number | undefined;
    prompt: string;
    size: "256x256" | "512x512" | "1024x1024";
  } | null>(null);

  const [pendingTextEnhancementAction, setPendingTextEnhancementAction] = useState<{
    modeOverride?: "enhanceText" | "generateTextAI";
  } | null>(null);

  const [pendingGenerateTextAction, setPendingGenerateTextAction] = useState<{
    targetField: "text" | "column1" | "column2" | "column3";
  } | null>(null);

  const [pendingGenerateColumnsAction, setPendingGenerateColumnsAction] = useState<{
    numColumns: 2 | 3;
  } | null>(null);

  const [pendingSuggestQuizAction, setPendingSuggestQuizAction] = useState<boolean>(false);

  const [pendingGenerateSummaryAction, setPendingGenerateSummaryAction] = useState<boolean>(false);

  const [aiStatusMessage, setAiStatusMessage] = useState("");
  const [focusedEditorId, setFocusedEditorId] = useState<string | null>(null);

  const handleEditorFocus = (id: string) => {
    setFocusedEditorId(id);
  };

  const handleEditorBlur = () => {
    setFocusedEditorId(null);
  };

  const updateAiState = (
    field: string | number | undefined,
    updates: Partial<AiColumnState>
  ) => {
    const key = String(field ?? "default");
    setAiColumnStates((prev) => {
      const current = prev[key] || {
        prompt: "",
        isGenerating: false,
        generatedImages: [],
        selectedImage: null,
        isSaving: false,
        size: "512x512",
        numImages: "1",
        sessionId: null,
      };
      return {
        ...prev,
        [key]: { ...current, ...updates },
      };
    });
  };

  const getAiState = (field: string | number | undefined): AiColumnState => {
    const key = String(field ?? "default");
    return (
      aiColumnStates[key] || {
        prompt: "",
        isGenerating: false,
        generatedImages: [],
        selectedImage: null,
        isSaving: false,
        size: "512x512",
        numImages: "1",
      }
    );
  };

  // Keep a ref to the latest block to avoid async state clobbering (e.g. during uploads)
  const latestBlockRef = useRef(block);
  const currentMarkerIdRef = useRef<string | null>(null);
  const aiPreviewRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    latestBlockRef.current = block;
  }, [block]);

  useEffect(() => {
    if (aiPreviewText !== null && aiPreviewRef.current) {
      aiPreviewRef.current.focus();
    }
  }, [aiPreviewText]);

  // Load AI state for current block
  useEffect(() => {
    const state = aiPerBlock[blockKey];
    if (state) {
      setAiPrompt(state.prompt || "");
      setWordCount(typeof state.wordCount === "number" ? state.wordCount : 100);
    } else {
      setAiPrompt("");
      setWordCount(100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blockKey]);

  // Persist AI state per block whenever it changes
  useEffect(() => {
    setAiPerBlock((prev) => ({
      ...prev,
      [blockKey]: { prompt: aiPrompt, wordCount },
    }));
  }, [aiPrompt, wordCount, blockKey]);

  // When a new asset is chosen from the library, merge it into the correct image field
  useEffect(() => {
    if (!imageLibraryTarget) return;
    if (!newAssetImage && !newAssetImageId) return;
    const latest = latestBlockRef.current;
    const contentClone: any = JSON.parse(JSON.stringify(latest.content || {}));
    const applyUrlAndId = (node: any) => {
      if (newAssetImage) node.url = newAssetImage;
      if (newAssetImageId) node.fileId = newAssetImageId;
    };
    if (imageLibraryTarget.type === "root") {
      applyUrlAndId(contentClone);
    } else if (imageLibraryTarget.type === "images") {
      const idx = imageLibraryTarget.index;
      const images = Array.isArray(contentClone.images)
        ? [...contentClone.images]
        : [];
      images[idx] = { ...(images[idx] || {}) };
      applyUrlAndId(images[idx]);
      contentClone.images = images;
    } else if (imageLibraryTarget.type === "carousel") {
      const idx = imageLibraryTarget.index;
      if (latest.type === "IMAGE_CAROUSEL" || latest.type === "image-carousel") {
        const items = Array.isArray(contentClone.items) ? [...contentClone.items] : [];
        if (items[idx]) {
          items[idx] = { ...(items[idx] || {}) };
          applyUrlAndId(items[idx]);
          contentClone.items = items;
        }
      } else if (latest.type === "quote-carousel" || latest.type === "QUOTE_CAROUSEL") {
        const quotes = Array.isArray(contentClone.quotes) ? [...contentClone.quotes] : [];
        if (quotes[idx]) {
          quotes[idx] = { ...quotes[idx], image: { ...(quotes[idx].image || {}) } };
          applyUrlAndId(quotes[idx].image);
          contentClone.quotes = quotes;
        }
      } else {
        // Fallback for other blocks using "carousel" target type (e.g., timeline)
        const items = Array.isArray(contentClone) ? [...contentClone] : (Array.isArray(contentClone.images) ? [...contentClone.images] : []);
        if (items[idx]) {
          items[idx] = { ...(items[idx] || {}) };
          applyUrlAndId(items[idx]);
          if (Array.isArray(contentClone)) {
            onBlockUpdate({ ...latest, content: items });
            setImageLibraryTarget(null);
            setNewAssetImage("");
            setNewAssetImageId("");
            return;
          }
          contentClone.images = items;
        }
      }
    } else if (imageLibraryTarget.type === "STEP_FLOW") {
      const sub = imageLibraryTarget.subType;
      if (sub === 'intro') {
        contentClone.introduction = { ...(contentClone.introduction || {}) };
        applyUrlAndId(contentClone.introduction);
      } else if (sub === 'summary') {
        contentClone.summary = { ...(contentClone.summary || {}) };
        applyUrlAndId(contentClone.summary);
      } else if (typeof sub === 'number') {
        const steps = Array.isArray(contentClone.steps) ? [...contentClone.steps] : [];
        steps[sub] = { ...(steps[sub] || {}) };
        applyUrlAndId(steps[sub]);
        contentClone.steps = steps;
      }
    } else if (imageLibraryTarget.type === "nestedImage" && (latest.type === "interactive-image" || latest.type === "INTERACTIVE_IMAGE")) {
      // Check if it's a marker image or the base image
      const markerId = currentMarkerIdRef.current;
      if (markerId && markerId !== "image" && markerId !== "backgroundImage") {
        const markers = Array.isArray(contentClone.markers) ? [...contentClone.markers] : [];
        const idx = markers.findIndex((m: any) => m.id === markerId);
        if (idx !== -1) {
          markers[idx] = {
            ...markers[idx],
            media: {
              ...(markers[idx].media || { type: "image" }),
              type: "image",
              image: { ...(markers[idx].media?.image || {}) }
            }
          };
          applyUrlAndId(markers[idx].media.image);
          contentClone.markers = markers;
        }
      } else {
        // Base image
        if (contentClone.backgroundImage) {
          contentClone.backgroundImage = { ...(contentClone.backgroundImage || {}) };
          applyUrlAndId(contentClone.backgroundImage);
        } else {
          contentClone.image = { ...(contentClone.image || {}) };
          applyUrlAndId(contentClone.image);
        }
      }
      currentMarkerIdRef.current = null;
    } else if (imageLibraryTarget.type === "nestedImage") {
      contentClone.image = { ...(contentClone.image || {}) };
      applyUrlAndId(contentClone.image);
    } else if (imageLibraryTarget.type === "avatar") {
      contentClone.avatar = { ...(contentClone.avatar || {}) };
      applyUrlAndId(contentClone.avatar);
    } else if (imageLibraryTarget.type === "bgImage") {
      contentClone.backgroundImage = { ...(contentClone.backgroundImage || {}) };
      applyUrlAndId(contentClone.backgroundImage);
    }
    onBlockUpdate({ ...latest, content: contentClone });
    // reset transient selection state
    setImageLibraryTarget(null);
    setNewAssetImage("");
    setNewAssetImageId("");
  }, [newAssetImage, newAssetImageId, imageLibraryTarget, onBlockUpdate]);

  // When a new video asset is chosen from the library, merge it into the correct video field
  useEffect(() => {
    if (!videoLibraryTarget) return;
    if (!newAssetVideo && !newAssetVideoId) return;
    const latest = latestBlockRef.current;
    const contentClone: any = JSON.parse(JSON.stringify(latest.content || {}));
    const applyUrlAndId = (node: any) => {
      if (newAssetVideo) node.url = newAssetVideo;
      if (newAssetVideoId) node.fileId = newAssetVideoId;
    };
    if (videoLibraryTarget.type === "root") {
      applyUrlAndId(contentClone);
    } else if (videoLibraryTarget.type === "videos") {
      const idx = videoLibraryTarget.index;
      const videos = Array.isArray(contentClone.videos)
        ? [...contentClone.videos]
        : [];
      videos[idx] = { ...(videos[idx] || {}) };
      applyUrlAndId(videos[idx]);
      contentClone.videos = videos;
    } else if (videoLibraryTarget.type === "nestedVideo") {
      contentClone.video = { ...(contentClone.video || {}) };
      applyUrlAndId(contentClone.video);
    }
    onBlockUpdate({ ...latest, content: contentClone });
    // reset transient selection state
    setVideoLibraryTarget(null);
    setNewAssetVideo("");
    setNewAssetVideoId("");
  }, [newAssetVideo, newAssetVideoId, videoLibraryTarget, onBlockUpdate]);

  // When a new audio asset is chosen from the library, merge it into the correct audio field
  useEffect(() => {
    if (!audioLibraryTarget) return;
    if (!newAssetAudio && !newAssetAudioId) return;
    const latest = latestBlockRef.current;
    const contentClone: any = JSON.parse(JSON.stringify(latest.content || {}));

    const applyUrlAndId = (node: any) => {
      if (newAssetAudio) node.url = newAssetAudio;
      if (newAssetAudioId) node.fileId = newAssetAudioId;
    };

    if (audioLibraryTarget.type === "root") {
      applyUrlAndId(contentClone);
    }

    onBlockUpdate({ ...latest, content: contentClone });

    // reset transient selection state
    setAudioLibraryTarget(null);
    setNewAssetAudio("");
    setNewAssetAudioId("");
  }, [newAssetAudio, newAssetAudioId, audioLibraryTarget, onBlockUpdate]);

  const handleTextEnhancement = async (
    modeOverride?: "enhanceText" | "generateTextAI",
    skipCheck?: boolean
  ) => {
    const editingBlock = latestBlockRef.current;
    if (
      ![
        "text", "TEXT",
        "heading-only", "HEADING_ONLY",
        "subheading", "SUBHEADING_ONLY",
        "subheading-with-paragraph", "TEXT_WITH_SUBHEADING",
        "paragraph-with-subheading",
        "heading-text", "HEADING_TEXT",
        "summary", "SUMMARY",
        "image-text-bottom", "IMAGE_TEXT_BOTTOM",
        "text-image-bottom", "TEXT_IMAGE_BOTTOM",
        "image-text-right", "IMAGE_TEXT_RIGHT",
        "text-image-left", "TEXT_IMAGE_LEFT",
        "video-text-bottom", "VIDEO_TEXT_BOTTOM",
        "text-video-bottom", "TEXT_VIDEO_BOTTOM",
        "video-text-right", "VIDEO_TEXT_RIGHT",
        "text-video-left", "TEXT_VIDEO_LEFT",
      ].includes(editingBlock.type)
    )
      return;

    const currentText =
      (editingBlock.type === "text" || editingBlock.type === "TEXT")
        ? editingBlock.content
        : (editingBlock.type === "summary" || editingBlock.type === "SUMMARY")
          ? editingBlock.content.summary
          : editingBlock.content.text || "";

    const isTextEmpty = !currentText?.trim();
    const isPromptEmpty = !aiPrompt.trim();

    if (isTextEmpty && isPromptEmpty) {
      toast({
        variant: "destructive",
        title: "Input required",
        description: "Enter text or a prompt to use AI.",
      });
      return;
    }

    const resolvedMode = modeOverride || aiUsageMode;



    let effectiveMode: "enhanceText" | "generateTextAI" = resolvedMode;
    if (isTextEmpty) effectiveMode = "generateTextAI";
    if (isPromptEmpty) effectiveMode = "enhanceText";

    if (!skipCheck) {
      try {
        const status = await getLowCreditStatus('TEXT_ENHANCEMENT');
        if (status && status.status === 'BLOCK') {
          setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
          return;
        }
        if (status && status.status === 'WARN') {
          setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
          setPendingTextEnhancementAction({ modeOverride });
          return;
        }
      } catch (error) {
        console.error("Failed to check credit status", error);
      }
    }

    setIsLoading(true);
    setAiPreviewText(null);

    // Smart Context: If we're in a heading/subheading block, include the heading as context
    const headingContext = editingBlock.content?.heading ? `The current heading/subheading is: "${htmlToPlainText(editingBlock.content.heading)}". ` : "";
    const contextText = `${headingContext}${aiPrompt || currentText || ""}`;

    try {
      const payload = {
        prompt: aiPrompt || (editingBlock.content?.heading ? `Generate content for the paragraph based on the heading: ${htmlToPlainText(editingBlock.content.heading)}` : ""),
        userText: effectiveMode === "enhanceText" ? currentText : undefined,
        context: contextText,
        wordCount: wordCount,
        tone: tone || undefined,
        audience: audience || undefined,
        instructions: instructions || undefined,
        aiTextMode: effectiveMode,
      };

      const result = await generateAiText(payload as any);
      setAiPreviewText(result.text || "");

      setAiStatusMessage(`AI preview is ready for ${effectiveMode === "generateTextAI" ? "generated" : "improved"} text.`);

      toast({
        title: "AI Preview Ready",
        description: `Your text has been ${effectiveMode === "generateTextAI" ? "generated" : "improved"
          }. Review and accept the changes.`,
      });
    } catch (error) {
      console.error("AI text enhancement failed:", error);
      setAiStatusMessage("AI text enhancement failed.");
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to enhance the text.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  const handleAcceptAiPreview = () => {
    if (aiPreviewText === null) return;

    const latest = latestBlockRef.current;
    // Sanitize HTML coming from the AI before inserting into editors
    const safeHtml =
      typeof DOMPurify !== "undefined"
        ? DOMPurify.sanitize(aiPreviewText)
        : aiPreviewText;

    let updatedBlock: Block;
    if (latest.type === "text" || latest.type === "TEXT") {
      updatedBlock = { ...latest, content: safeHtml } as Block;
    } else if (
      latest.type === "heading-text" || latest.type === "HEADING_TEXT" ||
      latest.type === "subheading" || latest.type === "SUBHEADING_ONLY" ||
      latest.type === "subheading-with-paragraph" || latest.type === "TEXT_WITH_SUBHEADING" ||
      latest.type === "heading-only" || latest.type === "HEADING_ONLY" ||
      latest.type === "paragraph-with-subheading"
    ) {
      updatedBlock = {
        ...latest,
        content: { ...(latest.content || {}), text: safeHtml },
      } as Block;
    } else if (latest.type === "summary" || latest.type === "SUMMARY") {
      updatedBlock = {
        ...latest,
        content: { ...(latest.content || {}), summary: safeHtml },
      } as Block;
    } else if (
      latest.type === "two-column-text" || latest.type === "TWO_COLUMN_TEXT" ||
      latest.type === "three-column-text" || latest.type === "THREE_COLUMN_TEXT"
    ) {
      const isTwoCol = latest.type === "two-column-text" || latest.type === "TWO_COLUMN_TEXT";
      const numColumns = isTwoCol ? 2 : 3;

      const decodeEntities = (s: string) =>
        s.replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&amp;/gi, "&");
      const decoded = decodeEntities(aiPreviewText);

      const markerPattern = (n: 1 | 2 | 3) =>
        `(?:\\[\\[\\[\\s*COLUMN${n}\\s*\\]\\]\\]|<<<\\s*COLUMN${n}\\s*>>>|<<\\s*COLUMN${n}\\s*>>|<<\\s*<\\s*COLUM[N]?${n}\\s*>\\s*>>|<\\s*COLUM[N]?${n}\\s*>)`;

      const extract = (src: string, n: 1 | 2 | 3, next?: 2 | 3) => {
        const start = markerPattern(n);
        const end = next ? markerPattern(next) : "$";
        const re = new RegExp(`${start}\\s*([\\s\\S]*?)\\s*(?=${end})`, "i");
        const m = src.match(re);
        return m ? m[1].trim() : "";
      };

      const seg1 = extract(decoded, 1, 2);
      const seg2 = extract(
        decoded,
        2,
        numColumns === 3 ? 3 : (undefined as any)
      );
      const seg3 = numColumns === 3 ? extract(decoded, 3) : "";

      const col1 = htmlToPlainText(seg1 || decoded);
      const col2 = htmlToPlainText(seg2);
      const col3 = numColumns === 3 ? htmlToPlainText(seg3) : "";

      updatedBlock = {
        ...latest,
        content: {
          ...latest.content,
          column1: col1,
          column2: col2,
          ...(numColumns === 3 ? { column3: col3 } : {}),
        },
      } as Block;
    } else {
      // Fallback: try to set a `text` field if content is an object, otherwise replace content
      if (typeof latest.content === "object" && latest.content !== null) {
        updatedBlock = {
          ...latest,
          content: { ...(latest.content as any), text: safeHtml },
        } as Block;
      } else {
        updatedBlock = { ...latest, content: safeHtml } as Block;
      }
    }

    onBlockUpdate(updatedBlock);
    setAiPreviewText(null);
    setAiPrompt("");
  };

  // Strip HTML tags to plain text for non-rich-text blocks
  const htmlToPlainText = (html: string) => {
    if (typeof window !== "undefined") {
      const div = document.createElement("div");
      div.innerHTML = html;
      return (div.textContent || div.innerText || "")
        .replace(/\s+/g, " ")
        .trim();
    }
    return html
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  const handleGenerateText = async (
    targetField: "text" | "column1" | "column2" | "column3" = "text",
    skipCheck?: boolean
  ) => {
    if (!aiPrompt) {
      toast({
        variant: "destructive",
        title: "Prompt is required",
        description: "Please enter a prompt for the AI.",
      });
      return;
    }

    if (!skipCheck) {
      try {
        const status = await getLowCreditStatus('TEXT_ENHANCEMENT');
        if (status && status.status === 'BLOCK') {
          setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
          return;
        }
        if (status && status.status === 'WARN') {
          setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
          setPendingGenerateTextAction({ targetField });
          return;
        }
      } catch (error) {
        console.error("Failed to check credit status", error);
      }
    }

    setIsLoading(true);
    try {
      const clampedWordCount = Math.min(100, Math.max(1, wordCount || 100));
      const result = await generateAiText({
        prompt: aiPrompt,
        wordCount: clampedWordCount,
        context: aiPrompt,
        aiTextMode:
          aiUsageMode === "generateTextAI" ? "generateTextAI" : "enhanceText",
        tone: tone || undefined,
        audience: audience || undefined,
        instructions: instructions || undefined,
        fileIds: block.content?.images?.map((image: any) => image.fileId) || [],
      });

      // Strip tags for all blocks so generated content is plain text everywhere
      const textOut = htmlToPlainText(result.text);
      if (block.type === "text") {
        onBlockUpdate({ ...block, content: textOut });
        return;
      }

      let newContent = { ...block.content } as any;
      if (block.type === "summary" || block.type === "quote") {
        newContent.text = textOut;
      } else if (typeof newContent === "object" && newContent !== null) {
        newContent[targetField] = textOut;
      }

      onBlockUpdate({ ...block, content: newContent });
    } catch (error) {
      console.error("AI text generation failed:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to generate sample text.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateColumns = async (numColumns: 2 | 3, skipCheck?: boolean) => {
    const latest = latestBlockRef.current;

    const col1Text = latest.content.column1 || "";
    const col2Text = latest.content.column2 || "";
    const col3Text = numColumns === 3 ? latest.content.column3 || "" : "";
    const existingContent = `Column 1: ${col1Text}\nColumn 2: ${col2Text}${numColumns === 3 ? `\nColumn 3: ${col3Text}` : ""
      }`;

    const isTextEmpty =
      !col1Text?.trim() &&
      !col2Text?.trim() &&
      (numColumns !== 3 || !col3Text?.trim());
    const isPromptEmpty = !aiPrompt.trim();

    if (isTextEmpty && isPromptEmpty) {
      toast({
        variant: "destructive",
        title: "Input required",
        description: "Enter text or a prompt to use AI.",
      });
      return;
    }

    let effectiveMode: "enhanceText" | "generateTextAI" = aiUsageMode;
    if (isTextEmpty) effectiveMode = "generateTextAI";
    if (isPromptEmpty) effectiveMode = "enhanceText";

    if (!skipCheck) {
      try {
        const status = await getLowCreditStatus('TEXT_ENHANCEMENT');
        if (status && status.status === 'BLOCK') {
          setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
          return;
        }
        if (status && status.status === 'WARN') {
          setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
          setPendingGenerateColumnsAction({ numColumns });
          return;
        }
      } catch (error) {
        console.error("Failed to check credit status", error);
      }
    }

    setIsLoading(true);
    setAiPreviewText(null);

    try {
      const base = aiPrompt.trim() || existingContent;
      const header =
        effectiveMode === "generateTextAI"
          ? `Generate content for ${numColumns} columns based on: ${base}.`
          : `Enhance the following ${numColumns}-column content: ${existingContent}. ${aiPrompt ? `Follow these extra instructions: ${aiPrompt}` : ""
          }`;

      const format = `Respond ONLY with these markers and no extra text:\\n[[[COLUMN1]]]\\n[text for column 1]\\n[[[COLUMN2]]]\\n[text for column 2]${numColumns === 3 ? "\\n[[[COLUMN3]]]\\n[text for column 3]" : ""
        }`;

      const payload = {
        prompt: `${header}\n${format}`,
        context: existingContent,
        tone: tone || undefined,
        audience: audience || undefined,
        instructions: instructions || undefined,
        aiTextMode: effectiveMode,
      };

      const result = await generateAiText(payload as any);
      setAiPreviewText(result.text || "");

      toast({
        title: "AI Preview Ready",
        description: `Your ${numColumns}-column content is ready. Review and apply.`,
      });
    } catch (error) {
      console.error("AI multi-column generation failed:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to generate column content.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestQuiz = async (skipCheck?: boolean) => {
    if (block.type !== "quiz") return;

    if (!skipCheck) {
      try {
        const status = await getLowCreditStatus('TEXT_ENHANCEMENT');
        if (status && status.status === 'BLOCK') {
          setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
          return;
        }
        if (status && status.status === 'WARN') {
          setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
          setPendingSuggestQuizAction(true);
          return;
        }
      } catch (error) {
        console.error("Failed to check credit status", error);
      }
    }

    setIsLoading(true);
    try {
      const textContent = lesson.blocks
        .filter((b) => b.type.includes("text") || b.type === "summary")
        .map((b) => {
          if (typeof b.content === "string") return b.content;
          if (b.content.text) return b.content.text;
          if (b.content.column1)
            return `${b.content.column1}\n${b.content.column2 || ""}\n${b.content.column3 || ""
              }`;
          return "";
        })
        .join("\n\n");

      if (!textContent.trim()) {
        toast({
          variant: "destructive",
          title: "No content to base quiz on",
          description: "Please add some text blocks to the lesson first.",
        });
        return;
      }

      // const result = await suggestQuizQuestions({
      //   lessonContent: textContent as string,
      // });
      const result: any = {};
      if (result.questions && result.questions.length > 0) {
        onBlockUpdate({
          ...block,
          content: result.questions.map((q: any, i: any) => ({
            ...q,
            id: `q${Date.now()}${i}`,
            quizType: "single-choice",
          })),
        });
      }
    } catch (error) {
      console.error("AI quiz suggestion failed:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to suggest quiz questions.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSummary = async (skipCheck?: boolean) => {
    const editingBlock = latestBlockRef.current;
    if (editingBlock.type !== "summary") return;

    const currentSummary = editingBlock.content.summary || "";
    const isSummaryEmpty = !currentSummary.trim();
    const isPromptEmpty = !aiPrompt.trim();

    // Collect lesson text for context
    const textContext = lesson.blocks
      .filter((b) =>
        [
          "text",
          "heading-text",
          "two-column-text",
          "three-column-text",
        ].includes(b.type)
      )
      .map((b: any) => {
        if (typeof b.content === "string") return htmlToPlainText(b.content);
        if (b.content?.text) return htmlToPlainText(String(b.content.text));
        if (b.content?.column1) {
          return htmlToPlainText(
            `${b.content.column1}\n${b.content.column2 || ""}\n${b.content.column3 || ""
            }`
          );
        }
        return "";
      })
      .filter(Boolean)
      .join("\n\n");

    const effectiveMode = aiUsageMode;
    // If enhancement, use current summary as userText
    // If generation, use prompt or generate from lesson context

    if (!skipCheck) {
      try {
        const status = await getLowCreditStatus('TEXT_ENHANCEMENT');
        if (status && status.status === 'BLOCK') {
          setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
          return;
        }
        if (status && status.status === 'WARN') {
          setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
          setPendingGenerateSummaryAction(true);
          return;
        }
      } catch (error) {
        console.error("Failed to check credit status", error);
      }
    }

    setIsLoading(true);
    setAiPreviewText(null);

    try {
      const payload = {
        prompt:
          aiPrompt ||
          `Summarize the following lesson content:\n\n${textContext}`,
        userText: effectiveMode === "enhanceText" ? currentSummary : undefined,
        context: textContext || currentSummary || "",
        tone: tone || undefined,
        audience: audience || undefined,
        instructions: instructions || undefined,
        aiTextMode: effectiveMode,
      };

      const result = await generateAiText(payload as any);
      setAiPreviewText(result.text || "");

      toast({
        title: "AI Preview Ready",
        description: `Your summary has been ${effectiveMode === "generateTextAI" ? "generated" : "improved"
          }. Review and apply.`,
      });
    } catch (error) {
      console.error("AI summary generation failed:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to generate summary.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    toast({
      title: "Coming Soon",
      description: "AI Video Generation is currently being integrated.",
    });
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field?: "image" | number
  ) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    onUploadingChange?.(true);
    try {
      const uploaded = await uploadFile(file);
      // console.log("uploaded", uploaded);
      // Keep a preview url locally while storing fileId for payload
      const previewUrl = URL.createObjectURL(file);
      // Use latest block state to avoid overwriting concurrent edits
      const latest = latestBlockRef.current;
      // Deep clone content to avoid mutating shared references
      let newContent = JSON.parse(JSON.stringify(latest.content || {}));
      if (field === "image") {
        newContent.image = {
          ...(newContent.image || {}),
          url: previewUrl,
          fileId: uploaded.fileId,
        };
      } else if (typeof field === "number") {
        const images = Array.isArray(newContent.images)
          ? [...newContent.images]
          : [];
        images[field] = {
          ...(images[field] || {}),
          url: previewUrl,
          fileId: uploaded.fileId,
        };
        newContent.images = images;
      } else if (field === "backgroundImage") {
        newContent.backgroundImage = {
          ...(newContent.backgroundImage || {}),
          url: previewUrl,
          fileId: uploaded.fileId,
        };
      } else {
        newContent = {
          ...newContent,
          url: previewUrl,
          fileId: uploaded.fileId,
        };
      }
      onBlockUpdate({ ...latest, content: newContent });
      // console.log("newContent", newContent);
    } catch (err) {
      console.error("Image upload failed:", err);
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: "Could not upload image.",
      });
    } finally {
      setIsUploadingImage(false);
      // If video upload isn't in progress, release busy state
      if (!isUploadingVideo) onUploadingChange?.(false);
    }
  };

  const handleVideoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field?: "video" | number
  ) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    // Client-side validation: only .mp4 and <= 50 MB
    const isMp4 =
      file.type === "video/mp4" || file.name.toLowerCase().endsWith(".mp4");
    const maxSizeBytes = 50 * 1024 * 1024; // 50 MB
    if (!isMp4) {
      toast({
        variant: "destructive",
        title: "Invalid file type",
        description: "Only .mp4 videos are supported.",
      });
      return;
    }
    if (file.size > maxSizeBytes) {
      toast({
        variant: "destructive",
        title: "File too large",
        description: "Maximum allowed size is 50 MB.",
      });
      return;
    }
    setIsUploadingVideo(true);
    onUploadingChange?.(true);
    try {
      const uploaded = await uploadFile(file);
      const previewUrl = URL.createObjectURL(file);
      // Use latest block state to avoid overwriting concurrent edits
      const latest = latestBlockRef.current;
      // Deep clone content to avoid mutating shared references
      let newContent = JSON.parse(JSON.stringify(latest.content || {}));
      if (field === "video") {
        newContent.video = {
          ...(newContent.video || {}),
          url: previewUrl,
          fileId: uploaded.fileId,
        };
      } else if (typeof field === "number") {
        const videos = Array.isArray(newContent.videos)
          ? [...newContent.videos]
          : [];
        videos[field] = {
          ...(videos[field] || {}),
          url: previewUrl,
          fileId: uploaded.fileId,
        };
        newContent.videos = videos;
      } else {
        newContent = {
          ...newContent,
          url: previewUrl,
          fileId: uploaded.fileId,
        };
      }
      onBlockUpdate({ ...latest, content: newContent });
    } catch (err) {
      console.error("Video upload failed:", err);
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: "Could not upload video.",
      });
    } finally {
      setIsUploadingVideo(false);
      // If image upload isn't in progress, release busy state
      // If image upload isn't in progress, release busy state
      if (!isUploadingImage) onUploadingChange?.(false);
    }
  };



  const handleGenerateAiImage = async (
    field: string | number | undefined
  ) => {
    const state = getAiState(field);
    if (!state.prompt.trim()) {
      toast({
        variant: "destructive",
        title: "Prompt Required",
        description: "Please enter a prompt to generate an image.",
      });
      return;
    }

    // Check Low Credit Status
    try {
      const status = await getLowCreditStatus('IMAGE_CREATION');
      if (status && status.status === 'BLOCK') {
        setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
        return;
      }
      if (status && status.status === 'WARN') {
        setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
        // @ts-ignore - casting for internal state action
        setPendingAiImageAction({ field, prompt: state.prompt, size: state.size });
        return;
      }
    } catch (error) {
      console.error("Failed to check credit status", error);
    }

    executeGenerateAiImageInternal(field);
  };

  const executeGenerateAiImageInternal = async (field: string | number | undefined, overridePrompt?: string) => {
    const state = getAiState(field);
    const promptToUse = (overridePrompt || state.prompt || "").trim();
    updateAiState(field, {
      isGenerating: true,
      generatedImages: [],
      selectedImage: null,
    });

    try {
      const { imageUrls, sessionId } = await generateImage({
        prompt: promptToUse,
        size: state.size,
        n: parseInt(state.numImages || "1"),
      });
      updateAiState(field, {
        generatedImages: imageUrls,
        sessionId,
        ...(overridePrompt ? { prompt: overridePrompt } : {})
      });
    } catch (error) {
      let errorMessage = "Failed to generate images. Please try again.";

      if (error instanceof Error) {
        try {
          const errorData = JSON.parse(error.message);
          errorMessage = errorData.message || errorData.error || error.message;

          if (typeof errorMessage === "string" && errorMessage.includes("{")) {
            try {
              const jsonPart = errorMessage.substring(errorMessage.indexOf("{"));
              const nestedError = JSON.parse(jsonPart);
              if (nestedError.error?.message) {
                errorMessage = nestedError.error.message;
              } else if (nestedError.message) {
                errorMessage = nestedError.message;
              }
            } catch {
              // Ignore nested parsing failures
            }
          }

          if (Array.isArray(errorData.errors) && errorData.errors.length > 0) {
            const details = errorData.errors.map((e: any) => e.error).join(", ");
            errorMessage = `${errorMessage}: ${details}`;
          }
        } catch {
          errorMessage = error.message;
        }
      }
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: errorMessage,
      });
    } finally {
      updateAiState(field, { isGenerating: false });
    }
  };



  const handleSaveAiImage = async (field: string | number | undefined) => {
    const state = getAiState(field);
    if (!state.selectedImage) return;

    updateAiState(field, { isSaving: true });
    onUploadingChange?.(true);

    try {
      // const metadata = await generateImageMetadata(state.prompt);

      const uploaded = await saveAiGeneratedImage(
        state.selectedImage,
        state.prompt,
        state.sessionId || "",
        {
          altText: state.prompt,
          description: `AI generated image: ${state.prompt}`,
          tag: "AI",
        }
      );

      // Update block with the new persistent file
      const latest = latestBlockRef.current;
      let newContent = JSON.parse(JSON.stringify(latest.content || {}));

      // Ensure standard URL format if needed, similar to GenerateImageSheet logic
      let fullUrl = uploaded.fileUrl;
      if (uploaded.fileUrl && uploaded.fileUrl.startsWith("/api/")) {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
        fullUrl = `${baseUrl}${uploaded.fileUrl}`;
      }

      // Fallback if fullUrl is missing but we have the original imageUrl
      // But optimally we use the one from server
      const finalUrl = fullUrl || state.selectedImage;

      if (field === "image") {
        newContent.image = {
          ...(newContent.image || {}),
          url: finalUrl,
          fileId: uploaded.fileId || uploaded.id,
        };
      } else if (typeof field === "number") {
        if (latest.type === "IMAGE_CAROUSEL" || latest.type === "image-carousel") {
          const items = Array.isArray(newContent.items) ? [...newContent.items] : [];
          if (items[field]) {
            items[field] = {
              ...(items[field] || {}),
              url: finalUrl,
              fileId: uploaded.fileId || uploaded.id,
            };
          }
          newContent.items = items;
        } else {
          const images = Array.isArray(newContent.images)
            ? [...newContent.images]
            : [];
          images[field] = {
            ...(images[field] || {}),
            url: finalUrl,
            fileId: uploaded.fileId || uploaded.id,
          };
          newContent.images = images;
        }
      } else if (typeof field === "string" && field.startsWith("marker-")) {
        const markerId = field.replace("marker-", "");
        const markers = Array.isArray(newContent.markers) ? [...newContent.markers] : [];
        const markerIdx = markers.findIndex((m: any) => m.id === markerId);
        if (markerIdx !== -1) {
          markers[markerIdx] = {
            ...markers[markerIdx],
            media: {
              ...(markers[markerIdx].media || { type: "image" }),
              type: "image",
              image: {
                ...(markers[markerIdx].media?.image || {}),
                url: finalUrl,
                fileId: uploaded.fileId || uploaded.id,
              }
            }
          };
        }
        newContent.markers = markers;
      } else if (typeof field === "string" && field.startsWith("carousel-")) {
        const idx = parseInt(field.split("-")[1]);
        const quotes = Array.isArray(newContent.quotes) ? [...newContent.quotes] : [];
        if (quotes[idx]) {
          quotes[idx].image = {
            ...(quotes[idx].image || {}),
            url: finalUrl,
            fileId: uploaded.fileId || uploaded.id,
          };
        }
        newContent.quotes = quotes;
      } else if (field === "backgroundImage") {
        newContent.backgroundImage = {
          ...(newContent.backgroundImage || {}),
          url: finalUrl,
          fileId: uploaded.fileId || uploaded.id,
        };
      } else {
        // Root level image (e.g. basic image block)
        newContent = {
          ...newContent,
          url: finalUrl,
          fileId: uploaded.fileId || uploaded.id,
        };
      }

      onBlockUpdate({ ...latest, content: newContent });
      toast({
        title: "Image Saved",
        description: "AI image saved to library and applied.",
      });
    } catch (error) {
      console.error("Failed to save AI image:", error);
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "Could not save the AI image.",
      });
    } finally {
      updateAiState(field, { isSaving: false });
      onUploadingChange?.(false);
    }
  };

  const renderImageEditor = (opts: {
    field?: "image" | string | number; // Support string for "carousel-N"
    alt: string;
    onAltChange: (val: string) => void;
    isCircular?: boolean;
    required?: boolean;
    showErrors?: boolean;
  }) => {
    // Get the current image URL based on the field type
    let currentImageUrl = "";
    if (opts.field === "image") {
      currentImageUrl = block.content.image?.url || "";
    } else if (typeof opts.field === "number") {
      if (block.type === "IMAGE_CAROUSEL" || block.type === "image-carousel") {
        currentImageUrl = block.content.items?.[opts.field]?.url || "";
      } else if (Array.isArray(block.content)) {
        currentImageUrl = block.content[opts.field]?.url || block.content[opts.field]?.media?.url || "";
      } else {
        currentImageUrl = block.content.images?.[opts.field]?.url || "";
      }
    } else if (typeof opts.field === "string" && opts.field.startsWith("carousel-")) {
      const idx = parseInt(opts.field.split("-")[1]);
      currentImageUrl = block.content.quotes?.[idx]?.image?.url || "";
    } else if (typeof opts.field === "string" && opts.field.startsWith("marker-")) {
      const markerId = opts.field.replace("marker-", "");
      currentMarkerIdRef.current = markerId; // We need to store this for the library callback
      const marker = block.content.markers?.find((m: any) => m.id === markerId);
      currentImageUrl = marker?.media?.image?.url || marker?.media?.url || "";
    } else {
      currentImageUrl = block.content?.url || "";
    }

    const state = getAiState(opts.field);

    return (
      <div className="space-y-4">
        {/* Image Preview */}
        {currentImageUrl && (
          <div className="space-y-2">
            <Label htmlFor="image">Image</Label>
            <div className={cn(
              "relative overflow-hidden border bg-muted mt-2",
              opts.isCircular ? "w-32 h-32 rounded-full aspect-square mx-auto" : "w-full aspect-video rounded-md"
            )}>
              <Image
                src={currentImageUrl}
                alt={opts.alt || "Preview"}
                className={cn("w-full h-full", opts.isCircular ? "object-cover" : "object-contain")}
                id="image"
                fill
                unoptimized
              />
            </div>
          </div>
        )}

        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload">Library</TabsTrigger>
            <TabsTrigger value="generate">Generate Image</TabsTrigger>
          </TabsList>
          <TabsContent value="upload" className="pt-2">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                if (opts.field === "image" || opts.field === "backgroundImage") {
                  setImageLibraryTarget({ type: "nestedImage" });
                } else if (typeof opts.field === "number") {
                  setImageLibraryTarget({
                    type: (block.type === "image-carousel" || block.type === "IMAGE_CAROUSEL") ? "carousel" : "images",
                    index: opts.field
                  });
                } else if (typeof opts.field === "string" && opts.field.startsWith("carousel-")) {
                  const idx = parseInt(opts.field.split("-")[1]);
                  setImageLibraryTarget({ type: "carousel", index: idx });
                } else if (typeof opts.field === "string" && opts.field.startsWith("marker-")) {
                  setImageLibraryTarget({ type: "nestedImage" });
                } else {
                  setImageLibraryTarget({ type: "root" });
                }
                setOpenImageLibrayModal(true);
              }}
            >
              <Library className="mr-2 h-4 w-4" />
              Choose from Library
            </Button>
          </TabsContent>
          <TabsContent value="generate" className="space-y-3 pt-2">
            <div className="space-y-2">
              <Label htmlFor="prompt">Prompt</Label>
              <Textarea
                placeholder="Describe the image"
                value={state.prompt}
                onChange={(e) =>
                  updateAiState(opts.field, { prompt: e.target.value })
                }
                rows={2}
                id="prompt"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="numImages">Number of Images</Label>
              <Select
                value={state.numImages || "1"}
                onValueChange={(val) =>
                  updateAiState(opts.field, { numImages: val })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select number of images" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1</SelectItem>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dimension">Dimension</Label>
              <Input
                id="dimension"
                name="dimension"
                className='hidden'
              />
              <Select
                value={state.size}
                onValueChange={(val: "256x256" | "512x512" | "1024x1024") =>
                  updateAiState(opts.field, { size: val })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="256x256">256 x 256 px</SelectItem>
                  <SelectItem value="512x512">512 x 512 px</SelectItem>
                  <SelectItem value="1024x1024">1024 x 1024 px</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant={"secondary"}
              type="button"
              className="w-full"
              onClick={() => handleGenerateAiImage(opts.field)}
              disabled={state.isGenerating || !state.prompt.trim()}
            >
              {state.isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  {state.generatedImages?.length > 0
                    ? "Regenerate"
                    : "Generate"}{" "}
                  with AI
                </>
              )}
            </Button>

            {state.generatedImages.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                {state.generatedImages.map((url, idx) => (
                  <div
                    key={idx}
                    className={`relative aspect-square cursor-pointer rounded-md overflow-hidden border-2 transition-all hover:opacity-90 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none focus-visible:ring-offset-2 ${state.selectedImage === url
                      ? "border-primary ring-2 ring-primary ring-offset-2"
                      : "border-transparent hover:border-muted-foreground/50"
                      }`}
                    onClick={() =>
                      updateAiState(opts.field, { selectedImage: url })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        updateAiState(opts.field, { selectedImage: url });
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Select AI generated image ${idx + 1}`}
                  >
                    <Image
                      src={url}
                      alt="Generated"
                      className="object-cover w-full h-full"
                      fill
                      unoptimized
                    />
                    {state.selectedImage === url && (
                      <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
                        <CheckCircle2 className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
        <div className="space-y-2 pt-4">
          <Label htmlFor="alt-text" className={cn(opts.required && "required")}>Alt Text</Label>
          <Input
            value={opts.alt}
            onChange={(e) => opts.onAltChange(e.target.value)}
            placeholder="Descriptive text for the image"
            id="alt-text"
            className={cn(opts.showErrors && opts.required && !opts.alt && "border-destructive")}
          />
        </div>
        {state.selectedImage && (
          <Button
            variant={"secondary"}
            className="w-full"
            onClick={() => handleSaveAiImage(opts.field)}
            disabled={!state.selectedImage || state.isSaving}
          >
            {state.isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
              </>
            ) : (
              "Insert Image"
            )}
          </Button>
        )}
      </div>
    );
  };

  const renderVideoEditor = (opts: { field?: "video" | number }) => {
    // Get the current video URL based on the field type
    let currentVideoUrl = "";
    if (opts.field === "video") {
      currentVideoUrl = block.content.video?.url || "";
    } else if (typeof opts.field === "number") {
      currentVideoUrl = block.content.videos?.[opts.field]?.url || "";
    } else {
      currentVideoUrl = block.content?.url || "";
    }

    return (
      <div className="space-y-4">
        {/* Video Preview */}
        {currentVideoUrl && (
          <div className="space-y-2">
            <Label htmlFor="video">Current Video</Label>
            <div className="relative w-full aspect-video rounded-md overflow-hidden border bg-muted">
              <video
                src={currentVideoUrl}
                controls
                className="w-full h-full object-contain"
                id="video"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        )}

        <Tabs defaultValue="upload">
          {/* <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload">Library</TabsTrigger>
            <TabsTrigger value="generate">Generate Video</TabsTrigger>
          </TabsList> */}
          <TabsContent value="upload" className="pt-2">
            <Button
              type="button"
              variant="outline"
              className="w-full mb-4"
              onClick={() => {
                if (opts.field === "video") {
                  setVideoLibraryTarget({ type: "nestedVideo" });
                } else if (typeof opts.field === "number") {
                  setVideoLibraryTarget({ type: "videos", index: opts.field });
                } else {
                  setVideoLibraryTarget({ type: "root" });
                }
                setOpenVideoLibraryModal(true);
              }}
            >
              <Library className="mr-2 h-4 w-4" />
              Choose from Library
            </Button>
          </TabsContent>
          <TabsContent value="generate" className="space-y-3 pt-2">
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                placeholder="Describe the video you want to generate"
                rows={3}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                id="description"
              />
            </div>
            <Button
              variant={"secondary"}
              type="button"
              className="w-full"
              onClick={handleGenerateVideo}
              disabled={isLoading || !aiPrompt.trim()}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Generate with AI
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    );
  };

  const renderEditor = () => {
    switch (block.type) {
      case "TITLE":
      case "title":
        return (
          <div className="space-y-2">
            <Label htmlFor="title-content" className="required">Title</Label>
            <Textarea
              id="title-content"
              value={block.content}
              onChange={(e) =>
                onBlockUpdate({ ...block, content: e.target.value })
              }
              className="text-lg font-bold"
            />
          </div>
        );
      case "TEXT":
      case "text":
        return (
          <TextEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            focusedEditorId={focusedEditorId}
            onFocus={handleEditorFocus}
            onBlur={handleEditorBlur}
          />
        );
      case "SUBHEADING_ONLY":
      case "TEXT_WITH_SUBHEADING":
      case "HEADING_ONLY":
      case "HEADING_TEXT":
      case "subheading":
      case "subheading-with-paragraph":
      case "paragraph-with-subheading":
      case "heading-only":
      case "heading-text":
        return (
          <HeadingEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            focusedEditorId={focusedEditorId}
            onFocus={handleEditorFocus}
            onBlur={handleEditorBlur}
          />
        );
      case "QUOTE":
      case "QUOTE_LARGE_TEXT":
      case "QUOTE_BOXED":
      case "quote":
      case "quote-large-text":
      case "quote-boxed":
        return (
          <div className="space-y-4">
            <div className="space-y-4 rounded-md border p-4">
              <Label className="font-semibold text-muted-foreground uppercase text-[10px]">Author Image</Label>
              {renderImageEditor({
                field: "image",
                alt: block.content.image?.alt || "",
                isCircular: true,
                onAltChange: (val) =>
                  onBlockUpdate({
                    ...block,
                    content: {
                      ...block.content,
                      image: { ...(block.content.image || {}), alt: val },
                    },
                  }),
              })}
              {block.content.image?.url && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-destructive"
                  onClick={() =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, image: undefined },
                    })
                  }
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remove Image
                </Button>
              )}
            </div>
            <div>
              <Label htmlFor="quote-text" className="required">Quote Text</Label>
              <Textarea
                id="quote-text"
                value={block.content.text}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, text: e.target.value },
                  })
                }
                rows={4}
                placeholder='"The journey of a thousand miles begins with a single step."'
              />
            </div>
            <div>
              <Label htmlFor="quote-author" className="required">Author</Label>
              <Textarea
                id="quote-author"
                value={block.content.author}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, author: e.target.value },
                  })
                }
                placeholder="Lao Tzu"
                rows={1}
              />
            </div>
          </div>
        );
      case "QUOTE_CAROUSEL":
      case "quote-carousel":
        return (
          <QuoteCarouselEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            showErrors={showErrors}
            onOpenImageLibrary={(index) => {
              setImageLibraryTarget({ type: "carousel", index });
              setOpenImageLibrayModal(true);
            }}
            renderImageEditor={renderImageEditor}
          />
        );
      case "TWO_COLUMN_TEXT":
      case "two-column-text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="col1-text" className="text-label required">
                Column 1 Text
              </Label>
              <div className={cn("prose max-w-none rounded-md transition-all duration-200", focusedEditorId === "col1-text" && "ring-2 ring-primary ring-offset-2")}>
                <RichTextEditor
                  id="col1-text"
                  value={String(block.content.column1 || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, column1: newValue },
                    })
                  }
                  onFocus={() => setFocusedEditorId("col1-text")}
                  onBlur={() => setFocusedEditorId(null)}
                  init={{
                    height: 250,
                    max_height: 250,
                    plugins: ["autolink", "lists"],
                    toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                    placeholder: "Enter column 1 content here.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="col2-text" className="text-label required">
                Column 2 Text
              </Label>
              <div className={cn("prose max-w-none rounded-md transition-all duration-200", focusedEditorId === "col2-text" && "ring-2 ring-primary ring-offset-2")}>
                <RichTextEditor
                  id="col2-text"
                  value={String(block.content.column2 || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, column2: newValue },
                    })
                  }
                  onFocus={() => setFocusedEditorId("col2-text")}
                  onBlur={() => setFocusedEditorId(null)}
                  init={{
                    height: 250,
                    max_height: 250,
                    plugins: ["autolink", "lists"],
                    toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                    placeholder: "Enter column 2 content here.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div className="space-y-4 rounded-md border bg-muted/50 p-4">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Wand2 className="h-4 w-4" />
                AI Content Generation
              </h4>

              <RadioGroup
                value={aiUsageMode}
                onValueChange={(v: "enhanceText" | "generateTextAI") =>
                  setAiUsageMode(v)
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem aria-label="Enhance existing text" value="enhanceText" id="enhance-mode-2col" />
                  <Label htmlFor="enhance-mode-2col" className="text-label">
                    Enhance existing text
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    aria-label="Generate new content"
                    value="generateTextAI"
                    id="generate-mode-2col"
                  />
                  <Label htmlFor="generate-mode-2col" className="text-label">
                    Generate new content
                  </Label>
                </div>
              </RadioGroup>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="ai-2col-prompt" className="text-label">
                    AI Prompt
                  </Label>
                  <span className="text-xs text-muted-foreground float-right">
                    {aiPrompt?.length || 0}/200
                  </span>
                </div>
                <Textarea
                  id="ai-2col-prompt"
                  placeholder={
                    aiUsageMode === "generateTextAI"
                      ? 'e.g. "Compare TCP and UDP for networking"'
                      : 'e.g. "Make the tone more professional and add examples"'
                  }
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  rows={2}
                  maxLength={200}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tone-select-2col" className="text-label">
                    Tone
                  </Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger id="tone-select-2col">
                      <SelectValue placeholder="Professional" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Professional">Professional</SelectItem>
                      <SelectItem value="Casual">Casual</SelectItem>
                      <SelectItem value="Straightforward">
                        Straightforward
                      </SelectItem>
                      <SelectItem value="Friendly">Friendly</SelectItem>
                      <SelectItem value="Formal">Formal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="audience-select-2col" className="text-label">
                    Audience
                  </Label>
                  <Select value={audience} onValueChange={setAudience}>
                    <SelectTrigger id="audience-select-2col">
                      <SelectValue placeholder="General" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General Audience">General</SelectItem>
                      <SelectItem value="Beginners">Beginners</SelectItem>
                      <SelectItem value="Technical Audience">
                        Technical
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ai-instructions-2col" className="text-label">
                  Instructions (optional)
                </Label>
                <Textarea
                  id="ai-instructions-2col"
                  placeholder='e.g. "Use bullet points in both columns"'
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={2}
                />
              </div>

              <Button
                variant={"secondary"}
                onClick={() => handleGenerateColumns(2)}
                disabled={
                  isLoading ||
                  (aiUsageMode === "enhanceText"
                    ? !(
                      block.content.column1?.trim() ||
                      block.content.column2?.trim()
                    )
                    : !aiPrompt.trim())
                }
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading
                  ? "Processing"
                  : aiUsageMode === "generateTextAI"
                    ? "Generate columns with AI"
                    : "Enhance columns with AI"}
              </Button>

              {aiPreviewText !== null && (
                <div className="space-y-4 pt-4">
                  <Separator />
                  <h4
                    ref={aiPreviewRef}
                    tabIndex={-1}
                    className="text-sm font-semibold outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm"
                  >
                    AI Preview
                  </h4>
                  <div className="rounded-md border bg-background overflow-hidden">
                    <RichTextEditor
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        height: 200,
                        max_height: 300,
                        toolbar: false,

                        content_style:
                          'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px; padding: 16px; }',
                      }}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setAiPreviewText(null)}
                    >
                      Discard
                    </Button>
                    <Button
                      variant={"secondary"}
                      size="sm"
                      onClick={handleAcceptAiPreview}
                    >
                      Accept & Apply
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      case "THREE_COLUMN_TEXT":
      case "three-column-text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="col1-text-3" className="text-label required">
                Column 1 Text
              </Label>
              <div className={cn("prose max-w-none rounded-md transition-all duration-200", focusedEditorId === "col1-text-3" && "ring-2 ring-primary ring-offset-2")}>
                <RichTextEditor
                  id="col1-text-3"
                  value={String(block.content.column1 || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, column1: newValue },
                    })
                  }
                  onFocus={() => setFocusedEditorId("col1-text-3")}
                  onBlur={() => setFocusedEditorId(null)}
                  init={{
                    height: 200,
                    max_height: 200,
                    plugins: ["autolink", "lists"],
                    toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                    placeholder: "Enter column 1 content here.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="col2-text-3" className="text-label required">
                Column 2 Text
              </Label>
              <div className={cn("prose max-w-none rounded-md transition-all duration-200", focusedEditorId === "col2-text-3" && "ring-2 ring-primary ring-offset-2")}>
                <RichTextEditor
                  id="col2-text-3"
                  value={String(block.content.column2 || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, column2: newValue },
                    })
                  }
                  onFocus={() => setFocusedEditorId("col2-text-3")}
                  onBlur={() => setFocusedEditorId(null)}
                  init={{
                    height: 200,
                    max_height: 200,
                    plugins: ["autolink", "lists"],
                    toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                    placeholder: "Enter column 2 content here.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="col3-text-3" className="text-label required">
                Column 3 Text
              </Label>
              <div className={cn("prose max-w-none rounded-md transition-all duration-200", focusedEditorId === "col3-text-3" && "ring-2 ring-primary ring-offset-2")}>
                <RichTextEditor
                  id="col3-text-3"
                  value={String(block.content.column3 || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, column3: newValue },
                    })
                  }
                  onFocus={() => setFocusedEditorId("col3-text-3")}
                  onBlur={() => setFocusedEditorId(null)}
                  init={{
                    height: 200,
                    max_height: 200,
                    plugins: ["autolink", "lists"],
                    toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                    placeholder: "Enter column 3 content here.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div className="space-y-4 rounded-md border bg-muted/50 p-4">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Wand2 className="h-4 w-4" />
                AI Content Generation
              </h4>

              <RadioGroup
                value={aiUsageMode}
                onValueChange={(v: "enhanceText" | "generateTextAI") =>
                  setAiUsageMode(v)
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem aria-label="Enhance existing text" value="enhanceText" id="enhance-mode-3col" />
                  <Label htmlFor="enhance-mode-3col" className="text-label">
                    Enhance existing text
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    aria-label="Generate new content"
                    value="generateTextAI"
                    id="generate-mode-3col"
                  />
                  <Label htmlFor="generate-mode-3col" className="text-label">
                    Generate new content
                  </Label>
                </div>
              </RadioGroup>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="ai-3col-prompt" className="text-label">
                    AI Prompt
                  </Label>
                  <span className="text-xs text-muted-foreground float-right">
                    {aiPrompt?.length || 0}/200
                  </span>
                </div>
                <Textarea
                  id="ai-3col-prompt"
                  placeholder={
                    aiUsageMode === "generateTextAI"
                      ? 'e.g. "Outline intro, body, conclusion for cloud security"'
                      : 'e.g. "Make all columns more concise"'
                  }
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  rows={2}
                  maxLength={200}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tone-select-3col" className="text-label">
                    Tone
                  </Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger id="tone-select-3col">
                      <SelectValue placeholder="Professional" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Professional">Professional</SelectItem>
                      <SelectItem value="Casual">Casual</SelectItem>
                      <SelectItem value="Straightforward">
                        Straightforward
                      </SelectItem>
                      <SelectItem value="Friendly">Friendly</SelectItem>
                      <SelectItem value="Formal">Formal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="audience-select-3col" className="text-label">
                    Audience
                  </Label>
                  <Select value={audience} onValueChange={setAudience}>
                    <SelectTrigger id="audience-select-3col">
                      <SelectValue placeholder="General" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General Audience">General</SelectItem>
                      <SelectItem value="Beginners">Beginners</SelectItem>
                      <SelectItem value="Technical Audience">
                        Technical
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ai-instructions-3col" className="text-label">
                  Instructions (optional)
                </Label>
                <Textarea
                  id="ai-instructions-3col"
                  placeholder='e.g. "Add relevant emojis to each column"'
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={2}
                />
              </div>

              <Button
                variant={"secondary"}
                onClick={() => handleGenerateColumns(3)}
                disabled={
                  isLoading ||
                  (aiUsageMode === "enhanceText"
                    ? !(
                      block.content.column1?.trim() ||
                      block.content.column2?.trim() ||
                      block.content.column3?.trim()
                    )
                    : !aiPrompt.trim())
                }
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading
                  ? "Processing"
                  : aiUsageMode === "generateTextAI"
                    ? "Generate columns with AI"
                    : "Enhance columns with AI"}
              </Button>

              {aiPreviewText !== null && (
                <div className="space-y-4 pt-4">
                  <Separator />
                  <h4
                    ref={aiPreviewRef}
                    tabIndex={-1}
                    className="text-sm font-semibold outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm"
                  >
                    AI Preview
                  </h4>
                  <div className="rounded-md border bg-background overflow-hidden">
                    <RichTextEditor
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        height: 200,
                        max_height: 300,
                        toolbar: false,

                        content_style:
                          'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px; padding: 16px; }',
                      }}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setAiPreviewText(null)}
                    >
                      Discard
                    </Button>
                    <Button
                      variant={"secondary"}
                      size="sm"
                      onClick={handleAcceptAiPreview}
                    >
                      Accept & Apply
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      case "SUMMARY":
      case "summary":
        return (
          <div className="space-y-4">
            <div>
              <div className="flex items-center  mb-2">
                <Label htmlFor="summary-content" className="text-label required">
                  Summary
                </Label>
                &nbsp;
                <span className="text-xs text-muted-foreground">(Max 500)</span>
              </div>
              <div className={cn("prose max-w-none rounded-md transition-all duration-200", focusedEditorId === "summary-content" && "ring-2 ring-primary ring-offset-2")}>
                <RichTextEditor
                  id="summary-content"
                  value={String(block.content.summary || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { summary: newValue },
                    })
                  }
                  onFocus={() => setFocusedEditorId("summary-content")}
                  onBlur={() => setFocusedEditorId(null)}
                  init={{
                    height: 300,
                    min_height: 200,
                    plugins: ["autolink", "lists"],
                    toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                    placeholder: "Enter summary content here",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px; font-style: italic; }',
                  }}
                />
              </div>
            </div>
            <div className="space-y-4 rounded-md border bg-muted/50 p-4">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Wand2 className="h-4 w-4" />
                AI Summary Tools
              </h4>

              <RadioGroup
                value={aiUsageMode}
                onValueChange={(v: "enhanceText" | "generateTextAI") =>
                  setAiUsageMode(v)
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem aria-label="Enhance existing text" value="enhanceText" id="enhance-mode-sum" />
                  <Label htmlFor="enhance-mode-sum" className="text-label">
                    Enhance existing text
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    aria-label="Generate new text/summary"
                    value="generateTextAI"
                    id="generate-mode-sum"
                  />
                  <Label htmlFor="generate-mode-sum" className="text-label">
                    Generate new text/summary
                  </Label>
                </div>
              </RadioGroup>

              {aiUsageMode === "generateTextAI" && (
                <div className="space-y-2">
                  <Label htmlFor="ai-prompt-sum" className="text-label">
                    AI Prompt
                  </Label>
                  <span className="text-xs text-muted-foreground float-right">
                    {aiPrompt?.length || 0}/200
                  </span>
                  <Textarea
                    id="ai-prompt-sum"
                    placeholder='e.g. "Summarize the key takeaways for executives"'
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    rows={2}
                    maxLength={200}
                  />
                  <p className="text-[10px] text-muted-foreground italic">
                    Note: If left blank, AI will summarize the entire lesson.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tone-select-sum" className="text-label">
                    Tone
                  </Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger id="tone-select-sum">
                      <SelectValue placeholder="Professional" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Professional">Professional</SelectItem>
                      <SelectItem value="Casual">Casual</SelectItem>
                      <SelectItem value="Straightforward">
                        Straightforward
                      </SelectItem>
                      <SelectItem value="Friendly">Friendly</SelectItem>
                      <SelectItem value="Formal">Formal</SelectItem>
                      <SelectItem value="Conversational">
                        Conversational
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="audience-select-sum" className="text-label">
                    Audience
                  </Label>
                  <Select value={audience} onValueChange={setAudience}>
                    <SelectTrigger id="audience-select-sum">
                      <SelectValue placeholder="General" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General Audience">General</SelectItem>
                      <SelectItem value="Beginners">Beginners</SelectItem>
                      <SelectItem value="Technical Audience">
                        Technical
                      </SelectItem>
                      <SelectItem value="Students">Students</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ai-instructions-sum" className="text-label">
                  Instructions (optional)
                </Label>
                <Textarea
                  id="ai-instructions-sum"
                  placeholder='e.g. "Use bullet points for the summary"'
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={2}
                />
              </div>

              <Button
                variant={"secondary"}
                onClick={() => handleGenerateSummary()}
                disabled={
                  isLoading ||
                  (aiUsageMode === "enhanceText"
                    ? !block.content.summary?.trim()
                    : !aiPrompt.trim())
                }
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading
                  ? "Processing"
                  : aiUsageMode === "generateTextAI"
                    ? "Generate with AI"
                    : "Enhance with AI"}
              </Button>

              {aiPreviewText !== null && (
                <div className="space-y-4 pt-4">
                  <Separator />
                  <h4
                    ref={aiPreviewRef}
                    tabIndex={-1}
                    className="text-sm font-semibold outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm"
                  >
                    AI Preview
                  </h4>
                  <div className="rounded-md border bg-background overflow-hidden">
                    <RichTextEditor
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        height: 200,
                        max_height: 300,
                        toolbar: false,

                        content_style:
                          'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px; padding: 16px; }',
                      }}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setAiPreviewText(null)}
                    >
                      Discard
                    </Button>
                    <Button
                      variant={"secondary"}
                      size="sm"
                      onClick={handleAcceptAiPreview}
                    >
                      Accept & Apply
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      case "IMAGE":
      case "image":
        return (
          <div className="space-y-4 rounded-md border p-4">
            <Label className="font-semibold required">Image</Label>
            {renderImageEditor({
              alt: block.content.alt,
              onAltChange: (val) =>
                onBlockUpdate({
                  ...block,
                  content: { ...block.content, alt: val },
                }),
            })}
          </div>
        );
      case "TWO_COLUMN_IMAGE":
      case "THREE_COLUMN_IMAGE":
      case "two-column-image":
      case "three-column-image":
        return (
          <div className="space-y-6">
            {block.content.images.map(
              (img: { url: string; alt: string }, index: number) => (
                <div key={index} className="space-y-4 rounded-md border p-4">
                  <Label className="font-semibold required">Image {index + 1}</Label>
                  {renderImageEditor({
                    field: index,
                    alt: img.alt,
                    onAltChange: (val) => {
                      const newImages = [...block.content.images];
                      newImages[index].alt = val;
                      onBlockUpdate({
                        ...block,
                        content: { ...block.content, images: newImages },
                      });
                    },
                  })}
                </div>
              )
            )}
          </div>
        );
      case "IMAGE_GRID":
      case "four-column-image":
        return (
          <div className="space-y-6">
            {block.content.images.map(
              (img: { url: string; alt: string; caption?: string }, index: number) => (
                <div key={index} className="space-y-4 rounded-md border p-4">
                  <Label className="font-semibold required">Image {index + 1}</Label>
                  {renderImageEditor({
                    field: index,
                    alt: img.alt,
                    onAltChange: (val) => {
                      const newImages = [...block.content.images];
                      newImages[index].alt = val;
                      onBlockUpdate({
                        ...block,
                        content: { ...block.content, images: newImages },
                      });
                    },
                  })}
                  <div className="space-y-2">
                    <Label htmlFor={`caption-${index}`} className="text-xs font-semibold">
                      Caption (Optional)
                    </Label>
                    <Input
                      id={`caption-${index}`}
                      value={img.caption || ""}
                      onChange={(e) => {
                        const newImages = [...block.content.images];
                        newImages[index].caption = e.target.value;
                        onBlockUpdate({
                          ...block,
                          content: { ...block.content, images: newImages },
                        });
                      }}
                      placeholder="Enter image caption"
                      className="h-9"
                    />
                  </div>
                </div>
              )
            )}
          </div>
        );
      case "IMAGE_CAROUSEL":
      case "image-carousel":
        return (
          <ImageCarouselEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            showErrors={showErrors}
            renderImageEditor={renderImageEditor}
          />
        );
      case "IMAGE_TEXT_BOTTOM":
      case "TEXT_IMAGE_BOTTOM":
      case "IMAGE_TEXT_RIGHT":
      case "TEXT_IMAGE_LEFT":
      case "image-text-bottom":
      case "text-image-bottom":
      case "image-text-right":
      case "text-image-left":
        return (
          <div className="space-y-6">
            <div className="space-y-4 rounded-md border p-4">
              <Label className="font-semibold required">Image</Label>
              {renderImageEditor({
                field: "image",
                alt: block.content.image.alt,
                onAltChange: (val) =>
                  onBlockUpdate({
                    ...block,
                    content: {
                      ...block.content,
                      image: { ...block.content.image, alt: val },
                    },
                  }),
              })}
            </div>
            <div className="space-y-4 rounded-md border p-4">
              <Label htmlFor="image-text-content" className="font-semibold required">Text</Label>
              <div className={cn("prose max-w-none rounded-md transition-all duration-200", focusedEditorId === "image-text-content" && "ring-2 ring-primary ring-offset-2")}>
                <RichTextEditor
                  id="image-text-content"
                  value={String(block.content.text || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, text: newValue },
                    })
                  }
                  onFocus={() => setFocusedEditorId("image-text-content")}
                  onBlur={() => setFocusedEditorId(null)}
                  init={{
                    height: 300,
                    max_height: 300,
                    plugins: ["autolink", "lists"],
                    toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                    font_family_formats:
                      "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
                    placeholder: "Enter text content here.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div className="space-y-4 rounded-md border bg-muted/50 p-4">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Wand2 className="h-4 w-4" />
                AI Text Tools
              </h4>
              <RadioGroup
                value={aiUsageMode}
                onValueChange={(v: "enhanceText" | "generateTextAI") =>
                  setAiUsageMode(v)
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem aria-label="Enhance existing text" value="enhanceText" id="enhance-mode-img-text" />
                  <Label htmlFor="enhance-mode-img-text">Enhance existing text</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem aria-label="Generate new text using AI" value="generateTextAI" id="generate-mode-img-text" />
                  <Label htmlFor="generate-mode-img-text">
                    Generate new text using AI
                  </Label>
                </div>
              </RadioGroup>

              {aiUsageMode === "generateTextAI" && (
                <div className="space-y-2">
                  <Label htmlFor="ai-prompt-img-text">AI Prompt</Label>
                  <Textarea
                    id="ai-prompt-img-text"
                    placeholder='e.g. "Explain the theory of relativity in simple terms"'
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    rows={2}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tone-select-img-text">Tone</Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger id="tone-select-img-text">
                      <SelectValue placeholder="Professional" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Professional">Professional</SelectItem>
                      <SelectItem value="Casual">Casual</SelectItem>
                      <SelectItem value="Straightforward">
                        Straightforward
                      </SelectItem>
                      <SelectItem value="Friendly">Friendly</SelectItem>
                      <SelectItem value="Formal">Formal</SelectItem>
                      <SelectItem value="Conversational">
                        Conversational
                      </SelectItem>
                      <SelectItem value="Authoritative">
                        Authoritative
                      </SelectItem>
                      <SelectItem value="Empathetic">Empathetic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="audience-select-img-text">Target Audience</Label>
                  <Select value={audience} onValueChange={setAudience}>
                    <SelectTrigger id="audience-select-img-text">
                      <SelectValue placeholder="General Audience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General Audience">
                        General Audience
                      </SelectItem>
                      <SelectItem value="Beginners">Beginners</SelectItem>
                      <SelectItem value="Senior Marketing Manager">
                        Senior Marketing Manager
                      </SelectItem>
                      <SelectItem value="Technical Audience">
                        Technical Audience
                      </SelectItem>
                      <SelectItem value="C-Level Executive">
                        C-Level Executive
                      </SelectItem>
                      <SelectItem value="Students">Students</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ai-instructions-img-text">
                  Additional Instructions (optional)
                </Label>
                <Textarea
                  id="ai-instructions-img-text"
                  placeholder='e.g. "Use bullet points and keep it concise"'
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={2}
                />
              </div>
              <Button
                variant={"secondary"}
                onClick={() => handleTextEnhancement()}
                disabled={
                  isLoading ||
                  (aiUsageMode === "enhanceText"
                    ? !block.content.text?.trim()
                    : !aiPrompt.trim())
                }
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading
                  ? "Processing"
                  : aiUsageMode === "generateTextAI"
                    ? "Generate Text with AI"
                    : "Enhance My Text with AI"}
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Please provide content or a prompt to enable AI.
              </p>

              {aiPreviewText !== null && (
                <div className="space-y-4 pt-4">
                  <Separator />
                  <h4
                    ref={aiPreviewRef}
                    tabIndex={-1}
                    className="text-sm font-semibold outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm"
                  >
                    AI Preview
                  </h4>
                  <div className="rounded-md border bg-background overflow-hidden">
                    <RichTextEditor
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        height: 300,
                        max_height: 400,
                        toolbar: false,

                        content_style:
                          'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px; padding: 16px; }',
                      }}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setAiPreviewText(null)}
                    >
                      Discard
                    </Button>
                    <Button
                      variant={"secondary"}
                      size="sm"
                      onClick={handleAcceptAiPreview}
                    >
                      Accept & Apply
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      case "QUIZ":
      case "quiz":
        return (
          <QuizSettingEditor block={block} onBlockUpdate={onBlockUpdate} showErrors={showErrors} />
        );
      case "VIDEO":
      case "video":
        return (
          <div className="space-y-4 rounded-md border p-4">
            <Label className="font-semibold required">Video</Label>
            {renderVideoEditor({})}
          </div>
        );
      case "TWO_COLUMN_VIDEO":
      case "THREE_COLUMN_VIDEO":
      case "two-column-video":
      case "three-column-video":
        return (
          <div className="space-y-6">
            {block.content.videos.map((vid: { url: string }, index: number) => (
              <div key={index} className="space-y-4 rounded-md border p-4">
                <Label className="font-semibold required">Video {index + 1}</Label>
                {renderVideoEditor({
                  field: index,
                })}
              </div>
            ))}
          </div>
        );
      case "VIDEO_TEXT_BOTTOM":
      case "TEXT_VIDEO_BOTTOM":
      case "VIDEO_TEXT_RIGHT":
      case "TEXT_VIDEO_LEFT":
      case "video-text-bottom":
      case "text-video-bottom":
      case "video-text-right":
      case "text-video-left":
        return (
          <div className="space-y-6">
            <div className="space-y-4 rounded-md border p-4">
              <Label className="font-semibold required">Video</Label>
              {renderVideoEditor({
                field: "video",
              })}
            </div>
            <div className="space-y-4 rounded-md border p-4">
              <Label htmlFor="video-text-content" className="font-semibold required">Text</Label>
              <div className={cn("prose max-w-none rounded-md transition-all duration-200", focusedEditorId === "video-text-content" && "ring-2 ring-primary ring-offset-2")}>
                <RichTextEditor
                  id="video-text-content"
                  value={String(block.content.text || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, text: newValue },
                    })
                  }
                  onFocus={() => setFocusedEditorId("video-text-content")}
                  onBlur={() => setFocusedEditorId(null)}
                  init={{
                    height: 300,
                    max_height: 300,
                    plugins: ["autolink", "lists"],
                    toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                    placeholder: "Enter text content here.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div className="space-y-4 rounded-md border bg-muted/50 p-4">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Wand2 className="h-4 w-4" />
                AI Text Tools
              </h4>
              <RadioGroup
                value={aiUsageMode}
                onValueChange={(v: "enhanceText" | "generateTextAI") =>
                  setAiUsageMode(v)
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem aria-label="Enhance existing text" value="enhanceText" id="enhance-mode-vid-text" />
                  <Label htmlFor="enhance-mode-vid-text">Enhance existing text</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem aria-label="Generate new text using AI" value="generateTextAI" id="generate-mode-vid-text" />
                  <Label htmlFor="generate-mode-vid-text">
                    Generate new text using AI
                  </Label>
                </div>
              </RadioGroup>

              {aiUsageMode === "generateTextAI" && (
                <div className="space-y-2">
                  <Label htmlFor="ai-prompt-vid-text">AI Prompt</Label>
                  <Textarea
                    id="ai-prompt-vid-text"
                    placeholder='e.g. "Explain the theory of relativity in simple terms"'
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    rows={2}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tone-select-vid-text">Tone</Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger id="tone-select-vid-text">
                      <SelectValue placeholder="Professional" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Professional">Professional</SelectItem>
                      <SelectItem value="Casual">Casual</SelectItem>
                      <SelectItem value="Straightforward">
                        Straightforward
                      </SelectItem>
                      <SelectItem value="Friendly">Friendly</SelectItem>
                      <SelectItem value="Formal">Formal</SelectItem>
                      <SelectItem value="Conversational">
                        Conversational
                      </SelectItem>
                      <SelectItem value="Authoritative">
                        Authoritative
                      </SelectItem>
                      <SelectItem value="Empathetic">Empathetic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="audience-select-vid-text">Target Audience</Label>
                  <Select value={audience} onValueChange={setAudience}>
                    <SelectTrigger id="audience-select-vid-text">
                      <SelectValue placeholder="General Audience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General Audience">
                        General Audience
                      </SelectItem>
                      <SelectItem value="Beginners">Beginners</SelectItem>
                      <SelectItem value="Senior Marketing Manager">
                        Senior Marketing Manager
                      </SelectItem>
                      <SelectItem value="Technical Audience">
                        Technical Audience
                      </SelectItem>
                      <SelectItem value="C-Level Executive">
                        C-Level Executive
                      </SelectItem>
                      <SelectItem value="Students">Students</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ai-instructions-vid-text">
                  Additional Instructions (optional)
                </Label>
                <Textarea
                  id="ai-instructions-vid-text"
                  placeholder='e.g. "Use bullet points and keep it concise"'
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={2}
                />
              </div>
              <Button
                variant={"secondary"}
                onClick={() => handleTextEnhancement()}
                disabled={
                  isLoading ||
                  (aiUsageMode === "enhanceText"
                    ? !block.content.text?.trim()
                    : !aiPrompt.trim())
                }
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading
                  ? "Processing"
                  : aiUsageMode === "generateTextAI"
                    ? "Generate Text with AI"
                    : "Enhance My Text with AI"}
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Please provide content or a prompt to enable AI.
              </p>

              {aiPreviewText !== null && (
                <div className="space-y-4 pt-4">
                  <Separator />
                  <h4
                    ref={aiPreviewRef}
                    tabIndex={-1}
                    className="text-sm font-semibold outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm"
                  >
                    AI Preview
                  </h4>
                  <div className="rounded-md border bg-background overflow-hidden">
                    <RichTextEditor
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        height: 300,
                        max_height: 400,
                        toolbar: false,

                        content_style:
                          'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px; padding: 16px; }',
                      }}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setAiPreviewText(null)}
                    >
                      Discard
                    </Button>
                    <Button
                      variant={"secondary"}
                      size="sm"
                      onClick={handleAcceptAiPreview}
                    >
                      Accept & Apply
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      case "FLASH_CARDS_GRID":
      case "flash_cards_grid":
        return <FlashCardsGridEditor block={block} onBlockUpdate={onBlockUpdate} showErrors={showErrors} />;
      case "FLASH_CARDS_STACK":
      case "flash_cards_stack":
        return <FlashCardsStackEditor block={block} onBlockUpdate={onBlockUpdate} showErrors={showErrors} />;
      case "ACCORDION":
      case "accordion":
        return <AccordionEditor block={block} onBlockUpdate={onBlockUpdate} showErrors={showErrors} />;
      case "TAB":
      case "tabs":
        return <TabEditor block={block} onBlockUpdate={onBlockUpdate} showErrors={showErrors} />;
      case "TIMELINE_VIEW":
      case "timeline":
        return (
          <TimelineEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            showErrors={showErrors}
            onOpenImageLibrary={(index) => {
              setImageLibraryTarget({ type: "carousel", index }); // Reusing carousel target for index-based selection
              setOpenImageLibrayModal(true);
            }}
          />
        );
      case "STEP_FLOW":
        return (
          <ProcessEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            showErrors={showErrors}
            onOpenImageLibrary={(subType) => {
              setImageLibraryTarget({ type: "STEP_FLOW", subType: subType as any });
              setOpenImageLibrayModal(true);
            }}
          />
        );
      case "BAR_CHART":
      case "LINE_CHART":
      case "TREND_CHAT":
      case "PIE_CHART":
      case "DISTRIBUTION_CHAT":
      case "bar-chart":
      case "line-chart":
      case "pie-chart":
        return <ChartEditor block={block} onBlockUpdate={onBlockUpdate} showErrors={showErrors} />;
      case "bulleted-list":
      case "checkbox-list":
      case "number-list":
      case "BULLETED_LIST":
      case "CHECKBOX_LIST":
      case "NUMBERED_LIST":
        return <ListEditor block={block} onBlockUpdate={onBlockUpdate} />;
      case "ACTION_BUTTON":
        return <ActionButtonEditor block={block} onBlockUpdate={onBlockUpdate} moduleLessons={moduleLessons} isLessonTemplate={isLessonTemplate} />;
      case "ACTION_BUTTON_GROUP":
        return <ButtonStackEditor block={block} onBlockUpdate={onBlockUpdate} moduleLessons={moduleLessons} isLessonTemplate={isLessonTemplate} />;
      case "SORT_AND_LEARN":
        return <SortAndLearnEditor block={block} onBlockUpdate={onBlockUpdate} />;
      case "QUOTE_WITH_IMAGE":
      case "quote-bg-image":
        return (
          <QuoteWithBgImageEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            onOpenImageLibrary={(target) => {
              setImageLibraryTarget(target);
              setOpenImageLibrayModal(true);
            }}
          />
        );
      case "TABLE":
      case "table":
        return (
          <TableBlockEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
          />
        );
      case "ANNOUNCEMENT":
      case "ANNOUNCEMENT_NOTE":
      case "announcement":
        return (
          <AnnouncementEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            focusedEditorId={focusedEditorId}
            onFocus={handleEditorFocus}
            onBlur={handleEditorBlur}
          />
        );
      case "callout-note":
        return (
          <CalloutNoteEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            focusedEditorId={focusedEditorId}
            onFocus={handleEditorFocus}
            onBlur={handleEditorBlur}
          />
        );
      case "SECTION_BREAK":
      case "section-break":
        return <p className="text-sm text-muted-foreground">Section Break adds a horizontal divider in preview.</p>;
      case "STEP_MARKER":
      case "step-marker":
        return <p className="text-sm text-muted-foreground">Step Marker number is auto-generated from lesson order.</p>;
      case "SPACING":
      case "spacing": {
        const previewH = spacingBlockClassName(block.content, "editor");
        return (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Spacing inserts vertical whitespace between blocks.</p>
            <div className="w-full max-w-sm rounded border border-dashed border-muted-foreground/30 p-2 flex justify-center">
              <div
                className={cn("w-full max-w-xs rounded-sm bg-sky-500/20", previewH)}
                aria-hidden
              />
            </div>
          </div>
        );
      }
      case "CHECKPOINT":
      case "checkpoint": {
        const c = normalizeCheckpointContent(block.content);
        const resolvedIndex = lesson.blocks.findIndex((b) => b.id === block.id);
        const currentIndex =
          resolvedIndex >= 0
            ? resolvedIndex
            : typeof pendingInsertIndex === "number"
              ? pendingInsertIndex
              : -1;
        const blocksAbove = lesson.blocks.slice(0, Math.max(currentIndex, 0));
        const previous = currentIndex > 0 ? lesson.blocks[currentIndex - 1] : null;
        const previousValid = Boolean(previous && isTrackableBlockType(previous.type));
        const anyAboveValid = blocksAbove.some((b) => isTrackableBlockType(b.type));
        const completionRule = c.completionRule;
        const labelText = c.labelText;
        const hintText = c.hintText;
        return (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Control progression with completion prerequisites.</p>
            <div className="space-y-2">
              <Label htmlFor="checkpoint-label">Label Text <span className="text-destructive" aria-hidden="true">*</span></Label>
              <Input
                id="checkpoint-label"
                value={labelText}
                placeholder="Continue"
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...(block.content || {}), labelText: e.target.value },
                  })
                }
              />
            </div>
            {completionRule !== "none" && (
              <div className="space-y-2">
                <Label htmlFor="checkpoint-hint">Hint Text</Label>
                <Textarea
                  id="checkpoint-hint"
                  value={hintText}
                  rows={3}
                  placeholder="Complete the content above before moving on."
                  onChange={(e) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...(block.content || {}), hintText: e.target.value },
                    })
                  }
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Completion Rule</Label>
              <Select
                value={completionRule}
                onValueChange={(value) =>
                  onBlockUpdate({
                    ...block,
                    content: {
                      ...(block.content || {}),
                      // Keep both keys aligned; normalization may read completionType first.
                      completionRule: value,
                      completionType: value,
                    },
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select rule" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="complete-previous">
                    Complete block directly above
                  </SelectItem>
                  <SelectItem value="complete-all-above">
                    Complete all blocks above
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            {c.locked !== false &&
              completionRule === "complete-all-above" &&
              !anyAboveValid && (
                <Alert variant="default" className="border-amber-500/50 bg-amber-500/10">
                  <AlertTriangle className="h-4 w-4 text-amber-700" />
                  <AlertDescription className="text-amber-900 dark:text-amber-100 [&_p]:m-0">
                    There are no supported interactive blocks above this checkpoint (for example quiz,
                    video, or knowledge check). Learners will be able to continue immediately; consider
                    adding interactive content above or switching the completion rule.
                  </AlertDescription>
                </Alert>
              )}
            {/* {completionRule !== "none" && (
              <div className="my-1 border-y border-border py-3">
                <p className="text-center text-sm text-foreground">
                  Complete the content above before moving on.
                </p>
              </div>
            )} */}
          </div>
        );
      }
      case "BANNER_IMAGE":
        return (
          <BannerImageEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            onOpenImageLibrary={(target) => {
              setImageLibraryTarget(target || { type: "nestedImage" });
              setOpenImageLibrayModal(true);
            }}
            renderImageEditor={renderImageEditor}
            showErrors={showErrors}
          />
        );
      case "INTERACTIVE_IMAGE":
      case "interactive-image":
        return (
          <InteractiveImageEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            onOpenImageLibrary={(target) => {
              setImageLibraryTarget(target || { type: "nestedImage" });
              setOpenImageLibrayModal(true);
            }}
            renderImageEditor={renderImageEditor}
            // renderVideoEditor={renderVideoEditor}
            showErrors={showErrors}
          />
        );
      case "ACTION_BUTTON":
        return (
          <ActionButtonEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            moduleLessons={moduleLessons}
            isLessonTemplate={isLessonTemplate}
          />
        );
      case "ACTION_BUTTON_GROUP":
        return (
          <ButtonStackEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            moduleLessons={moduleLessons}
            isLessonTemplate={isLessonTemplate}
          />
        );
      case "SORT_AND_LEARN":
        return (
          <SortAndLearnEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
          />
        );
      case "SCENARIO":
      case "scenario":
        return (
          <ScenarioEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
          />
        );
      case "RESOURCE_FILE":
        return (
          <AttachmentEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            lesson={lesson}
            onUploadingChange={onUploadingChange}
          />
        );
      case "CODE_EXAMPLE":
        return (
          <CodeExampleEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
          />
        );
      case "AUDIO":
      case "audio":
      case "AUDIO_PLAYER":
        return (
          <AudioBlockEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            onOpenAudioLibrary={() => {
              setAudioLibraryTarget({ type: "root" });
              setOpenAudioLibraryModal(true);
            }}
          />
        );
      case "EMBED":
        return (
          <EmbedBlockEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            showErrors={showErrors}
          />
        );
      default:
        return (
          <p className="text-sm text-muted-foreground text-center py-8">
            Select a block to see its properties.
          </p>
        );
    }
  };

  const Icon = block ? blockIcons[block.type] || Type : null;
  const isScenarioBlock = block?.type === "SCENARIO" || block?.type === "scenario";

  return (
    <div
      className={cn(
        "flex-1 rounded-md border bg-background",
        isScenarioBlock
          ? "flex min-h-0 flex-col overflow-hidden p-3"
          : "overflow-auto p-4",
      )}
    >
      {block && Icon && (
        <div
          className={cn(
            "flex items-center gap-2 font-mono text-sm uppercase text-muted-foreground",
            isScenarioBlock ? "mb-2 shrink-0" : "mb-4",
          )}
        >
          <Icon className="h-3 w-3" />
          {block.type.replace(/-/g, " ").replace(/_/g, " ")}
        </div>
      )}
      {block && (
        <div className={cn(isScenarioBlock && "min-h-0 flex-1 flex flex-col overflow-hidden")}>
          {renderEditor()}
        </div>
      )}
      {openImageLibrayModal && (
        <ImageLibrary
          isAssetLibraryOpen={openImageLibrayModal}
          setIsAssetLibraryOpen={setOpenImageLibrayModal}
          setNewCourseAssetURL={setNewAssetImage}
          setNewCourseAssetId={setNewAssetImageId}
          type="image"
        />
      )}
      {openVideoLibraryModal && (
        <ImageLibrary
          isAssetLibraryOpen={openVideoLibraryModal}
          setIsAssetLibraryOpen={setOpenVideoLibraryModal}
          setNewCourseAssetURL={setNewAssetVideo}
          setNewCourseAssetId={setNewAssetVideoId}
          type="video"
        />
      )}
      {openAudioLibraryModal && (
        <ImageLibrary
          isAssetLibraryOpen={openAudioLibraryModal}
          setIsAssetLibraryOpen={setOpenAudioLibraryModal}
          setNewCourseAssetURL={setNewAssetAudio}
          setNewCourseAssetId={setNewAssetAudioId}
          type="audio"
        />
      )}
      <LowCreditModal
        isOpen={lowCreditState.isOpen}
        onClose={() => setLowCreditState(prev => ({ ...prev, isOpen: false }))}
        type={lowCreditState.type}
        balance={lowCreditState.balance}
        onConfirm={() => {
          setLowCreditState((prev) => ({ ...prev, isOpen: false }));
          if (pendingAiImageAction) {
            executeGenerateAiImageInternal(pendingAiImageAction.field);
            setPendingAiImageAction(null);
          }
          if (pendingTextEnhancementAction) {
            handleTextEnhancement(pendingTextEnhancementAction.modeOverride, true);
            setPendingTextEnhancementAction(null);
          }
          if (pendingGenerateTextAction) {
            handleGenerateText(pendingGenerateTextAction.targetField, true);
            setPendingGenerateTextAction(null);
          }
          if (pendingGenerateColumnsAction) {
            handleGenerateColumns(pendingGenerateColumnsAction.numColumns, true);
            setPendingGenerateColumnsAction(null);
          }
          if (pendingSuggestQuizAction) {
            handleSuggestQuiz(true);
            setPendingSuggestQuizAction(false);
          }
          if (pendingGenerateSummaryAction) {
            handleGenerateSummary(true);
            setPendingGenerateSummaryAction(false);
          }
        }}
      />
    </div>
  );
}


