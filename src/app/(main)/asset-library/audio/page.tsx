"use client";

import { useState, useMemo, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  MoreHorizontal,
  UploadCloud,
  LayoutGrid,
  List,
  Music,
  Trash2,
  AlertTriangle,
  Eye,
  Database,
  Wand2
} from "lucide-react";
import { format } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

// Import the shared components and types
import { UploadAudioSheet } from "../components";
import { Asset, mapApiFileToAsset } from "../types";
import {
  useFilesInfinite,
  useDeleteFile,
  useFileDetails,
  useUpdateFile,
  useContentTypes,
  useActiveUsers,
} from "@/features/file-library/api/use-files";
import { Skeleton } from "@/components/ui/skeleton";
import { LibraryAudioPlayer } from "@/features/file-library/components/LibraryAudioPlayer";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { formatBytes } from "@/lib/utils";

type ViewType = "grid" | "table";

export default function AudioPage() {
  const [view, setView] = useState<ViewType>(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem("asset_audio_view");
      if (saved === "grid" || saved === "table") return saved as ViewType;
    }
    return "table";
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [fileTypeFilter, setFileTypeFilter] = useState("all");
  const [uploaderFilter, setUploaderFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("");
  const [activeTab, setActiveTab] = useState("uploaded");
  const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isUploadAudioSheetOpen, setIsUploadAudioSheetOpen] = useState(false);

  const { toast } = useToast();
  const deleteFileMutation = useDeleteFile();
  const updateFileMutation = useUpdateFile();
  const fileDetails = useFileDetails();
  const activeUsersQuery = useActiveUsers();
  const contentTypesQuery = useContentTypes("audio");

  // Local debounced value hook
  function useDebouncedValue<T>(value: T, delayMs: number) {
    const [debounced, setDebounced] = useState<T>(value);
    useEffect(() => {
      const handle = setTimeout(() => setDebounced(value), delayMs);
      return () => clearTimeout(handle);
    }, [value, delayMs]);
    return debounced;
  }

  const debouncedSearchQuery = useDebouncedValue(searchQuery, 400);
  const debouncedTagFilter = useDebouncedValue(tagFilter, 400);

  const uploaderNameToIdMap = useMemo(() => {
    const map: Record<string, string> = {};
    const users = activeUsersQuery.data?.data || [];
    users.forEach((u) => {
      const fullName = [u.firstName, u.lastName].filter(Boolean).join(" ");
      const display = fullName || u.email || "";
      const id = u.email || u.id || u.userId || "";
      if (display && id) map[display] = id;
    });
    return map;
  }, [activeUsersQuery.data]);

  const filters = useMemo(() => {
    const f: any = {};
    if (fileTypeFilter !== "all") f.contentTypeDetail = fileTypeFilter;
    if (uploaderFilter !== "all") f.uploader = uploaderNameToIdMap[uploaderFilter] || uploaderFilter;
    if (debouncedSearchQuery.trim()) f.name = debouncedSearchQuery.trim();
    if (debouncedTagFilter.trim()) f.tag = debouncedTagFilter.trim();
    return Object.keys(f).length > 0 ? f : undefined;
  }, [fileTypeFilter, uploaderFilter, debouncedSearchQuery, debouncedTagFilter, uploaderNameToIdMap]);

  const infinite = useFilesInfinite(10, "audio", filters);

  const allAudio = useMemo(() => {
    const files = infinite.data?.pages.flatMap((page) => page.items) || [];
    return files
      .filter((file) => (file.contentType || "").startsWith("audio/"))
      .map(mapApiFileToAsset);
  }, [infinite.data]);

  const uniqueUploaders = useMemo(() => {
    const users = activeUsersQuery.data?.data || [];
    const set = new Set<string>();
    users.forEach((u) => {
      const fullName = [u.firstName, u.lastName].filter(Boolean).join(" ");
      const display = fullName || u.email || "";
      if (display) set.add(display);
    });
    return Array.from(set);
  }, [activeUsersQuery.data]);

  useEffect(() => {
    infinite.refetch();
  }, [filters, activeTab]);

  const handleAssetClick = async (asset: Asset) => {
    setSelectedAsset(asset);
    setIsDetailsOpen(true);
    try {
      const details = await fileDetails.mutateAsync(asset.id);
      if (details?.data) {
        const d = details.data;
        setSelectedAsset(prev => prev ? {
          ...prev,
          size: d.fileSize || prev.size,
          type: d.contentType || prev.type,
          uploadedBy: d.createdByUser ? [d.createdByUser.firstName, d.createdByUser.lastName].filter(Boolean).join(' ') || d.createdByUser.email : prev.uploadedBy,
        } : prev);
      }
    } catch (e) {
      console.error("Failed to load audio details:", e);
    }
  };

  const handleDeleteAsset = async () => {
    if (!assetToDelete) return;
    try {
      await deleteFileMutation.mutateAsync(assetToDelete.id);
      toast({ title: "Success", description: "Audio deleted successfully" });
      setAssetToDelete(null);
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete audio", variant: "destructive" });
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("asset_audio_view", view);
    }
  }, [view]);

  const AssetActions = ({ asset }: { asset: Asset }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" onClick={(e) => e.stopPropagation()}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleAssetClick(asset); }}>
          <Eye className="mr-2 h-4 w-4" /> View Details
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-destructive"
          onClick={(e) => { e.stopPropagation(); setAssetToDelete(asset); }}
        >
          <Trash2 className="mr-2 h-4 w-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col overflow-hidden px-4">
      <div className="pt-6">
        <TabsList className="inline-flex h-9 items-center justify-start rounded-lg bg-muted p-1 text-muted-foreground w-full sm:w-auto mb-2 overflow-x-auto overflow-y-hidden no-scrollbar">
          <TabsTrigger value="uploaded" className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
            <UploadCloud className="h-4 w-4 mr-2" /> Uploaded
          </TabsTrigger>
          <TabsTrigger value="ai" disabled className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
            <Wand2 className="h-4 w-4 mr-2" /> AI Generated (Coming soon)
          </TabsTrigger>
        </TabsList>
      </div>

      <div className="flex-1 overflow-auto bg-white border rounded-lg">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
            <div>
              <h2 className="text-xl font-semibold mb-1">Uploaded Audio</h2>
              <p className="text-sm text-muted-foreground">Audio tracks uploaded manually by your team.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button onClick={() => setIsUploadAudioSheetOpen(true)} className="flex-1 sm:flex-none">
                <UploadCloud className="mr-2 h-4 w-4" /> Upload Audio
              </Button>
              <div className="flex items-center gap-1 p-1">
                <Button variant={view === "grid" ? "secondary" : "outline"} size="sm" onClick={() => setView("grid")} className="h-10 px-3">
                  <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button variant={view === "table" ? "secondary" : "outline"} size="sm" onClick={() => setView("table")} className="h-10 px-3">
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by name" className="pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
              <SelectTrigger><SelectValue placeholder="All Types" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {contentTypesQuery.data?.data?.map((t: string) => (
                  <SelectItem key={t} value={t}>{t.split('/')[1]?.toUpperCase()}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={uploaderFilter} onValueChange={setUploaderFilter}>
              <SelectTrigger><SelectValue placeholder="All Uploaders" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Uploaders</SelectItem>
                {uniqueUploaders.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Filter by tag" className="pl-8" value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} />
            </div>
          </div>

          {view === "table" ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Thumbnail</TableHead>
                  <TableHead>File Name</TableHead>
                  <TableHead className="hidden md:table-cell">Upload Date</TableHead>
                  <TableHead className="hidden lg:table-cell">Uploaded By</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {infinite.isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-12 w-full" /></TableCell></TableRow>
                  ))
                ) : allAudio.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No audio assets found.</TableCell></TableRow>
                ) : (
                  allAudio.map(asset => (
                    <TableRow key={asset.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleAssetClick(asset)}>
                      <TableCell>
                        <div className="w-10 h-10 rounded bg-emerald-50 flex items-center justify-center text-emerald-500">
                          <Music className="h-5 w-5" />
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{asset.name}</TableCell>
                      <TableCell className="hidden md:table-cell">{format(asset.uploadedAt, 'PP')}</TableCell>
                      <TableCell className="hidden lg:table-cell">{asset.uploadedBy}</TableCell>
                      <TableCell className="text-right"><AssetActions asset={asset} /></TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {allAudio.map(asset => (
                <div key={asset.id} className="group cursor-pointer" onClick={() => handleAssetClick(asset)}>
                  <div className="aspect-square rounded-lg bg-emerald-50 border flex items-center justify-center text-emerald-500 mb-2 relative overflow-hidden group-hover:border-emerald-200 transition-colors">
                    <Music className="h-12 w-12" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                  </div>
                  <p className="text-sm font-medium truncate">{asset.name}</p>
                </div>
              ))}
            </div>
          )}

          {infinite.hasNextPage && (
            <div className="flex justify-center mt-8">
              <Button variant="outline" onClick={() => infinite.fetchNextPage()} disabled={infinite.isFetchingNextPage}>
                {infinite.isFetchingNextPage ? "Loading..." : "Load More"}
              </Button>
            </div>
          )}
        </div>
      </div>

      <UploadAudioSheet open={isUploadAudioSheetOpen} onOpenChange={setIsUploadAudioSheetOpen} onSave={() => infinite.refetch()} />

      <AlertDialog open={!!assetToDelete} onOpenChange={() => setAssetToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete "{assetToDelete?.name}".</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={handleDeleteAsset}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          {selectedAsset && (
            <div className="py-6 space-y-6">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" /> Asset Details
              </h3>
              
              <div className="bg-emerald-50/50 rounded-xl p-6 flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-6">
                  <Music className="h-8 w-8 text-emerald-500" />
                </div>
                <LibraryAudioPlayer url={selectedAsset.url} name={selectedAsset.name} />
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">File Name</h4>
                  <p className="text-sm font-semibold break-all">{selectedAsset.name}</p>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Type</h4>
                    <p className="text-sm font-medium">{selectedAsset.type}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Size</h4>
                    <p className="text-sm font-medium">{formatBytes(selectedAsset.size)}</p>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Uploaded Date</h4>
                  <p className="text-sm font-medium">{format(selectedAsset.uploadedAt, 'PPP')}</p>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </Tabs>
  );
}
