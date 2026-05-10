import { UploadCloud } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LessonCreationMode } from "../../../hooks/use-course-detail-sheets";
import { LessonTemplateDto } from "@/features/templates/api/lesson-templates.api";

interface LessonSheetProps {
  lessonMode: LessonCreationMode;
  setLessonMode: (mode: LessonCreationMode) => void;
  newItemTitle: string;
  setNewItemTitle: (val: string) => void;
  titleError: string;
  setTitleError: (val: string) => void;
  maxTitleLength: number;
  lessonTemplates: LessonTemplateDto[];
  selectedTemplateId: string;
  setSelectedTemplateId: (val: string) => void;
  uploadedFiles: File[];
  setUploadedFiles: (files: File[]) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

export const LessonSheet = ({
  lessonMode,
  setLessonMode,
  newItemTitle,
  setNewItemTitle,
  titleError,
  setTitleError,
  maxTitleLength,
  lessonTemplates,
  selectedTemplateId,
  setSelectedTemplateId,
  uploadedFiles,
  setUploadedFiles,
  fileInputRef,
}: LessonSheetProps) => {
  return (
    <div className="space-y-6">
      <RadioGroup
        value={lessonMode}
        onValueChange={(value: any) => setLessonMode(value as LessonCreationMode)}
        id="lessonMode"
      >
        <Label htmlFor="lessonMode" className="font-medium">
          How would you like to create this lesson?
        </Label>
        <div className="flex items-center space-x-2 pt-2">
          <RadioGroupItem value="scratch" id="scratch" />
          <Label htmlFor="scratch">Create from scratch</Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="template" id="template" />
          <Label htmlFor="template" className="text-muted-foreground">
            Use a template
          </Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="generate" id="generate" disabled />
          <Label htmlFor="generate" className="text-muted-foreground">
            Generate from document
          </Label>
        </div>
      </RadioGroup>

      {lessonMode === "scratch" && (
        <div className="space-y-2">
          <Label htmlFor="lesson-title">
            Lesson Title <span className="text-destructive">*</span>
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
            id="lesson-title"
            value={newItemTitle}
            onChange={(e) => {
              setNewItemTitle(e.target.value);
              if (titleError) setTitleError("");
            }}
            placeholder="e.g. Understanding Your Audience"
            maxLength={maxTitleLength}
          />
          {titleError && (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {titleError}
            </p>
          )}
        </div>
      )}

      {lessonMode === "template" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="lesson-template">
              Lesson Template <span className="text-destructive">*</span>
            </Label>
            <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
              <SelectTrigger id="lesson-template">
                <SelectValue placeholder="Select a template" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none" disabled>
                  Choose a template
                </SelectItem>
                {lessonTemplates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lesson-template-title">New Lesson Title (Optional)</Label>
            <Input
              id="lesson-template-title"
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              placeholder="Overrides template title"
              maxLength={maxTitleLength}
            />
          </div>
        </div>
      )}

      {lessonMode === "generate" && (
        <div className="space-y-4">
          <Label htmlFor="file-upload">Upload Documents</Label>
          <div
            className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50"
            onClick={() => fileInputRef.current?.click()}
          >
            <UploadCloud className="h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              Click to upload files (PDF, DOC, PPT)
            </p>
            <Input
              ref={fileInputRef}
              id="file-upload"
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx"
              multiple
              className="hidden"
              onChange={(e) => setUploadedFiles(Array.from(e.target.files || []))}
            />
          </div>
          {uploadedFiles.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Selected files:</h4>
              <ul className="list-disc list-inside text-sm text-muted-foreground bg-muted/50 rounded-md p-2">
                {uploadedFiles.map((file, i) => (
                  <li key={i}>{file.name}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
