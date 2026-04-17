"use client";

import { useState, useRef, useEffect } from "react";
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
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { generateAiText } from "@/store/feature/api/ai-text";
import { cn } from "@/lib/utils";
import DOMPurify from "dompurify";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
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
} from "@/store/feature/api/files";
import { Loader2 } from "lucide-react";
import { blockIcons } from "./common/SortableBlockItem";
import ImageLibrary from "@/app/(main)/courses/_components/ImageLibrary";
import { Separator } from "@radix-ui/react-separator";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import FlashcardEditor from "./editor/flashcard/FlashcardEditor";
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
import { getLowCreditStatus } from '@/store/feature/api/usage';
import { LowCreditModal } from '@/components/common/LowCreditModal';

export default function BlockEditor({
  lesson,
  block,
  onBlockUpdate,
  onLessonUpdate,
  onUploadingChange,
  showErrors = false,
}: {
  lesson: Lesson;
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onLessonUpdate: (updatedLesson: Lesson) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  showErrors?: boolean;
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
    | { type: "process"; subType: "intro" | "summary" | number }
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
  const latestBlockRef = useRef<Block>(block);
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
    } else if (imageLibraryTarget.type === "process") {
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
    } else if (imageLibraryTarget.type === "nestedImage") {
      contentClone.image = { ...(contentClone.image || {}) };
      applyUrlAndId(contentClone.image);
    } else if (imageLibraryTarget.type === "carousel") {
      const idx = imageLibraryTarget.index;
      const quotes = Array.isArray(contentClone.quotes)
        ? [...contentClone.quotes]
        : [];
      if (quotes[idx]) {
        quotes[idx] = { ...quotes[idx], image: { ...(quotes[idx].image || {}) } };
        applyUrlAndId(quotes[idx].image);
        contentClone.quotes = quotes;
      }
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

  const handleTextEnhancement = async (
    modeOverride?: "enhanceText" | "generateTextAI",
    skipCheck?: boolean
  ) => {
    const editingBlock = latestBlockRef.current;
    if (
      ![
        "text",
        "heading-text",
        "summary",
        "image-text-bottom",
        "text-image-bottom",
        "image-text-right",
        "text-image-left",
        "video-text-bottom",
        "text-video-bottom",
        "video-text-right",
        "text-video-left",
      ].includes(editingBlock.type)
    )
      return;

    const currentText =
      editingBlock.type === "text"
        ? editingBlock.content
        : editingBlock.type === "summary"
          ? editingBlock.content.summary
          : editingBlock.content.text;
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

    try {
      const payload = {
        prompt: aiPrompt || "",
        userText: effectiveMode === "enhanceText" ? currentText : undefined,
        context: aiPrompt || currentText || "",
        wordCount: wordCount,
        tone: tone || undefined,
        audience: audience || undefined,
        instructions: instructions || undefined,
        aiTextMode: effectiveMode, // Pass the effective mode based on radio button selection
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
    if (latest.type === "text") {
      updatedBlock = { ...latest, content: safeHtml } as Block;
    } else if (latest.type === "heading-text") {
      updatedBlock = {
        ...latest,
        content: { ...(latest.content || {}), text: safeHtml },
      } as Block;
    } else if (latest.type === "summary") {
      updatedBlock = {
        ...latest,
        content: { ...(latest.content || {}), summary: safeHtml },
      } as Block;
    } else if (
      latest.type === "two-column-text" ||
      latest.type === "three-column-text"
    ) {
      const numColumns = latest.type === "two-column-text" ? 2 : 3;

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

  const executeGenerateAiImageInternal = async (field: string | number | undefined) => {
    const state = getAiState(field);
    updateAiState(field, {
      isGenerating: true,
      generatedImages: [],
      selectedImage: null,
    });

    try {
      const { imageUrls, sessionId } = await generateImage({
        prompt: state.prompt,
        size: state.size,
        n: parseInt(state.numImages || "1"),
      });
      updateAiState(field, { generatedImages: imageUrls, sessionId });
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
        const images = Array.isArray(newContent.images)
          ? [...newContent.images]
          : [];
        images[field] = {
          ...(images[field] || {}),
          url: finalUrl,
          fileId: uploaded.fileId || uploaded.id,
        };
        newContent.images = images;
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
  }) => {
    // Get the current image URL based on the field type
    let currentImageUrl = "";
    if (opts.field === "image") {
      currentImageUrl = block.content.image?.url || "";
    } else if (typeof opts.field === "number") {
      currentImageUrl = block.content.images?.[opts.field]?.url || "";
    } else if (typeof opts.field === "string" && opts.field.startsWith("carousel-")) {
      const idx = parseInt(opts.field.split("-")[1]);
      currentImageUrl = block.content.quotes?.[idx]?.image?.url || "";
    } else {
      currentImageUrl = block.content?.url || "";
    }

    const state = getAiState(opts.field);

    return (
      <div className="space-y-4">
        {/* Image Preview */}
        {currentImageUrl && (
          <div className="space-y-2">
            <Label htmlFor="image">Current Image</Label>
            <div className="relative w-full aspect-video rounded-md overflow-hidden border bg-muted">
              <img
                src={currentImageUrl}
                alt={opts.alt || "Preview"}
                className="w-full h-full object-contain"
                id="image"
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
                if (opts.field === "image") {
                  setImageLibraryTarget({ type: "nestedImage" });
                } else if (typeof opts.field === "number") {
                  setImageLibraryTarget({ type: "images", index: opts.field });
                } else if (typeof opts.field === "string" && opts.field.startsWith("carousel-")) {
                  const idx = parseInt(opts.field.split("-")[1]);
                  setImageLibraryTarget({ type: "carousel", index: idx });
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
                    <img
                      src={url}
                      alt="Generated"
                      className="object-cover w-full h-full"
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
          <Label htmlFor="alt-text">Alt Text</Label>
          <Input
            value={opts.alt}
            onChange={(e) => opts.onAltChange(e.target.value)}
            placeholder="Descriptive text for the image"
            id="alt-text"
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
      case "text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="text-content" className="required">Text Content</Label>
              <div className={cn("prose max-w-none rounded-md transition-all duration-200", focusedEditorId === "text-content" && "ring-2 ring-primary ring-offset-2")}>
                <TinyMCEEditor
                  id="text-content"
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
                  value={String(block.content || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({ ...block, content: newValue })
                  }
                  onFocus={() => setFocusedEditorId("text-content")}
                  onBlur={() => setFocusedEditorId(null)}
                  init={{
                    license_key: "gpl",
                    height: 300,
                    max_height: 300,
                    menubar: false,
                    statusbar: false,
                    branding: false,
                    plugins: ["autolink", "lists"],
                    toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                    font_family_formats:
                      "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
                    placeholder: "New text block. Edit this content.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div className="space-y-4 rounded-md border bg-muted/50 p-4">
              <div className="sr-only" aria-live="polite">
                {aiStatusMessage}
              </div>
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Wand2 className="h-4 w-4" aria-hidden="true" />
                AI Text Tools
              </h4>
              <RadioGroup
                value={aiUsageMode}
                onValueChange={(v: "enhanceText" | "generateTextAI") =>
                  setAiUsageMode(v)
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem aria-label="Enhance existing text" value="enhanceText" id="enhance-mode" />
                  <Label htmlFor="enhance-mode">Enhance existing text</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem aria-label="Generate new text using AI" value="generateTextAI" id="generate-mode" />
                  <Label htmlFor="generate-mode">
                    Generate new text using AI
                  </Label>
                </div>
              </RadioGroup>

              {aiUsageMode === "generateTextAI" && (
                <div className="space-y-2">
                  <Label htmlFor="ai-prompt">AI Prompt</Label>
                  <Textarea
                    id="ai-prompt"
                    placeholder='e.g. "Explain the theory of relativity in simple terms"'
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    rows={2}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tone-select">Tone</Label>
                  <Input
                    id="tone-select"
                    type="text"
                    className="hidden"
                  />
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger id="tone-select">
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
                  <Label htmlFor="audience-select">Target Audience</Label>
                  <Select value={audience} onValueChange={setAudience}>
                    <SelectTrigger id="audience-select">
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
                <Label htmlFor="ai-instructions">
                  Additional Instructions (optional)
                </Label>
                <Textarea
                  id="ai-instructions"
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
                    ? !String(block.content || "").trim()
                    : !aiPrompt.trim())
                }
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading
                  ? "Processing..."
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
                    <TinyMCEEditor
                      tinymceScriptSrc="/tinymce/tinymce.min.js"
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        license_key: "gpl",
                        height: 300,
                        max_height: 400,
                        menubar: false,
                        toolbar: false,
                        statusbar: false,
                        branding: false,
                        readonly: true,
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
            {/* <div className="space-y-4 rounded-md border bg-muted/50 p-4">
              <div className="space-y-1">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <Wand2 className="h-4 w-4" />
                  AI Content Generation
                </h4>
                <p className="text-xs text-muted-foreground">
                  Generate content for this block using an AI prompt.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="ai-text-prompt">Prompt</Label>
                  <span className="text-xs text-muted-foreground">
                    {aiPrompt?.length || 0}/200
                  </span>
                </div>
                <Textarea
                  id="ai-text-prompt"
                  placeholder='e.g. "Explain the theory of relativity in simple terms"'
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  rows={3}
                  maxLength={200}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center ">
                  <Label htmlFor="ai-word-count">Approximate Word Count </Label> &nbsp;
                  <span className="text-xs text-muted-foreground">(Max 100)</span>
                </div>
                <Input
                  id="ai-word-count"
                  type="number"
                  min={1}
                  max={100}
                  value={wordCount}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    if (Number.isNaN(v)) {
                      setWordCount(undefined);
                    } else {
                      const clamped = Math.min(100, Math.max(1, v));
                      setWordCount(clamped);
                    }
                  }}
                  placeholder="e.g. 100"
                />
              </div>

              <Button
                onClick={() => setShowAiConfirm(true)}
                disabled={isLoading}
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading ? "Generating..." : "Generate with AI"}
              </Button>
              <AlertDialog open={showAiConfirm} onOpenChange={setShowAiConfirm}>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Replace existing content?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This will replace all your existing content available in
                      this block. Click OK to proceed.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setShowAiConfirm(false)}>
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        setShowAiConfirm(false);
                        handleGenerateText();
                      }}
                    >
                      OK
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div> */}
          </div>
        );
      case "subheading":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="subheading-content" className="required">
                Subheading
              </Label>
              <TinyMCEEditor
                id="subheading-content"
                tinymceScriptSrc="/tinymce/tinymce.min.js"
                value={String(block.content.heading || "")}
                onEditorChange={(newValue) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, heading: newValue },
                  })
                }
                init={{
                  license_key: "gpl",
                  height: 150,
                  max_height: 150,
                  menubar: false,
                  statusbar: false,
                  branding: false,
                  plugins: ["autolink", "lists"],
                  toolbar: "blocks fontfamily | italic underline | forecolor backcolor | bullist numlist",
                  block_formats: 'Heading 2=h2;Heading 3=h3;Heading 4=h4;Heading 5=h5;Heading 6=h6',
                  forced_root_block: 'h2',
                  placeholder: "Enter subheading here.",
                  content_style: `
                      body {
                        font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
                        font-size: 14px;
                      }
                      h2 { font-size: 1.5rem; font-weight: 700; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h3 { font-size: 1.25rem; font-weight: 700; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h4 { font-size: 1.1rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h5 { font-size: 1rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h6 { font-size: 0.9rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                    `,
                  setup: (editor) => {
                    editor.on("init", () => {
                      editor.execCommand("Bold", false, null);
                    });
                    editor.on("BeforeSetContent", (e) => {
                      if (e.content && !e.content.includes("<strong>") && !e.content.includes("<b>")) {
                        e.content = `<strong>${e.content}</strong>`;
                      }
                    });
                  },
                }}
              />
            </div>
          </div>
        );
      case "subheading-with-paragraph":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="subheading-cp-content" className="required">
                Subheading
              </Label>
              <TinyMCEEditor
                id="subheading-cp-content"
                tinymceScriptSrc="/tinymce/tinymce.min.js"
                value={String(block.content.heading || "")}
                onEditorChange={(newValue) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, heading: newValue },
                  })
                }
                init={{
                  license_key: "gpl",
                  height: 150,
                  max_height: 150,
                  menubar: false,
                  statusbar: false,
                  branding: false,
                  plugins: ["autolink", "lists"],
                  toolbar: "blocks fontfamily | italic underline | forecolor backcolor | bullist numlist",
                  block_formats: 'Heading 2=h2;Heading 3=h3;Heading 4=h4;Heading 5=h5;Heading 6=h6',
                  forced_root_block: 'h2',
                  placeholder: "Enter subheading here.",
                  content_style: `
                      body {
                        font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
                        font-size: 14px;
                      }
                      h2 { font-size: 1.5rem; font-weight: 700; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h3 { font-size: 1.25rem; font-weight: 700; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h4 { font-size: 1.1rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h5 { font-size: 1rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h6 { font-size: 0.9rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                    `,
                  setup: (editor) => {
                    editor.on("init", () => {
                      editor.execCommand("Bold", false, null);
                    });
                    editor.on("BeforeSetContent", (e) => {
                      if (e.content && !e.content.includes("<strong>") && !e.content.includes("<b>")) {
                        e.content = `<strong>${e.content}</strong>`;
                      }
                    });
                  },
                }}
              />
            </div>
            <div>
              <Label htmlFor="subheading-cp-text" className="required">
                Text
              </Label>
              <TinyMCEEditor
                id="subheading-cp-text"
                tinymceScriptSrc="/tinymce/tinymce.min.js"
                value={String(block.content.text || "")}
                onEditorChange={(newValue) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, text: newValue },
                  })
                }
                init={{
                  license_key: "gpl",
                  height: 200,
                  max_height: 200,
                  menubar: false,
                  statusbar: false,
                  branding: false,
                  plugins: ["autolink", "lists"],
                  toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                  placeholder: "Enter text content here.",
                  content_style:
                    'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                }}
              />
            </div>
          </div>
        );
      case "heading-only":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="heading-content" className="required">
                Heading
              </Label>
              <TinyMCEEditor
                id="heading-content"
                tinymceScriptSrc="/tinymce/tinymce.min.js"
                value={String(block.content.heading || "")}
                onEditorChange={(newValue) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, heading: newValue },
                  })
                }
                init={{
                  license_key: "gpl",
                  height: 150,
                  max_height: 150,
                  menubar: false,
                  statusbar: false,
                  branding: false,
                  plugins: ["autolink", "lists"],
                  toolbar: "blocks fontfamily | italic underline | forecolor backcolor | bullist numlist",
                  block_formats: 'Heading 1=h1;Heading 2=h2;Heading 3=h3;Heading 4=h4;Heading 5=h5;Heading 6=h6',
                  forced_root_block: 'h1',
                  placeholder: "Enter heading here.",
                  content_style: `
                      body {
                        font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
                        font-size: 14px;
                      }
                      h1 { font-size: 2rem; font-weight: 800; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h2 { font-size: 1.5rem; font-weight: 700; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h3 { font-size: 1.25rem; font-weight: 700; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h4 { font-size: 1.1rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h5 { font-size: 1rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h6 { font-size: 0.9rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                    `,
                  setup: (editor) => {
                    // ✅ Ensure every new input stays bold (for pasted text or new content)
                    editor.on("init", () => {
                      editor.execCommand("Bold", false, null);
                    });

                    editor.on("BeforeSetContent", (e) => {
                      // Wrap pasted/plain content in <strong> automatically
                      if (
                        e.content &&
                        !e.content.includes("<strong>") &&
                        !e.content.includes("<b>")
                      ) {
                        e.content = `<strong>${e.content}</strong>`;
                      }
                    });
                  },
                }}
              />
            </div>
          </div>
        );
      case "heading-text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="heading-content" className="required">
                Heading
              </Label>
              <TinyMCEEditor
                id="heading-content"
                tinymceScriptSrc="/tinymce/tinymce.min.js"
                value={String(block.content.heading || "")}
                onEditorChange={(newValue) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, heading: newValue },
                  })
                }
                init={{
                  license_key: "gpl",
                  height: 150,
                  max_height: 150,
                  menubar: false,
                  statusbar: false,
                  branding: false,
                  plugins: ["autolink", "lists"],
                  toolbar: "blocks fontfamily | italic underline | forecolor backcolor | bullist numlist",
                  block_formats: 'Heading 1=h1;Heading 2=h2;Heading 3=h3;Heading 4=h4;Heading 5=h5;Heading 6=h6',
                  forced_root_block: 'h1',
                  placeholder: "Enter heading here.",
                  content_style: `
                      body {
                        font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
                        font-size: 14px;
                      }
                      h1 { font-size: 2rem; font-weight: 800; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h2 { font-size: 1.5rem; font-weight: 700; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h3 { font-size: 1.25rem; font-weight: 700; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h4 { font-size: 1.1rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h5 { font-size: 1rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                      h6 { font-size: 0.9rem; font-weight: 600; margin-top: 0.5em; margin-bottom: 0.5em; }
                    `,
                  setup: (editor) => {
                    // ✅ Ensure every new input stays bold (for pasted text or new content)
                    editor.on("init", () => {
                      editor.execCommand("Bold", false, null);
                    });

                    editor.on("BeforeSetContent", (e) => {
                      // Wrap pasted/plain content in <strong> automatically
                      if (
                        e.content &&
                        !e.content.includes("<strong>") &&
                        !e.content.includes("<b>")
                      ) {
                        e.content = `<strong>${e.content}</strong>`;
                      }
                    });
                  },
                }}
              />
            </div>
            <div>
              <Label htmlFor="text-content" className="required">Text Content</Label>
              <div className="prose max-w-none">
                <TinyMCEEditor
                  id="text-content"
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
                  value={String(block.content.text || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, text: newValue },
                    })
                  }
                  init={{
                    license_key: "gpl",
                    height: 300,
                    max_height: 300,
                    menubar: false,
                    statusbar: false,
                    branding: false,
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
                AI Content Generation
              </h4>
              <RadioGroup
                value={aiUsageMode}
                onValueChange={(v: "enhanceText" | "generateTextAI") =>
                  setAiUsageMode(v)
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem aria-label="Enhance existing text" value="enhanceText" id="enhance-mode-ht" />
                  <Label htmlFor="enhance-mode-ht" className="text-label">
                    Enhance existing text
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    aria-label="Generate new text using AI"
                    value="generateTextAI"
                    id="generate-mode-ht"
                  />
                  <Label htmlFor="generate-mode-ht" className="text-label">
                    Generate new text using AI
                  </Label>
                </div>
              </RadioGroup>

              {aiUsageMode === "generateTextAI" && (
                <div className="space-y-2">
                  <Label htmlFor="ai-prompt-ht" className="text-label">
                    AI Prompt
                  </Label>
                  <span className="text-xs text-muted-foreground float-right">
                    {aiPrompt?.length || 0}/200
                  </span>
                  <Textarea
                    id="ai-prompt-ht"
                    placeholder='e.g. "Explain the theory of relativity in simple terms"'
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    rows={2}
                    maxLength={200}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tone-select-ht" className="text-label">
                    Tone
                  </Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger id="tone-select-ht">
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
                  <Label htmlFor="audience-select-ht" className="text-label">
                    Target Audience
                  </Label>
                  <Select value={audience} onValueChange={setAudience}>
                    <SelectTrigger id="audience-select-ht">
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
                <Label htmlFor="ai-instructions-ht" className="text-label">
                  Additional Instructions (optional)
                </Label>
                <Textarea
                  id="ai-instructions-ht"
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
                    ? !block.content?.text?.trim()
                    : !aiPrompt.trim())
                }
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading
                  ? "Processing..."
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
                    <TinyMCEEditor
                      tinymceScriptSrc="/tinymce/tinymce.min.js"
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        license_key: "gpl",
                        height: 300,
                        max_height: 400,
                        menubar: false,
                        toolbar: false,
                        statusbar: false,
                        branding: false,
                        readonly: true,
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
      case "quote":
      case "quote-large-text":
      case "quote-boxed":
        return (
          <div className="space-y-4">
            <div className="space-y-4 rounded-md border p-4">
              <Label className="font-semibold required">Author Image</Label>
              {renderImageEditor({
                field: "image",
                alt: block.content.image?.alt || "",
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
              <Label htmlFor="quote-author">Author</Label>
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
      case "two-column-text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="col1-text" className="text-label required">
                Column 1 Text
              </Label>
              <div className={cn("prose max-w-none rounded-md transition-all duration-200", focusedEditorId === "col1-text" && "ring-2 ring-primary ring-offset-2")}>
                <TinyMCEEditor
                  id="col1-text"
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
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
                    license_key: "gpl",
                    height: 250,
                    max_height: 250,
                    menubar: false,
                    statusbar: false,
                    branding: false,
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
                <TinyMCEEditor
                  id="col2-text"
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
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
                    license_key: "gpl",
                    height: 250,
                    max_height: 250,
                    menubar: false,
                    statusbar: false,
                    branding: false,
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
                  ? "Processing..."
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
                    <TinyMCEEditor
                      tinymceScriptSrc="/tinymce/tinymce.min.js"
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        license_key: "gpl",
                        height: 200,
                        max_height: 300,
                        menubar: false,
                        toolbar: false,
                        statusbar: false,
                        branding: false,
                        readonly: true,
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
      case "three-column-text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="col1-text-3" className="text-label required">
                Column 1 Text
              </Label>
              <div className={cn("prose max-w-none rounded-md transition-all duration-200", focusedEditorId === "col1-text-3" && "ring-2 ring-primary ring-offset-2")}>
                <TinyMCEEditor
                  id="col1-text-3"
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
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
                    license_key: "gpl",
                    height: 200,
                    max_height: 200,
                    menubar: false,
                    statusbar: false,
                    branding: false,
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
                <TinyMCEEditor
                  id="col2-text-3"
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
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
                    license_key: "gpl",
                    height: 200,
                    max_height: 200,
                    menubar: false,
                    statusbar: false,
                    branding: false,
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
                <TinyMCEEditor
                  id="col3-text-3"
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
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
                    license_key: "gpl",
                    height: 200,
                    max_height: 200,
                    menubar: false,
                    statusbar: false,
                    branding: false,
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
                  ? "Processing..."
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
                    <TinyMCEEditor
                      tinymceScriptSrc="/tinymce/tinymce.min.js"
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        license_key: "gpl",
                        height: 200,
                        max_height: 300,
                        menubar: false,
                        toolbar: false,
                        statusbar: false,
                        branding: false,
                        readonly: true,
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
                <TinyMCEEditor
                  id="summary-content"
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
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
                    license_key: "gpl",
                    height: 300,
                    min_height: 200,
                    menubar: false,
                    statusbar: false,
                    branding: false,
                    plugins: ["autolink", "lists"],
                    toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                    placeholder: "Enter summary content here...",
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
                  ? "Processing..."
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
                    <TinyMCEEditor
                      tinymceScriptSrc="/tinymce/tinymce.min.js"
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        license_key: "gpl",
                        height: 200,
                        max_height: 300,
                        menubar: false,
                        toolbar: false,
                        statusbar: false,
                        branding: false,
                        readonly: true,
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
      case "two-column-image":
      case "three-column-image":
      case "four-column-image":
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
      case "image-carousel":
        return (
          <ImageCarouselEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            showErrors={showErrors}
            renderImageEditor={renderImageEditor}
          />
        );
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
                <TinyMCEEditor
                  id="image-text-content"
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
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
                    license_key: "gpl",
                    height: 300,
                    max_height: 300,
                    menubar: false,
                    statusbar: false,
                    branding: false,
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
                  ? "Processing..."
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
                    <TinyMCEEditor
                      tinymceScriptSrc="/tinymce/tinymce.min.js"
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        license_key: "gpl",
                        height: 300,
                        max_height: 400,
                        menubar: false,
                        toolbar: false,
                        statusbar: false,
                        branding: false,
                        readonly: true,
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
      case "quiz":
        return (
          <QuizSettingEditor block={block} onBlockUpdate={onBlockUpdate} showErrors={showErrors} />
        );
      case "video":
        return (
          <div className="space-y-4 rounded-md border p-4">
            <Label className="font-semibold required">Video</Label>
            {renderVideoEditor({})}
          </div>
        );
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
                <TinyMCEEditor
                  id="video-text-content"
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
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
                    license_key: "gpl",
                    height: 300,
                    max_height: 300,
                    menubar: false,
                    statusbar: false,
                    branding: false,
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
                  ? "Processing..."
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
                    <TinyMCEEditor
                      tinymceScriptSrc="/tinymce/tinymce.min.js"
                      value={aiPreviewText}
                      disabled={true}
                      init={{
                        license_key: "gpl",
                        height: 300,
                        max_height: 400,
                        menubar: false,
                        toolbar: false,
                        statusbar: false,
                        branding: false,
                        readonly: true,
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
      case "flashcard":
        return <FlashcardEditor block={block} onBlockUpdate={onBlockUpdate} showErrors={showErrors} />;
      case "accordion":
        return <AccordionEditor block={block} onBlockUpdate={onBlockUpdate} showErrors={showErrors} />;
      case "tabs":
        return <TabEditor block={block} onBlockUpdate={onBlockUpdate} showErrors={showErrors} />;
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
      case "process":
        return (
          <ProcessEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
            showErrors={showErrors}
            onOpenImageLibrary={(subType) => {
              setImageLibraryTarget({ type: "process", subType: subType as any });
              setOpenImageLibrayModal(true);
            }}
          />
        );
      case "bar-chart":
      case "line-chart":
      case "pie-chart":
        return <ChartEditor block={block} onBlockUpdate={onBlockUpdate} showErrors={showErrors} />;
      case "list":
      case "bulleted-list":
      case "checkbox-list":
      case "number-list":
        return <ListEditor block={block} onBlockUpdate={onBlockUpdate} />;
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
      case "table":
        return (
          <TableBlockEditor
            block={block}
            onBlockUpdate={onBlockUpdate}
          />
        );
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
      default:
        return (
          <p className="text-sm text-muted-foreground text-center py-8">
            Select a block to see its properties.
          </p>
        );
    }
  };

  const Icon = block ? blockIcons[block.type] || Type : null;

  return (
    <div className="flex-1 rounded-md border bg-background p-4 overflow-auto">
      {block && Icon && (
        <div className="flex items-center gap-2 font-mono text-sm uppercase text-muted-foreground mb-4">
          <Icon className="h-3 w-3" />
          {block.type.replace(/-/g, " ")}
        </div>
      )}
      {block && renderEditor()}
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


