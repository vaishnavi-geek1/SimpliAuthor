import { LayoutGrid, List, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CoursesHeaderProps {
  coursesCount: number;
  view: "grid" | "table";
  setView: (view: "grid" | "table") => void;
  sortKey: string;
  setSortKey: (key: string) => void;
  openNewCourseSheet: (e?: React.MouseEvent | React.KeyboardEvent) => void;
}

export const CoursesHeader = ({
  coursesCount,
  view,
  setView,
  sortKey,
  setSortKey,
  openNewCourseSheet,
}: CoursesHeaderProps) => {
  return (
    <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center justify-between mb-8 gap-4">
      <h1 className="text-3xl font-bold">
        Your Courses {coursesCount ? `(${coursesCount})` : ""}
      </h1>
      <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-md p-1">
          <Button
            variant={view === "grid" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setView("grid")}
            className="h-10 px-3"
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={view === "table" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setView("table")}
            className="h-10 px-3"
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
        <Select value={sortKey} onValueChange={setSortKey}>
          <SelectTrigger
            className="w-[220px] bg-white h-10"
            aria-label="Sort courses by"
          >
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="title:asc">A → Z</SelectItem>
            <SelectItem value="title:desc">Z → A</SelectItem>
            <SelectItem value="createdAt:desc">Newest to Oldest</SelectItem>
            <SelectItem value="createdAt:asc">Oldest to Newest</SelectItem>
          </SelectContent>
        </Select>
        <Button variant={"secondary"} onClick={(e) => openNewCourseSheet(e)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Course
        </Button>
      </div>
    </div>
  );
};
