"use client";

import { useState, useRef, useEffect } from "react";
import { Lesson, Block, QuizQuestion, QuizQuestionType } from "@/types/course";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Wand2,
  PlusCircle,
  Type,
  Image as ImageIcon,
  Trash2,
  Library,
  CheckCircle2,
  HelpCircle,
  GripVertical
} from "lucide-react";

import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { generateAiText } from "@/store/feature/api/ai-text";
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
import { blockIcons } from "./sortableBlockItem";
import ImageLibrary from "@/app/(main)/courses/_components/ImageLibrary";
import { Separator } from "@radix-ui/react-separator";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import generateImageMetadata from "./generateImageMetaData";
import DragAndDropPairsEditor from "./dragAndDropQuiz";
import FlashcardEditor from "./FlashcardEditor";
import AccordionEditor from "./AccordionEditor";

export default function BlockEditor({
  lesson,
  block,
  onBlockUpdate,
  onLessonUpdate,
  onUploadingChange,
}: {
  lesson: Lesson;
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onLessonUpdate: (updatedLesson: Lesson) => void;
  onUploadingChange?: (isUploading: boolean) => void;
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
  const [showConflictDialog, setShowConflictDialog] = useState(false);
  const [audience, setAudience] = useState("");
  const [instructions, setInstructions] = useState("");
  const [imageLibraryTarget, setImageLibraryTarget] = useState<
    | { type: "root" }
    | { type: "images"; index: number }
    | { type: "nestedImage" }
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
  };

  const [aiColumnStates, setAiColumnStates] = useState<
    Record<string, AiColumnState>
  >({});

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
      }
    );
  };

  // Keep a ref to the latest block to avoid async state clobbering (e.g., during uploads)
  const latestBlockRef = useRef<Block>(block);
  useEffect(() => {
    latestBlockRef.current = block;
  }, [block]);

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
    } else if (imageLibraryTarget.type === "nestedImage") {
      contentClone.image = { ...(contentClone.image || {}) };
      applyUrlAndId(contentClone.image);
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
    modeOverride?: "enhanceText" | "generateTextAI"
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

    if (!isTextEmpty && !isPromptEmpty && !modeOverride) {
      setShowConflictDialog(true);
      return;
    }

    let effectiveMode: "enhanceText" | "generateTextAI" = resolvedMode;
    if (isTextEmpty) effectiveMode = "generateTextAI";
    if (isPromptEmpty) effectiveMode = "enhanceText";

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

      toast({
        title: "AI Preview Ready",
        description: `Your text has been ${effectiveMode === "generateTextAI" ? "generated" : "improved"
          }. Review and accept the changes.`,
      });
    } catch (error) {
      console.error("AI text enhancement failed:", error);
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
    targetField: "text" | "column1" | "column2" | "column3" = "text"
  ) => {
    if (!aiPrompt) {
      toast({
        variant: "destructive",
        title: "Prompt is required",
        description: "Please enter a prompt for the AI.",
      });
      return;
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

  const handleGenerateColumns = async (numColumns: 2 | 3) => {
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

  const handleSuggestQuiz = async () => {
    if (block.type !== "quiz") return;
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

  const handleGenerateSummary = async () => {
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
      if (!isUploadingImage) onUploadingChange?.(false);
    }
  };

  const handleGenerateAiImage = async (
    field: "image" | number | undefined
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

    updateAiState(field, {
      isGenerating: true,
      generatedImages: [],
      selectedImage: null,
    });

    try {
      const urls = await generateImage({
        prompt: state.prompt,
        n: 4,
        size: state.size,
      });
      updateAiState(field, { generatedImages: urls });
    } catch (error) {
      let errorMessage = "Failed to generate images. Please try again.";

      if (error instanceof Error) {
        try {
          const errorData = JSON.parse(error.message);
          errorMessage = errorData.message || error.message;

          if (Array.isArray(errorData.errors) && errorData.errors.length > 0) {
            const details = errorData.errors
              .map((e: any) => e.error)
              .join(", ");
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



  const handleSaveAiImage = async (field: "image" | number | undefined) => {
    const state = getAiState(field);
    if (!state.selectedImage) return;

    updateAiState(field, { isSaving: true });
    onUploadingChange?.(true);

    try {
      const metadata = await generateImageMetadata(state.prompt);

      const uploaded = await saveAiGeneratedImage(
        state.selectedImage,
        state.prompt,
        {
          altText: metadata.altText,
          description: metadata.description,
          tag: metadata.tags,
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
    field?: "image" | number;
    alt: string;
    onAltChange: (val: string) => void;
  }) => {
    // Get the current image URL based on the field type
    let currentImageUrl = "";
    if (opts.field === "image") {
      currentImageUrl = block.content.image?.url || "";
    } else if (typeof opts.field === "number") {
      currentImageUrl = block.content.images?.[opts.field]?.url || "";
    } else {
      currentImageUrl = block.content?.url || "";
    }

    const state = getAiState(opts.field);

    return (
      <div className="space-y-4">
        {/* Image Preview */}
        {currentImageUrl && (
          <div className="space-y-2">
            <Label>Current Image</Label>
            <div className="relative w-full aspect-video rounded-md overflow-hidden border bg-muted">
              <img
                src={currentImageUrl}
                alt={opts.alt || "Preview"}
                className="w-full h-full object-contain"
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
              <Label>Prompt</Label>
              <Textarea
                placeholder="Describe the image..."
                value={state.prompt}
                onChange={(e) =>
                  updateAiState(opts.field, { prompt: e.target.value })
                }
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label>Dimension</Label>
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
                  <SelectItem value="256x256">256x256</SelectItem>
                  <SelectItem value="512x512">512x512</SelectItem>
                  <SelectItem value="1024x1024">1024x1024</SelectItem>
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
              <div className="grid grid-cols-4 gap-2 mt-2">
                {state.generatedImages.map((url, idx) => (
                  <div
                    key={idx}
                    className={`relative aspect-square cursor-pointer rounded-md overflow-hidden border-2 transition-all hover:opacity-90 ${state.selectedImage === url
                      ? "border-primary ring-2 ring-primary ring-offset-2"
                      : "border-transparent hover:border-muted-foreground/50"
                      }`}
                    onClick={() =>
                      updateAiState(opts.field, { selectedImage: url })
                    }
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
          <Label>Alt Text</Label>
          <Input
            value={opts.alt}
            onChange={(e) => opts.onAltChange(e.target.value)}
            placeholder="Descriptive text for the image"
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
            <Label>Current Video</Label>
            <div className="relative w-full aspect-video rounded-md overflow-hidden border bg-muted">
              <video
                src={currentVideoUrl}
                controls
                className="w-full h-full object-contain"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        )}

        <Tabs defaultValue="upload">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload">Library</TabsTrigger>
            <TabsTrigger value="generate">Generate Video</TabsTrigger>
          </TabsList>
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
              <Label>Description</Label>
              <Textarea
                placeholder="Describe the video you want to generate..."
                rows={3}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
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
            <Label htmlFor="title-content">Title</Label>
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
              <Label>Text Content</Label>
              <div className="prose max-w-none">
                <TinyMCEEditor
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
                  value={String(block.content || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({ ...block, content: newValue })
                  }
                  init={{
                    license_key: "gpl",
                    height: 300,
                    max_height: 300,
                    menubar: false,
                    statusbar: false,
                    branding: false,
                    plugins: ["autolink", "lists"],
                    toolbar: "bold italic underline | bullist numlist",
                    placeholder: "New text block. Edit this content.",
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
                  <RadioGroupItem value="enhanceText" id="enhance-mode" />
                  <Label htmlFor="enhance-mode">Enhance existing text</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="generateTextAI" id="generate-mode" />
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
                    placeholder='e.g., "Explain the theory of relativity in simple terms"'
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    rows={2}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tone-select">Tone</Label>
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
                  placeholder='e.g., "Use bullet points and keep it concise"'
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
                  <h4 className="text-sm font-semibold">AI Preview</h4>
                  <div
                    className="rounded-md border bg-background p-4 min-h-[200px] max-h-[400px] overflow-auto prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{
                      __html:
                        typeof DOMPurify !== "undefined"
                          ? DOMPurify.sanitize(aiPreviewText, {
                            ALLOWED_TAGS: [
                              "p",
                              "br",
                              "strong",
                              "b",
                              "em",
                              "i",
                              "u",
                              "ul",
                              "ol",
                              "li",
                              "h1",
                              "h2",
                              "h3",
                              "h4",
                              "h5",
                              "h6",
                            ],
                            ALLOWED_ATTR: [],
                          })
                          : aiPreviewText,
                    }}
                  />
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

              <AlertDialog
                open={showConflictDialog}
                onOpenChange={setShowConflictDialog}
              >
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      How would you like to use AI?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      You have provided both existing text and an AI prompt.
                      Please choose which action you'd like to perform.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowConflictDialog(false);
                        handleTextEnhancement("enhanceText");
                      }}
                    >
                      Enhance Existing Text
                    </Button>
                    <Button
                      variant={"secondary"}
                      onClick={() => {
                        setShowConflictDialog(false);
                        handleTextEnhancement("generateTextAI");
                      }}
                    >
                      Generate New Text
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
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
                  placeholder='e.g., "Explain the theory of relativity in simple terms"'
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
                  placeholder="e.g., 100"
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
      case "heading-only":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="heading-content" className="required">
                Heading
              </Label>
              <TinyMCEEditor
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
                  toolbar: "italic underline | bullist numlist",
                  placeholder: "Enter heading here.",
                  content_style: `
                      body {
                        font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
                        font-size: 14px;
                        font-weight: bold; /* ✅ All text appears bold */
                      }
                      strong, b {
                        font-weight: bold !important;
                      }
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
                  toolbar: "italic underline | bullist numlist",
                  placeholder: "Enter heading here.",
                  content_style: `
                      body {
                        font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
                        font-size: 14px;
                        font-weight: bold; /* ✅ All text appears bold */
                      }
                      strong, b {
                        font-weight: bold !important;
                      }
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
              <Label htmlFor="text-content">Text Content</Label>
              <div className="prose max-w-none">
                <TinyMCEEditor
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
                    toolbar: "bold italic underline | bullist numlist",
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
                  <RadioGroupItem value="enhanceText" id="enhance-mode-ht" />
                  <Label htmlFor="enhance-mode-ht" className="text-label">
                    Enhance existing text
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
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
                    placeholder='e.g., "Explain the theory of relativity in simple terms"'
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
                  placeholder='e.g., "Use bullet points and keep it concise"'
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
                  <h4 className="text-sm font-semibold">AI Preview</h4>
                  <div
                    className="rounded-md border bg-background p-4 min-h-[200px] max-h-[400px] overflow-auto prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{
                      __html:
                        typeof DOMPurify !== "undefined"
                          ? DOMPurify.sanitize(aiPreviewText, {
                            ALLOWED_TAGS: [
                              "p",
                              "br",
                              "strong",
                              "b",
                              "em",
                              "i",
                              "u",
                              "ul",
                              "ol",
                              "li",
                              "h1",
                              "h2",
                              "h3",
                              "h4",
                              "h5",
                              "h6",
                            ],
                            ALLOWED_ATTR: [],
                          })
                          : aiPreviewText,
                    }}
                  />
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
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="quote-text">Quote Text</Label>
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
      case "quote-large-text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="quote-large-text">Quote Large Text</Label>
              <Textarea
                id="quote-large-text"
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
      case "quote-boxed":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="quote-boxed">Quote Boxed</Label>
              <Textarea
                id="quote-boxed"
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
      case "two-column-text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="col1-text" className="text-label">
                Column 1 Text
              </Label>
              <div className="prose max-w-none">
                <TinyMCEEditor
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
                  value={String(block.content.column1 || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, column1: newValue },
                    })
                  }
                  init={{
                    license_key: "gpl",
                    height: 250,
                    max_height: 250,
                    menubar: false,
                    statusbar: false,
                    branding: false,
                    plugins: ["autolink", "lists"],
                    toolbar: "bold italic underline | bullist numlist",
                    placeholder: "Enter column 1 content here.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="col2-text" className="text-label">
                Column 2 Text
              </Label>
              <div className="prose max-w-none">
                <TinyMCEEditor
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
                  value={String(block.content.column2 || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, column2: newValue },
                    })
                  }
                  init={{
                    license_key: "gpl",
                    height: 250,
                    max_height: 250,
                    menubar: false,
                    statusbar: false,
                    branding: false,
                    plugins: ["autolink", "lists"],
                    toolbar: "bold italic underline | bullist numlist",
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
                  <RadioGroupItem value="enhanceText" id="enhance-mode-2col" />
                  <Label htmlFor="enhance-mode-2col" className="text-label">
                    Enhance existing text
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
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
                      ? 'e.g., "Compare TCP and UDP for networking"'
                      : 'e.g., "Make the tone more professional and add examples"'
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
                  placeholder='e.g., "Use bullet points in both columns"'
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
                  <h4 className="text-sm font-semibold">AI Preview</h4>
                  <div className="rounded-md border bg-background p-4 min-h-[100px] max-h-[300px] overflow-auto whitespace-pre-wrap text-sm italic text-muted-foreground">
                    {aiPreviewText}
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
              <Label htmlFor="col1-text-3" className="text-label">
                Column 1 Text
              </Label>
              <div className="prose max-w-none">
                <TinyMCEEditor
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
                  value={String(block.content.column1 || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, column1: newValue },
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
                    toolbar: "bold italic underline | bullist numlist",
                    placeholder: "Enter column 1 content here.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="col2-text-3" className="text-label">
                Column 2 Text
              </Label>
              <div className="prose max-w-none">
                <TinyMCEEditor
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
                  value={String(block.content.column2 || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, column2: newValue },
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
                    toolbar: "bold italic underline | bullist numlist",
                    placeholder: "Enter column 2 content here.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="col3-text-3" className="text-label">
                Column 3 Text
              </Label>
              <div className="prose max-w-none">
                <TinyMCEEditor
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
                  value={String(block.content.column3 || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { ...block.content, column3: newValue },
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
                    toolbar: "bold italic underline | bullist numlist",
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
                  <RadioGroupItem value="enhanceText" id="enhance-mode-3col" />
                  <Label htmlFor="enhance-mode-3col" className="text-label">
                    Enhance existing text
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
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
                      ? 'e.g., "Outline intro, body, conclusion for cloud security"'
                      : 'e.g., "Make all columns more concise"'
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
                  placeholder='e.g., "Add relevant emojis to each column"'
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
                  <h4 className="text-sm font-semibold">AI Preview</h4>
                  <div className="rounded-md border bg-background p-4 min-h-[100px] max-h-[300px] overflow-auto whitespace-pre-wrap text-sm italic text-muted-foreground">
                    {aiPreviewText}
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
                <Label htmlFor="summary-content" className="text-label">
                  Summary
                </Label>
                &nbsp;
                <span className="text-xs text-muted-foreground">(Max 500)</span>
              </div>
              <div className="prose max-w-none">
                <TinyMCEEditor
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
                  value={String(block.content.summary || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({
                      ...block,
                      content: { summary: newValue },
                    })
                  }
                  init={{
                    license_key: "gpl",
                    height: 300,
                    min_height: 200,
                    menubar: false,
                    statusbar: false,
                    branding: false,
                    plugins: ["autolink", "lists"],
                    toolbar: "bold italic underline | bullist numlist",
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
                  <RadioGroupItem value="enhanceText" id="enhance-mode-sum" />
                  <Label htmlFor="enhance-mode-sum" className="text-label">
                    Enhance existing text
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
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
                    placeholder='e.g., "Summarize the key takeaways for executives"'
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
                  placeholder='e.g., "Use bullet points for the summary"'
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
                  <h4 className="text-sm font-semibold">AI Preview</h4>
                  <div
                    className="rounded-md border bg-background p-4 min-h-[100px] max-h-[300px] overflow-auto prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{
                      __html:
                        typeof DOMPurify !== "undefined"
                          ? DOMPurify.sanitize(aiPreviewText)
                          : aiPreviewText,
                    }}
                  />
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
        return renderImageEditor({
          alt: block.content.alt,
          onAltChange: (val) =>
            onBlockUpdate({
              ...block,
              content: { ...block.content, alt: val },
            }),
        });
      case "two-column-image":
      case "three-column-image":
        return (
          <div className="space-y-6">
            {block.content.images.map(
              (img: { url: string; alt: string }, index: number) => (
                <div key={index} className="space-y-4 rounded-md border p-4">
                  <Label className="font-semibold">Image {index + 1}</Label>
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
      case "image-text-bottom":
      case "text-image-bottom":
      case "image-text-right":
      case "text-image-left":
        return (
          <div className="space-y-6">
            <div className="space-y-4 rounded-md border p-4">
              <Label className="font-semibold">Image</Label>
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
              <Label className="font-semibold">Text</Label>
              <TinyMCEEditor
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
                  toolbar: "bold italic underline | bullist numlist",
                  placeholder: "Enter text content here.",
                  content_style:
                    'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                }}
              />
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
                  <RadioGroupItem value="enhanceText" id="enhance-mode-img-text" />
                  <Label htmlFor="enhance-mode-img-text">Enhance existing text</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="generateTextAI" id="generate-mode-img-text" />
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
                    placeholder='e.g., "Explain the theory of relativity in simple terms"'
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
                  placeholder='e.g., "Use bullet points and keep it concise"'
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
                  <h4 className="text-sm font-semibold">AI Preview</h4>
                  <div
                    className="rounded-md border bg-background p-4 min-h-[200px] max-h-[400px] overflow-auto prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{
                      __html:
                        typeof DOMPurify !== "undefined"
                          ? DOMPurify.sanitize(aiPreviewText, {
                            ALLOWED_TAGS: [
                              "p",
                              "br",
                              "strong",
                              "b",
                              "em",
                              "i",
                              "u",
                              "ul",
                              "ol",
                              "li",
                              "h1",
                              "h2",
                              "h3",
                              "h4",
                              "h5",
                              "h6",
                            ],
                            ALLOWED_ATTR: [],
                          })
                          : aiPreviewText,
                    }}
                  />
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

              <AlertDialog
                open={showConflictDialog}
                onOpenChange={setShowConflictDialog}
              >
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      How would you like to use AI?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      You have provided both existing text and an AI prompt.
                      Please choose which action you'd like to perform.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowConflictDialog(false);
                        handleTextEnhancement("enhanceText");
                      }}
                    >
                      Enhance Existing Text
                    </Button>
                    <Button
                      variant={"secondary"}
                      onClick={() => {
                        setShowConflictDialog(false);
                        handleTextEnhancement("generateTextAI");
                      }}
                    >
                      Generate New Text
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        );
      case "quiz":
        const quizContent: QuizQuestion[] = Array.isArray(block.content)
          ? block.content.map((q: any) => ({
            id: q.id || `q${Date.now() + Math.random()}`,
            quizType: q.quizType || "single-choice",
            question: q.question || "",
            options: q.options || [
              "Option 1",
              "Option 2",
              "Option 3",
              "Option 4",
            ],
            answer: q.answer ?? q.correctAnswer ?? "Option 1",
            targetItems: q.targetItems || [],
            draggableItems: q.draggableItems || [],
            answerMappings: q.answerMappings || [],
          }))
          : [];
        const handleQuestionChange = (
          qIndex: number,
          field: keyof QuizQuestion,
          value: any
        ) => {
          const updatedContent = [...quizContent];
          const oldQuestion = updatedContent[qIndex];

          // Create a new question object with the changed field
          const newQuestion: QuizQuestion = { ...oldQuestion, [field]: value };

          // If quizType is changed, reset related fields
          if (field === "quizType") {
            switch (value as QuizQuestionType) {
              case "single-choice":
                newQuestion.options =
                  oldQuestion.options && oldQuestion.options.length > 0
                    ? oldQuestion.options
                    : ["Option 1", "Option 2", "Option 3", "Option 4"];
                // Default to first option to avoid invalid answers from other types
                newQuestion.options && newQuestion.options.length > 0
                  ? newQuestion.answer = newQuestion.options[0]
                  : newQuestion.answer = "";
                break;
              case "multiple-choice":
                newQuestion.options =
                  oldQuestion.options && oldQuestion.options.length > 0
                    ? oldQuestion.options
                    : ["Option 1", "Option 2", "Option 3", "Option 4"];
                // Reset to empty for multiple choice
                newQuestion.answer = [];
                break;
              case "true-false":
                newQuestion.options = ["True", "False"];
                newQuestion.answer = "True";
                break;
              case "fill-in-the-blanks":
                delete newQuestion.options;
                newQuestion.answer = "";
                break;
              case "drag-and-drop":
                newQuestion.targetItems = [{ id: `target-${Date.now()}-${Math.random()}`, label: "Item 1" }, { id: `target-${Date.now()}-${Math.random()}`, label: "Item 2" }];
                newQuestion.draggableItems = [{ id: `item-${Date.now()}-${Math.random()}`, label: "Choice 1" }, { id: `item-${Date.now()}-${Math.random()}`, label: "Choice 2" }];
                newQuestion.answerMappings = [];
                break;
            }
          }
          updatedContent[qIndex] = newQuestion;
          onBlockUpdate({ ...block, content: updatedContent });
        };

        const handleOptionChange = (
          qIndex: number,
          optIndex: number,
          value: string
        ) => {
          const updatedContent = [...quizContent];
          const newOptions = [...updatedContent[qIndex].options!];
          newOptions[optIndex] = value;
          handleQuestionChange(qIndex, "options", newOptions);
        };

        const handleAnswerChange = (
          qIndex: number,
          answer: string | string[]
        ) => {
          handleQuestionChange(qIndex, "answer", answer);
        };

        const handleMultiChoiceAnswerChange = (
          qIndex: number,
          option: string,
          isChecked: boolean
        ) => {
          const currentOptions = quizContent[qIndex].options || [];
          const oldAnswers =
            (quizContent[qIndex].answer as string[] | undefined) || [];

          // Filter out any answers that are no longer valid options
          const validOldAnswers = oldAnswers.filter(a => currentOptions.includes(a));

          let newAnswers: string[];
          if (isChecked) {
            newAnswers = [...validOldAnswers, option];
          } else {
            newAnswers = validOldAnswers.filter((a) => a !== option);
          }
          handleAnswerChange(qIndex, newAnswers);
        };

        const handleAddQuestion = () => {
          const newQuestion: QuizQuestion = {
            id: `q${Date.now()}`,
            quizType: "single-choice",
            question: "New Question",
            options: ["Option 1", "Option 2", "Option 3", "Option 4"],
            answer: "Option 1",
          };
          onBlockUpdate({ ...block, content: [...quizContent, newQuestion] });
        };

        const handleRemoveQuestion = (qIndex: number) => {
          const updatedContent = quizContent.filter(
            (_, index) => index !== qIndex
          );
          onBlockUpdate({ ...block, content: updatedContent });
        };

        return (
          <div className="space-y-4">
            {quizContent.map((question, qIndex) => (
              <div
                key={question.id || qIndex}
                className="space-y-4 rounded-md border p-4 relative"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:text-destructive"
                  onClick={() => handleRemoveQuestion(qIndex)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor={`quiz-question-${qIndex}`}>
                      Question {qIndex + 1}
                    </Label>
                    <Textarea
                      id={`quiz-question-${qIndex}`}
                      value={question.question}
                      onChange={(e) =>
                        handleQuestionChange(qIndex, "question", e.target.value)
                      }
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Question Type</Label>
                    <Select
                      value={question.quizType || "single-choice"}
                      onValueChange={(value: QuizQuestionType) =>
                        handleQuestionChange(qIndex, "quizType", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single-choice">
                          Single Choice
                        </SelectItem>
                        <SelectItem value="multiple-choice">
                          Multiple Choice
                        </SelectItem>
                        <SelectItem value="true-false">True/False</SelectItem>
                        <SelectItem value="fill-in-the-blanks">
                          Fill in the Blanks
                        </SelectItem>
                        <SelectItem value="drag-and-drop">Drag and Drop</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {(question.quizType === "single-choice" ||
                  question.quizType === "multiple-choice") &&
                  question?.options && (
                    <div className="space-y-2">
                      <Label>Options</Label>
                      {question?.options.map((option, index) => (
                        <Textarea
                          key={index}
                          value={option}
                          onChange={(e) =>
                            handleOptionChange(qIndex, index, e.target.value)
                          }
                          className="mb-2"
                          placeholder={`Option ${index + 1}`}
                          rows={1}
                        />
                      ))}
                    </div>
                  )}
                {question.quizType === "drag-and-drop" && (
                  <div className="space-y-4">
                    <Label>Choices and Matches</Label>
                    <div className="space-y-3">
                      {(() => {
                        const targets = question.targetItems || [];
                        const draggables = question.draggableItems || [];

                        return (
                          <DragAndDropPairsEditor
                            targets={targets}
                            draggables={draggables}
                            onChange={(newTargets, newDraggables) => {
                              const updatedQuestions = [...quizContent];
                              const currentTargetIds = new Set(newTargets.map(t => t.id));
                              const currentDraggableIds = new Set(newDraggables.map(d => d.id));
                              const currentMappings = question.answerMappings || [];
                              const cleanMappings = currentMappings.filter(
                                m => currentTargetIds.has(m.targetId) && currentDraggableIds.has(m.itemId)
                              );

                              updatedQuestions[qIndex] = {
                                ...updatedQuestions[qIndex],
                                targetItems: newTargets,
                                draggableItems: newDraggables,
                                answerMappings: cleanMappings
                              };
                              onBlockUpdate({ ...block, content: updatedQuestions });
                            }}
                          />
                        );
                      })()}
                    </div>
                  </div>)}
                <div className="space-y-2">
                  <Label>Correct Answer</Label>
                  {question.quizType === "single-choice" &&
                    question?.options && (
                      <Select
                        value={question.answer as string}
                        onValueChange={(value) =>
                          handleAnswerChange(qIndex, value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select correct answer" />
                        </SelectTrigger>
                        {/* <SelectContent>
                            {question?.options.map((option, index) => (
                              <SelectItem key={index} value={option}>
                                {option || `Option ${index + 1}`}
                              </SelectItem>
                            ))}
                          </SelectContent> */}
                        <SelectContent>
                          {question.options
                            .filter((option) => option.trim() !== "")
                            .map((option, index) => (
                              <SelectItem key={index} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    )}
                  {question.quizType === "multiple-choice" &&
                    question.options && (
                      <div className="space-y-2 rounded-md border p-4">
                        {question.options.map((option, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Checkbox
                              id={`q-${qIndex}-opt-${index}`}
                              checked={(question.answer as string[])?.includes(
                                option
                              )}
                              onCheckedChange={(checked) =>
                                handleMultiChoiceAnswerChange(
                                  qIndex,
                                  option,
                                  !!checked
                                )
                              }
                            />
                            <Label
                              htmlFor={`q-${qIndex}-opt-${index}`}
                              className="font-normal"
                            >
                              {option}
                            </Label>
                          </div>
                        ))}
                      </div>
                    )}
                  {question.quizType === "true-false" && (
                    <Select
                      value={question.answer as string}
                      onValueChange={(value) =>
                        handleAnswerChange(qIndex, value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select correct answer" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="True">True</SelectItem>
                        <SelectItem value="False">False</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                  {question.quizType === "fill-in-the-blanks" && (
                    <Textarea
                      value={question.answer as string}
                      onChange={(e) =>
                        handleAnswerChange(qIndex, e.target.value)
                      }
                      placeholder="Enter the correct word or phrase"
                      rows={1}
                    />
                  )}
                  {question.quizType === "drag-and-drop" && (
                    <div className="space-y-6 border-t">
                      <p className="text-sm text-muted-foreground">Map each Choice (Left) to its correct Target (Right).</p>
                      <div className="space-y-3">
                        {question.draggableItems?.map((draggable) => (
                          <div key={draggable.id} className="flex gap-4 items-center">
                            <div className="w-1/3 flex items-center justify-start">
                              <span className="font-medium text-sm truncate" title={draggable.label}>{draggable.label || "Empty Choice"}</span>
                              <span className="mx-2">→</span>
                            </div>
                            <div className="flex-1">
                              <Select
                                value={question.answerMappings?.find(m => m.itemId === draggable.id)?.targetId || ""}
                                onValueChange={(val) => {
                                  const currentMappings = question.answerMappings || [];
                                  const otherMappings = currentMappings.filter(m => m.itemId !== draggable.id);
                                  const newMappings = [...otherMappings, { targetId: val, itemId: draggable.id }];

                                  const updatedQuestions = [...quizContent];
                                  updatedQuestions[qIndex] = {
                                    ...updatedQuestions[qIndex],
                                    answerMappings: newMappings
                                  };
                                  onBlockUpdate({ ...block, content: updatedQuestions });
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select correct match" />
                                </SelectTrigger>
                                <SelectContent>
                                  {question.targetItems?.map(t => (
                                    <SelectItem key={t.id} value={t.id}>
                                      {t.label || "Empty Target"}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            <div className="flex items-center gap-2 mt-4">
              <Button size="sm" variant="outline" onClick={handleAddQuestion}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Question
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleSuggestQuiz}
                disabled
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading ? "Suggesting..." : "Suggest a Quiz with AI"}
              </Button>
            </div>
          </div>
        );
      case "video":
        return renderVideoEditor({});
      case "two-column-video":
      case "three-column-video":
        return (
          <div className="space-y-6">
            {block.content.videos.map((vid: { url: string }, index: number) => (
              <div key={index} className="space-y-4 rounded-md border p-4">
                <Label className="font-semibold">Video {index + 1}</Label>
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
              <Label className="font-semibold">Video</Label>
              {renderVideoEditor({
                field: "video",
              })}
            </div>
            <div className="space-y-4 rounded-md border p-4">
              <Label className="font-semibold">Text</Label>
              <TinyMCEEditor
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
                  toolbar: "bold italic underline | bullist numlist",
                  placeholder: "Enter text content here.",
                  content_style:
                    'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                }}
              />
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
                  <RadioGroupItem value="enhanceText" id="enhance-mode-vid-text" />
                  <Label htmlFor="enhance-mode-vid-text">Enhance existing text</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="generateTextAI" id="generate-mode-vid-text" />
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
                    placeholder='e.g., "Explain the theory of relativity in simple terms"'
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
                  placeholder='e.g., "Use bullet points and keep it concise"'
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
                  <h4 className="text-sm font-semibold">AI Preview</h4>
                  <div
                    className="rounded-md border bg-background p-4 min-h-[200px] max-h-[400px] overflow-auto prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{
                      __html:
                        typeof DOMPurify !== "undefined"
                          ? DOMPurify.sanitize(aiPreviewText, {
                            ALLOWED_TAGS: [
                              "p",
                              "br",
                              "strong",
                              "b",
                              "em",
                              "i",
                              "u",
                              "ul",
                              "ol",
                              "li",
                              "h1",
                              "h2",
                              "h3",
                              "h4",
                              "h5",
                              "h6",
                            ],
                            ALLOWED_ATTR: [],
                          })
                          : aiPreviewText,
                    }}
                  />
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

              <AlertDialog
                open={showConflictDialog}
                onOpenChange={setShowConflictDialog}
              >
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      How would you like to use AI?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      You have provided both existing text and an AI prompt.
                      Please choose which action you'd like to perform.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowConflictDialog(false);
                        handleTextEnhancement("enhanceText");
                      }}
                    >
                      Enhance Existing Text
                    </Button>
                    <Button
                      variant={"secondary"}
                      onClick={() => {
                        setShowConflictDialog(false);
                        handleTextEnhancement("generateTextAI");
                      }}
                    >
                      Generate New Text
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        );
      case "flashcard":
        return <FlashcardEditor block={block} onBlockUpdate={onBlockUpdate} />;
      case "accordion":
        return <AccordionEditor block={block} onBlockUpdate={onBlockUpdate} />;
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
    </div>
  );
}


