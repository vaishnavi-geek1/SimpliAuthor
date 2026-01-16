"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AccordionPreview({
    items,
    iconStyle = "arrow-up-down",
    iconPosition = "left",
}: {
    items: any[];
    iconStyle?: string;
    iconPosition?: string;
}) {
    const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set([0]));

    const toggleItem = (index: number) => {
        setExpandedItems((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
            } else {
                newSet.add(index);
            }
            return newSet;
        });
    };

    const getIcon = (isExpanded: boolean) => {
        if (iconStyle === "plus-minus") {
            return isExpanded ? (
                <Minus className="h-5 w-5" />
            ) : (
                <Plus className="h-5 w-5" />
            );
        } else if (iconStyle === "chevron") {
            return isExpanded ? (
                <ChevronDown className="h-5 w-5" />
            ) : (
                <ChevronRight className="h-5 w-5" />
            );
        } else {
            // arrow-up-down (default)
            return isExpanded ? (
                <ChevronDown className="h-5 w-5" />
            ) : (
                <ChevronRight className="h-5 w-5" />
            );
        }
    };

    if (!items || items.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-8">
                No accordion items to display
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {items.map((item: any, index: number) => {
                const isExpanded = expandedItems.has(index);
                return (
                    <div
                        key={item.id || index}
                        className="border rounded-lg overflow-hidden"
                    >
                        <button
                            onClick={() => toggleItem(index)}
                            className={cn(
                                "w-full px-4 py-3 flex items-center gap-3 transition-colors hover:bg-muted",
                                iconPosition === "right" && "justify-between"
                            )}
                        >
                            {iconPosition === "left" && (
                                <div className="flex-shrink-0">{getIcon(isExpanded)}</div>
                            )}
                            <h3 className="font-semibold text-left flex-1">
                                {item.title || `Item ${index + 1}`}
                            </h3>
                            {iconPosition === "right" && (
                                <div className="flex-shrink-0">{getIcon(isExpanded)}</div>
                            )}
                        </button>

                        <div
                            className={cn(
                                "overflow-hidden transition-all duration-300",
                                isExpanded ? "max-h-96" : "max-h-0"
                            )}
                        >
                            <div className="px-4 py-3 bg-muted/30 border-t">
                                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                    {item.description || "No description"}
                                </p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
