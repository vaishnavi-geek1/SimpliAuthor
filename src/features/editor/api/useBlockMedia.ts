import { useState } from "react";
import { generateImage, saveAiGeneratedImage } from "@/features/file-library/api/files.api";
import { getLowCreditStatus } from "@/features/billing/api/usage.api";
import { useToast } from "@/hooks/use-toast";

export type AiImageState = {
  prompt: string;
  isGenerating: boolean;
  generatedImages: string[];
  selectedImage: string | null;
  isSaving: boolean;
  size: "256x256" | "512x512" | "1024x1024";
  numImages: string;
  sessionId: string | null;
};

export const useBlockMedia = () => {
  const { toast } = useToast();
  const [aiImageStates, setAiImageStates] = useState<Record<string, AiImageState>>({});

  const getAiState = (field: string | number | undefined): AiImageState => {
    const key = String(field ?? "default");
    return (
      aiImageStates[key] || {
        prompt: "",
        isGenerating: false,
        generatedImages: [],
        selectedImage: null,
        isSaving: false,
        size: "512x512",
        numImages: "1",
        sessionId: null,
      }
    );
  };

  const updateAiState = (field: string | number | undefined, updates: Partial<AiImageState>) => {
    const key = String(field ?? "default");
    setAiImageStates((prev) => ({
      ...prev,
      [key]: { ...getAiState(field), ...updates },
    }));
  };

  const handleGenerateAiImage = async (field: string | number | undefined) => {
    const state = getAiState(field);
    if (!state.prompt.trim()) return;

    try {
      const status = await getLowCreditStatus("IMAGE_CREATION");
      if (status && status.status === "BLOCK") {
        toast({ variant: "destructive", title: "Wait", description: "Low credits." });
        return;
      }
    } catch (e) {}

    updateAiState(field, { isGenerating: true, generatedImages: [], selectedImage: null });

    try {
      const { imageUrls, sessionId } = await generateImage({
        prompt: state.prompt,
        size: state.size,
        n: parseInt(state.numImages || "1"),
      });
      updateAiState(field, { generatedImages: imageUrls, sessionId });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } finally {
      updateAiState(field, { isGenerating: false });
    }
  };

  return {
    aiImageStates,
    getAiState,
    updateAiState,
    handleGenerateAiImage,
  };
};
