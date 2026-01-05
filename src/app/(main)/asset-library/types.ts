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

// API response type from the files endpoint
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
  // Optional metadata fields returned by files list/details
  altText?: string;
  description?: string;
  tag?: string; // comma-separated tags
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


// Function to map API response to Asset type
export function mapApiFileToAsset(apiFile: ApiFileResponse): Asset {
  // console.log('Mapping file:', apiFile);

  // Validate required fields
  if (!apiFile || !apiFile.id || !apiFile.originalFilename) {
    console.error('Invalid file data:', apiFile);
    throw new Error('Invalid file data: missing required fields');
  }

  // Construct full URL from the API base URL
  let fullUrl = apiFile.fileUrl || '';
  if (fullUrl && fullUrl.startsWith('/api/')) {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    fullUrl = `${baseUrl}${apiFile.fileUrl}`;
  } else if (fullUrl && !fullUrl.startsWith('http')) {
    // If it doesn't start with http, it's likely already a relative URL
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    fullUrl = `${baseUrl}${fullUrl}`;
  }

  const asset: Asset = {
    id: apiFile.id,
    name: apiFile.originalFilename,
    description: apiFile.description || '',
    alt: apiFile.altText || apiFile.originalFilename,
    type: apiFile.contentType || 'application/octet-stream',
    source: 'upload', // Default to upload since these are uploaded files
    size: apiFile.fileSize || 0,
    uploadedBy: (() => {
      const u = apiFile.createdByUser || null;
      const composed = [u?.firstName?.trim(), u?.lastName?.trim()]
        .filter(Boolean)
        .join(' ')
        .trim();
      if (composed) return composed;
      if (apiFile.createdByName && apiFile.createdByName.trim()) return apiFile.createdByName;
      return 'Unknown';
    })(),
    uploadedAt: new Date(apiFile.createdAt),
    url: fullUrl,
    duration: null, // Not applicable for files
    dimensions: null, // Not provided by API
    tags: (() => {
      const raw = apiFile.tag || '';
      return raw
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    })(),
    isAiGenerated: apiFile.generatedByAI || false,
    promptText: apiFile.promptText || null,
    exif: null, // Not provided by API
  };

  // console.log('Mapped asset:', asset);
  return asset;
}