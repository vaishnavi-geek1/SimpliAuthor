import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CourseContentHeaderProps {
  moduleCount: number;
  onAddModule: (e: React.MouseEvent) => void;
}

export const CourseContentHeader = ({ moduleCount, onAddModule }: CourseContentHeaderProps) => {
  return (
    <div className="flex flex-wrap md:flex-nowrap lg:flex-nowrap items-center justify-between gap-4 mb-4">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        Course Content
        <span className="text-lg font-normal text-muted-foreground">
          ({moduleCount} {moduleCount === 1 ? "Module" : "Modules"})
        </span>
      </h2>
      <Button onClick={onAddModule} variant={"secondary"}>
        <PlusCircle className="mr-2 h-4 w-4" />
        New Module
      </Button>
    </div>
  );
};
