import Image from "next/image";
import { CheckCircle2, Library, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CourseEditSheetProps {
  newItemTitle: string;
  setNewItemTitle: (val: string) => void;
  newItemDescription: string;
  setNewItemDescription: (val: string) => void;
  newItemProfileImage: string | undefined;
  activeTab: string;
  setActiveTab: (val: string) => void;
  aiImagePrompt: string;
  setAiImagePrompt: (val: string) => void;
  n: number;
  setN: (val: number) => void;
  aiImageSize: "256x256" | "512x512" | "1024x1024";
  setAiImageSize: (val: "256x256" | "512x512" | "1024x1024") => void;
  isGenerating: boolean;
  generatedImages: string[];
  selectedAiImage: string | null;
  setSelectedAiImage: (val: string | null) => void;
  setNewItemProfileImage: (val: string | undefined) => void;
  handleGenerateCourseImage: () => void;
  setOpenImageLibraryModal: (val: boolean) => void;
  titleError: string;
  setTitleError: (val: string) => void;
  descriptionError: string;
  setDescriptionError: (val: string) => void;
  maxTitleLength: number;
  maxDescLength: number;
}

export const CourseEditSheet = ({
  newItemTitle,
  setNewItemTitle,
  newItemDescription,
  setNewItemDescription,
  newItemProfileImage,
  activeTab,
  setActiveTab,
  aiImagePrompt,
  setAiImagePrompt,
  n,
  setN,
  aiImageSize,
  setAiImageSize,
  isGenerating,
  generatedImages,
  selectedAiImage,
  setSelectedAiImage,
  setNewItemProfileImage,
  handleGenerateCourseImage,
  setOpenImageLibraryModal,
  titleError,
  setTitleError,
  descriptionError,
  setDescriptionError,
  maxTitleLength,
  maxDescLength,
}: CourseEditSheetProps) => {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";

  return (
    <>
      <div className="space-y-4">
        <Label htmlFor="item-title">
          <span className="required">Title</span>
          <span
            className={`float-right text-sm ${
              newItemTitle.length > maxTitleLength
                ? "text-destructive"
                : "text-muted-foreground"
            }`}
          >
            {newItemTitle.length} / {maxTitleLength}
          </span>
        </Label>
        <Input
          id="item-title"
          value={newItemTitle}
          onChange={(e) => {
            setNewItemTitle(e.target.value);
            if (titleError) setTitleError("");
          }}
          placeholder="Your course title"
          maxLength={maxTitleLength}
        />
        {titleError && (
          <p className="mt-1 text-sm text-red-600" role="alert">
            {titleError}
          </p>
        )}
      </div>

      <div className="space-y-4">
        <Label htmlFor="item-description">
          <span className="required">Description</span>
          <span
            className={`float-right text-sm ${
              newItemDescription.length > maxDescLength
                ? "text-destructive"
                : "text-muted-foreground"
            }`}
          >
            {newItemDescription.length} / {maxDescLength}
          </span>
        </Label>
        <Textarea
          id="item-description"
          value={newItemDescription}
          onChange={(e) => {
            setNewItemDescription(e.target.value);
            if (descriptionError) setDescriptionError("");
          }}
          placeholder="A brief summary of your course."
          rows={10}
          maxLength={maxDescLength}
        />
        {descriptionError && (
          <p className="mt-1 text-sm text-red-600" role="alert">
            {descriptionError}
          </p>
        )}
      </div>

      <div className="space-y-4">
        <Label htmlFor="course-image">Course Image</Label>
        <div className="flex gap-4">
          <div className="w-24 h-24 rounded-md bg-muted flex items-center justify-center overflow-hidden">
            {newItemProfileImage ? (
              <Image
                src={
                  newItemProfileImage.startsWith("/api/")
                    ? API_BASE_URL + newItemProfileImage
                    : newItemProfileImage
                }
                alt="Course profile image"
                width={96}
                height={96}
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <Image
                  src="/polar-lights-5858656_1280.jpg"
                  alt="Placeholder image"
                  width={96}
                  height={96}
                  className="object-cover w-full h-full"
                  sizes="96px"
                  unoptimized
                />
              </div>
            )}
          </div>
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-[calc(100%-7rem)]"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TooltipProvider>
                <TabsTrigger value="upload">Library</TabsTrigger>
                <TabsTrigger value="generate">Generate Image</TabsTrigger>
              </TooltipProvider>
            </TabsList>
            <TabsContent value="upload" className="pt-2">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setOpenImageLibraryModal(true)}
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
                  placeholder="e.g. a simple logo for a marketing course"
                />
              </div>
              <div className="space-y-2">
                <Label>Number of Images</Label>
                <Select
                  value={n.toString()}
                  onValueChange={(val) => setN(parseInt(val))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select count" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 Image</SelectItem>
                    <SelectItem value="2">2 Images</SelectItem>
                    <SelectItem value="3">3 Images</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Dimension</Label>
                <Select
                  value={aiImageSize}
                  onValueChange={(val: any) => setAiImageSize(val)}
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
                onClick={handleGenerateCourseImage}
                disabled={isGenerating || !aiImagePrompt.trim()}
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isGenerating
                  ? "Generating ..."
                  : generatedImages?.length > 0
                  ? "Regenerate with AI"
                  : "Generate with AI"}
              </Button>

              {activeTab === "generate" && generatedImages.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {generatedImages.map((url, idx) => (
                    <div
                      key={idx}
                      className={`relative aspect-square cursor-pointer rounded-md overflow-hidden border-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none focus-visible:ring-offset-2 ${
                        selectedAiImage === url
                          ? "border-primary ring-2 ring-primary ring-offset-2"
                          : "border-transparent hover:border-muted-foreground/50"
                      }`}
                      onClick={() => {
                        setSelectedAiImage(url);
                        setNewItemProfileImage(url);
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`Select AI generated image ${idx + 1}`}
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
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
};
