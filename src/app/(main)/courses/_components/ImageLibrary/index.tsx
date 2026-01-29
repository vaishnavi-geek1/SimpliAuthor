import { useState } from "react";
import { AssetLibrarySelector } from "@/components/course-forge/asset-library-selector";
import { Button } from "@/components/ui/button";
import { FileAsset } from "@/types/course";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ImageLibraryProps {
  isAssetLibraryOpen: boolean;
  setIsAssetLibraryOpen: (open: boolean) => void;
  setNewCourseAssetURL: (url: string) => void;
  setNewCourseAssetId: (id: string) => void;
  setNewCourseAssetAltText?: (alt: string) => void;
  type?: "image" | "video" | "document";
}

export default function ImageLibrary({
  isAssetLibraryOpen,
  setIsAssetLibraryOpen,
  setNewCourseAssetURL,
  setNewCourseAssetId,
  setNewCourseAssetAltText,
  type,
}: ImageLibraryProps) {
  const [selectedAsset, setSelectedAsset] = useState<FileAsset | null>(null);
  return (
    <Dialog open={isAssetLibraryOpen} onOpenChange={setIsAssetLibraryOpen}>
      <DialogContent className="max-w-6xl h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            {type === "video" ? "Select Video from Asset Library" : type === "document" ? "Select Document from Asset Library" : "Select Image from Asset Library"}
          </DialogTitle>
        </DialogHeader>
        <div className="h-full overflow-hidden">
          <AssetLibrarySelector
            onSelectImage={(image) => {
              setNewCourseAssetURL(image?.url || "");
              setNewCourseAssetId(image?.id || "");
              if (setNewCourseAssetAltText && image) {
                console.log(image, "image");
                const alt = (image as any).altText || (image as any).alt || "";
                setNewCourseAssetAltText(alt);
              }
              setIsAssetLibraryOpen(false);
            }}
            type={type}
            onSelectionChange={setSelectedAsset}
          />
        </div>
        <DialogFooter>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => {
                if (!selectedAsset) return;
                setNewCourseAssetURL(selectedAsset.url || "");
                setNewCourseAssetId(selectedAsset.id || "");
                if (setNewCourseAssetAltText && selectedAsset) {
                  console.log(selectedAsset, "selectedAsset");
                  const alt = (selectedAsset as any).altText || (selectedAsset as any).alt || "";
                  setNewCourseAssetAltText(alt);

                }
                setIsAssetLibraryOpen(false);
              }}
              disabled={!selectedAsset}
            >
              {type === "image" ? "Insert Image" : type === "video" ? "Insert Video" : "Insert Document"}
            </Button>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
