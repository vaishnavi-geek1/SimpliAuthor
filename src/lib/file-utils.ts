
export const fetchAuthenticatedImage = async (imageUrl: string): Promise<string> => {
    const token = document.cookie.match(/(?:^|; )authToken=([^;]*)/)?.[1];
    if (!token) throw new Error('No auth token');

    const response = await fetch(imageUrl, {
        headers: {
            Authorization: `Bearer ${decodeURIComponent(token)}`,
        },
    });

    if (!response.ok) throw new Error('Failed to fetch image');

    const blob = await response.blob();
    return URL.createObjectURL(blob);
};

export const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
