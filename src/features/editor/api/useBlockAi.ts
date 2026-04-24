import { useState, useRef, useEffect } from "react";
import { generateAiText } from "@/features/ai/api/ai-text.api";
import { getLowCreditStatus } from "@/features/billing/api/usage.api";
import { useToast } from "@/hooks/use-toast";
import DOMPurify from "dompurify";
import { Block } from "@/types/course";

export type AiUsageMode = "enhanceText" | "generateTextAI";

interface UseBlockAiOptions {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
}

export const useBlockAi = ({ block, onBlockUpdate }: UseBlockAiOptions) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [wordCount, setWordCount] = useState<number | undefined>(100);
  const [aiUsageMode, setAiUsageMode] = useState<AiUsageMode>("enhanceText");
  const [tone, setTone] = useState("");
  const [audience, setAudience] = useState("");
  const [instructions, setInstructions] = useState("");
  const [aiPreviewText, setAiPreviewText] = useState<string | null>(null);
  const [aiStatusMessage, setAiStatusMessage] = useState("");
  const [lowCreditState, setLowCreditState] = useState<{
    isOpen: boolean;
    type: "warn" | "block";
    balance: number;
  }>({ isOpen: false, type: "warn", balance: 0 });

  const aiPreviewRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (aiPreviewText !== null && aiPreviewRef.current) {
      aiPreviewRef.current.focus();
    }
  }, [aiPreviewText]);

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

  const handleTextEnhancement = async (
    modeOverride?: AiUsageMode,
    skipCheck?: boolean
  ) => {
    const currentText =
      block.type === "text"
        ? block.content
        : block.type === "summary"
          ? block.content.summary
          : block.content.text;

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
    let effectiveMode: AiUsageMode = resolvedMode;
    if (isTextEmpty) effectiveMode = "generateTextAI";
    if (isPromptEmpty) effectiveMode = "enhanceText";

    if (!skipCheck) {
      try {
        const status = await getLowCreditStatus("TEXT_ENHANCEMENT");
        if (status && status.status === "BLOCK") {
          setLowCreditState({ isOpen: true, type: "block", balance: status.currentBalance });
          return;
        }
        if (status && status.status === "WARN") {
          setLowCreditState({ isOpen: true, type: "warn", balance: status.currentBalance });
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
        aiTextMode: effectiveMode,
      };

      const result = await generateAiText(payload as any);
      setAiPreviewText(result.text || "");
      setAiStatusMessage(`AI preview is ready for ${effectiveMode === "generateTextAI" ? "generated" : "improved"} text.`);
      
      toast({
        title: "AI Preview Ready",
        description: `Your text has been ${effectiveMode === "generateTextAI" ? "generated" : "improved"}. Review and accept the changes.`,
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

    const safeHtml = typeof DOMPurify !== "undefined"
      ? DOMPurify.sanitize(aiPreviewText)
      : aiPreviewText;

    let updatedBlock: Block;
    if (block.type === "text") {
      updatedBlock = { ...block, content: safeHtml } as Block;
    } else if (block.type === "heading-text") {
      updatedBlock = {
        ...block,
        content: { ...(block.content || {}), text: safeHtml },
      } as Block;
    } else if (block.type === "summary") {
      updatedBlock = {
        ...block,
        content: { ...(block.content || {}), summary: safeHtml },
      } as Block;
    } else if (block.type === "two-column-text" || block.type === "three-column-text") {
      // Logic to extract [[[COLUMN1]]], [[[COLUMN2]]], etc.
      const hasMarkers = safeHtml.includes("[[[COLUMN1]]]");
      if (hasMarkers) {
        const col1 = safeHtml.split("[[[COLUMN1]]]")[1]?.split("[[[COLUMN2]]]")[0]?.trim();
        const col2 = safeHtml.split("[[[COLUMN2]]]")[1]?.split("[[[COLUMN3]]]")[0]?.trim();
        const col3 = block.type === "three-column-text"
          ? safeHtml.split("[[[COLUMN3]]]")[1]?.trim()
          : undefined;

        updatedBlock = {
          ...block,
          content: {
            ...block.content,
            column1: col1 || block.content.column1,
            column2: col2 || block.content.column2,
            ...(col3 ? { column3: col3 } : {}),
          },
        } as Block;
      } else {
        // Fallback: put everything in the first empty column or column1
        const targetCol = !block.content.column1 ? "column1" : !block.content.column2 ? "column2" : "column1";
        updatedBlock = {
          ...block,
          content: { ...block.content, [targetCol]: safeHtml },
        } as Block;
      }
    } else {
      if (typeof block.content === "object" && block.content !== null) {
        updatedBlock = {
          ...block,
          content: { ...(block.content as any), text: safeHtml },
        } as Block;
      } else {
        updatedBlock = { ...block, content: safeHtml } as Block;
      }
    }

    onBlockUpdate(updatedBlock);
    setAiPreviewText(null);
    setAiPrompt("");
  };

  const handleGenerateText = async (
    targetField: string = "text",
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
        const status = await getLowCreditStatus("TEXT_ENHANCEMENT");
        if (status && status.status === "BLOCK") {
          setLowCreditState({ isOpen: true, type: "block", balance: status.currentBalance });
          return;
        }
      } catch (error) {
        console.error("Failed to check credit status", error);
      }
    }

    setIsLoading(true);
    try {
      const result = await generateAiText({
        prompt: aiPrompt,
        wordCount: wordCount,
        context: aiPrompt,
        aiTextMode: aiUsageMode === "generateTextAI" ? "generateTextAI" : "enhanceText",
        tone: tone || undefined,
        audience: audience || undefined,
        instructions: instructions || undefined,
      });

      const textOut = htmlToPlainText(result.text);
      let newContent = typeof block.content === 'string' ? textOut : { ...block.content };
      
      if (typeof newContent === 'object') {
        newContent[targetField] = textOut;
      }

      onBlockUpdate({ ...block, content: newContent });
    } catch (error) {
      console.error("AI text generation failed:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to generate text.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    state: {
      isLoading,
      aiPrompt,
      wordCount,
      aiUsageMode,
      tone,
      audience,
      instructions,
      aiPreviewText,
      aiStatusMessage,
      lowCreditState,
    },
    actions: {
      setIsLoading,
      setAiPrompt,
      setWordCount,
      setAiUsageMode,
      setTone,
      setAudience,
      setInstructions,
      setAiPreviewText,
      setLowCreditState,
      handleTextEnhancement,
      handleAcceptAiPreview,
      handleGenerateText,
    },
    refs: {
      aiPreviewRef,
    },
  };
};
