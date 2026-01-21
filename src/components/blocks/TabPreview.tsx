"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export default function TabPreview({ tabs }: { tabs: any[] }) {
    const [activeTab, setActiveTab] = useState(0);

    if (!tabs || tabs.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-8 border border-dashed rounded-md bg-muted/30">
                No tabs to display
            </div>
        );
    }

    return (
        <div className="w-full space-y-4 my-6">
            {/* Tab Headers */}
            <div className="flex flex-wrap items-center gap-2 border-b pb-1">
                {tabs.map((tab: any, index: number) => (
                    <button
                        key={tab.id || index}
                        onClick={() => setActiveTab(index)}
                        className={cn(
                            "px-4 py-2 text-sm font-medium rounded-t-lg transition-colors border-b-2 -mb-[5px]",
                            activeTab === index
                                ? "border-emerald-500 text-emerald-600 bg-emerald-50/50"
                                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
                        )}
                    >
                        {tab.title || `Tab ${index + 1}`}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="p-6 rounded-lg bg-muted/20 border min-h-[100px]">
                {tabs[activeTab] && (
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                        <p className="whitespace-pre-wrap">{tabs[activeTab].content || "No content"}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
