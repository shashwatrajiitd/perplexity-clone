import Link from "next/link";
import { Home, Compass, LayoutGrid, Library, Plus, User, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Compass, label: "Discover", href: "/discover" },
    { icon: LayoutGrid, label: "Spaces", href: "/spaces" },
    { icon: Library, label: "Library", href: "/library" },
];

interface SidebarProps {
    onNewChat?: () => void;
}

export function Sidebar({ onNewChat }: SidebarProps) {
    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-16 md:w-64 flex flex-col border-r border-perplexity-gray bg-perplexity-dark transition-all duration-300">
            {/* Logo Section */}
            <div className="flex h-16 items-center px-4 md:px-6">
                <div className="flex items-center gap-2">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-8 w-8 text-white"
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
                    <span className="hidden text-xl font-semibold tracking-tight text-white md:block">
                        perplexity
                    </span>
                </div>
            </div>

            {/* New Thread Button */}
            <div className="px-2 py-2 md:px-4">
                <button
                    onClick={onNewChat}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-perplexity-gray bg-transparent py-2 text-sm font-medium text-gray-300 hover:bg-perplexity-gray hover:text-white md:justify-start md:px-4"
                >
                    <Plus className="h-5 w-5" />
                    <span className="hidden md:block">New Thread</span>
                    <div className="hidden ml-auto text-xs text-gray-500 md:block">⌘K</div>
                </button>
            </div>

            {/* Navigation Items */}
            <nav className="flex-1 space-y-1 px-2 py-4 md:px-4">
                {navItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            "flex items-center justify-center gap-3 rounded-lg px-3 py-2 text-gray-400 transition-colors hover:bg-perplexity-gray hover:text-white md:justify-start",
                            item.href === "/" && "bg-perplexity-gray text-white" // Active state for Home
                        )}
                    >
                        <item.icon className="h-5 w-5" />
                        <span className="hidden md:block">{item.label}</span>
                    </Link>
                ))}
            </nav>

            {/* Footer / User Section */}
            <div className="border-t border-perplexity-gray p-2 md:p-4">
                <button className="flex w-full items-center justify-center gap-3 rounded-lg px-3 py-2 text-gray-400 hover:bg-perplexity-gray hover:text-white md:justify-start">
                    <User className="h-5 w-5" />
                    <span className="hidden md:block">Sign Up</span>
                </button>
            </div>
        </aside>
    );
}
