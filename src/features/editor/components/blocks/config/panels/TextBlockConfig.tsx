import React from "react";
import { Block } from "@/types/course";
import { SettingGroup } from "../components/SettingGroup";
import { SegmentedControl } from "../components/SegmentedControl";
import { LinkedSpacingInput } from "../components/LinkedSpacingInput";

interface TextBlockConfigProps {
  block: Block;
  onUpdate: (block: Block) => void;
}

export function TextBlockConfig({ block, onUpdate }: TextBlockConfigProps) {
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
      <SettingGroup title="Layout" description="Control the width and spacing of the content block.">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Content Area</label>
            <SegmentedControl
              options={[
                { label: "Compact", value: "compact" },
                { label: "Regular", value: "regular" },
                { label: "Large", value: "large" },
              ]}
              value={config.contentArea || "regular"}
              onChange={(value) => updateConfig({ contentArea: value })}
              className="w-full flex *:flex-1"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Section Spacing</label>
            <SegmentedControl
              options={[
                { label: "Narrow", value: "narrow" },
                { label: "Regular", value: "regular" },
                { label: "Wide", value: "wide" },
              ]}
              value={config.sectionSpacing || "regular"}
              onChange={(value) => updateConfig({ sectionSpacing: value })}
              className="w-full flex *:flex-1"
            />
          </div>
        </div>
      </SettingGroup>

      <SettingGroup title="Spacing">
        <LinkedSpacingInput
          isLinked={config.verticalSpacingLinked ?? true}
          onLinkChange={(linked) => updateConfig({ verticalSpacingLinked: linked })}
          topValue={config.verticalSpacingTop ?? config.verticalSpacing ?? 25}
          bottomValue={config.verticalSpacingBottom ?? config.verticalSpacing ?? 25}
          onLinkedChange={(val) => updateConfig({ verticalSpacing: val, verticalSpacingTop: val, verticalSpacingBottom: val })}
          onTopChange={(val) => updateConfig({ verticalSpacingTop: val })}
          onBottomChange={(val) => updateConfig({ verticalSpacingBottom: val })}
        />
      </SettingGroup>
    </div>
  );
}
