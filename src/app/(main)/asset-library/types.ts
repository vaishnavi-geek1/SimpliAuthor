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
  isAiGenerated: boolean;
  exif: {
    camera: string;
    exposure: string;
    iso: number;
    focalLength: string;
  } | null;
};
