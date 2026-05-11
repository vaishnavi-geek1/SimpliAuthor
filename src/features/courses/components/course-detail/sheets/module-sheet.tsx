import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ModuleSheetProps {
  newItemTitle: string;
  setNewItemTitle: (val: string) => void;
  titleError: string;
  setTitleError: (val: string) => void;
  maxTitleLength: number;
}

export const ModuleSheet = ({
  newItemTitle,
  setNewItemTitle,
  titleError,
  setTitleError,
  maxTitleLength,
}: ModuleSheetProps) => {
  return (
    <div className="space-y-4">
      <Label htmlFor="module-title">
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
        id="module-title"
        value={newItemTitle}
        onChange={(e) => {
          setNewItemTitle(e.target.value);
          if (titleError) setTitleError("");
        }}
        placeholder="Your module title"
        maxLength={maxTitleLength}
      />
      {titleError && (
        <p className="mt-1 text-sm text-red-600" role="alert">
          {titleError}
        </p>
      )}
    </div>
  );
};
