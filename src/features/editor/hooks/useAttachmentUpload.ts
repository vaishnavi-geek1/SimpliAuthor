import { useState } from "react";
import { apiPostForm, apiDelete } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";

interface UploadResponse {
  data: {
    fileId: string;
    fileUrl: string;
    originalFilename: string;
    contentType: string;
    fileSize: number;
  };
}

export const useAttachmentUpload = (lessonId?: string) => {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const uploadFile = async (file: File) => {
    if (!lessonId) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Lesson ID is missing.",
      });
      return null;
    }

    if (file.size > 100 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "File too large",
        description: "Maximum file size is 100MB.",
      });
      return null;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("lessonId", lessonId);

    try {
      const response = await apiPostForm<UploadResponse>("/blocks/attachments/upload", formData);
      return response.data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.message || "An error occurred during upload.",
      });
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  const deleteFile = async (fileId: string) => {
    try {
      await apiDelete(`/files/${fileId}`);
      return true;
    } catch (error: any) {
      if (error.status === 409) {
        toast({
          variant: "destructive",
          title: "Delete failed",
          description: "File is in use and cannot be deleted.",
        });
      }
      return false;
    }
  };

  return { uploadFile, deleteFile, isUploading };
};
