import React, { useState } from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, CheckCircle2, Circle, HelpCircle, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onSuggestQuiz?: () => void;
  isLoading?: boolean;
}

const QuizEditor: React.FC<QuizEditorProps> = ({
  block,
  onBlockUpdate,
  onSuggestQuiz,
  isLoading,
}) => {
  const questions = Array.isArray(block.content) ? block.content : [];

  const addQuestion = () => {
    const newQuestion = {
      id: `q${Date.now()}`,
      question: "New Question",
      options: ["Option 1", "Option 2"],
      correctAnswer: 0,
      quizType: "single-choice",
    };
    onBlockUpdate({ ...block, content: [...questions, newQuestion] });
  };

  const removeQuestion = (qIndex: number) => {
    onBlockUpdate({ ...block, content: questions.filter((_, i) => i !== qIndex) });
  };

  const updateQuestionText = (qIndex: number, text: string) => {
    const next = [...questions];
    next[qIndex] = { ...next[qIndex], question: text };
    onBlockUpdate({ ...block, content: next });
  };

  const updateOptionText = (qIndex: number, oIndex: number, text: string) => {
    const next = [...questions];
    const options = [...next[qIndex].options];
    options[oIndex] = text;
    next[qIndex] = { ...next[qIndex], options };
    onBlockUpdate({ ...block, content: next });
  };

  const addOption = (qIndex: number) => {
    const next = [...questions];
    next[qIndex] = { ...next[qIndex], options: [...next[qIndex].options, "New Option"] };
    onBlockUpdate({ ...block, content: next });
  };

  const removeOption = (qIndex: number, oIndex: number) => {
    const next = [...questions];
    const options = next[qIndex].options.filter((_: any, i: number) => i !== oIndex);
    next[qIndex] = { ...next[qIndex], options };
    onBlockUpdate({ ...block, content: next });
  };

  const setCorrectAnswer = (qIndex: number, oIndex: number) => {
    const next = [...questions];
    next[qIndex] = { ...next[qIndex], correctAnswer: oIndex };
    onBlockUpdate({ ...block, content: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Label className="text-lg font-bold flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-primary" />
          Quiz Questions
        </Label>
        <Button
          variant="secondary"
          size="sm"
          onClick={onSuggestQuiz}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          Suggest with AI
        </Button>
      </div>

      <div className="space-y-8">
        {questions.map((q, qIndex) => (
          <div key={q.id} className="p-4 rounded-lg border bg-card space-y-4 shadow-sm relative group">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => removeQuestion(qIndex)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>

            <div className="space-y-2">
              <Label>Question {qIndex + 1}</Label>
              <Input
                value={q.question}
                onChange={(e) => updateQuestionText(qIndex, e.target.value)}
                className="font-semibold"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-sm text-muted-foreground">Options (select correct one)</Label>
              {q.options.map((option: string, oIndex: number) => (
                <div key={oIndex} className="flex gap-2 items-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCorrectAnswer(qIndex, oIndex)}
                    className={cn(
                      "flex-shrink-0 transition-colors",
                      q.correctAnswer === oIndex ? "text-green-600 bg-green-50" : "text-muted-foreground"
                    )}
                  >
                    {q.correctAnswer === oIndex ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </Button>
                  <Input
                    value={option}
                    onChange={(e) => updateOptionText(qIndex, oIndex, e.target.value)}
                    className={cn(q.correctAnswer === oIndex && "border-green-200 bg-green-50/30")}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeOption(qIndex, oIndex)}
                    disabled={q.options.length <= 2}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              ))}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => addOption(qIndex)}
                className="text-xs"
              >
                <Plus className="mr-1 h-3 w-3" />
                Add Option
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Button
        variant="outline"
        className="w-full border-dashed py-6"
        onClick={addQuestion}
      >
        <Plus className="mr-2 h-4 w-4" />
        Add New Question
      </Button>
    </div>
  );
};

export default QuizEditor;
