"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { SearchBar } from "@/components/SearchBar";
import { SuggestionGrid } from "@/components/SuggestionGrid";
import { ChatThread } from "@/components/chat/ChatThread";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: { title: string; url: string; index: number }[];
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const handleNewChat = () => {
    setMessages([]);
    setIsStreaming(false);
  };

  const readFileContent = (file: File): Promise<{ name: string; content: string; type: string }> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve({
          name: file.name,
          content: e.target?.result as string,
          type: file.type,
        });
      };

      if (file.type === "application/pdf") {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    });
  };

  const handleSearch = async (query: string, model: string, files: File[]) => {
    // 1. Add user message immediately
    const userMsgId = Date.now().toString();
    const userMsg: Message = {
      id: userMsgId,
      role: "user",
      content: query + (files.length > 0 ? ` [Attached: ${files.map(f => f.name).join(", ")}]` : ""),
    };

    // Optimistically update UI
    setMessages((prev) => [...prev, userMsg]);
    setIsStreaming(true);

    try {
      // 2. Process files
      const fileData = await Promise.all(files.map(readFileContent));

      // 3. Prepare API request
      // We send the *previous* messages plus the new one (constructed from query)
      // Note: We don't send the optimistic userMsg object directly as it might have UI-specific fields in future
      const apiMessages = messages.map(m => ({ role: m.role, content: m.content }));
      apiMessages.push({ role: "user", content: query }); // The API handles file attachment logic

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages,
          model,
          fileData,
        }),
      });

      if (!response.ok) throw new Error("API request failed");
      if (!response.body) throw new Error("No response body");

      // 4. Handle Streaming Response
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      const aiMsgId = (Date.now() + 1).toString();
      let aiContent = "";
      let sources: { title: string; url: string; index: number }[] = [];

      // Initialize AI message
      setMessages((prev) => [
        ...prev,
        { id: aiMsgId, role: "assistant", content: "", sources: [] }
      ]);

      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        buffer += text;

        // Check for sources line (it comes first and ends with \n\n)
        if (sources.length === 0 && buffer.includes("\n\n")) {
          const splitIndex = buffer.indexOf("\n\n");
          const firstPart = buffer.slice(0, splitIndex);

          try {
            const parsed = JSON.parse(firstPart);
            if (parsed.type === "sources") {
              sources = parsed.data;
              // Update message with sources
              setMessages((prev) =>
                prev.map(msg => msg.id === aiMsgId ? { ...msg, sources } : msg)
              );
              // Remove sources part from buffer
              buffer = buffer.slice(splitIndex + 2);
            }
          } catch (e) {
            // If parse fails, it might not be sources, just regular text
            // Continue treating as content
            console.warn("Failed to parse potential sources header", e);
          }
        }

        // Append remaining buffer to content
        // Note: In a real robust implementation, we'd handle partial JSON chunks, 
        // but here we assume sources come in one chunk or we wait.
        // For simple text streaming, we just append.

        // If we successfully extracted sources, 'buffer' is now just the text content (or empty)
        // If we didn't find sources yet, 'buffer' is accumulating. 
        // Wait, if sources are NOT sent, we shouldn't block.
        // My API *always* sends sources line if sources exist, or just starts streaming text?
        // Let's assume if it's not JSON-parsable as sources, it's text.

        // Simplified logic: Just treat as text if not sources
        if (sources.length > 0) {
          aiContent += buffer;
          buffer = ""; // Clear buffer after consuming
        } else {
          // We haven't found sources yet. 
          // If the buffer gets too long without \n\n, it's probably just text.
          if (buffer.length > 500 && !buffer.includes("\n\n")) {
            aiContent += buffer;
            buffer = "";
          }
          // If we found \n\n but it wasn't sources (caught in catch), we should also flush.
          if (buffer.includes("\n\n") && !sources.length) {
            // It might have been processed in the try block and failed, 
            // OR it's just text with newlines.
            // For safety, let's just append everything if we are sure it's not sources.
            // But the API is controlled by me. I know I send sources first if any.
            // If no sources, I just send text.
            // So if the first chunk doesn't look like JSON, it's text.

            // Let's refine:
            // If we haven't determined sources yet...
            // Check if it starts with '{ "type": "sources"'.
            // If not, it's text.
            if (!buffer.trim().startsWith('{')) {
              aiContent += buffer;
              buffer = "";
            } else {
              // It starts with {, wait for \n\n
              if (buffer.includes("\n\n")) {
                // Try parse again
                const split = buffer.indexOf("\n\n");
                const potentialJson = buffer.slice(0, split);
                try {
                  const p = JSON.parse(potentialJson);
                  if (p.type === "sources") {
                    sources = p.data;
                    setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, sources } : m));
                    buffer = buffer.slice(split + 2);
                    aiContent += buffer;
                    buffer = "";
                  } else {
                    aiContent += buffer;
                    buffer = "";
                  }
                } catch {
                  aiContent += buffer;
                  buffer = "";
                }
              }
            }
          }
        }

        // Update UI with new content
        if (aiContent) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMsgId ? { ...msg, content: aiContent } : msg
            )
          );
        }
      }

      // Flush any remaining buffer
      if (buffer) {
        aiContent += buffer;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMsgId ? { ...msg, content: aiContent } : msg
          )
        );
      }

    } catch (error) {
      console.error("Search error:", error);
      // Add error message
      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), role: "assistant", content: "Sorry, something went wrong. Please try again." }
      ]);
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-perplexity-dark text-white">
      <Sidebar onNewChat={handleNewChat} />
      <main className="flex-1 pl-16 md:pl-64 transition-all duration-300 relative">
        <div className="flex h-full flex-col items-center p-4">
          {messages.length === 0 ? (
            // Home View
            <div className="flex flex-col items-center justify-center h-full gap-8 w-full max-w-3xl mt-32">
              <h1 className="text-4xl font-medium text-center">Where knowledge begins</h1>
              <SearchBar onSearch={handleSearch} />
              <div className="w-full pt-4">
                <SuggestionGrid />
              </div>
            </div>
          ) : (
            // Chat View
            <div className="w-full flex flex-col items-center pb-32">
              <ChatThread messages={messages} isStreaming={isStreaming} />
              {/* Fixed Bottom Search Bar */}
              <div className="fixed bottom-0 left-0 md:left-64 right-0 bg-perplexity-dark p-4 flex justify-center border-t border-perplexity-gray/20">
                <div className="w-full max-w-3xl">
                  <SearchBar onSearch={handleSearch} />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
