"use client";

import { useRouter } from "next/navigation";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { badgeVariants } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Template } from "@/types/course";
import { TemplateActions } from "./TemplateActions";

interface TemplateTableProps {
  templates: Template[];
  onEdit: (template: Template) => void;
  onDelete: (template: Template) => void;
}

export function TemplateTable({ templates, onEdit, onDelete }: TemplateTableProps) {
  const router = useRouter();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Blocks</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {templates.map((template) => (
          <TableRow
            key={template.id}
            className="cursor-pointer hover:bg-muted/50"
            onClick={(e) => {
              if (e.defaultPrevented) return;
              router.push(`/lesson-templates/editor/${template.id}`);
            }}
          >
            <TableCell className="font-medium">{template.name}</TableCell>
            <TableCell className="max-w-sm truncate">{template.description}</TableCell>
            <TableCell>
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
                {template.blockCount || 0}
              </button>
            </TableCell>
            <TableCell className="text-right">
              <TemplateActions 
                template={template} 
                onEdit={onEdit} 
                onDelete={onDelete} 
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
