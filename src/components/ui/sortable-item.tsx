"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SortableItem({
    id,
    children,
    onDelete,
}: {
    id: string;
    children: React.ReactNode;
    onDelete?: () => void;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        position: 'relative' as 'relative',
        zIndex: isDragging ? 999 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} className="flex items-start gap-2 group">
            <div
                {...attributes}
                {...listeners}
                aria-label="Drag to reorder"
                role="button"
                tabIndex={-1}
                className="mt-4 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
            >
                <GripVertical className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex-1 w-full min-w-0">
                {children}
            </div>
        </div>
    );
}
