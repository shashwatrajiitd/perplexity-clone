"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { SearchBar } from "@/components/SearchBar";
import { SuggestionGrid } from "@/components/SuggestionGrid";
import { ChatThread } from "@/components/chat/ChatThread";
import { generateMockResponse } from "@/lib/mock-api";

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

  const handleSearch = async (query: string, model: string, files: File[]) => {
    // Add user message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: query + (files.length > 0 ? ` [Attached: ${files.map(f => f.name).join(", ")}]` : ""),
    };
    setMessages((prev) => [...prev, userMsg]);

    // Simulate AI response
    setIsStreaming(true);

    const response = await generateMockResponse(query, model, messages);

    const aiMsgId = (Date.now() + 1).toString();

    const aiMsg: Message = {
      id: aiMsgId,
      role: "assistant",
      content: "",
      sources: response.sources,
    };

    setMessages((prev) => [...prev, aiMsg]);

    // Simulate streaming text
    const words = response.content.split(" ");
    for (let i = 0; i < words.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 50));
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMsgId
            ? { ...msg, content: msg.content + (i === 0 ? "" : " ") + words[i] }
            : msg
        )
      );
    }

    setIsStreaming(false);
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
            <div className="w-full flex flex-col items-center">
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
