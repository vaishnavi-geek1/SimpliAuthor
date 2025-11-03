import { AssetLibrarySelector } from "@/components/course-forge/asset-library-selector";
import { Button } from "@/components/ui/button";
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
}

export default function ImageLibrary({
  isAssetLibraryOpen,
  setIsAssetLibraryOpen,
}: ImageLibraryProps) {
  const setNewCourseProfileImage = (imageUrl: string) => {
    if (!imageUrl) return;
    // This function should be passed as a prop from the parent component
    console.warn(
      "setNewCourseProfileImage should be implemented by parent component"
    );
  };

  return (
    <Dialog open={isAssetLibraryOpen} onOpenChange={setIsAssetLibraryOpen}>
      <DialogContent className="max-w-6xl h-[90vh]">
        <DialogHeader>
          <DialogTitle>Select Image from Asset Library</DialogTitle>
        </DialogHeader>
        <div className="h-full overflow-hidden">
          <AssetLibrarySelector
            onSelectImage={(imageUrl) => {
              setNewCourseProfileImage(imageUrl);
              setIsAssetLibraryOpen(false);
            }}
          />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
