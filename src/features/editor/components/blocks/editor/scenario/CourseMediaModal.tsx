"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Loader2, UploadCloud, Wand2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { generateImage, saveAiGeneratedImage, uploadFile } from "@/features/file-library/api/files.api";

type ModalTab = "ai" | "upload" | "library" | "sources";

type CourseMediaModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTab?: ModalTab;
  onSelectImage: (payload: { url: string; fileId?: string | null }) => void;
};

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function CourseMediaModal({ open, onOpenChange, initialTab = "ai", onSelectImage }: CourseMediaModalProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<ModalTab>(initialTab);

  const [prompt, setPrompt] = useState("");
  const [stylePreset, setStylePreset] = useState("photorealistic");
  const [useLatest, setUseLatest] = useState(true);
  const [aspect, setAspect] = useState<"landscape" | "square" | "portrait">("landscape");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState<string[]>([]);
  const [selectedGenerated, setSelectedGenerated] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState("");

  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [uploadedFileId, setUploadedFileId] = useState<string | null>(null);
  const [preserveQuality, setPreserveQuality] = useState(true);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, open]);

  const imageSize = useMemo(() => {
    if (aspect === "portrait") return "1024x1792";
    if (aspect === "square") return "1024x1024";
    return "1792x1024";
  }, [aspect]);

  const normalizeUrl = (url: string) => {
    if (!url) return url;
    if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
    if (url.startsWith("/api/") && baseUrl) return `${baseUrl}${url}`;
    return url;
  };

  const resetState = () => {
    setPrompt("");
    setStylePreset("photorealistic");
    setUseLatest(true);
    setAspect("landscape");
    setGenerated([]);
    setSelectedGenerated(null);
    setSessionId("");
    setIsGenerating(false);
    setIsUploading(false);
    setUploadProgress(0);
    setUploadedPreview(null);
    setUploadedFileId(null);
    setPreserveQuality(true);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({ variant: "destructive", title: "Prompt required", description: "Enter description to generate image." });
      return;
    }
    setIsGenerating(true);
    setGenerated([]);
    setSelectedGenerated(null);
    try {
      const decoratedPrompt = `${prompt.trim()}. Style: ${stylePreset}.`;
      const { imageUrls, sessionId: sId } = await generateImage({
        prompt: decoratedPrompt,
        n: 3,
        size: imageSize,
        provider: "openai",
        model: useLatest ? "gpt-image-1" : "dall-e-2",
      });
      setGenerated(imageUrls);
      setSessionId(sId);
      setSelectedGenerated(imageUrls[0] || null);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Generation failed", description: error?.message || "Unable to generate image." });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseGenerated = async () => {
    if (!selectedGenerated) return;
    try {
      const saved = await saveAiGeneratedImage(selectedGenerated, prompt, sessionId, {
        altText: prompt,
        description: "Scenario background",
        tag: "SCENARIO",
      });
      const finalUrl = normalizeUrl(saved.fileUrl || selectedGenerated);
      onSelectImage({ url: finalUrl, fileId: (saved.id || saved.fileId) as string });
      onOpenChange(false);
      resetState();
    } catch (error: any) {
      toast({ variant: "destructive", title: "Save failed", description: error?.message || "Unable to save generated image." });
    }
  };

  const validateFile = (file: File) => {
    if (!ACCEPTED_TYPES.includes(file.type)) return "Supported formats: JPG, JPEG, PNG, WEBP.";
    if (file.size > MAX_FILE_SIZE) return "File size must be under 10MB.";
    return null;
  };

  const uploadSelectedFile = async (file: File) => {
    const error = validateFile(file);
    if (error) {
      toast({ variant: "destructive", title: "Invalid image", description: error });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setUploadedPreview(previewUrl);
    setIsUploading(true);
    setUploadProgress(15);
    try {
      setUploadProgress(45);
      const uploaded = await uploadFile(file);
      setUploadProgress(100);
      setUploadedFileId((uploaded.id || uploaded.fileId || null) as string | null);
      const finalUrl = normalizeUrl(uploaded.fileUrl || previewUrl);
      setUploadedPreview(finalUrl);
      toast({ title: "Uploaded", description: "Image uploaded successfully." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Upload failed", description: e?.message || "Unable to upload image." });
      setUploadedFileId(null);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) resetState();
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Course Media</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ModalTab)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="ai">AI Images</TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="library">Content Library</TabsTrigger>
            <TabsTrigger value="sources">From Your Sources</TabsTrigger>
          </TabsList>

          <TabsContent value="ai" className="space-y-4 pt-3">
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Describe the image you want to generate..." />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Style</Label>
                <Select value={stylePreset} onValueChange={setStylePreset}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="photorealistic">Photorealistic</SelectItem>
                    <SelectItem value="illustration">Illustration</SelectItem>
                    <SelectItem value="minimal">Minimal</SelectItem>
                    <SelectItem value="cinematic">Cinematic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Aspect Ratio</Label>
                <Select value={aspect} onValueChange={(v) => setAspect(v as "landscape" | "square" | "portrait")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="landscape">Landscape</SelectItem>
                    <SelectItem value="square">Square</SelectItem>
                    <SelectItem value="portrait">Portrait</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center justify-between rounded border p-3">
              <Label>Use latest image generator</Label>
              <Switch checked={useLatest} onCheckedChange={setUseLatest} />
            </div>
            <Button onClick={handleGenerate} disabled={isGenerating || !prompt.trim()} className="w-full">
              {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
              {generated.length > 0 ? "Regenerate Image" : "Generate Image"}
            </Button>

            <div className="rounded border p-3">
              {isGenerating ? (
                <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Generating images...</div>
              ) : generated.length === 0 ? (
                <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">No generated images yet.</div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {generated.map((url) => (
                    <button
                      type="button"
                      key={url}
                      onClick={() => setSelectedGenerated(url)}
                      className={`relative aspect-square overflow-hidden rounded border ${selectedGenerated === url ? "border-black ring-2 ring-black/20" : "border-transparent"}`}
                    >
                      <Image src={url} alt="Generated preview" fill className="object-cover" unoptimized />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button onClick={handleUseGenerated} disabled={!selectedGenerated || isGenerating} className="w-full">Use Selected Image</Button>
          </TabsContent>

          <TabsContent value="upload" className="space-y-4 pt-3">
            <div
              className={`rounded-lg border-2 border-dashed p-8 text-center transition-colors ${isDragOver ? "border-primary bg-muted" : "border-muted-foreground/30 bg-transparent hover:border-muted-foreground/50 hover:bg-muted/50"}`}
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) uploadSelectedFile(file);
              }}
            >
              <UploadCloud className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm">Drag & drop an image here</p>
              <p className="mb-3 text-xs text-muted-foreground">JPG, JPEG, PNG, WEBP up to 10MB</p>
              <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => e.target.files?.[0] && uploadSelectedFile(e.target.files[0])} />
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>Choose File</Button>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="preserve-quality" checked={preserveQuality} onCheckedChange={(checked) => setPreserveQuality(Boolean(checked))} />
              <Label htmlFor="preserve-quality">Preserve file quality</Label>
            </div>

            {isUploading ? (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Uploading image...</p>
                <Progress value={uploadProgress} />
              </div>
            ) : null}

            {uploadedPreview ? (
              <div className="relative h-56 overflow-hidden rounded border">
                <Image src={uploadedPreview} alt="Uploaded preview" fill className="object-contain" unoptimized />
              </div>
            ) : null}

            <Button
              className="w-full"
              disabled={!uploadedPreview}
              onClick={() => {
                if (!uploadedPreview) return;
                onSelectImage({ url: uploadedPreview, fileId: uploadedFileId });
                onOpenChange(false);
                resetState();
              }}
            >
              Use Uploaded Image
            </Button>
          </TabsContent>

          <TabsContent value="library" className="pt-3">
            <div className="flex h-40 items-center justify-center rounded border text-sm text-muted-foreground">Content Library (coming soon)</div>
          </TabsContent>

          <TabsContent value="sources" className="pt-3">
            <div className="flex h-40 items-center justify-center rounded border text-sm text-muted-foreground">From Your Sources (coming soon)</div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

