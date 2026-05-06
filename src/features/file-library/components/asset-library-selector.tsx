"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  CheckCircle,
  Database,
  UploadCloud,
  Wand2,
  LayoutGrid,
  List,
  Sparkles,
  Loader2,
  FolderOpen,
  Music,
  Volume2,
  Headphones,
} from "lucide-react";
import { FileAsset } from "@/types/course";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatBytes } from "@/lib/utils";
// Using native scroll container instead of Radix ScrollArea
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  useActiveUsers,
  useContentTypes,
  useFileInfinite,
  useFilesInfinite,
} from "@/features/file-library/api/use-files";
import { Asset, mapApiFileToAsset } from "@/app/(main)/asset-library/types";
import { UploadImageSheet, GenerateImageSheet, UploadAudioSheet } from "@/app/(main)/asset-library/components";
import { LibraryAudioPlayer } from "./LibraryAudioPlayer";

interface AssetLibrarySelectorProps {
  onSelectImage: (image: FileAsset) => void;
  type?: "image" | "video" | "document" | "audio";
  // notify parent when selection changes (so parent can render Insert button)
  onSelectionChange?: (image: FileAsset | null) => void;
}

type ViewType = "grid" | "table";

const isSvgAsset = (asset: { type?: string | null; name?: string | null }) => {
  const type = asset.type?.toLowerCase?.() || "";
  const name = asset.name?.toLowerCase?.() || "";
  return type.includes("svg") || name.endsWith(".svg");
};

