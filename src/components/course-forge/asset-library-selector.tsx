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
} from "lucide-react";
import { FileAsset } from "@/types/course";
import { Skeleton } from "../ui/skeleton";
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
} from "../ui/select";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "../ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "../ui/separator";
import { Label } from "../ui/label";
import {
  useActiveUsers,
  useContentTypes,
  useFileInfinite,
  useFilesInfinite,
} from "@/hooks/use-files";
import { Asset, mapApiFileToAsset } from "@/app/(main)/asset-library/types";
import { UploadImageSheet, GenerateImageSheet } from "@/app/(main)/asset-library/components";

interface AssetLibrarySelectorProps {
  onSelectImage: (image: FileAsset) => void;
  type?: "image" | "video" | "document";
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
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {assets.map((asset) => (
          <Card
            key={asset.id}
            className={cn(
              "group cursor-pointer transition-all overflow-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
              selectedAssetId === asset.id && "ring-2 ring-primary"
            )}
            onClick={() => onAssetClick(asset)}
            tabIndex={0}
            role="button"
            onKeyDown={(e) => handleKeyDown(e, asset)}
            aria-label={`Select asset: ${asset.name}`}
          >
            <div className="relative aspect-square">
              {/* <Image
                src={asset.url}
                alt={asset.name}
                fill
                className="object-cover"
              /> */}
              {asset.type?.startsWith?.("image/") ? (
                isSvgAsset(asset) ? (
                  <img
                    src={asset.url}
                    alt={asset.name}
                    className="absolute inset-0 w-full h-full object-contain"
                  />
                ) : (
                  <Image
                    src={asset.url}
                    alt={asset.name}
                    fill
                    className="object-contain"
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
              ) : (
                // fallback: show image if available else name placeholder
                <div className="flex items-center justify-center h-full">
                  <Sparkles className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              {selectedAssetId === asset.id && (
                <div className="absolute inset-0 bg-primary/60 flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-primary-foreground" />
                </div>
              )}
            </div>
            <CardFooter className="p-2">
              <p className="text-xs font-medium truncate" title={asset.name}>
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
                  <img
                    src={asset.url}
                    alt={asset.name}
                    className="rounded-md object-contain w-10 h-10"
                  />
                ) : (
                  <Image
                    src={asset?.url}
                    alt={asset?.name}
                    width={40}
                    height={40}
                    className="rounded-md object-contain w-10 h-10"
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
        if (type === "document") {
          // treat non-image/video as document (PDF, docx, etc.)
          return (
            !contentType.startsWith("image/") &&
            !contentType.startsWith("video/")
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
  const uploadedAssets = useMemo(() => assetsList.filter((a: any) => a.source === 'upload'), [assetsList]);
  const aiAssets = useMemo(() => assetsList, [assetsList]); // For AI tab, all returned assets are AI

  return (
    <div className="flex flex-col h-full min-h-0 pt-2">
      <div
        className={` ${type === "image" ? "grid grid-cols-1 md:grid-cols-3" : ""
          } " gap-6 h-[calc(100vh-200px)] overflow-hidden"`}
      >
        <div className="md:col-span-2 flex flex-col h-full">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-shrink-0 mb-4 pr-4 border-b pb-4">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <TabsList>
                    <TabsTrigger value="uploaded">
                      <UploadCloud className="mr-2 h-4 w-4" /> Uploaded
                    </TabsTrigger>
                    {/* {type === "image" && (
                      <TabsTrigger disabled value="stock">
                        <Database className="mr-2 h-4 w-4" /> Stock (Coming
                        soon)
                      </TabsTrigger>
                    )} */}
                    <TabsTrigger value="ai" disabled={type !== "image"}>
                      <Wand2 className="mr-2 h-4 w-4" />
                      {type === "image"
                        ? "AI Generated"
                        : "AI Generated (Coming soon)"}
                    </TabsTrigger>
                  </TabsList>
                </div>
                <div className="flex items-center gap-1 rounded-md p-1">
                  <Button
                    variant={view === "grid" ? "secondary" : "outline"}
                    size="sm"
                    onClick={() => setView("grid")}
                    className="h-10 px-3"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={view === "table" ? "secondary" : "outline"}
                    size="sm"
                    onClick={() => setView("table")}
                    className="h-10 px-3"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search-assets"
                    name="search"
                    placeholder="Search by name"
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {uniqueTypes.map((type) => {
                      // Format the content type for display (e.g. "image/jpeg" -> "JPEG")
                      const displayText =
                        type.split("/")[1]?.toUpperCase() || type;
                      return (
                        <SelectItem key={type} value={type}>
                          {displayText}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                {/* <Select value={tagFilter} onValueChange={setTagFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Filter by tag" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tags</SelectItem>
                    {uniqueTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select> */}
                {type === "image" && (
                  <Select
                    value={uploaderFilter}
                    onValueChange={setUploaderFilter}
                  >
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Filter by uploader" />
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
                <div className="w-[150px] relative">
                  <Input
                    id="tag-filter"
                    name="tag-filter"
                    placeholder="Filter by tag"
                    className="pl-8"
                    value={tagFilter}
                    onChange={(e) => setTagFilter(e.target.value)}
                  />
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>
            <div className="h-[45vh]">
              <div
                // ref={scrollAreaRef}
                // onScroll={handleScroll}
                className="flex-1 mt-4 pr-4 overflow-y-auto h-full"
              >
                {loading ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <Skeleton key={i} className="aspect-square" />
                    ))}
                  </div>
                ) : (
                  <>
                    <TabsContent value="uploaded">
                      {type === "image" && (
                        <div className="flex justify-end mb-4">
                          <UploadImageDropdown
                            setIsUploadImageSheetOpen={
                              setIsUploadImageSheetOpen
                            }
                          />
                        </div>
                      )}
                      <div>
                        <AssetSection
                          assets={uploadedAssets}
                          onAssetClick={setSelectedAsset}
                          selectedAssetId={selectedAsset?.id || null}
                          view={view}
                        />
                      </div>
                      {/* <div className="flex justify-center py-6">
                        {infinite.isFetchingNextPage && (
                          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        )}
                      </div>

                      {!infinite.hasNextPage && (
                        <p className="text-center text-sm text-muted-foreground py-4">
                          No more images to load
                        </p>
                      )} */}
                      {/* Load More Button Pagination */}
                      <div className="flex justify-center py-8 mt-8">
                        {infinite.hasNextPage ? (
                          <Button
                            variant="outline"
                            disabled={infinite.isFetchingNextPage}
                            onClick={() => infinite.fetchNextPage()}
                          >
                            {infinite.isFetchingNextPage ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                                Loading ...
                              </>
                            ) : (
                              "Load More"
                            )}
                          </Button>
                        ) : null}
                      </div>
                    </TabsContent>

                    <TabsContent value="ai">
                      <div className="flex justify-end mb-4">
                        <Button onClick={() => setIsGenerateSheetOpen(true)}>
                          <Wand2 className="mr-2 h-4 w-4" />
                          Generate Image
                        </Button>
                      </div>
                      <div>
                        <AssetSection
                          assets={aiAssets}
                          onAssetClick={setSelectedAsset}
                          selectedAssetId={selectedAsset?.id || null}
                          view={view}
                        />
                      </div>
                      {/* Load More for AI as well - simplified for now sharing same pagination */}
                      <div className="flex justify-center py-8 mt-8">
                        {infinite.hasNextPage && aiAssets.length > 0 ? (
                          <Button
                            variant="outline"
                            disabled={infinite.isFetchingNextPage}
                            onClick={() => infinite.fetchNextPage()}
                          >
                            {infinite.isFetchingNextPage ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                                Loading ...
                              </>
                            ) : (
                              "Load More"
                            )}
                          </Button>
                        ) : null}
                      </div>
                    </TabsContent>
                  </>
                )}
              </div>
            </div>
          </Tabs>
        </div>
        {type === "image" && (
          <div className="hidden md:block col-span-1 bg-muted/50 rounded-lg p-4 h-full overflow-y-auto">
            <h3 className="font-semibold mb-4">Image Details</h3>
            {selectedAsset ? (
              <div className="space-y-3">
                <div className="relative aspect-video rounded-lg overflow-hidden border">
                  {isSvgAsset(selectedAsset) ? (
                    <img
                      src={selectedAsset.url}
                      alt={selectedAsset.name}
                      className="absolute inset-0 w-full h-full object-contain"
                    />
                  ) : (
                    <Image
                      src={selectedAsset.url}
                      alt={selectedAsset.name}
                      fill
                      className="object-contain"
                    />
                  )}
                </div>
                <p className="text-sm font-semibold break-words">
                  {selectedAsset.name}
                </p>
                <Separator />
                <div className="text-xs text-muted-foreground space-y-2">
                  <div className="flex justify-between">
                    <span>File Type:</span>{" "}
                    <span className="font-medium text-foreground">
                      {selectedAsset.type}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>File Size:</span>{" "}
                    <span className="font-medium text-foreground">
                      {formatBytes(selectedAsset.size)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Uploaded:</span>{" "}
                    <span className="font-medium text-foreground">
                      {selectedAsset.updatedAt
                        ? format(new Date(selectedAsset.updatedAt), "PP")
                        : selectedAsset.createdAt
                          ? format(new Date(selectedAsset.createdAt), "PP")
                          : "N/A"}
                    </span>
                  </div>
                </div>
                {selectedAsset.tags && selectedAsset.tags.length > 0 && (
                  <div>
                    <Separator className="my-3" />
                    <h4 className="text-sm font-semibold mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-1">
                      {selectedAsset.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-sm text-muted-foreground">
                  Select an image to see details
                </p>
              </div>
            )}
          </div>
        )}
      </div>
      {/* Insert button is rendered by parent dialog (ImageLibrary) via selection callback */}

      <UploadImageSheet
        open={isUploadImageSheetOpen}
        onOpenChange={setIsUploadImageSheetOpen}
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
