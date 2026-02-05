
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
