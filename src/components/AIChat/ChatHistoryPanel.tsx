import { useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import { History, MessageSquare, X } from "lucide-react";
import type { ChatConversation } from "../../models/AIChat";
import { EmptyState, IconButton } from "../ui";
import { cn } from "../../utils/cn";

interface ChatHistoryPanelProps {
    conversations: ChatConversation[];
    activeId: string | null;
    onSelect: (id: string) => void;
    onClose: () => void;
}

/** Side column on large screens; slides over the chat on smaller ones. */
export default function ChatHistoryPanel({
    conversations,
    activeId,
    onSelect,
    onClose,
}: ChatHistoryPanelProps) {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    return (
        <>
            <div
                className="absolute inset-0 z-10 bg-black/40 lg:hidden"
                onClick={onClose}
                aria-hidden="true"
            />

            <aside
                aria-label="Chat history"
                className="absolute inset-y-0 right-0 z-20 flex w-72 max-w-[85%] flex-col border-l border-slate-200 bg-white shadow-xl transition duration-200 starting:translate-x-4 starting:opacity-0 motion-reduce:transition-none lg:static lg:max-w-none lg:shrink-0 lg:shadow-none dark:border-slate-800 dark:bg-slate-900"
            >
                <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Chat history</h2>
                    <IconButton label="Close history" onClick={onClose}>
                        <X size={16} />
                    </IconButton>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto p-2">
                    {conversations.length === 0 ? (
                        <EmptyState
                            icon={History}
                            title="No conversations yet"
                            description="Your chats will appear here."
                        />
                    ) : (
                        <ul className="space-y-1">
                            {conversations.map((conversation) => {
                                const isActive = conversation.id === activeId;

                                return (
                                    <li key={conversation.id}>
                                        <button
                                            type="button"
                                            onClick={() => onSelect(conversation.id)}
                                            aria-current={isActive ? "true" : undefined}
                                            className={cn(
                                                "flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40",
                                                isActive
                                                    ? "bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300"
                                                    : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                                            )}
                                        >
                                            <MessageSquare size={16} className="mt-0.5 shrink-0" />
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-medium">
                                                    {conversation.title}
                                                </span>
                                                <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                                                    {formatDistanceToNow(new Date(conversation.updatedAt), {
                                                        addSuffix: true,
                                                    })}
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                <p className="shrink-0 border-t border-slate-100 px-4 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    Chats are kept until you leave this page.
                </p>
            </aside>
        </>
    );
}
