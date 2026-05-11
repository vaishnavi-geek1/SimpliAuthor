export type Asset = {
  id: string;
  name: string;
  description: string;
  alt: string;
  type: string;
  source: string;
  size: number;
  uploadedBy: string;
  uploadedAt: Date;
  url: string;
  duration: number | null;
  dimensions: { width: number; height: number } | null;
  tags: string[];
  isAiGenerated?: boolean;
  promptText?: string | null;
  exif: {
    camera: string;
    exposure: string;
    iso: number;
    focalLength: string;
  } | null;
};

export type ApiFileResponse = {
  id: string;
  originalFilename: string;
  storedFilename: string;
  fileUrl: string;
  fileSize: number;
  contentType: string;
  context: string;
  entityId: string;
  entityType: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string | null;
  altText?: string;
  description?: string;
  tag?: string; 
  createdByUser?: {
    userId?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  } | null;
  updatedByUser?: {
    userId?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  } | null;
  createdByName?: string | null;
  updatedByName?: string | null;
  generatedByAI?: boolean;
  promptText?: string | null;
};
