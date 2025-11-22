interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
}

interface MockResponse {
    content: string;
    sources: { title: string; url: string; index: number }[];
}

const MOCK_KNOWLEDGE_BASE: Record<string, string> = {
    default: "I'm not sure about that specific topic, but I can help you find information about it. Perplexity AI is designed to search the web and provide comprehensive answers.",
    "capital of france": "The capital of France is Paris. It is a major European city and a global center for art, fashion, gastronomy, and culture. Its 19th-century cityscape is crisscrossed by wide boulevards and the River Seine.",
    "quantum computing": "Quantum computing is a type of computation whose operations can exploit the phenomena of superposition, interference, and entanglement to perform calculations. Devices that perform quantum computations are known as quantum computers.",
    "react": "React is a free and open-source front-end JavaScript library for building user interfaces based on components. It is maintained by Meta (formerly Facebook) and a community of individual developers and companies.",
};

export async function generateMockResponse(
    query: string,
    model: string,
    history: Message[]
): Promise<MockResponse> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const lowerQuery = query.toLowerCase();
    let content = MOCK_KNOWLEDGE_BASE.default;

    // Simple keyword matching
    for (const key in MOCK_KNOWLEDGE_BASE) {
        if (lowerQuery.includes(key)) {
            content = MOCK_KNOWLEDGE_BASE[key];
            break;
        }
    }

    // Add model context
    content += `\n\n*Generated using ${model}*`;

    // Add context from history (mock)
    if (history.length > 0) {
        content = `Based on our previous conversation about "${history[history.length - 1].content}", here is more information:\n\n` + content;
    }

    // Add markdown example if requested
    if (lowerQuery.includes("code") || lowerQuery.includes("python")) {
        content += `\n\nHere is a code example:\n\`\`\`python\ndef hello_world():\n    print("Hello from ${model}!")\n\`\`\``;
    }

    return {
        content,
        sources: [
            { title: "Wikipedia", url: "https://wikipedia.org", index: 1 },
            { title: "Perplexity AI", url: "https://perplexity.ai", index: 2 },
        ],
    };
}
