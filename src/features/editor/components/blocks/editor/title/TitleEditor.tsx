import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TitleEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
}

const TitleEditor: React.FC<TitleEditorProps> = ({ block, onBlockUpdate }) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="title-content" className="required text-label">
        Title
      </Label>
      <Textarea
        id="title-content"
        value={block.content}
        onChange={(e) =>
          onBlockUpdate({ ...block, content: e.target.value })
        }
        className="text-lg font-bold min-h-[100px]"
        placeholder="Enter lesson title..."
      />
    </div>
  );
};

export default TitleEditor;
