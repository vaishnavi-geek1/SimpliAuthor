import { ApiFileResponse, Asset } from '../types';

export function mapApiFileToAsset(apiFile: ApiFileResponse): Asset {
  if (!apiFile || !apiFile.id || !apiFile.originalFilename) {
    console.error('Invalid file data:', apiFile);
    throw new Error('Invalid file data: missing required fields');
  }

  let fullUrl = apiFile.fileUrl || '';
  if (fullUrl && (fullUrl.startsWith('/api/') || !fullUrl.startsWith('http'))) {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    fullUrl = `${baseUrl}${fullUrl}`;
  }

  const asset: Asset = {
    id: apiFile.id,
    name: apiFile.originalFilename,
    description: apiFile.description || '',
    alt: apiFile.altText || apiFile.originalFilename,
    type: apiFile.contentType || 'application/octet-stream',
    source: 'upload', 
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
    duration: null, 
    dimensions: null, 
    tags: (() => {
      const raw = apiFile.tag || '';
      return raw.split(',').map(s => s.trim()).filter(Boolean);
    })(),
    isAiGenerated: apiFile.generatedByAI || false,
    promptText: apiFile.promptText || null,
    exif: null, 
  };

  return asset;
}
