/**
 * Course Utility Helpers
 */

/**
 * Converts a language code to its display name
 */
export const getLanguageDisplayName = (code: string | undefined | null): string | undefined => {
  if (!code) return undefined;

  switch (code.toLowerCase()) {
    case "en":
      return "English";
    case "es":
      return "Spanish";
    case "fr":
      return "French";
    default:
      return code;
  }
};

/**
 * Validates if a file is a supported image type
 */
export const isImageFile = (file: File): boolean => {
  const extension = file.name.split(".").pop()?.toLowerCase();
  // Only allow png, jpg, jpeg
  if (["png", "jpg", "jpeg"].includes(extension || "")) return true;
  // Also allow by mime when available
  return ["image/png", "image/jpeg"].includes(file.type);
};

/**
 * Reads a file as a Data URL
 */
export const readFileAsDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};
