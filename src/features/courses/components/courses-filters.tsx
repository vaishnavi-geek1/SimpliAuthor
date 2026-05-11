import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CoursesFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  selectedCreator: string;
  setSelectedCreator: (creator: string) => void;
  uniqueLanguages: string[];
  uniqueCreators: { value: string; label: string }[];
}

export const CoursesFilters = ({
  searchQuery,
  setSearchQuery,
  selectedLanguage,
  setSelectedLanguage,
  selectedCreator,
  setSelectedCreator,
  uniqueLanguages,
  uniqueCreators,
}: CoursesFiltersProps) => {
  return (
    <div className="flex items-center gap-4 mb-8 w-full flex-wrap">
      <div className="relative bg-white w-full md:w-[55%]">
        <Label htmlFor="search" className="sr-only">
          Search courses
        </Label>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground bg-white" />
        <Input
          type="search"
          id="search"
          placeholder="Search by title or description"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-white"
        />
      </div>
      <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
        <SelectTrigger
          className="w-[calc(50%-0.5rem)] md:w-[18%] bg-white h-10"
          aria-label="Filter courses by language"
        >
          <SelectValue placeholder="Filter by language" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Languages</SelectItem>
          {uniqueLanguages.map((lang) => (
            <SelectItem key={lang} value={lang}>
              {lang}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={selectedCreator} onValueChange={setSelectedCreator}>
        <SelectTrigger
          className="w-[calc(50%-0.5rem)] md:w-[20%] bg-white h-10"
          aria-label="Filter courses by creator"
        >
          <SelectValue placeholder="Filter by creator" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Creators</SelectItem>
          {uniqueCreators.map((c) => (
            <SelectItem key={c.value} value={c.value}>
              {c.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
