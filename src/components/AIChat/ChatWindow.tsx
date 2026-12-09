import { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import ChatWelcome from "./ChatWelcome";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import type { ChatFeedback, ChatMessage } from "../../models/AIChat";

interface ChatWindowProps {
    messages: ChatMessage[];
    isLoading: boolean;
    firstName?: string;
    onSelectPrompt: (prompt: string) => void;
    onFeedback: (messageId: string, feedback: ChatFeedback) => void;
}

const NEAR_BOTTOM_PX = 120;

export default function ChatWindow({
    messages,
    isLoading,
    firstName,
    onSelectPrompt,
    onFeedback,
}: ChatWindowProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [isAwayFromBottom, setIsAwayFromBottom] = useState(false);

    const isEmpty = messages.length === 0;

    // Scroll only this container (scrollIntoView would also move the page behind it).
    const scrollToBottom = () => {
        const el = scrollRef.current;
        if (!el) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
    };

    useEffect(() => {
        if (!isEmpty) scrollToBottom();
    }, [messages.length, isLoading, isEmpty]);

    const handleScroll = () => {
        const el = scrollRef.current;
        if (!el) return;

        setIsAwayFromBottom(el.scrollHeight - el.scrollTop - el.clientHeight > NEAR_BOTTOM_PX);
    };

    return (
        <div className="relative min-h-0 flex-1">
            <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="h-full overflow-y-auto overscroll-contain bg-gradient-to-b from-primary-50 to-white dark:from-slate-900 dark:to-slate-900"
            >
                {isEmpty ? (
                    <ChatWelcome firstName={firstName} onSelectPrompt={onSelectPrompt} />
                ) : (
                    <div
                        role="log"
                        aria-label="Conversation"
                        className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-6"
                    >
                        {messages.map((message) => (
                            <MessageBubble
                                key={message.id}
                                message={message}
                                onFeedback={onFeedback}
                            />
                        ))}

                        {isLoading && <TypingIndicator />}
                    </div>
                )}
            </div>

            {!isEmpty && isAwayFromBottom && (
                <button
                    type="button"
                    onClick={scrollToBottom}
                    title="Scroll to latest"
                    aria-label="Scroll to latest message"
                    className="absolute bottom-3 left-1/2 inline-flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                    <ArrowDown size={16} />
                </button>
            )}
        </div>
    );
}
