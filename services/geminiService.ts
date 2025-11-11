import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
    console.warn("La variable de entorno API_KEY no está configurada. Las llamadas a la API de Gemini fallarán.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

/**
 * Generates an image using the Imagen 4 model.
 * @param prompt The text prompt for the image generation.
 * @param aspectRatio The desired aspect ratio for the generated image.
 * @returns A base64-encoded image URL.
 */
export async function generateImage(prompt: string, aspectRatio: AspectRatio): Promise<string> {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
              aspectRatio: aspectRatio,
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/png;base64,${base64ImageBytes}`;
        } else {
            throw new Error("La API no generó ninguna imagen.");
        }
    } catch (error) {
        console.error("Error al llamar a la API de Gemini:", error);
        throw new Error("No se pudo generar la imagen. Por favor, revise el prompt o inténtelo de nuevo más tarde.");
    }
}