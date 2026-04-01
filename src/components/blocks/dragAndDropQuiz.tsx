import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { PlusCircle, Trash2, GripVertical, HelpCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface DragAndDropPairsEditorProps {
    targets: { id: string; label: string }[];
    draggables: { id: string; label: string }[];
    onChange: (
        newTargets: { id: string; label: string; acceptsItemIds?: string[] }[],
        newDraggables: { id: string; label: string; content?: string }[]
    ) => void;
    showErrors?: boolean;
}

const SortablePairItem = ({
    id,
    index,
    target,
    draggable,
    onTargetChange,
    onDraggableChange,
    onRemove,
    canRemove,
    showErrors = false,
}: {
    id: string;
    index: number;
    target: { label: string };
    draggable: { label: string };
    onTargetChange: (val: string) => void;
    onDraggableChange: (val: string) => void;
    onRemove: () => void;
    canRemove: boolean;
    showErrors?: boolean;
}) => {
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
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.5 : 1,
    };

    const draggableEmpty = !String(draggable.label ?? "").trim();
    const targetEmpty = !String(target.label ?? "").trim();

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`flex gap-2 justify-between items-start p-1 rounded-md border border-transparent ${isDragging ? "shadow-lg bg-gray-50" : "hover:border-gray-100"}`}
        >

            <div className="flex-1 space-y-1">
                <Input
                    aria-label={`Choice ${index + 1}`}
                    id={`draggable-${id}`}
                    name={`draggable-${id}`}
                    placeholder={`Choice ${index + 1}`}
                    value={draggable.label || ""}
                    onChange={(e) => onDraggableChange(e.target.value)}
                    maxLength={100}
                    className={(showErrors && draggableEmpty) ? "border-destructive focus-visible:ring-destructive/30" : ""}
                />
                {showErrors && draggableEmpty && (
                    <p className="text-xs text-destructive">
                        Choice text is required.
                    </p>
                )}
            </div>
            <div
                className="h-8 w-8 flex cursor-grab items-center justify-center active:cursor-grabbing text-muted-foreground hover:text-foreground touch-none self-start mt-1"
                {...attributes}
                {...listeners}
                aria-label="Drag to reorder pair"
                role="button"
                tabIndex={-1}
            >
                <GripVertical className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="flex-1 space-y-1">
                <Input
                    aria-label={`Match ${index + 1}`}
                    id={`target-${id}`}
                    name={`target-${id}`}
                    placeholder={`Match ${index + 1}`}
                    value={target.label || ""}
                    onChange={(e) => onTargetChange(e.target.value)}
                    maxLength={100}
                    className={(showErrors && targetEmpty) ? "border-destructive focus-visible:ring-destructive/30" : ""}
                />
                {showErrors && targetEmpty && (
                    <p className="text-xs text-destructive">
                        Match text is required.
                    </p>
                )}
            </div>
            <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive self-start mt-1"
                disabled={!canRemove}
                onClick={onRemove}
                aria-label={`Remove Pair ${index + 1}`}
            >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
            </Button>
        </div>
    );
};

export default function DragAndDropPairsEditor({
    targets,
    draggables,
    onChange,
    showErrors = false,
}: DragAndDropPairsEditorProps) {
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );
    const items = targets.map((t) => t.id);

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = items.indexOf(active.id as string);
            const newIndex = items.indexOf(over.id as string);

            if (oldIndex !== -1 && newIndex !== -1) {
                const newTargets = arrayMove(targets, oldIndex, newIndex);
                const newDraggables = arrayMove(draggables, oldIndex, newIndex);
                onChange(newTargets, newDraggables);
            }
        }
    };

    const updateRow = (idx: number, type: 'target' | 'draggable', value: string) => {
        const newTargets = [...targets];
        const newDraggables = [...draggables];

        if (!newTargets[idx]) newTargets[idx] = { id: `target-${Date.now()}-${idx}`, label: "" };
        if (!newDraggables[idx]) newDraggables[idx] = { id: `item-${Date.now()}-${idx}`, label: "" };

        if (type === 'target') newTargets[idx].label = value;
        else newDraggables[idx].label = value;

        onChange(newTargets, newDraggables);
    };

    const removeRow = (idx: number) => {
        if (targets.length <= 1) return;
        const newTargets = targets.filter((_, i) => i !== idx);
        const newDraggables = draggables.filter((_, i) => i !== idx);
        onChange(newTargets, newDraggables);
    };

    const addRow = () => {
        if (targets.length >= 10) return;
        const newTargets = [...targets, { id: `target-${Date.now()}-${Math.random()}`, label: "" }];
        const newDraggables = [...draggables, { id: `item-${Date.now()}-${Math.random()}`, label: "" }];
        onChange(newTargets, newDraggables);
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
        >
            <SortableContext items={items} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                    {targets.map((target, idx) => (
                        <SortablePairItem
                            key={target.id}
                            id={target.id}
                            index={idx}
                            target={target}
                            draggable={draggables[idx] || { id: `manual-${idx}`, label: '' }}
                            onTargetChange={(val) => updateRow(idx, 'target', val)}
                            onDraggableChange={(val) => updateRow(idx, 'draggable', val)}
                            onRemove={() => removeRow(idx)}
                            canRemove={targets.length > 1}
                            showErrors={showErrors}
                        />
                    ))}
                </div>
            </SortableContext>

            <Button
                variant="outline"
                size="sm"
                onClick={addRow}
                className="mt-2"
                disabled={targets.length >= 10}
            >
                <PlusCircle className="mr-2 h-4 w-4" /> Add Pair
            </Button>
        </DndContext>
    );
};