import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  UploadCloud,
  Sparkles,
  ImageIcon,
  Loader2,
  Library,
  CheckCircle2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  useCreateCourseMultipart,
  useCreateCourseFromTemplateMultipart,
} from "@/hooks/use-courses";
import { useTemplates } from "@/hooks/use-templates";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { generateImage, saveAiGeneratedImage } from "@/store/feature/api/files";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import generateImageMetadata from "@/components/blocks/generateImageMetaData";

const MAX_TITLE_LENGTH = 120;
const MAX_DESC_LENGTH = 1000;

const createCourseSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(
      MAX_TITLE_LENGTH,
      `Title cannot exceed ${MAX_TITLE_LENGTH} characters.`
    ),
  description: z
    .string()
    .min(1, "Description is required")
    .max(
      MAX_DESC_LENGTH,
      `Description cannot exceed ${MAX_DESC_LENGTH} characters.`
    ),
  templateId: z.string().optional(),

});

type CreateCourseForm = z.infer<typeof createCourseSchema>;

export default function CreateCourses({
  open,
  onOpenChange,
  onCourseCreated,
  setIsAssetLibraryOpen,
  newCourseAssetURL,
  newCourseAssetId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCourseCreated?: () => void;
  setIsAssetLibraryOpen?: (open: boolean) => void;
  newCourseAssetURL?: string;
  newCourseAssetId?: string;
}) {
  const [newCourseProfileImage, setNewCourseProfileImage] = useState<
    string | undefined
  >(undefined);
  const [aiImagePrompt, setAiImagePrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiImageSize, setAiImageSize] = useState<"256x256" | "512x512" | "1024x1024">("512x512");
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [selectedAiImage, setSelectedAiImage] = useState<string | null>(null);

  // Metadata State
  const [aiAltText, setAiAltText] = useState("");
  const [aiDescription, setAiDescription] = useState("");
  const [aiTags, setAiTags] = useState("");
  const [isGeneratingMetadata, setIsGeneratingMetadata] = useState(false);

  const [activeTab, setActiveTab] = useState("upload");
  const { toast } = useToast();
  const createCourseMultipartMutation = useCreateCourseMultipart();
  const createCourseFromTemplateMutation =
    useCreateCourseFromTemplateMultipart();
  const { data: templatesData, isLoading: templatesLoading } = useTemplates({
    size: 100,
  });

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<CreateCourseForm>({
    resolver: zodResolver(createCourseSchema),
    defaultValues: { title: "", description: "", templateId: "scratch" },
  });

  const title = watch("title");
  const description = watch("description");
  const templateId = watch("templateId");

  // // File validation utility
  // const isImageFile = (file: File): boolean => {
  //   const extension = file.name.split(".").pop()?.toLowerCase();
  //   // Only allow png, jpg, jpeg
  //   if (["png", "jpg", "jpeg"].includes(extension || "")) return true;
  //   // Also allow by mime when available
  //   return ["image/png", "image/jpeg"].includes(file.type);
  // };

  // const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = e.target.files?.[0];
  //   profileImageFileRef.current = null;
  //   setNewCourseProfileImage(undefined);
  //   if (file) {
  //     if (!isImageFile(file)) {
  //       toast({
  //         variant: "destructive",
  //         title: "Invalid File Type",
  //         description: "Please upload a supported image file (JPG, JPEG, PNG).",
  //       });
  //       e.target.value = "";
  //       return;
  //     }
  //     profileImageFileRef.current = file;
  //     const reader = new FileReader();
  //     reader.onloadend = () => {
  //       setNewCourseProfileImage(reader.result as string);
  //     };
  //     reader.readAsDataURL(file);
  //   }
  // };

  // Placeholder for AI image generation
  // AI image generation
  const handleGenerateImage = async () => {
    if (!aiImagePrompt.trim()) {
      toast({
        variant: "destructive",
        title: "Prompt Required",
        description: "Please enter a prompt to generate an image.",
      });
      return;
    }

    setIsGenerating(true);
    setGeneratedImages([]);
    setSelectedAiImage(null);

    try {
      const urls = await generateImage({
        prompt: aiImagePrompt,
        n: 2,
        size: aiImageSize,
      });
      setGeneratedImages(urls);
      // Removed auto-selection of first image to allow user to choose
    } catch (error) {
      let errorMessage = 'Failed to generate images. Please try again.';

      if (error instanceof Error) {
        try {
          const errorData = JSON.parse(error.message);
          errorMessage = errorData.message || error.message;

          if (Array.isArray(errorData.errors) && errorData.errors.length > 0) {
            const details = errorData.errors.map((e: any) => e.error).join(', ');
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
      setIsGenerating(false);
    }
  };

  const handleImageSelection = async (url: string) => {
    setSelectedAiImage(url);
    setNewCourseProfileImage(url);
    setIsGeneratingMetadata(true);
    try {
      const metadata = await generateImageMetadata(aiImagePrompt);
      setAiAltText(metadata.altText);
      setAiDescription(metadata.description);
      setAiTags(metadata.tags);
    } catch (error) {
      console.error("Failed to generate metadata:", error);
      // Fallbacks
      setAiAltText(aiImagePrompt);
      setAiDescription(`AI generated image: ${aiImagePrompt}`);
      setAiTags("AI, generated");
    } finally {
      setIsGeneratingMetadata(false);
    }
  };

  const onSubmit = async (data: CreateCourseForm) => {
    try {
      let finalProfileImageId = newCourseAssetId || " ";

      // If on Generate tab and has selected AI image, upload it first
      if (activeTab === "generate" && selectedAiImage) {
        try {
          const uploadedFile = await saveAiGeneratedImage(
            selectedAiImage,
            aiImagePrompt,
            {
              altText: aiAltText,
              description: aiDescription,
              tag: aiTags,
            }
          );
          if (uploadedFile?.fileId) {
            finalProfileImageId = uploadedFile.fileId;
          } else if ((uploadedFile as any)?.id) {
            finalProfileImageId = (uploadedFile as any).id;
          }

        } catch (uploadError) {
          console.error("Failed to save AI image:", uploadError);
          toast({
            variant: "destructive",
            title: "Image Save Failed",
            description: "Failed to save the AI generated image. Proceeding without it.",
          });
          return;
        }
      }

      const basePayload = {
        title: data.title,
        description: data.description,
        language: "en",
        profileImageFile: finalProfileImageId,
        // ...(profileImageFileRef.current ? { profileImageFile: profileImageFileRef.current } : {}),
      };

      // Check if a template is selected
      if (data.templateId && data.templateId !== "scratch") {
        // Create course from template
        await createCourseFromTemplateMutation.mutateAsync({
          ...basePayload,
          templateId: data.templateId,
        });
        toast({
          title: "Course Created",
          description: `"${data.title}" has been created from template.`,
        });
      } else {
        // Create course from scratch
        await createCourseMultipartMutation.mutateAsync({
          ...basePayload,
          status: "ACTIVE",
        });
        toast({
          title: "Course Created",
          description: `"${data.title}" has been created.`,
        });
      }

      if (onCourseCreated) onCourseCreated();
      onOpenChange(false);
      reset();
      setNewCourseProfileImage(undefined);
      setGeneratedImages([]);
      setSelectedAiImage(null);
      setAiImagePrompt("");
    } catch (err: any) {
      // Try to parse error message from API error
      let errorMsg = "Unable to create course.";
      if (err?.message) {
        try {
          // If err.message is a JSON string, parse it
          const parsed =
            typeof err.message === "string"
              ? JSON.parse(err.message)
              : err.message;
          if (parsed?.message) {
            errorMsg = parsed.message;
          } else if (typeof parsed === "string") {
            errorMsg = parsed;
          }
        } catch {
          // If not JSON, use as is
          errorMsg = err.message;
        }
      }
      toast({
        variant: "destructive",
        title: "Create failed",
        description: errorMsg,
      });
    }
  };

  useEffect(() => {
    if (newCourseAssetURL) {
      setNewCourseProfileImage(newCourseAssetURL);
      if (activeTab === 'generate') {
        // If we were generating but user picked from library, switch back
        setActiveTab('upload');
      }
    }
  }, [newCourseAssetURL, newCourseAssetId]);

  return (
    <Sheet
      open={open}
      onOpenChange={() => {
        onOpenChange(false);
        reset();
        setNewCourseProfileImage(undefined);
        setGeneratedImages([]);
        setSelectedAiImage(null);
        setAiAltText("");
        setAiDescription("");
        setAiTags("");
        setAiImagePrompt("");
      }}
    >
      <SheetContent className="sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create a New Course</SheetTitle>
          <SheetDescription>
            Fill out the details below to start a new course.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 py-6">
          <div className="grid items-center gap-2">
            <Label htmlFor="course-title" className="required">
              Title
              <span
                className={`float-right text-sm ${title?.length > MAX_TITLE_LENGTH
                  ? "text-destructive"
                  : "text-muted-foreground"
                  }`}
              >
                {title?.length || 0} / {MAX_TITLE_LENGTH}
              </span>
            </Label>
            <Input
              id="course-title"
              {...register("title")}
              placeholder="e.g., Introduction to Marketing"
              maxLength={MAX_TITLE_LENGTH}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">
                {errors.title.message}
              </p>
            )}
          </div>
          <div className="grid items-start gap-2">
            <Label htmlFor="course-description" className="required">
              Description
              <span
                className={`float-right text-sm ${description?.length > MAX_DESC_LENGTH
                  ? "text-destructive"
                  : "text-muted-foreground"
                  }`}
              >
                {description?.length || 0} / {MAX_DESC_LENGTH}
              </span>
            </Label>
            <Textarea
              id="course-description"
              {...register("description")}
              placeholder="A brief summary of what this course is about."
              rows={10}
              maxLength={MAX_DESC_LENGTH}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>
          <div className="grid items-center gap-2">
            <Label htmlFor="course-template">Course Template</Label>
            <Select
              value={templateId || "scratch"}
              onValueChange={(value) => setValue("templateId", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a template" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="scratch">Start from scratch</SelectItem>
                {templatesData?.items?.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {templatesLoading && (
              <p className="text-sm text-muted-foreground">
                Loading templates ...
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Course Image</Label>
            <div className="flex gap-4">
              <div className="w-24 h-24 rounded-md bg-muted flex items-center justify-center overflow-hidden">
                {newCourseProfileImage ? (
                  <Image
                    src={newCourseProfileImage}
                    alt="Course profile image"
                    width={96}
                    height={96}
                    className="object-cover"
                  />
                ) : (
                  // <ImageIcon className="w-8 h-8 text-muted-foreground" />
                  <Image
                    src="/courseImage.jpg"
                    alt="Placeholder image"
                    width={96}
                    height={96}
                    className="object-cover w-full h-full"
                  />
                )}
              </div>
              <div className="flex-1">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="upload">Library</TabsTrigger>
                    <TabsTrigger value="generate">
                      Generate Image
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="upload" className="pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => setIsAssetLibraryOpen?.(true)}
                    >
                      <Library className="mr-2 h-4 w-4" />
                      Choose from Library
                    </Button>
                  </TabsContent>
                  <TabsContent value="generate" className="pt-2 space-y-2">
                    <div className="flex gap-2">
                      <Input
                        value={aiImagePrompt}
                        onChange={(e) => setAiImagePrompt(e.target.value)}
                        placeholder="e.g., a simple logo for a marketing course"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Dimension</Label>
                      <Select
                        value={aiImageSize}
                        onValueChange={(val: "256x256" | "512x512" | "1024x1024") => setAiImageSize(val)}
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
                      type="button"
                      onClick={handleGenerateImage}
                      disabled={isGenerating || !aiImagePrompt.trim()}
                      className="w-full"
                    >
                      <Sparkles className="mr-2 h-4 w-4" />
                      {isGenerating ? "Generating ..." : generatedImages?.length > 0 ? "Regenerate with AI" : "Generate with AI"}
                    </Button>
                  </TabsContent>
                </Tabs>

                {/* Generated Images Grid */}
                {activeTab === 'generate' && generatedImages.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {generatedImages.map((url, idx) => (
                      <div
                        key={idx}
                        className={`relative aspect-square cursor-pointer rounded-md overflow-hidden border-2 transition-all ${selectedAiImage === url
                          ? "border-primary ring-2 ring-primary ring-offset-2"
                          : "border-transparent hover:border-muted-foreground/50"
                          }`}
                        onClick={() => handleImageSelection(url)}
                      >
                        <Image
                          src={url}
                          alt={`Generated ${idx}`}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                        {selectedAiImage === url && (
                          <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
                            <CheckCircle2 className="h-3 w-3" />
                          </div>
                        )}
                      </div>
                    ))}</div>
                )}

                {/* Metadata Editor */}
                {activeTab === 'generate' && selectedAiImage && (
                  <div className="space-y-4 pt-4 border-t mt-4">
                    <h4 className="font-medium flex items-center gap-2">
                      <Sparkles className="h-4 w-4" /> Media Details
                    </h4>

                    {isGeneratingMetadata ? (
                      <div className="flex justify-center py-4 text-muted-foreground text-sm">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating details...
                      </div>
                    ) : (
                      <>
                        <div className="space-y-2">
                          <Label>Alt Text</Label>
                          <Input
                            value={aiAltText}
                            onChange={(e) => setAiAltText(e.target.value)}
                            placeholder="Descriptive alternate text"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Textarea
                            value={aiDescription}
                            onChange={(e) => setAiDescription(e.target.value)}
                            placeholder="Detailed description"
                            rows={2}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Tags</Label>
                          <Input
                            value={aiTags}
                            onChange={(e) => setAiTags(e.target.value)}
                            placeholder="Comma separated tags"
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                onOpenChange(false);
                reset();
                setNewCourseProfileImage(undefined);
                setGeneratedImages([]);
                setSelectedAiImage(null);
                setAiAltText("");
                setAiDescription("");
                setAiTags("");
                setAiImagePrompt("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                createCourseMultipartMutation.isPending ||
                createCourseFromTemplateMutation.isPending ||
                isSubmitting ||
                isGeneratingMetadata
              }
            >
              {createCourseMultipartMutation.isPending ||
                createCourseFromTemplateMutation.isPending ||
                isSubmitting ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4 mr-2" />
                  Creating ...
                </>
              ) : (
                <>Create Course</>
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
