"use client";

import { Block, SortAndLearnContent, SortAndLearnGroup, SortAndLearnCard } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, LayoutGrid, Layers } from "lucide-react";
import * as React from "react";
import { DeleteConfirmationModal } from "../../common/DeleteConfirmationModal";
import { cn } from "@/lib/utils";

import { BlockEditorProps } from "../registry";

export default function SortAndLearnEditor({
  block,
  onBlockUpdate,
}: BlockEditorProps) {
  const content = (block.content as SortAndLearnContent) || { groups: [], cards: [] };
  const groups = content.groups || [];
  const cards = content.cards || (content as any).items || []; // Backward compatibility

  const [deleteConfig, setDeleteConfig] = React.useState<{ type: 'group' | 'card', id: string } | null>(null);
  const [bulkText, setBulkText] = React.useState("");
  const [activeBulkGroupId, setActiveBulkGroupId] = React.useState<string | null>(null);

  const updateContent = (newContent: Partial<SortAndLearnContent>) => {
    onBlockUpdate({
      ...block,
      content: {
        ...content,
        ...newContent,
      },
    });
  };

  const handleAddGroup = () => {
    if (groups.length >= 4) return;
    const newGroup: SortAndLearnGroup = {
      id: crypto.randomUUID(),
      title: `Category ${groups.length + 1}`,
      orderIndex: groups.length,
    };
    updateContent({ groups: [...groups, newGroup] });
  };

  const handleUpdateGroupTitle = (id: string, title: string) => {
    updateContent({
      groups: groups.map(g => g.id === id ? { ...g, title } : g)
    });
  };

  const handleDeleteGroup = (id: string) => {
    const newGroups = groups
      .filter(g => g.id !== id)
      .map((g, idx) => ({ ...g, orderIndex: idx }));
    const newCards = cards.filter(it => it.groupId !== id);
    updateContent({ groups: newGroups, cards: newCards });
  };

  const handleAddCard = (groupId: string) => {
    const groupCards = cards.filter(it => it.groupId === groupId);
    if (groupCards.length >= 80) return;

    const newCard: SortAndLearnCard = {
      id: crypto.randomUUID(),
      text: "",
      groupId,
      orderIndex: groupCards.length,
    };
    updateContent({ cards: [...cards, newCard] });
  };

  const handleUpdateCardText = (id: string, text: string) => {
    updateContent({
      cards: cards.map(it => it.id === id ? { ...it, text: text.slice(0, 80) } : it)
    });
  };

  const handleDeleteCard = (id: string) => {
    const cardToDelete = cards.find(c => c.id === id);
    if (!cardToDelete) return;

    const remainingCardsInGroup = cards
      .filter(it => it.groupId === cardToDelete.groupId && it.id !== id)
      .map((c, idx) => ({ ...c, orderIndex: idx }));

    const otherGroupCards = cards.filter(it => it.groupId !== cardToDelete.groupId);

    updateContent({ cards: [...otherGroupCards, ...remainingCardsInGroup] });
  };

  const handleBulkAdd = (groupId: string) => {
    if (!bulkText.trim()) return;
    const lines = bulkText.split('\n').filter(l => l.trim().length > 0);
    const existingGroupCardsCount = cards.filter(it => it.groupId === groupId).length;
    const remainingSpace = 80 - existingGroupCardsCount;

    const newCards: SortAndLearnCard[] = lines.slice(0, remainingSpace).map((line, idx) => ({
      id: crypto.randomUUID(),
      text: line.trim().slice(0, 80),
      groupId,
      orderIndex: existingGroupCardsCount + idx,
    }));

    updateContent({ cards: [...cards, ...newCards] });
    setBulkText("");
    setActiveBulkGroupId(null);
  };

  return (
    <div className="space-y-8 p-1">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-5 w-5 text-primary" />
            <h3 className="font-bold text-base tracking-tight">Sort & Learn Configuration</h3>
          </div>
          <p className="text-xs text-muted-foreground">Define categories and the cards that belong to each.</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleAddGroup}
          disabled={groups.length >= 4}
          className="h-9 shadow-sm hover:shadow-md transition-all duration-200"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      <div className="hidden md:flex gap-6">
        {/* Left column: groups 0 and 2 */}
        <div className="flex-1 flex flex-col gap-6">
          {groups.filter((_, i) => i % 2 === 0).map((group) => {
            const idx = groups.indexOf(group);
            const groupCards = cards.filter(it => it.groupId === group.id).sort((a, b) => a.orderIndex - b.orderIndex);
            return (
              <div
                key={group.id}
                className="flex flex-col rounded-xl border bg-muted/20 shadow-sm border-border/50 overflow-hidden group/bucket transition-all duration-300 hover:border-primary/30"
              >
                {/* Bucket Header */}
                <div className="p-4 bg-muted/40 border-b border-border/40 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                        {idx + 1}
                      </div>
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80 required">Category ({groupCards.length} {groupCards.length === 1 ? 'item' : 'items'})</Label>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteConfig({ type: 'group', id: group.id })}
                        disabled={groups.length <= 1}
                        className="h-7 w-7 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <Input
                    value={group.title}
                    onChange={(e) => handleUpdateGroupTitle(group.id, e.target.value)}
                    placeholder="Enter category title..."
                    className="h-9 text-sm font-bold bg-background border border-border focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary shadow-none transition-colors"
                  />
                </div>
                {/* Bucket Content */}
                <div className="flex-1 p-3 space-y-2 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/20">
                  {groupCards.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center space-y-2 opacity-50">
                      <div className="p-2 rounded-full bg-muted/50">
                        <Layers className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <p className="text-[11px] font-medium text-muted-foreground">No cards assigned yet</p>
                    </div>
                  ) : (
                    groupCards.map((card) => (
                      <div key={card.id} className="flex items-center gap-2 bg-background rounded-lg p-1.5 group/card transition-all">
                        <div className="flex-1 relative">
                          <Label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/70 mb-1 block required">Item Text</Label>
                          <Input
                            value={card.text}
                            onChange={(e) => handleUpdateCardText(card.id, e.target.value)}
                            placeholder="Card text..."
                            maxLength={80}
                            className="h-8 text-xs pr-10 border border-border bg-background focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary shadow-none transition-colors"
                          />
                          <span className={cn("absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-mono transition-colors", card.text.length >= 80 ? "text-destructive font-bold" : "text-muted-foreground")}>
                            {card.text.length}/80
                          </span>
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => handleDeleteCard(card.id)} className="h-7 w-7 text-destructive/70 hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
                {/* Bucket Footer */}
                <div className="p-3 bg-muted/20 border-t border-border/30">
                  <Button type="button" variant="outline" size="sm" onClick={() => handleAddCard(group.id)} disabled={groupCards.length >= 80} className="w-full h-8 text-[11px] font-bold uppercase tracking-wider transition-all duration-200 border-dashed">
                    <Plus className="mr-1.5 h-3.5 w-3.5" />
                    Add an Item
                  </Button>
                </div>
              </div>
            );
          })}
          {/* Add placeholder in left column when groups count is odd and < 4 */}
          {groups.length < 4 && groups.length % 2 === 0 && (
            <button type="button" onClick={handleAddGroup} className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/20 p-8 space-y-3 transition-all hover:bg-muted/30 hover:border-primary/30 group/add">
              <div className="p-3 rounded-full bg-muted group-hover/add:bg-primary/10 transition-colors">
                <Plus className="h-6 w-6 text-muted-foreground group-hover/add:text-primary" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground group-hover/add:text-primary">Add Another Category</span>
            </button>
          )}
        </div>

        {/* Right column: groups 1 and 3 */}
        <div className="flex-1 flex flex-col gap-6">
          {groups.filter((_, i) => i % 2 === 1).map((group) => {
            const idx = groups.indexOf(group);
            const groupCards = cards.filter(it => it.groupId === group.id).sort((a, b) => a.orderIndex - b.orderIndex);
            return (
              <div
                key={group.id}
                className="flex flex-col rounded-xl border bg-muted/20 shadow-sm border-border/50 overflow-hidden group/bucket transition-all duration-300 hover:border-primary/30"
              >
                {/* Bucket Header */}
                <div className="p-4 bg-muted/40 border-b border-border/40 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                        {idx + 1}
                      </div>
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80">Category ({groupCards.length} {groupCards.length === 1 ? 'item' : 'items'})</Label>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteConfig({ type: 'group', id: group.id })}
                        disabled={groups.length <= 1}
                        className="h-7 w-7 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <Input
                    value={group.title}
                    onChange={(e) => handleUpdateGroupTitle(group.id, e.target.value)}
                    placeholder="Enter category title..."
                    className="h-9 text-sm font-bold bg-background border border-border focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary shadow-none transition-colors"
                  />
                </div>
                {/* Bucket Content */}
                <div className="flex-1 p-3 space-y-2 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/20">
                  {groupCards.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center space-y-2 opacity-50">
                      <div className="p-2 rounded-full bg-muted/50">
                        <Layers className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <p className="text-[11px] font-medium text-muted-foreground">No cards assigned yet</p>
                    </div>
                  ) : (
                    groupCards.map((card) => (
                      <div key={card.id} className="flex items-center gap-2 bg-background rounded-lg p-1.5 group/card transition-all">
                        <div className="flex-1 relative">
                          <Input
                            value={card.text}
                            onChange={(e) => handleUpdateCardText(card.id, e.target.value)}
                            placeholder="Card text..."
                            maxLength={80}
                            className="h-8 text-xs pr-10 border border-border bg-background focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary shadow-none transition-colors"
                          />
                          <span className={cn("absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-mono transition-colors", card.text.length >= 80 ? "text-destructive font-bold" : "text-muted-foreground")}>
                            {card.text.length}/80
                          </span>
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => handleDeleteCard(card.id)} className="h-7 w-7 text-destructive/70 hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
                {/* Bucket Footer */}
                <div className="p-3 bg-muted/20 border-t border-border/30">
                  <Button type="button" variant="outline" size="sm" onClick={() => handleAddCard(group.id)} disabled={groupCards.length >= 80} className="w-full h-8 text-[11px] font-bold uppercase tracking-wider transition-all duration-200 border-dashed">
                    <Plus className="mr-1.5 h-3.5 w-3.5" />
                    Add an Item
                  </Button>
                </div>
              </div>
            );
          })}
          {/* Add placeholder in right column when groups count is odd and < 4 */}
          {groups.length < 4 && groups.length % 2 === 1 && (
            <button type="button" onClick={handleAddGroup} className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/20 p-8 space-y-3 transition-all hover:bg-muted/30 hover:border-primary/30 group/add">
              <div className="p-3 rounded-full bg-muted group-hover/add:bg-primary/10 transition-colors">
                <Plus className="h-6 w-6 text-muted-foreground group-hover/add:text-primary" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground group-hover/add:text-primary">Add Another Category</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile: single column */}
      <div className="flex flex-col gap-6 md:hidden">
        {groups.map((group, idx) => {
          const groupCards = cards.filter(it => it.groupId === group.id).sort((a, b) => a.orderIndex - b.orderIndex);
          return (
            <div
              key={group.id}
              className="flex flex-col rounded-xl border bg-muted/20 shadow-sm border-border/50 overflow-hidden group/bucket transition-all duration-300 hover:border-primary/30"
            >
              <div className="p-4 bg-muted/40 border-b border-border/40 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">{idx + 1}</div>
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80">Category ({groupCards.length} {groupCards.length === 1 ? 'item' : 'items'})</Label>
                  </div>
                  <Button type="button" variant="ghost" size="icon" onClick={() => setDeleteConfig({ type: 'group', id: group.id })} disabled={groups.length <= 1} className="h-7 w-7 text-destructive/70 hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <Input value={group.title} onChange={(e) => handleUpdateGroupTitle(group.id, e.target.value)} placeholder="Enter category title..." className="h-9 text-sm font-bold bg-background border border-border focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary shadow-none transition-colors" />
              </div>
              <div className="flex-1 p-3 space-y-2 max-h-[400px] overflow-y-auto">
                {groupCards.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 px-4 text-center space-y-2 opacity-50">
                    <div className="p-2 rounded-full bg-muted/50"><Layers className="h-5 w-5 text-muted-foreground" /></div>
                    <p className="text-[11px] font-medium text-muted-foreground">No cards assigned yet</p>
                  </div>
                ) : (
                  groupCards.map((card) => (
                    <div key={card.id} className="flex items-center gap-2 bg-background rounded-lg p-1.5">
                      <div className="flex-1 relative">
                        <Input value={card.text} onChange={(e) => handleUpdateCardText(card.id, e.target.value)} placeholder="Card text..." maxLength={80} className="h-8 text-xs pr-10 border border-border bg-background focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary shadow-none transition-colors" />
                        <span className={cn("absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-mono transition-colors", card.text.length >= 80 ? "text-destructive font-bold" : "text-muted-foreground")}>{card.text.length}/80</span>
                      </div>
                      <Button type="button" variant="ghost" size="icon" onClick={() => handleDeleteCard(card.id)} className="h-7 w-7 text-destructive/70 hover:text-destructive hover:bg-destructive/10"><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  ))
                )}
              </div>
              <div className="p-3 bg-muted/20 border-t border-border/30">
                <Button type="button" variant="outline" size="sm" onClick={() => handleAddCard(group.id)} disabled={groupCards.length >= 80} className="w-full h-8 text-[11px] font-bold uppercase tracking-wider transition-all duration-200 border-dashed">
                  <Plus className="mr-1.5 h-3.5 w-3.5" />Add an Item
                </Button>
              </div>
            </div>
          );
        })}
        {groups.length < 4 && (
          <button type="button" onClick={handleAddGroup} className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/20 p-8 space-y-3 transition-all hover:bg-muted/30 hover:border-primary/30 group/add">
            <div className="p-3 rounded-full bg-muted group-hover/add:bg-primary/10 transition-colors"><Plus className="h-6 w-6 text-muted-foreground group-hover/add:text-primary" /></div>
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground group-hover/add:text-primary">Add Another Category</span>
          </button>
        )}
      </div>


      <DeleteConfirmationModal
        open={deleteConfig !== null}
        onOpenChange={() => setDeleteConfig(null)}
        onConfirm={() => {
          if (deleteConfig?.type === 'group') {
            handleDeleteGroup(deleteConfig.id);
          }
          setDeleteConfig(null);
        }}
        itemType={deleteConfig?.type === 'group' ? 'practice_group' : 'practice_card'}
      />
    </div>
  );
}
