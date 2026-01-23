"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, ChevronUp, Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface AccordionPreviewProps {
    items: any[]
}

export default function AccordionPreview({
    items,
}: AccordionPreviewProps) {
    console.log(items)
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
        switch ((items as any).items[0].iconStyle) {
            case "PlusMinus":
                return isExpanded ? (
                    <Minus className="h-5 w-5" />
                ) : (
                    <Plus className="h-5 w-5" />
                );
            case "Chevron":
                return isExpanded ? (
                    <ChevronDown className="h-5 w-5" />
                ) : (
                    <ChevronRight className="h-5 w-5" />
                );
            case "ArrowUpDown":
            default:
                return isExpanded ? (
                    <ChevronUp className="h-5 w-5" />
                ) : (
                    <ChevronDown className="h-5 w-5" />
                );
        }
    };

    if (!(items as any).items || (items as any).items.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-8">
                No accordion items to display
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {(items as any).items.map((item: any, index: number) => {
                const isExpanded = expandedItems.has(index);
                return (
                    <div
                        key={item.orderIndex || index}
                        className="border rounded-lg overflow-hidden"
                    >
                        <button
                            onClick={() => toggleItem(index)}
                            className={cn(
                                "w-full px-4 py-3 flex items-center gap-3 transition-colors hover:bg-muted",
                                item?.iconPosition !== "Left" && "justify-between"
                            )}
                        >
                            {item?.iconPosition === "Left" && (
                                <div className="flex-shrink-0">{getIcon(isExpanded)}</div>
                            )}
                            <h3 className="font-semibold text-left flex-1">
                                {item.title || `Item ${index + 1}`}
                            </h3>
                            {item?.iconPosition === "Right" && (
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
                                    {item.content || "No description"}
                                </p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
