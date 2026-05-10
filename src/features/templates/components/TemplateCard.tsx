"use client";

import { useRouter } from "next/navigation";
import { 
  Card, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { badgeVariants } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Template } from "@/types/course";
import { TemplateActions } from "./TemplateActions";

interface TemplateCardProps {
  template: Template;
  onEdit: (template: Template) => void;
  onDelete: (template: Template) => void;
}

export function TemplateCard({ template, onEdit, onDelete }: TemplateCardProps) {
  const router = useRouter();

  const handleNavigate = () => {
    router.push(`/lesson-templates/editor/${template.id}`);
  };

  return (
    <Card className="flex flex-col hover:shadow-md transition-shadow transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
      <div
        className="flex-grow cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-t-lg"
        tabIndex={0}
        role="button"
        aria-label={`View details for ${template.name}`}
        onClick={handleNavigate}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleNavigate();
          }
        }}
      >
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="truncate">{template.name}</CardTitle>
          </div>
          <CardDescription className="line-clamp-2 mt-1">{template.description}</CardDescription>
        </CardHeader>
      </div>
      <CardFooter className="flex items-center justify-between pt-0 px-6 pb-4">
        <button
          type="button"
          className={cn(
            badgeVariants({ variant: "secondary" }),
            "capitalize cursor-default",
          )}
          aria-label={`${template.blockCount || 0} blocks`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {template.blockCount || 0} Blocks
        </button>
        <TemplateActions 
          template={template} 
          onEdit={onEdit} 
          onDelete={onDelete} 
        />
      </CardFooter>
    </Card>
  );
}
