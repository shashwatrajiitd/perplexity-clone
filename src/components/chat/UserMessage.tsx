import { User } from "lucide-react";

interface UserMessageProps {
    content: string;
}

export function UserMessage({ content }: UserMessageProps) {
    return (
        <div className="flex w-full max-w-3xl gap-4 py-8">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-perplexity-gray text-gray-300">
                <User className="h-5 w-5" />
            </div>
            <div className="flex-1 space-y-2">
                <div className="text-xl font-medium text-white">{content}</div>
            </div>
        </div>
    );
}
