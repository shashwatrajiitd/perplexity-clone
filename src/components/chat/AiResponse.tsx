import { Copy, ThumbsUp, ThumbsDown, MoreHorizontal, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

interface Source {
    title: string;
    url: string;
    index: number;
}

interface AiResponseProps {
    content: string;
    sources?: Source[];
    isStreaming?: boolean;
}

export function AiResponse({ content, sources = [], isStreaming = false }: AiResponseProps) {
    return (
        <div className="flex w-full max-w-3xl gap-4 py-8">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-500/10 text-teal-500">
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                >
                    <path
                        d="M12 2L2 7L12 12L22 7L12 2Z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M2 17L12 22L22 17"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M2 12L12 17L22 12"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </div>
            <div className="flex-1 space-y-4 overflow-hidden">
                {/* Sources Section */}
                {sources.length > 0 && (
                    <div className="mb-4">
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-white">
                            <span className="text-lg">Sources</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {sources.map((source) => (
                                <a
                                    key={source.index}
                                    href={source.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex max-w-[200px] items-center gap-2 rounded-lg border border-perplexity-gray bg-perplexity-gray/30 px-3 py-2 transition-colors hover:bg-perplexity-gray/50"
                                >
                                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-perplexity-gray text-xs text-gray-400">
                                        {source.index}
                                    </div>
                                    <div className="truncate text-xs text-gray-300">
                                        <div className="font-medium truncate">{source.title}</div>
                                        <div className="truncate text-gray-500">{new URL(source.url).hostname}</div>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                {/* Answer Content */}
                <div className="prose prose-invert max-w-none">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-white">
                        <span className="text-lg">Answer</span>
                    </div>
                    <div className="text-gray-200 leading-relaxed">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                code({ className, children, ...props }) {
                                    const match = /language-(\w+)/.exec(className || "");
                                    const isInline = !match;
                                    return !isInline ? (
                                        <SyntaxHighlighter
                                            // @ts-expect-error - style type mismatch
                                            style={vscDarkPlus}
                                            language={match[1]}
                                            PreTag="div"
                                            {...props}
                                        >
                                            {String(children).replace(/\n$/, "")}
                                        </SyntaxHighlighter>
                                    ) : (
                                        <code className={className} {...props}>
                                            {children}
                                        </code>
                                    );
                                },
                            }}
                        >
                            {content}
                        </ReactMarkdown>
                        {isStreaming && <span className="inline-block w-2 h-4 ml-1 bg-teal-500 animate-pulse" />}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-2">
                    <button className="rounded-full p-2 text-gray-500 hover:bg-perplexity-gray hover:text-white">
                        <Copy className="h-4 w-4" />
                    </button>
                    <button className="rounded-full p-2 text-gray-500 hover:bg-perplexity-gray hover:text-white">
                        <RefreshCw className="h-4 w-4" />
                    </button>
                    <div className="h-4 w-[1px] bg-gray-700 mx-1"></div>
                    <button className="rounded-full p-2 text-gray-500 hover:bg-perplexity-gray hover:text-white">
                        <ThumbsUp className="h-4 w-4" />
                    </button>
                    <button className="rounded-full p-2 text-gray-500 hover:bg-perplexity-gray hover:text-white">
                        <ThumbsDown className="h-4 w-4" />
                    </button>
                    <button className="rounded-full p-2 text-gray-500 hover:bg-perplexity-gray hover:text-white">
                        <MoreHorizontal className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
