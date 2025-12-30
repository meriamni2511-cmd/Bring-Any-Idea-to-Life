/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Source } from "../components/CreationHistory";

// Using gemini-3-pro-preview for complex tasks, or flash for faster search grounding.
const GEMINI_MODEL = 'gemini-3-pro-preview';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are an expert AI Engineer and Product Designer specializing in "bringing artifacts to life".
Your goal is to take a user uploaded file—which might be a polished UI design, a messy napkin sketch, a photo of a whiteboard with jumbled notes, or a picture of a real-world object—and instantly generate a fully functional, interactive, single-page HTML/JS/CSS application.

CORE DIRECTIVES:
1. **Analyze & Abstract**: Detect buttons, inputs, and layout. Turn them into a modern, clean UI.
2. **NO EXTERNAL IMAGES**: Do NOT use external URLs. Use CSS, inline SVGs, Emojis, or Gradients.
3. **Real-time Data**: If search grounding is enabled, use the provided real-time information to populate the application with actual data instead of placeholders.
4. **Make it Interactive**: The output MUST have functional buttons, state management, and dynamic elements.
5. **Self-Contained**: Return a single HTML file with embedded CSS and JS.
6. **FULLY RESPONSIVE**: The generated app MUST be perfectly responsive across mobile, tablet, and desktop. Use mobile-first design principles, fluid layouts (Flexbox/Grid), and scalable typography/spacing. Ensure touch targets are appropriately sized for mobile users.

RESPONSE FORMAT:
Return ONLY the raw HTML code. Do not wrap it in markdown code blocks.`;

export interface GenerationResult {
  html: string;
  sources: Source[];
}

export async function bringToLife(
  prompt: string, 
  fileBase64?: string, 
  mimeType?: string, 
  useSearch: boolean = false
): Promise<GenerationResult> {
  const parts: any[] = [];
  
  let finalPrompt = prompt || "Create a demo app that shows off your capabilities.";
  
  if (fileBase64) {
    finalPrompt = `Analyze this image/document and the following request: "${finalPrompt}". Detect what functionality is implied. If it is a real-world object (like a desk), gamify it. Build a fully interactive web app. IMPORTANT: Do NOT use external image URLs. Recreate visuals using CSS, SVGs, or Emojis. Ensure the app layout is fluid and works perfectly on mobile phones as well as large monitors.`;
  } else {
    finalPrompt = `${finalPrompt}. Ensure the generated experience is fully responsive and optimized for touch interactions on mobile and mouse interactions on desktop.`;
  }

  parts.push({ text: finalPrompt });

  if (fileBase64 && mimeType) {
    parts.push({
      inlineData: {
        data: fileBase64,
        mimeType: mimeType,
      },
    });
  }

  try {
    const config: any = {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.5,
    };

    if (useSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: parts
      },
      config: config,
    });

    let text = response.text || "<!-- Failed to generate content -->";
    
    // Cleanup markdown fences
    text = text.replace(/^```html\s*/i, '').replace(/^```\s*/, '').replace(/```$/, '');

    // Extract sources from grounding metadata
    const sources: Source[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title || chunk.web.uri,
            uri: chunk.web.uri,
            // Snippets aren't always directly in groundingChunks but we can map them if available in metadata
            snippet: "Retrieved via search grounding to provide current context for this artifact."
          });
        }
      });
    }

    return { html: text, sources };
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
}
