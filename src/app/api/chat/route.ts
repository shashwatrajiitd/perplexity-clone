import OpenAI from "openai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// Map UI model names to actual OpenAI API identifiers
const MODEL_MAP: Record<string, string> = {
    "gpt-5.1": "gpt-5.1",                    // GPT-5.1 (latest)
    "gpt-5-pro": "gpt-5.1-pro",              // GPT-5 Pro
    "gpt-5.1-chat-latest": "gpt-5-chat",     // GPT-5 Chat
    "gpt-5-mini": "gpt-5-mini",              // GPT-5 mini
    "gpt-5-nano": "gpt-5-nano",              // GPT-5 nano
    "gpt-5-codex": "gpt-5.1-codex",          // GPT-5.1 Codex
    "gpt-5-preview": "gpt-5",                // GPT-5 base
    "gpt-5.1-mini": "gpt-5-mini",
    "default": "gpt-5.1"
};

export async function POST(req: Request) {
    try {
        const { messages, model, fileData } = await req.json();

        // Map UI model name to correct API identifier
        const realModel = MODEL_MAP[model] || MODEL_MAP["default"];
        console.log(`Selected: ${model} -> API: ${realModel}`);

        // Prepare input for Responses API
        const input: any[] = [];

        // Add conversation history (all messages except the last one)
        for (let i = 0; i < messages.length - 1; i++) {
            input.push({
                role: messages[i].role,
                content: messages[i].content
            });
        }

        // Prepare the last message with rich content
        const lastMessage = messages[messages.length - 1];
        const content: any[] = [];

        // Add text content
        if (typeof lastMessage.content === 'string') {
            content.push({
                type: "input_text",
                text: lastMessage.content
            });
        }

        // Upload and attach files if present
        if (fileData && Array.isArray(fileData) && fileData.length > 0) {
            for (const file of fileData) {
                try {
                    let fileContentBuffer: Buffer;

                    if (file.content.startsWith("data:")) {
                        const base64Data = file.content.split(",")[1];
                        fileContentBuffer = Buffer.from(base64Data, "base64");
                    } else {
                        fileContentBuffer = Buffer.from(file.content, 'utf8');
                    }

                    // Upload file to OpenAI - use "assistants" as purpose
                    const uploadedFile = await openai.files.create({
                        file: new File([new Uint8Array(fileContentBuffer)], file.name, { type: file.type }),
                        purpose: "assistants", // Valid purpose for file uploads
                    });

                    // Add file to content
                    content.push({
                        type: "input_file",
                        file_id: uploadedFile.id
                    });
                } catch (error) {
                    console.error("Failed to upload file:", error);
                }
            }
        }

        // Add the last message with all content
        input.push({
            role: "user",
            content: content
        });

        // Call Responses API with streaming
        let stream;
        try {
            stream = await openai.responses.create({
                model: realModel,
                input: input,
                tools: [
                    { type: "web_search_preview" }
                ],
                stream: true,
            });
        } catch (error: any) {
            console.error(`Failed to use model ${realModel}:`, error.message);

            // If model not available, log and try fallback
            if (error.message?.includes('model') || error.status === 404) {
                console.log(`Model ${realModel} not available, this may be a beta model requiring special access.`);
                console.log('Available models may be limited to: gpt-4o, gpt-4o-mini, o1-preview, o1-mini');

                // Re-throw to let the outer catch handle it
                throw new Error(`Model "${model}" (API: ${realModel}) is not available. Your API key may not have access to GPT-5.1 models yet. Try using gpt-4o instead.`);
            }
            throw error;
        }

        // Stream the response
        const encoder = new TextEncoder();
        const readable = new ReadableStream({
            async start(controller) {
                try {
                    for await (const event of stream) {
                        // Log event type for debugging
                        console.log("Event type:", event.type);

                        // Handle streaming events with type assertions
                        const eventAny = event as any;

                        // Try to extract text content from various event types
                        if (eventAny.delta) {
                            if (typeof eventAny.delta === 'string') {
                                controller.enqueue(encoder.encode(eventAny.delta));
                            } else if (eventAny.delta.text) {
                                controller.enqueue(encoder.encode(eventAny.delta.text));
                            } else if (eventAny.delta.content) {
                                controller.enqueue(encoder.encode(eventAny.delta.content));
                            }
                        } else if (eventAny.text) {
                            controller.enqueue(encoder.encode(eventAny.text));
                        } else if (eventAny.content) {
                            controller.enqueue(encoder.encode(eventAny.content));
                        }
                    }
                } catch (error) {
                    console.error("Streaming error:", error);
                } finally {
                    controller.close();
                }
            },
        });

        return new Response(readable, {
            headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
            },
        });

    } catch (error: any) {
        console.error("API Error:", error);

        // Provide detailed error message
        const errorMessage = error?.message || "Internal Server Error";
        return NextResponse.json({
            error: errorMessage,
            details: error?.response?.data || null
        }, { status: 500 });
    }
}
