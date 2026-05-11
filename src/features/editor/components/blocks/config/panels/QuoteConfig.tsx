import React from "react";
import { Block } from "@/types/course";
import { SettingGroup } from "../components/SettingGroup";
import { SegmentedControl } from "../components/SegmentedControl";
import { LinkedSpacingInput } from "../components/LinkedSpacingInput";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

interface QuoteConfigProps {
  block: Block;
  onUpdate: (block: Block) => void;
}

export function QuoteConfig({ block, onUpdate }: QuoteConfigProps) {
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
      {/* Layout Section */}
      <SettingGroup title="Layout" description="Control the width and appearance of the quote.">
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

      {/* Avatar Section */}
      <SettingGroup title="Avatar" description="Configure the author avatar settings.">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Show Avatar</Label>
              <p className="text-[11px] text-muted-foreground">Turn avatar on or off</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                {config.showAvatar !== false ? "On" : "Off"}
              </span>
              <Switch
                checked={config.showAvatar !== false}
                onCheckedChange={(val) => updateConfig({ showAvatar: val })}
              />
            </div>
          </div>

          {config.showAvatar !== false && (
            <div className="space-y-3 pt-4 border-t animate-in fade-in slide-in-from-top-2">
              <Label className="text-sm font-medium">Avatar size</Label>
              <SegmentedControl
                options={[
                  { label: "S", value: "s" },
                  { label: "M", value: "m" },
                  { label: "L", value: "l" },
                ]}
                value={config.avatarSize || "m"}
                onChange={(value) => updateConfig({ avatarSize: value })}
                className="w-full flex *:flex-1"
              />
            </div>
          )}
        </div>
      </SettingGroup>

      {/* Spacing Section */}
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
