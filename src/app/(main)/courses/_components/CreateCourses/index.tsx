import { useState, useRef } from "react";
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

const MAX_TITLE_LENGTH = 255;
const MAX_DESC_LENGTH = 2000;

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
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCourseCreated?: () => void;
  setIsAssetLibraryOpen?: (open: boolean) => void;
}) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const profileImageFileRef = useRef<File | null>(null);
  const [newCourseProfileImage, setNewCourseProfileImage] = useState<
    string | undefined
  >(undefined);
  const [aiImagePrompt, setAiImagePrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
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

  // File validation utility
  const isImageFile = (file: File): boolean => {
    const extension = file.name.split(".").pop()?.toLowerCase();
    // Only allow png, jpg, jpeg
    if (["png", "jpg", "jpeg"].includes(extension || "")) return true;
    // Also allow by mime when available
    return ["image/png", "image/jpeg"].includes(file.type);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    profileImageFileRef.current = null;
    setNewCourseProfileImage(undefined);
    if (file) {
      if (!isImageFile(file)) {
        toast({
          variant: "destructive",
          title: "Invalid File Type",
          description: "Please upload a supported image file (JPG, JPEG, PNG).",
        });
        e.target.value = "";
        return;
      }
      profileImageFileRef.current = file;
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCourseProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Placeholder for AI image generation
  const handleGenerateImage = async () => {
    toast({
      variant: "destructive",
      title: "Coming soon",
      description: "AI image generation is not yet implemented.",
    });
  };

  const onSubmit = async (data: CreateCourseForm) => {
    if (
      profileImageFileRef.current &&
      !isImageFile(profileImageFileRef.current)
    ) {
      toast({
        variant: "destructive",
        title: "Invalid File",
        description: "Only JPG, JPEG, or PNG images are supported.",
      });
      return;
    }
    try {
      const basePayload = {
        title: data.title,
        description: data.description,
        language: "en",
        ...(profileImageFileRef.current
          ? { profileImageFile: profileImageFileRef.current }
          : {}),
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
      profileImageFileRef.current = null;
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

  return (
    <Sheet
      open={open}
      onOpenChange={() => {
        onOpenChange(false);
        reset();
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
                className={`float-right text-sm ${
                  title?.length > MAX_TITLE_LENGTH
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
                className={`float-right text-sm ${
                  description?.length > MAX_DESC_LENGTH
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
              rows={3}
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
                Loading templates...
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Course Image</Label>
            <div className="flex items-center gap-4">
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
                  <ImageIcon className="w-8 h-8 text-muted-foreground" />
                )}
              </div>
              <Tabs defaultValue="upload" className="w-[calc(100%-7rem)]">
                <TabsList className="grid w-full grid-cols-2">
                  <TooltipProvider>
                    <TabsTrigger value="upload">Library</TabsTrigger>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-not-allowed w-full block">
                          <TabsTrigger disabled value="generate">
                            Generate (Coming soon)
                          </TabsTrigger>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Coming soon</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TabsList>
                <TabsContent value="upload" className="pt-2">
                  {/* <Button type="button" variant="outline" className="w-full" onClick={() => imageInputRef.current?.click()}>
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Upload Image
                  </Button>
                  <Input
                    ref={imageInputRef}
                    type="file"
                    className="hidden"
                    accept="image/png, image/jpeg, image/jpg"
                    onChange={handleImageUpload}
                  /> */}
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => setIsAssetLibraryOpen?.(true)}
                  >
                    <Library className="mr-2 h-4 w-4" />
                    Choose from Library
                  </Button>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Supported formats: JPG, JPEG, PNG
                  </p>
                </TabsContent>
                <TabsContent value="generate" className="pt-2 space-y-2">
                  <Input
                    value={aiImagePrompt}
                    onChange={(e) => setAiImagePrompt(e.target.value)}
                    placeholder="e.g., a simple logo for a marketing course"
                    disabled
                  />
                  <Button
                    type="button"
                    onClick={handleGenerateImage}
                    disabled
                    className="w-full"
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isGenerating ? "Generating..." : "Generate with AI"}
                  </Button>
                </TabsContent>
              </Tabs>
            </div>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                onOpenChange(false);
                reset();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                createCourseMultipartMutation.isPending ||
                createCourseFromTemplateMutation.isPending ||
                isSubmitting
              }
            >
              {createCourseMultipartMutation.isPending ||
              createCourseFromTemplateMutation.isPending ||
              isSubmitting ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4 mr-2" />
                  Creating...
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
