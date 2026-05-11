import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '@/components/ui/select';

interface AssetFiltersProps {
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    fileTypeFilter: string;
    setFileTypeFilter: (val: string) => void;
    uploaderFilter: string;
    setUploaderFilter: (val: string) => void;
    tagFilter: string;
    setTagFilter: (val: string) => void;
    uniqueTypes: string[];
    uniqueUploaders: string[];
    isLoadingTypes: boolean;
    isLoadingUsers: boolean;
    typePlaceholder?: string;
}

export const AssetFilters = ({
    searchQuery,
    setSearchQuery,
    fileTypeFilter,
    setFileTypeFilter,
    uploaderFilter,
    setUploaderFilter,
    tagFilter,
    setTagFilter,
    uniqueTypes,
    uniqueUploaders,
    isLoadingTypes,
    isLoadingUsers,
    typePlaceholder = "All Types"
}: AssetFiltersProps) => {
    const formatTypeLabel = (t: string) => {
        const label = typeof t === 'string' && t.includes('/') ? t.split('/')[1] : t;
        return label.toUpperCase();
    };

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="w-full relative">
                <Input
                    placeholder="Search by name"
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <Select value={fileTypeFilter} onValueChange={setFileTypeFilter} disabled={isLoadingTypes}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder={isLoadingTypes ? "Loading ..." : typePlaceholder} />
                </SelectTrigger>
                <SelectContent position="popper" side="bottom" sideOffset={4} className="max-h-80 overflow-auto">
                    <SelectItem value="all">{typePlaceholder}</SelectItem>
                    {uniqueTypes.map(type => (
                        <SelectItem key={type} value={type}>{formatTypeLabel(type)}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select value={uploaderFilter} onValueChange={setUploaderFilter} disabled={isLoadingUsers}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder={isLoadingUsers ? "Loading ..." : "All Uploaders"} />
                </SelectTrigger>
                <SelectContent position="popper" side="bottom" sideOffset={4} className="max-h-80 overflow-auto">
                    <SelectItem value="all">All Uploaders</SelectItem>
                    {uniqueUploaders.map(uploader => (
                        <SelectItem key={uploader} value={uploader}>{uploader}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <div className="w-full relative">
                <Input
                    placeholder="Filter by tag"
                    className="pl-8"
                    value={tagFilter}
                    onChange={(e) => setTagFilter(e.target.value)}
                />
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
        </div>
    );
};
