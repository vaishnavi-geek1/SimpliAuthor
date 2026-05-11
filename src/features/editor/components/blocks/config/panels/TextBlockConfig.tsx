import React from "react";
import { Block } from "@/types/course";
import { SettingGroup } from "../components/SettingGroup";
import { SegmentedControl } from "../components/SegmentedControl";
import { LinkedSpacingInput } from "../components/LinkedSpacingInput";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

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

          <div className="space-y-4 pt-2 border-t">
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Corner Radius</label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={config.borderRadius || 0}
                  onChange={(e) => {
                    const val = Math.min(Math.max(0, parseInt(e.target.value) || 0), 30);
                    updateConfig({ borderRadius: val });
                  }}
                  className="h-7 w-16 text-xs font-mono px-2"
                  min={0}
                  max={30}
                />
                <span className="text-[10px] text-muted-foreground font-mono">px</span>
              </div>
            </div>
            <Slider
              value={[config.borderRadius || 0]}
              min={0}
              max={30}
              step={1}
              onValueChange={(vals) => updateConfig({ borderRadius: vals[0] })}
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
