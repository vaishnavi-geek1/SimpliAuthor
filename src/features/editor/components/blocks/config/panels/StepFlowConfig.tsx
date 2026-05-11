import React from "react";
import { Block } from "@/types/course";
import { SegmentedControl } from "../components/SegmentedControl";
import { LinkedSpacingInput } from "../components/LinkedSpacingInput";

interface StepFlowConfigProps {
  block: Block;
  onUpdate: (block: Block) => void;
}

export function StepFlowConfig({ block, onUpdate }: StepFlowConfigProps) {
  const config = block.config || {};

  const updateConfig = (updates: Partial<typeof config>) => {
    onUpdate({
      ...block,
      config: {
        ...config,
        ...updates
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">Content width</label>
        <SegmentedControl
          options={[
            { label: "S", value: "s" },
            { label: "M", value: "m" },
            { label: "L", value: "l" },
          ]}
          value={config.contentWidth || "m"}
          onChange={(value) => updateConfig({ contentWidth: value })}
          className="w-full flex *:flex-1"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Block padding</label>
        <SegmentedControl
          options={[
            { label: "S", value: "s" },
            { label: "M", value: "m" },
            { label: "L", value: "l" },
            { label: "...", value: "custom" },
          ]}
          value={config.blockPadding || "s"}
          onChange={(value) => updateConfig({ blockPadding: value })}
          className="w-full flex *:flex-1"
        />

        {config.blockPadding === "custom" && (
          <div className="pt-2">
            <LinkedSpacingInput
              label="Top and Bottom"
              isLinked={config.paddingLinked ?? true}
              onLinkChange={(linked) => updateConfig({ paddingLinked: linked })}
              topValue={config.paddingTop ?? 30}
              bottomValue={config.paddingBottom ?? 30}
              onLinkedChange={(val) => updateConfig({ padding: val, paddingTop: val, paddingBottom: val })}
              onTopChange={(val) => updateConfig({ paddingTop: val })}
              onBottomChange={(val) => updateConfig({ paddingBottom: val })}
            />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Heading padding</label>
        <SegmentedControl
          options={[
            { label: "S", value: "s" },
            { label: "M", value: "m" },
            { label: "L", value: "l" },
          ]}
          value={config.headingPadding || "s"}
          onChange={(value) => updateConfig({ headingPadding: value })}
          className="w-full flex *:flex-1"
        />
      </div>

      {/* <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Audio position</label>
          <span className="text-muted-foreground cursor-help" title="Where audio controls appear relative to the block">ⓘ</span>
        </div>
        <SegmentedControl
          options={[
            { label: "Top", value: "top" },
            { label: "Bottom", value: "bottom" },
          ]}
          value={config.audioPosition || "bottom"}
          onChange={(value) => updateConfig({ audioPosition: value })}
          className="w-full flex *:flex-1"
        />
      </div> */}
    </div>
  );
}
