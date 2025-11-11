"use client";

import { useState, useMemo, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";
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
import { Card } from "@/components/ui/card";
import {
  Search,
  MoreHorizontal,
  UploadCloud,
  Wand2,
  LayoutGrid,
  List,
  Play,
  Loader2,
  Database,
  Trash2,
  AlertTriangle,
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
import { VideoDetailsSlider, UploadVideoSheet } from "../components";
import { Asset, mapApiFileToAsset } from "../types";
import {
  useFilesInfinite,
  useDeleteFile,
  useFileDetails,
  useUpdateFile,
  useContentTypes,
  useActiveUsers,
} from "@/hooks/use-files";
import { Skeleton } from "@/components/ui/skeleton";

type ViewType = "grid" | "table";

const formatDuration = (seconds: number | null) => {
  if (seconds === null) return "N/A";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
};

export default function VideosPage() {
  // Filters (must be declared before hook usage)
  const [view, setView] = useState<ViewType>(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem("asset_videos_view");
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
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [uploaderNames, setUploaderNames] = useState<Record<string, string>>(
    {}
  );
  const [durationById, setDurationById] = useState<Record<string, number>>({});
  const [thumbnailById, setThumbnailById] = useState<Record<string, string>>(
    {}
  );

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
  // Reset key to force list reset on filter/search changes and avoid stale concatenation
  const listResetKey = useMemo(
    () =>
      JSON.stringify({
        search: debouncedSearchQuery || "",
        type: fileTypeFilter || "all",
        uploader: uploaderFilter || "all",
        tag: debouncedTagFilter || "",
      }),
    [debouncedSearchQuery, fileTypeFilter, uploaderFilter, debouncedTagFilter]
  );

  // Active users for uploader dropdown and mapping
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

  // Build filters object - only include defined values
  const filters = useMemo(() => {
    const filterObj: {
      contentTypeDetail?: string;
      uploader?: string;
      name?: string;
      tag?: string;
    } = {};

    if (fileTypeFilter !== "all" && fileTypeFilter) {
      filterObj.contentTypeDetail = fileTypeFilter;
    }
    if (uploaderFilter !== "all" && uploaderFilter) {
      filterObj.uploader =
        uploaderNameToIdMap[uploaderFilter] || uploaderFilter;
    }
    if (debouncedSearchQuery && debouncedSearchQuery.trim()) {
      filterObj.name = debouncedSearchQuery.trim();
    }
    if (debouncedTagFilter && debouncedTagFilter.trim()) {
      filterObj.tag = debouncedTagFilter.trim();
    }

    // Return undefined if no filters are applied, otherwise return the filter object
    return Object.keys(filterObj).length > 0 ? filterObj : undefined;
  }, [
    fileTypeFilter,
    uploaderFilter,
    debouncedSearchQuery,
    debouncedTagFilter,
    uploaderNameToIdMap,
  ]);

  // useFilesInfinite does API/server-side filtering with all filters applied:
  const infinite = useFilesInfinite(10, "video", filters);
  const deleteFileMutation = useDeleteFile();
  const { toast } = useToast();
  const updateFileMutation = useUpdateFile();

  // Extract all files from all pages
  const allFiles = useMemo(() => {
    return infinite.data?.pages.flatMap((page) => page.items) || [];
  }, [infinite.data]);

  // allVideos are already filtered by API
  const allVideos = useMemo(() => {
    const allFiles = infinite.data?.pages.flatMap((page) => page.items) || [];
    try {
      const videoFiles = allFiles.filter((file) => {
        const contentType = file.contentType || "";
        return contentType.startsWith("video/");
      });
      return videoFiles.map(mapApiFileToAsset);
    } catch (error) {
      console.error("Error mapping files to assets:", error);
      return [];
    }
  }, [infinite.data]);

  const isLoading = infinite.isLoading;
  const error = infinite.error;
  const refetch = () => infinite.refetch();
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isVideoSliderOpen, setIsVideoSliderOpen] = useState(false);
  const [isUploadVideoSheetOpen, setIsUploadVideoSheetOpen] = useState(false);

  // Get content types from API with pattern=video
  const contentTypesQuery = useContentTypes("video");
  const uniqueTypes = contentTypesQuery.data?.data || [];
  const formatTypeLabel = (t: string) => {
    const label =
      typeof t === "string" && t.includes("/") ? t.split("/")[1] : t;
    return label.toUpperCase();
  };

  // Extract unique uploaders from active users for dropdown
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
  const filteredAssets = allVideos; // already filtered by API

  // Proactively refetch when filters/search change
  useEffect(() => {
    infinite.refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listResetKey]);

  const fileDetails = useFileDetails();

  const enrichAssetWithDetails = (asset: Asset, details: any): Asset => {
    if (!details || !details.data) return asset;
    const d = details.data;
    const createdBy = d.createdByUser
      ? [d.createdByUser.firstName, d.createdByUser.lastName]
          .filter(Boolean)
          .join(" ") || d.createdByUser.email
      : asset.uploadedBy;
    let url = d.fileUrl || asset.url;
    if (url && url.startsWith("/")) {
      const baseUrl =
        process.env.NEXT_PUBLIC_API_BASE_URL ||
        "https://simplicourseapi.ourdemoapps.com";
      url = `${baseUrl}${url}`;
    }
    return {
      ...asset,
      name: d.originalFilename || asset.name,
      alt: d.originalFilename || asset.alt,
      type: d.contentType || asset.type,
      size: typeof d.fileSize === "number" ? d.fileSize : asset.size,
      uploadedBy: createdBy || asset.uploadedBy,
      url,
    };
  };

  const handleAssetClick = async (asset: Asset) => {
    // Optimistically show slider, then enrich with details
    setSelectedAsset(asset);
    setIsVideoSliderOpen(true);
    try {
      const details = await fileDetails.mutateAsync(asset.id);
      setSelectedAsset((prev) =>
        prev
          ? enrichAssetWithDetails(prev, details)
          : enrichAssetWithDetails(asset, details)
      );
    } catch (e) {
      // Swallow details error; basic asset info still shows
      console.error("Failed to load file details for video:", e);
    }
  };

  const handleSaveAsset = async (updatedAsset: Asset) => {
    try {
      await updateFileMutation.mutateAsync({
        fileId: updatedAsset.id,
        altText: updatedAsset.alt || undefined,
        description: updatedAsset.description || undefined,
        tag:
          updatedAsset.tags && updatedAsset.tags.length > 0
            ? updatedAsset.tags.join(", ")
            : undefined,
      });
      toast({
        title: "Saved",
        description: "Video details updated successfully",
      });
      refetch();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to update video";
      toast({ title: "Error", description: msg, variant: "destructive" });
    }
  };

  const handleSaveGeneratedAsset = (newAsset: Asset) => {
    // In a real implementation, you would call an API to save the new asset
    // For now, we'll just refetch the data
    refetch();
  };

  const handleDeleteAsset = async () => {
    if (!assetToDelete) return;

    try {
      await deleteFileMutation.mutateAsync(assetToDelete.id);
      toast({
        title: "Success",
        description: "Video deleted successfully",
      });
      setAssetToDelete(null);
      setDeleteConfirmText("");
    } catch (error) {
      console.error("Failed to delete asset:", error);
      const raw = error instanceof Error ? error.message : String(error);
      const inUse = /in use|used in|referenced|associated/i.test(raw);
      const errorMessage = inUse
        ? "This video is used in a course or lesson and cannot be deleted."
        : raw || "Failed to delete video. Please try again.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  // Persist view mode per session
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("asset_videos_view", view);
    }
  }, [view]);

  const uploadedVideos = filteredAssets.filter((a) => a.source === "upload");

  // Compute missing durations and lightweight thumbnails client-side for list/grid
  useEffect(() => {
    const disposers: Array<() => void> = [];
    uploadedVideos.forEach((a) => {
      if (
        (a.duration == null || a.duration === 0) &&
        !durationById[a.id] &&
        a.url
      ) {
        const video = document.createElement("video");
        video.preload = "metadata";
        video.src = a.url;
        const onLoaded = () => {
          setDurationById((prev) => ({
            ...prev,
            [a.id]: Math.floor(video.duration || 0),
          }));
        };
        const onError = () => {
          setDurationById((prev) => ({ ...prev, [a.id]: 0 }));
        };
        video.addEventListener("loadedmetadata", onLoaded);
        video.addEventListener("error", onError);
        // ensure the request is kicked off
        try {
          video.load();
        } catch {}
        disposers.push(() => {
          video.removeEventListener("loadedmetadata", onLoaded);
          video.removeEventListener("error", onError);
        });
      }

      // Generate a thumbnail (first frame) if missing
      if (!thumbnailById[a.id] && a.url) {
        const video = document.createElement("video");
        video.preload = "auto";
        video.muted = true;
        video.crossOrigin = "anonymous";
        video.src = a.url;
        const capture = () => {
          try {
            const canvas = document.createElement("canvas");
            const targetW = 160; // small thumb
            const ratio =
              video.videoWidth && video.videoHeight
                ? video.videoHeight / video.videoWidth
                : 9 / 16;
            canvas.width = targetW;
            canvas.height = Math.round(targetW * ratio);
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const dataUrl = canvas.toDataURL("image/jpeg");
              setThumbnailById((prev) => ({ ...prev, [a.id]: dataUrl }));
            }
          } catch {}
        };
        const onLoaded = () => {
          // Seek a tiny bit to ensure frame available
          try {
            video.currentTime = Math.min(0.1, (video.duration || 1) - 0.1);
          } catch {}
        };
        const onSeeked = () => {
          capture();
          cleanup();
        };
        const onError = () => {
          cleanup();
        };
        const cleanup = () => {
          video.removeEventListener("loadedmetadata", onLoaded);
          video.removeEventListener("seeked", onSeeked);
          video.removeEventListener("error", onError);
        };
        video.addEventListener("loadedmetadata", onLoaded);
        video.addEventListener("seeked", onSeeked);
        video.addEventListener("error", onError);
        try {
          video.load();
        } catch {}
        disposers.push(cleanup);
      }
    });
    return () => {
      disposers.forEach((d) => d());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    uploadedVideos.map((a) => a.id).join(","),
    uploadedVideos.map((a) => a.url).join(","),
    Object.keys(thumbnailById).length,
  ]);

  const renderDuration = (asset: Asset) => {
    const seconds = asset.duration ?? durationById[asset.id] ?? null;
    if (seconds == null) {
      return (
        <Loader2
          className="h-4 w-4 animate-spin text-muted-foreground"
          aria-label="Loading duration"
        />
      );
    }
    return formatDuration(seconds);
  };

  const AssetActions = ({ asset }: { asset: Asset }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            handleAssetClick(asset);
          }}
        >
          View Details
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={(e) => {
            e.stopPropagation();
            setAssetToDelete(asset);
          }}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="h-full flex flex-col">
      {/* Tabs and Content */}
      <div className="flex-1 overflow-auto px-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {/* <div className="pt-6 pb-2">
            <TabsList className="inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground w-auto mb-6">
              <TabsTrigger
                value="uploaded"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
              >
                <UploadCloud className="h-4 w-4 mr-2" />
                Uploaded
              </TabsTrigger>
              <TabsTrigger
                value="ai"
                disabled
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
              >
                <Wand2 className="h-4 w-4 mr-2" />
                AI Generated (Coming soon)
              </TabsTrigger>
            </TabsList>
          </div> */}

          <div className="pt-4 sm:pt-6 pb-2 px-4 sm:px-6 lg:px-8">
            <TabsList
              className="
      flex flex-wrap justify-center sm:justify-start
      gap-2 sm:gap-3
      h-auto rounded-lg bg-muted/60
      p-2 sm:p-1
      text-xs sm:text-sm text-muted-foreground
      w-full sm:w-auto mb-4 sm:mb-6
    "
            >
              <TabsTrigger
                value="uploaded"
                className="
        inline-flex items-center justify-center
        whitespace-nowrap rounded-md
        px-3 sm:px-4 py-1.5 sm:py-1
        font-medium
        ring-offset-background transition-all
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
        disabled:pointer-events-none disabled:opacity-50
        data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm
      "
              >
                <UploadCloud className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Uploaded
              </TabsTrigger>

              <TabsTrigger
                value="ai"
                disabled
                className="
        inline-flex items-center justify-center
        whitespace-nowrap rounded-md
        px-3 sm:px-4 py-1.5 sm:py-1
        font-medium
        ring-offset-background transition-all
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
        disabled:pointer-events-none disabled:opacity-50
        data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm
      "
              >
                <Wand2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                AI Generated
                <span className="hidden sm:inline ml-1 text-muted-foreground">
                  (Coming soon)
                </span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="uploaded" className="mt-0 border rounded-lg">
            {/* <div className="px-6 pt-4">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-semibold mb-1">
                    Uploaded Videos
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Videos uploaded manually by your team.
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <Button
                    onClick={() => setIsUploadVideoSheetOpen(true)}
                    className="w-full sm:w-auto"
                  >
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Upload Video
                  </Button>

                  <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                    <Button
                      variant={view === "grid" ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => setView("grid")}
                      className="h-8 px-3"
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={view === "table" ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => setView("table")}
                      className="h-8 px-3"
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Filters */}
            {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 items-start">
                <div className="w-full relative">
                  <Input
                    placeholder="Search by name..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
                <Select
                  value={fileTypeFilter}
                  onValueChange={setFileTypeFilter}
                  disabled={contentTypesQuery.isLoading}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={
                        contentTypesQuery.isLoading ? "Loading..." : "All Types"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    side="bottom"
                    sideOffset={4}
                    avoidCollisions={false}
                    className="max-h-80 overflow-auto"
                  >
                    <SelectItem value="all">All Types</SelectItem>
                    {uniqueTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {formatTypeLabel(type)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={uploaderFilter}
                  onValueChange={setUploaderFilter}
                  disabled={activeUsersQuery.isLoading}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={
                        activeUsersQuery.isLoading
                          ? "Loading..."
                          : "All Uploaders"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    side="bottom"
                    sideOffset={4}
                    avoidCollisions={false}
                    className="max-h-80 overflow-auto"
                  >
                    <SelectItem value="all">All Uploaders</SelectItem>
                    {uniqueUploaders.map((uploader) => (
                      <SelectItem key={uploader} value={uploader}>
                        {uploader}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="w-full relative">
                  <Input
                    placeholder="Filter by tag..."
                    className="pl-8"
                    value={tagFilter}
                    onChange={(e) => setTagFilter(e.target.value)}
                  />
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div> */}

            <div className="px-4 sm:px-6 lg:px-8 pt-4">
              {/* Header Section */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold mb-1">
                    Uploaded Videos
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Videos uploaded manually by your team.
                  </p>
                </div>

                <div className="flex flex-wrap justify-end items-center gap-2 w-full sm:w-auto">
                  <Button
                    onClick={() => setIsUploadVideoSheetOpen(true)}
                    className="flex-1 sm:flex-none w-full sm:w-auto"
                  >
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Upload Video
                  </Button>

                  <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                    <Button
                      variant={view === "grid" ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => setView("grid")}
                      className="h-8 px-3"
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={view === "table" ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => setView("table")}
                      className="h-8 px-3"
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Filters Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 items-start">
                {/* Search Input */}
                <div className="w-full relative">
                  <Input
                    placeholder="Search by name..."
                    className="pl-8 text-sm sm:text-base"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>

                {/* Type Filter */}
                <Select
                  value={fileTypeFilter}
                  onValueChange={setFileTypeFilter}
                  disabled={contentTypesQuery.isLoading}
                >
                  <SelectTrigger className="w-full text-sm sm:text-base">
                    <SelectValue
                      placeholder={
                        contentTypesQuery.isLoading ? "Loading..." : "All Types"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    side="bottom"
                    sideOffset={4}
                    avoidCollisions={false}
                    className="max-h-80 overflow-auto"
                  >
                    <SelectItem value="all">All Types</SelectItem>
                    {uniqueTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {formatTypeLabel(type)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Uploader Filter */}
                <Select
                  value={uploaderFilter}
                  onValueChange={setUploaderFilter}
                  disabled={activeUsersQuery.isLoading}
                >
                  <SelectTrigger className="w-full text-sm sm:text-base">
                    <SelectValue
                      placeholder={
                        activeUsersQuery.isLoading
                          ? "Loading..."
                          : "All Uploaders"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    side="bottom"
                    sideOffset={4}
                    avoidCollisions={false}
                    className="max-h-80 overflow-auto"
                  >
                    <SelectItem value="all">All Uploaders</SelectItem>
                    {uniqueUploaders.map((uploader) => (
                      <SelectItem key={uploader} value={uploader}>
                        {uploader}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Tag Filter */}
                <div className="w-full relative">
                  <Input
                    placeholder="Filter by tag..."
                    className="pl-8 text-sm sm:text-base"
                    value={tagFilter}
                    onChange={(e) => setTagFilter(e.target.value)}
                  />
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>

            {view === "table" ? (
              <div className="px-4 sm:px-6 lg:px-8 pb-8">
                <div className="overflow-x-auto min-h-[200px] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent rounded-lg border border-border">
                  <Table
                    key={listResetKey}
                    className="w-full text-xs sm:text-sm"
                  >
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-16 sm:w-20">
                          Thumbnail
                        </TableHead>
                        <TableHead className="min-w-[120px]">
                          File Name
                        </TableHead>
                        <TableHead className="hidden sm:table-cell w-20 sm:w-24">
                          Duration
                        </TableHead>
                        <TableHead className="hidden md:table-cell w-28 sm:w-32">
                          Upload Date
                        </TableHead>
                        <TableHead className="hidden md:table-cell w-28 sm:w-32">
                          Uploaded By
                        </TableHead>
                        <TableHead className="text-right w-12 sm:w-16">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {infinite.isLoading || infinite.isFetching
                        ? Array.from({ length: 10 }).map((_, i) => (
                            <TableRow key={`skel-${i}`}>
                              <TableCell>
                                <Skeleton className="w-10 sm:w-12 h-10 sm:h-12 rounded-md" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-4 w-28 sm:w-32 rounded" />
                              </TableCell>
                              <TableCell className="hidden sm:table-cell">
                                <Skeleton className="h-4 w-16 rounded" />
                              </TableCell>
                              <TableCell className="hidden md:table-cell">
                                <Skeleton className="h-4 w-24 rounded" />
                              </TableCell>
                              <TableCell className="hidden md:table-cell">
                                <Skeleton className="h-4 w-24 rounded" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-4 w-10 sm:w-12 rounded" />
                              </TableCell>
                            </TableRow>
                          ))
                        : uploadedVideos.map((asset) => (
                            <TableRow
                              key={asset.id}
                              className="cursor-pointer hover:bg-muted/50 transition-colors"
                              onClick={() => handleAssetClick(asset)}
                            >
                              <TableCell>
                                <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-md overflow-hidden bg-slate-800">
                                  {thumbnailById[asset.id] ? (
                                    <Image
                                      src={thumbnailById[asset.id]}
                                      alt={asset.name}
                                      fill
                                      className="object-cover"
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                            </div>
                        </div>
                        
                        {view === 'table' ? (
                            <div className="px-8 pb-8">
                                <div className="overflow-x-auto min-h-[200px]">
                                <Table key={listResetKey} className="w-full">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-20">Thumbnail</TableHead>
                                        <TableHead className="flex-1">File Name</TableHead>
                                        <TableHead className="w-24">Duration</TableHead>
                                        <TableHead className="w-32">Upload Date</TableHead>
                                        <TableHead className="w-32">Uploaded By</TableHead>
                                        <TableHead className="text-right w-16">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {infinite.isLoading || infinite.isFetching ? (
                                        // Render 10 skeleton rows for loading
                                        Array.from({length: 10}).map((_, i) => (
                                            <TableRow key={`skel-${i}`}>  
                                                <TableCell><Skeleton className="w-12 h-12 rounded-md" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-32 rounded" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-16 rounded" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-24 rounded" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-24 rounded" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-12 rounded" /></TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        uploadedVideos.length === 0 && !infinite.hasNextPage ? (
                                            <TableRow>
                                                <TableCell colSpan={6}>
                                                    <div className="flex justify-center text-center text-muted-foreground py-8">
                                                        <p>No uploaded videos found matching your search.</p>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : uploadedVideos.map(asset => (
                                            <TableRow key={asset.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleAssetClick(asset)}>
                                                <TableCell>
                                                    <div className="relative w-12 h-12 rounded-md overflow-hidden bg-slate-800">
                                                        {thumbnailById[asset.id] ? (
                                                            <Image src={thumbnailById[asset.id]} alt={asset.name} fill className="object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center">
                                                                <Play className="h-5 w-5 text-white"/>
                                                            </div>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="font-medium" title={asset.name}>{asset.name}</TableCell>
                                                <TableCell>{renderDuration(asset)}</TableCell>
                                                <TableCell>{format(asset.uploadedAt, 'PP')}</TableCell>
                                                <TableCell>{asset.uploadedBy}</TableCell>
                                                <TableCell className="text-right">
                                                    <AssetActions asset={asset} />
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                                </Table>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4 pl-7">
                                {(infinite.isLoading || infinite.isFetching)
                                    ? Array.from({length: 10}).map((_, i) => (
                                        <div key={`skel-card-${i}`} className="flex flex-col items-center">
                                            <Skeleton className="w-full aspect-video rounded-lg mb-2" />
                                            <Skeleton className="h-4 w-32 rounded" />
                                        </div>
                                      ))
                                    : (uploadedVideos.length === 0 && !infinite.hasNextPage ? (
                                        <div className="col-span-full text-center text-muted-foreground py-8">
                                            <p>No uploaded videos found matching your search.</p>
                                        </div>
                                    ) : uploadedVideos.map(asset => (
                                        <div key={asset.id} className="group cursor-pointer" onClick={() => handleAssetClick(asset)}>
                                            <div className="relative aspect-video rounded-lg overflow-hidden border bg-slate-800">
                                                {thumbnailById[asset.id] ? (
                                                    <Image src={thumbnailById[asset.id]} alt={asset.name} fill className="object-cover" />
                                                ) : (
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <Play className="h-8 w-8 text-white"/>
                                                    </div>
                                                )}
                                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <AssetActions asset={asset} />
                                                </div>
                                            </div>
                                            <p className="text-sm font-medium truncate mt-2" title={asset.name}>{asset.name}</p>
                                        </div>
                                      )))
                                }
                            </div>
                        )}
                        
                        {infinite.hasNextPage && uploadedVideos.length >= 10 && (
                            <div className="flex justify-center  mb-2">
                                <Button
                                    variant="outline"
                                    onClick={() => infinite.fetchNextPage()}
                                    disabled={infinite.isFetchingNextPage}
                                >
                                    {infinite.isFetchingNextPage ? "Loading more..." : "Load more"}
                                </Button>
                            </div>
                        )}
                        
                    </TabsContent>
                    
                    <TabsContent value="ai" className="mt-0">
                        <div className="px-8 pb-6">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-xl font-semibold mb-1">AI Generated Videos</h2>
                                    <p className="text-sm text-muted-foreground">Videos created using AI generation tools.</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Button disabled>
                                        <Wand2 className="mr-2 h-4 w-4" />
                                        Generate Video (Coming soon)
                                    </Button>
                                    
                                    <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                                        <Button
                                            variant={view === 'grid' ? 'secondary' : 'ghost'}
                                            size="sm"
                                            onClick={() => setView('grid')}
                                            className="h-8 px-3"
                                        >
                                            <LayoutGrid className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant={view === 'table' ? 'secondary' : 'ghost'}
                                            size="sm"
                                            onClick={() => setView('table')}
                                            className="h-8 px-3"
                                        >
                                            <List className="h-4 w-4" />
                                        </Button>
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell
                                className="font-medium truncate max-w-[160px]"
                                title={asset.name}
                              >
                                {asset.name}
                              </TableCell>
                              <TableCell className="hidden sm:table-cell">
                                {renderDuration(asset)}
                              </TableCell>
                              <TableCell className="hidden md:table-cell">
                                {format(asset.uploadedAt, "PP")}
                              </TableCell>
                              <TableCell className="hidden md:table-cell">
                                {asset.uploadedBy}
                              </TableCell>
                              <TableCell className="text-right">
                                <AssetActions asset={asset} />
                              </TableCell>
                            </TableRow>
                          ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 px-4 sm:px-6 lg:px-8 pb-8">
                {infinite.isLoading || infinite.isFetching
                  ? Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={`skel-card-${i}`}
                        className="flex flex-col items-center"
                      >
                        <Skeleton className="w-full aspect-video rounded-lg mb-2" />
                        <Skeleton className="h-4 w-28 sm:w-32 rounded" />
                      </div>
                    ))
                  : uploadedVideos.map((asset) => (
                      <div
                        key={asset.id}
                        className="group cursor-pointer"
                        onClick={() => handleAssetClick(asset)}
                      >
                        <div className="relative aspect-video rounded-lg overflow-hidden border bg-slate-800">
                          {thumbnailById[asset.id] ? (
                            <Image
                              src={thumbnailById[asset.id]}
                              alt={asset.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Play className="h-8 w-8 text-white" />
                            </div>
                          )}
                          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <AssetActions asset={asset} />
                          </div>
                        </div>
                        <p
                          className="text-xs sm:text-sm font-medium truncate mt-2 text-center sm:text-left"
                          title={asset.name}
                        >
                          {asset.name}
                        </p>
                      </div>
                    ))}
              </div>
            )}

            {infinite.hasNextPage && uploadedVideos.length >= 10 && (
              <div className="flex justify-center  mb-2">
                <Button
                  variant="outline"
                  onClick={() => infinite.fetchNextPage()}
                  disabled={infinite.isFetchingNextPage}
                >
                  {infinite.isFetchingNextPage
                    ? "Loading more..."
                    : "Load more"}
                </Button>
              </div>
            )}

            {uploadedVideos.length === 0 && !infinite.hasNextPage && (
              <div className="text-center py-12 text-muted-foreground">
                <p>No uploaded videos found matching your search.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="ai" className="mt-0">
            <div className="px-8 pb-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-semibold mb-1">
                    AI Generated Videos
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Videos created using AI generation tools.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button disabled>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Generate Video (Coming soon)
                  </Button>

                  <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                    <Button
                      variant={view === "grid" ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => setView("grid")}
                      className="h-8 px-3"
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={view === "table" ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => setView("table")}
                      className="h-8 px-3"
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-80 relative">
                  <Input
                    placeholder="Search by name..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
                <Select
                  value={fileTypeFilter}
                  onValueChange={setFileTypeFilter}
                  disabled={contentTypesQuery.isLoading}
                >
                  <SelectTrigger className="w-[140px]">
                    <SelectValue
                      placeholder={
                        contentTypesQuery.isLoading ? "Loading..." : "All Types"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    side="bottom"
                    sideOffset={4}
                    avoidCollisions={false}
                    className="max-h-80 overflow-auto"
                  >
                    <SelectItem value="all">All Types</SelectItem>
                    {uniqueTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {formatTypeLabel(type)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={uploaderFilter}
                  onValueChange={setUploaderFilter}
                  disabled={activeUsersQuery.isLoading}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue
                      placeholder={
                        activeUsersQuery.isLoading
                          ? "Loading..."
                          : "All Uploaders"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    side="bottom"
                    sideOffset={4}
                    avoidCollisions={false}
                    className="max-h-80 overflow-auto"
                  >
                    <SelectItem value="all">All Uploaders</SelectItem>
                    {uniqueUploaders.map((uploader) => (
                      <SelectItem key={uploader} value={uploader}>
                        {uploader}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="w-80 relative">
                  <Input
                    placeholder="Filter by tag..."
                    className="pl-8"
                    value={tagFilter}
                    onChange={(e) => setTagFilter(e.target.value)}
                  />
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>

            <div className="text-center py-12 text-muted-foreground">
              <Wand2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">
                AI Generation Coming Soon
              </h3>
              <p className="text-sm">
                AI-powered video generation will be available in a future
                update.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      <VideoDetailsSlider
        asset={selectedAsset}
        open={isVideoSliderOpen}
        onOpenChange={setIsVideoSliderOpen}
        onSave={handleSaveAsset}
      />
      <UploadVideoSheet
        open={isUploadVideoSheetOpen}
        onOpenChange={setIsUploadVideoSheetOpen}
        onSave={handleSaveGeneratedAsset}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!assetToDelete}
        onOpenChange={() => {
          setAssetToDelete(null);
          setDeleteConfirmText("");
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" />
              Are you absolutely sure?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              video <b>"{assetToDelete?.name}"</b>.
              <br />
              <br />
              To confirm, please type <strong>DELETE</strong> in the box below.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
            placeholder="DELETE"
            className="my-2"
            autoFocus
          />
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setAssetToDelete(null);
                setDeleteConfirmText("");
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDeleteAsset}
              disabled={
                deleteConfirmText !== "DELETE" || deleteFileMutation.isPending
              }
            >
              {deleteFileMutation.isPending ? "Deleting..." : "Delete Forever"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
