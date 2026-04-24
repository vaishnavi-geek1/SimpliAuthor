import { generateAiText } from "@/features/ai/api/ai-text.api";

export default async function generateImageMetadata(imagePrompt: string) {
    try {
        const prompt = `Generate the following metadata for an image based on this description: "${imagePrompt}".
      Return ONLY the following fields clearly labeled:
      Tags: (comma separated list of 5-10 tags)
      Alt Text: (concise accessibility description)
      Description: (detailed description for caption)`;

        const response = await generateAiText({
            prompt: prompt,
            wordCount: 50,
            aiTextMode: "generateTextAI",
        });

        const text = response.text || "";
        const cleanText = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

        const tagsMatch = cleanText.match(/Tags:\s*([\s\S]*?)(?=Alt Text:|Description:|$)/i);
        const altMatch = cleanText.match(/Alt Text:\s*([\s\S]*?)(?=Tags:|Description:|$)/i);
        const descMatch = cleanText.match(/Description:\s*([\s\S]*?)(?=Tags:|Alt Text:|$)/i);

        return {
            tags: tagsMatch ? tagsMatch[1].trim() : "AI",
            altText: altMatch ? altMatch[1].trim() : imagePrompt,
            description: descMatch ? descMatch[1].trim() : `AI generated image: ${imagePrompt}`,
        };
    } catch (e) {
        console.error("Failed to generate image metadata:", e);
        return {
            tags: "AI",
            altText: imagePrompt,
            description: `AI generated image: ${imagePrompt}`,
        };
    }
};