const AssetSection = ({
  assets,
  onAssetClick,
  selectedAssetId,
  view,
}: {
  assets: FileAsset[];
  onAssetClick: (asset: FileAsset) => void;
  selectedAssetId: string | null;
  view: ViewType;
}) => {
  const handleKeyDown = (e: React.KeyboardEvent, asset: FileAsset) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onAssetClick(asset);
    }
  };

  if (assets.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <FolderOpen className="mx-auto h-12 w-12" />
        <h3 className="mt-4 text-lg font-semibold">No assets found</h3>
        <p className="mt-1 text-sm">There are no items in this category.</p>
      </div>
    );
  }

  if (view === "grid") {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {assets.map((asset) => (
          <Card
            key={asset.id}
            className={cn(
              "group cursor-pointer transition-all duration-200 overflow-hidden border-2",
              selectedAssetId === asset.id ? "border-primary ring-2 ring-primary/20" : "border-transparent hover:border-primary/50"
            )}
            onClick={() => onAssetClick(asset)}
            tabIndex={0}
            role="button"
            onKeyDown={(e) => handleKeyDown(e, asset)}
            aria-label={`Select asset: ${asset.name}`}
          >
            <div className="relative aspect-square bg-muted/30">
              {asset.type?.startsWith?.("image/") ? (
                isSvgAsset(asset) ? (
                  <Image
                    src={asset.url}
                    alt={asset.name}
                    className="absolute inset-0 w-full h-full object-contain p-2"
                    fill
                    unoptimized
                  />
                ) : (
                  <Image
                    src={asset.url}
                    alt={asset.name}
                    fill
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-110"
                    unoptimized
                  />
                )
              ) : asset.type?.startsWith?.("video/") ? (
                <video
                  src={asset.url}
                  className="object-cover w-full h-full"
                  muted
                  playsInline
                  loop
                />
              ) : asset.type?.startsWith?.("audio/") ? (
                <div className="flex items-center justify-center h-full bg-emerald-50">
                  <Music className="h-10 w-10 text-emerald-500" />
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <Sparkles className="h-8 w-8 text-muted-foreground/50" />
                </div>
              )}
              {selectedAssetId === asset.id && (
                <div className="absolute inset-0 bg-primary/20 flex items-center justify-center backdrop-blur-[1px]">
                  <div className="bg-white rounded-full p-1 shadow-lg">
                    <CheckCircle className="h-6 w-6 text-primary" />
                  </div>
                </div>
              )}
            </div>
            <CardFooter className="p-2 border-t bg-card">
              <p className="text-[10px] font-medium truncate w-full" title={asset.name}>
                {asset.name}
              </p>
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[80px]">Thumbnail</TableHead>
          <TableHead>File Name</TableHead>
          <TableHead>Uploaded By</TableHead>
          <TableHead>Upload Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.map((asset: any) => (
          <TableRow
            key={asset.id}
            className={cn(
              "cursor-pointer focus-visible:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
              selectedAssetId === asset.id && "bg-muted"
            )}
            onClick={() => onAssetClick(asset)}
            tabIndex={0}
            role="button"
            onKeyDown={(e) => handleKeyDown(e, asset)}
            aria-label={`Select asset: ${asset.name}`}
          >
            <TableCell>
              {asset.type?.startsWith?.("image/") ? (
                isSvgAsset(asset) ? (
                  <Image
                    src={asset.url}
                    alt={asset.name}
                    className="rounded-md object-contain w-10 h-10"
                    width={40}
                    height={40}
                    unoptimized
                  />
                ) : (
                  <Image
                    src={asset?.url}
                    alt={asset?.name}
                    width={40}
                    height={40}
                    className="rounded-md object-contain w-10 h-10"
                    unoptimized
                  />
                )
              ) : asset.type?.startsWith?.("video/") ? (
                <video
                  src={asset.url}
                  width={40}
                  height={40}
                  className="rounded-md object-cover w-10 h-10"
                  muted
                  playsInline
                  loop
                />
              ) : asset.type?.startsWith?.("audio/") ? (
                <div className="rounded-md bg-emerald-50 flex items-center justify-center w-10 h-10 text-emerald-500">
                  <Music className="h-5 w-5" />
                </div>
              ) : (
                <div className="rounded-md bg-muted/30 flex items-center justify-center w-10 h-10 text-xs">
                  {asset.name?.slice(0, 3).toUpperCase()}
                </div>
              )}
            </TableCell>
            <TableCell className="font-medium">{asset.name}</TableCell>
            <TableCell>
              {asset?.uploadedBy ? `${asset?.uploadedBy}` : "N/A"}
            </TableCell>
            <TableCell>
              {asset?.updatedAt
                ? format(new Date(asset.updatedAt), "PP")
                : asset?.createdAt
                  ? format(new Date(asset.createdAt), "PP")
                  : "N/A"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

const UploadImageDropdown = ({
  setIsUploadImageSheetOpen,
}: {
  setIsUploadImageSheetOpen: (open: boolean) => void;
}) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button>
          <UploadCloud className="mr-2 h-4 w-4" /> Upload Image
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => setIsUploadImageSheetOpen(true)}>
          From Device
        </DropdownMenuItem>
        <DropdownMenuItem disabled>From Google Drive</DropdownMenuItem>
        <DropdownMenuItem disabled>From OneDrive</DropdownMenuItem>
        <DropdownMenuItem disabled>From Dropbox</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export function AssetLibrarySelector({
  onSelectImage,
  type,
  onSelectionChange,
}: AssetLibrarySelectorProps) {
  // loading is derived from the infinite hook
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<FileAsset | null>(null);
  const [view, setView] = useState<ViewType>("grid");

  const [typeFilter, setTypeFilter] = useState("all");
  const [uploaderFilter, setUploaderFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("");
  const [isUploadImageSheetOpen, setIsUploadImageSheetOpen] = useState(false);
  const [isUploadAudioSheetOpen, setIsUploadAudioSheetOpen] = useState(false);
  const [isGenerateSheetOpen, setIsGenerateSheetOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("uploaded");

  const generatedByAI = useMemo(() => {
    if (activeTab === 'uploaded') return false;
    if (activeTab === 'ai') return true;
    return undefined;
  }, [activeTab]);

  const contentTypesQuery = useContentTypes(type);
  const uniqueTypes = contentTypesQuery.data?.data || [];

  const activeUsersQuery = useActiveUsers();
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

  // Debounce search query
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const filters = useMemo(() => ({
    contentTypeDetail: typeFilter !== "all" ? typeFilter : undefined,
    uploader:
      uploaderFilter !== "all"
        ? uploaderNameToIdMap[uploaderFilter]
        : undefined,
    name: debouncedSearchQuery.trim() || undefined,
    tag: tagFilter.trim() || undefined,
    generatedByAI: generatedByAI,
  }), [typeFilter, uploaderFilter, uploaderNameToIdMap, debouncedSearchQuery, tagFilter, generatedByAI]);

  const infinite = useFileInfinite(10, type, filters);

  const loading = infinite.isLoading;

  const handleSaveGeneratedAsset = (asset: Asset) => {
    infinite.refetch();
  };

  // notify parent when selected asset changes
  useEffect(() => {
    try {
      onSelectionChange?.(selectedAsset);
    } catch (e) {
      // swallow
    }
  }, [selectedAsset, onSelectionChange]);

  // Scroll-based pagination: observe ScrollArea scroll position and fetch next page when near bottom
  // const scrollAreaRef = useRef<HTMLDivElement | null>(null);

  // const handleScroll = useCallback(
  //   (e: React.UIEvent<HTMLDivElement>) => {
  //     const target = e.currentTarget;
  //     // distance from bottom
  //     const distanceFromBottom =
  //       target.scrollHeight - target.scrollTop - target.clientHeight;
  //     const THRESHOLD = 300; // px before bottom to trigger load
  //     if (
  //       distanceFromBottom <= THRESHOLD &&
  //       infinite.hasNextPage &&
  //       !infinite.isFetchingNextPage
  //     ) {
  //       infinite.fetchNextPage();
  //     }
  //   },
  //   [infinite]
  // );

  // const allImages = useMemo(() => {
  //   const allFiles = infinite.data?.pages.flatMap((page) => page.items) || [];
  //   try {
  //     const imageFiles = allFiles.filter((file) => {
  //       const contentType = file.contentType || "";
  //       return contentType.startsWith("image/");
  //     });
  //     return imageFiles.map((file) => ({
  //       ...mapApiFileToAsset(file),
  //       uploadedAt: (file as any).uploadedAt
  //         ? new Date((file as any).uploadedAt).toISOString()
  //         : "", // Ensure uploadedAt is a string
  //     }));
  //   } catch (error) {
  //     console.error("Error mapping files to assets:", error);
  //     return [];
  //   }
  // }, [infinite.data]);

  const assetsList = useMemo(() => {
    const allFiles = infinite.data?.pages.flatMap((page) => page.items) || [];
    try {
      const filterFn = (file: any) => {
        const contentType = file.contentType || "";
        if (type === "image") return contentType.startsWith("image/");
        if (type === "video") return contentType.startsWith("video/");
        if (type === "audio") return contentType.startsWith("audio/");
        if (type === "document") {
          // treat non-image/video/audio as document (PDF, docx, etc.)
          return (
            !contentType.startsWith("image/") &&
            !contentType.startsWith("video/") &&
            !contentType.startsWith("audio/")
          );
        }
        // default: include all
        return true;
      };
      const filtered = allFiles.filter(filterFn);
      return filtered.map((file) => ({
        ...mapApiFileToAsset(file),
        updatedAt: (file as any).updatedAt ? new Date((file as any).updatedAt).toISOString() : "",
        createdAt: (file as any).createdAt ? new Date((file as any).createdAt).toISOString() : "",
      })) as unknown as FileAsset[];
    } catch (error) {
      console.error("Error mapping files to assets:", error);
      return [];
    }
  }, [infinite.data, type]);

  // Filter based on source to be safe, but API already handles the bulk of it
  const displayedAssets = assetsList;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div
        className={cn(
          "flex flex-1 gap-6 overflow-hidden",
          (type !== "image" && type !== "audio") && "flex-col"
        )}
      >
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-full overflow-hidden">
            <div className="flex-shrink-0 mb-4 border-b pb-2">
              <TabsList className="inline-flex h-9 items-center justify-start rounded-lg bg-muted p-1 text-muted-foreground w-full sm:w-auto mb-2">
                <TabsTrigger value="uploaded" className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                  <UploadCloud className="h-4 w-4 mr-2" />
                  Uploaded
                </TabsTrigger>
                <TabsTrigger value="ai" className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                  <Wand2 className="h-4 w-4 mr-2" />
                  AI Generated
                </TabsTrigger>
              </TabsList>

              <div className="flex justify-between items-center mt-2 gap-4">
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    {activeTab === 'uploaded' ? 'My Uploads' : activeTab === 'ai' ? 'AI Generated' : 'Library Assets'}
                  </span>
                </div>

                <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-lg">
                  <Button
                    variant={view === "grid" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setView("grid")}
                    className="h-8 w-8 p-0"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={view === "table" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setView("table")}
                    className="h-8 w-8 p-0"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search-assets"
                    name="search"
                    placeholder="Search by name"
                    className="pl-9 bg-muted/30 border-none h-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-[140px] bg-muted/30 border-none h-10">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {uniqueTypes.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t.split("/")[1]?.toUpperCase() || t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {type === "image" && (
                  <Select value={uploaderFilter} onValueChange={setUploaderFilter}>
                    <SelectTrigger className="w-[140px] bg-muted/30 border-none h-10">
                      <SelectValue placeholder="Uploader" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Uploaders</SelectItem>
                      {uniqueUploaders.map((uploader) => (
                        <SelectItem key={uploader} value={uploader}>
                          {uploader}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                <div className="w-[160px] relative">
                  <Input
                    id="tag-filter"
                    name="tag-filter"
                    placeholder="Filter by tag"
                    className="pl-9 bg-muted/30 border-none h-10"
                    value={tagFilter}
                    onChange={(e) => setTagFilter(e.target.value)}
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 pb-6 custom-scrollbar">
              {loading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <Skeleton key={i} className="aspect-square rounded-lg" />
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="mt-0 outline-none focus:ring-0">
                    {type === "image" && (
                      <div className="flex justify-end mb-4 pr-1">
                        {activeTab === 'uploaded' ? (
                          <UploadImageDropdown
                            setIsUploadImageSheetOpen={setIsUploadImageSheetOpen}
                          />
                        ) : (
                          <Button onClick={() => setIsGenerateSheetOpen(true)}>
                            <Wand2 className="mr-2 h-4 w-4" /> Generate Image
                          </Button>
                        )}
                      </div>
                    )}
                    {type === "audio" && (
                      <div className="flex justify-end mb-4 pr-1">
                        <Button onClick={() => setIsUploadAudioSheetOpen(true)}>
                          <UploadCloud className="mr-2 h-4 w-4" /> Upload Audio
                        </Button>
                      </div>
                    )}
                    <AssetSection
                      assets={displayedAssets}
                      onAssetClick={setSelectedAsset}
                      selectedAssetId={selectedAsset?.id || null}
                      view={view}
                    />

                    {infinite.hasNextPage && (
                      <div className="flex justify-center py-8">
                        <Button
                          variant="outline"
                          disabled={infinite.isFetchingNextPage}
                          onClick={() => infinite.fetchNextPage()}
                          className="px-8"
                        >
                          {infinite.isFetchingNextPage ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Loading...
                            </>
                          ) : (
                            "Load More"
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Tabs>
        </div>

        {(type === "image" || type === "audio") && (
          <div className="hidden lg:flex w-80 flex-col bg-muted/20 rounded-xl border p-5 overflow-hidden">
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              Asset Details
            </h3>

            <div className="flex-1 overflow-y-auto pr-1 space-y-6 custom-scrollbar">
              {selectedAsset ? (
                <>
                  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                    {/* Small Thumbnail Preview */}
                    <div className="relative w-full h-40 rounded-lg overflow-hidden bg-muted/30 border border-black/5 flex items-center justify-center">
                      {selectedAsset.type?.startsWith?.("audio/") ? (
                        <div className="flex flex-col items-center justify-center w-full h-full bg-emerald-50/20 p-4">
                          <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center mb-2">
                            <Headphones className="h-5 w-5 text-emerald-500" />
                          </div>
                          <LibraryAudioPlayer url={selectedAsset.url} name={selectedAsset.name} />
                        </div>
                      ) : (
                        <Image
                          src={selectedAsset.url}
                          alt={selectedAsset.name}
                          fill
                          sizes="320px"
                          className="object-contain"
                          unoptimized
                        />
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">File Name</h4>
                      <p className="text-sm font-semibold break-all leading-relaxed">
                        {selectedAsset.name}
                      </p>
                    </div>

                    <Separator className="opacity-50" />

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
                      <p className="text-sm font-medium">
                        {selectedAsset.updatedAt
                          ? format(new Date(selectedAsset.updatedAt), "PPP")
                          : selectedAsset.createdAt
                            ? format(new Date(selectedAsset.createdAt), "PPP")
                            : "N/A"}
                      </p>
                    </div>

                    {selectedAsset.tags && selectedAsset.tags.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Tags</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedAsset.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-md border border-primary/20"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-20 px-4">
                  <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
                    <FolderOpen className="h-8 w-8 text-muted-foreground/40" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">No Asset Selected</p>
                    <p className="text-xs text-muted-foreground mt-1">Select an item from the library to view its properties.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      {/* Insert button is rendered by parent dialog (ImageLibrary) via selection callback */}

      <UploadImageSheet
        open={isUploadImageSheetOpen}
        onOpenChange={setIsUploadImageSheetOpen}
        onSave={handleSaveGeneratedAsset}
      />
      <UploadAudioSheet
        open={isUploadAudioSheetOpen}
        onOpenChange={setIsUploadAudioSheetOpen}
        onSave={handleSaveGeneratedAsset}
      />
      <GenerateImageSheet
        open={isGenerateSheetOpen}
        onOpenChange={setIsGenerateSheetOpen}
        onSave={handleSaveGeneratedAsset}
      />
    </div>
  );
}
