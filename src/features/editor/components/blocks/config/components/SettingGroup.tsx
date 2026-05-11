import React from "react";
import { Label } from "@/components/ui/label";

interface SettingGroupProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function SettingGroup({ title, description, children }: SettingGroupProps) {
  return (
    <div className="space-y-4 border-b pb-6 last:border-b-0 last:pb-0">
      <div className="space-y-1">
        <h4 className="font-medium text-sm text-foreground">{title}</h4>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
}
