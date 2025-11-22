import { UserMessage } from "./UserMessage";
import { AiResponse } from "./AiResponse";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    sources?: { title: string; url: string; index: number }[];
}

interface ChatThreadProps {
    messages: Message[];
    isStreaming?: boolean;
}

export function ChatThread({ messages, isStreaming }: ChatThreadProps) {
    return (
        <div className="flex flex-col w-full max-w-3xl pb-32">
            {messages.map((message) => (
                message.role === "user" ? (
                    <UserMessage key={message.id} content={message.content} />
                ) : (
                    <AiResponse
                        key={message.id}
                        content={message.content}
                        sources={message.sources}
                        isStreaming={isStreaming && message.id === messages[messages.length - 1].id}
                    />
                )
            ))}
        </div>
    );
}
