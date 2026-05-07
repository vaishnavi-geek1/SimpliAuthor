import { Block } from "@/types/course";

export const defaultImageAsset = "/polar-lights-5858656_1280.jpg";
export const defaultVideoAsset = "/283431_tiny.mp4";

export const normalizeListItems = (raw: any): string[] => {
  if (Array.isArray(raw)) {
    return raw
      .map((item: any) => {
        if (typeof item === "string") return item;
        if (typeof item?.listItem === "string") return item.listItem;
        if (typeof item?.content === "string") return item.content;
        if (typeof item?.text === "string") return item.text;
        return "";
      })
      .filter((item: string) => item.trim().length > 0);
  }
  if (Array.isArray(raw?.items)) return normalizeListItems(raw.items);
  return [];
};
