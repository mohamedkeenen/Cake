import { NextResponse } from "next/server";
import { HfInference } from "@huggingface/inference";

export async function POST(req: Request) {
    try {
        const { prompt, imageUrl } = await req.json();

        if (!prompt) {
            return NextResponse.json(
                { error: "Prompt is required" },
                { status: 400 }
            );
        }

        let artisanResponseText = "I have conceptualized this design for you. It embodies the essence of your request.";
        let shouldGenerateImage = false; // default
        let ollamaFailed = false;
        let enhancedEnglishPrompt = prompt;

        // 1. Text Generation & Validation (Cakes Only)
        try {
            if (process.env.OLLAMA_API_KEY) {
                const ollamaRes = await fetch('https://ollama.com/api/chat', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${process.env.OLLAMA_API_KEY}`
                    },
                    body: JSON.stringify({
                        model: 'deepseek-v3.2',
                        messages: [
                            {
                                role: 'system',
                                content: `You are the Master Artisan at an exclusive luxury Cake Studio. You MUST ONLY design and discuss cakes, torts, and baked goods. 
IMPORTANT RULES:
1. If the client is explicitly requesting a new CAKE DESIGN, you must start your response EXACTLY with "GENERATE:" followed by a pure, comma-separated ENGLISH translation of the visual cake design requested (focusing purely on visuals: colors, tiers, decorations, themes), then a "|" character, then your poetic conversational response to the client. (Example: GENERATE: 3-tier blue cake, gold leaves, ocean theme | Ah, an ocean masterpiece...)
2. If the client is just greeting you, asking a general question, talking about anything other than cakes, or you need to refuse their request, you must start your response EXACTLY with "CHAT:" followed by a polite conversational reply.
Your conversational response MUST be in Arabic if the user speaks Arabic, otherwise respond in the language they used.`
                            },
                            {
                                role: 'user',
                                content: prompt
                            }
                        ],
                        stream: false
                    })
                });

                if (ollamaRes.ok) {
                    const data = await ollamaRes.json();
                    if (data.message?.content) {
                        const content = data.message.content.trim();
                        if (content.startsWith("GENERATE:")) {
                            shouldGenerateImage = true;
                            const payload = content.replace("GENERATE:", "").trim();
                            if (payload.includes("|")) {
                                const splitIndex = payload.indexOf("|");
                                enhancedEnglishPrompt = payload.substring(0, splitIndex).trim();
                                artisanResponseText = payload.substring(splitIndex + 1).trim();
                            } else {
                                artisanResponseText = payload;
                            }
                        } else if (content.startsWith("CHAT:") || content.startsWith("REFUSAL:")) {
                            shouldGenerateImage = false;
                            artisanResponseText = content.replace("CHAT:", "").replace("REFUSAL:", "").trim();
                        } else {
                            // Fallback: if it doesn't start with GENERATE:, assume it's chat.
                            shouldGenerateImage = false;
                            artisanResponseText = content;
                        }
                    }
                } else {
                    console.error("Ollama API Error:", await ollamaRes.text());
                    ollamaFailed = true;
                }
            } else {
                // No API key provided, treat as failed to trigger fallback
                ollamaFailed = true;
            }
        } catch (err) {
            console.error("Failed to generate text from Ollama:", err);
            ollamaFailed = true;
        }

        if (ollamaFailed) {
            const lower = prompt.toLowerCase();
            shouldGenerateImage = lower.includes("cake") || lower.includes("design") || lower.includes("make") || lower.includes("torta") || lower.includes("تورته") || lower.includes("تورتة") || lower.includes("كيك");
            if (!shouldGenerateImage) {
                artisanResponseText = "Welcome to the Obsidian Cake Studio. Please tell me about the cake you would like me to design.";
            } else {
                artisanResponseText = "I have conceptualized this design for you. It embodies the essence of your request.";
            }
        }

        // If it's a chat or refusal, return immediately without generating an image
        if (!shouldGenerateImage) {
            return NextResponse.json({
                text: artisanResponseText,
                image: null,
                revised_prompt: prompt,
            });
        }

        // 2. Image Generation (Cakes Only)
        const stylePrefix = "luxury masterpiece cake, highly detailed, elegant, modern Cake Studio signature style, photorealistic, 8k, professional food photography";
        const finalPrompt = `(highly detailed:1.2), ${enhancedEnglishPrompt}, ${stylePrefix}`;

        const hf = new HfInference(process.env.HF_TOKEN);
        let generatedImageUrl = "";

        const imageBlob = await hf.textToImage({
            inputs: finalPrompt,
            model: "stabilityai/stable-diffusion-xl-base-1.0",
        }) as unknown as Blob;

        const buffer = await imageBlob.arrayBuffer();
        const base64 = Buffer.from(buffer).toString("base64");
        generatedImageUrl = `data:${imageBlob.type};base64,${base64}`;

        if (!generatedImageUrl) {
            throw new Error("Could not extract image Data URL from Hugging Face output");
        }

        return NextResponse.json({
            image: generatedImageUrl,
            revised_prompt: finalPrompt,
            text: artisanResponseText,
        });

    } catch (error: unknown) {
        console.error("Image generation error:", error);
        const errorMessage = error instanceof Error ? error.message : "Failed to generate image";
        return NextResponse.json(
            { error: errorMessage },
            { status: 500 }
        );
    }
}

