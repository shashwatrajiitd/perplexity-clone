"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowRight, Paperclip, Mic, Globe, Plus, ChevronDown, X, FileText, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
    onSearch?: (query: string, model: string, files: File[]) => void;
}

const MODELS = [
    { id: "gpt-5.1", name: "GPT 5.1" },
    { id: "gpt-5", name: "GPT 5" },
    { id: "gpt-5-pro", name: "GPT 5 Pro" },
    { id: "gpt-5-nano", name: "GPT 5 Nano" },
    { id: "gpt-5-mini", name: "GPT 5 Mini" },
    { id: "gpt-5-codex", name: "GPT 5 Codex" },
    { id: "gpt-5.1-chat-latest", name: "GPT 5.1 Chat Latest" },
];

export function SearchBar({ onSearch }: SearchBarProps) {
    const [query, setQuery] = useState("");
    const [isFocused, setIsFocused] = useState(false);
    const [selectedModel, setSelectedModel] = useState(MODELS[0]);
    const [isModelOpen, setIsModelOpen] = useState(false);
    const [files, setFiles] = useState<File[]>([]);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [query]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (query.trim() && onSearch) {
                onSearch(query, selectedModel.id, files);
                setQuery("");
                setFiles([]);
            }
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
        }
    };

    const removeFile = (index: number) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    return (
        <div
            className={cn(
                "relative w-full max-w-3xl rounded-xl border bg-perplexity-gray/50 transition-all duration-200",
                isFocused
                    ? "border-perplexity-gray ring-1 ring-perplexity-gray bg-perplexity-dark"
                    : "border-transparent hover:border-perplexity-gray/50"
            )}
        >
            <div className="relative flex flex-col p-4">
                <textarea
                    ref={textareaRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask anything..."
                    className="max-h-[200px] min-h-[24px] w-full resize-none bg-transparent text-lg text-white placeholder-gray-500 focus:outline-none"
                    rows={1}
                />

                {/* File Previews */}
                {files.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                        {files.map((file, index) => (
                            <div key={index} className="relative flex items-center gap-2 rounded-lg bg-perplexity-gray/50 p-2 pr-8">
                                {file.type.startsWith("image/") ? (
                                    <ImageIcon className="h-4 w-4 text-blue-400" />
                                ) : (
                                    <FileText className="h-4 w-4 text-orange-400" />
                                )}
                                <span className="max-w-[100px] truncate text-xs text-gray-300">{file.name}</span>
                                <button
                                    onClick={() => removeFile(index)}
                                    className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-perplexity-gray hover:text-white"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {/* Model Selector */}
                        <div className="relative">
                            <button
                                onClick={() => setIsModelOpen(!isModelOpen)}
                                className="flex items-center gap-1 rounded-full bg-perplexity-gray/50 px-3 py-1 text-xs font-medium text-gray-400 hover:bg-perplexity-gray hover:text-white transition-colors"
                            >
                                <span>{selectedModel.name}</span>
                                <ChevronDown className="h-3 w-3" />
                            </button>

                            {isModelOpen && (
                                <>
                                    <div className="fixed inset-0 z-10" onClick={() => setIsModelOpen(false)} />
                                    <div className="absolute top-full mt-2 z-20 w-32 rounded-lg border border-perplexity-gray bg-perplexity-dark py-1 shadow-lg">
                                        {MODELS.map((model) => (
                                            <button
                                                key={model.id}
                                                onClick={() => {
                                                    setSelectedModel(model);
                                                    setIsModelOpen(false);
                                                }}
                                                className={cn(
                                                    "w-full px-3 py-2 text-left text-xs hover:bg-perplexity-gray",
                                                    selectedModel.id === model.id ? "text-white" : "text-gray-400"
                                                )}
                                            >
                                                {model.name}
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>

                        <button className="flex items-center gap-1 rounded-full bg-perplexity-gray/50 px-3 py-1 text-xs font-medium text-gray-400 hover:bg-perplexity-gray hover:text-white transition-colors">
                            <Globe className="h-3 w-3" />
                            <span>Focus</span>
                        </button>

                        <div className="relative">
                            <input
                                type="file"
                                multiple
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleFileSelect}
                                accept="image/*,.pdf"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="flex items-center gap-1 rounded-full bg-perplexity-gray/50 px-3 py-1 text-xs font-medium text-gray-400 hover:bg-perplexity-gray hover:text-white transition-colors"
                            >
                                <Paperclip className="h-3 w-3" />
                                <span>Attach</span>
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                            <div className="flex items-center justify-center w-4 h-4 rounded-full border border-gray-600">
                                <span className="text-[10px]">P</span>
                            </div>
                            <span>Pro</span>
                        </div>
                        <div className="h-4 w-[1px] bg-gray-700 mx-1"></div>
                        <button
                            className={cn(
                                "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                                query.trim()
                                    ? "bg-teal-500 text-white hover:bg-teal-400"
                                    : "bg-perplexity-gray/50 text-gray-500 cursor-not-allowed"
                            )}
                            disabled={!query.trim()}
                            onClick={() => query.trim() && onSearch?.(query, selectedModel.id, files)}
                        >
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
