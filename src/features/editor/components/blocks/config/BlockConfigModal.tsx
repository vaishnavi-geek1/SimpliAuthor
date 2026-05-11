import React from "react";
import { Block } from "@/types/course";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TextBlockConfig } from "./panels/TextBlockConfig";
import { StepFlowConfig } from "./panels/StepFlowConfig";

interface BlockConfigModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  block: Block;
  onUpdate: (block: Block) => void;
}

export function BlockConfigModal({ isOpen, onOpenChange, block, onUpdate }: BlockConfigModalProps) {
  const renderConfigPanel = () => {
    switch (block.type) {
      case "TEXT":
      case "text":
        return <TextBlockConfig block={block} onUpdate={onUpdate} />;
      case "STEP_FLOW":
        return <StepFlowConfig block={block} onUpdate={onUpdate} />;
      default:
        // Render a generic configuration panel for other blocks
        return <TextBlockConfig block={block} onUpdate={onUpdate} />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b flex flex-row items-center justify-between sticky top-0 bg-background z-10">
          <DialogTitle className="text-base font-semibold">Format</DialogTitle>
        </DialogHeader>
        <div className="p-4 overflow-y-auto flex-1 space-y-6">
          {renderConfigPanel()}
        </div>
      </DialogContent>
    </Dialog>
  );
}
