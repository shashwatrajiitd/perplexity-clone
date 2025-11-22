import { Lightbulb, Code, Terminal, Plane } from "lucide-react";

const suggestions = [
    {
        icon: Lightbulb,
        text: "Explain quantum computing in simple terms",
        category: "Science",
    },
    {
        icon: Code,
        text: "How to center a div in CSS?",
        category: "Programming",
    },
    {
        icon: Terminal,
        text: "Write a Python script to parse JSON",
        category: "Coding",
    },
    {
        icon: Plane,
        text: "Best travel destinations in Japan",
        category: "Travel",
    },
];

export function SuggestionGrid() {
    return (
        <div className="grid w-full max-w-3xl grid-cols-1 gap-4 md:grid-cols-2">
            {suggestions.map((item, index) => (
                <button
                    key={index}
                    className="flex items-start gap-3 rounded-xl border border-perplexity-gray/30 bg-perplexity-gray/10 p-4 text-left transition-colors hover:bg-perplexity-gray/30"
                >
                    <item.icon className="mt-0.5 h-5 w-5 text-gray-400" />
                    <div className="flex flex-col gap-1">
                        <span className="text-sm font-medium text-gray-200">{item.text}</span>
                        <span className="text-xs text-gray-500">{item.category}</span>
                    </div>
                </button>
            ))}
        </div>
    );
}
