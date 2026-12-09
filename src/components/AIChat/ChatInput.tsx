import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUp, Loader2 } from "lucide-react";

interface ChatInputProps {
    onSend: (message: string) => void;
    isLoading?: boolean;
}

const MAX_HEIGHT_PX = 160;

export default function ChatInput({ onSend, isLoading = false }: ChatInputProps) {
    const [message, setMessage] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Grow with the content up to MAX_HEIGHT_PX, then scroll.
    useLayoutEffect(() => {
        const el = textareaRef.current;
        if (!el) return;

        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT_PX)}px`;
    }, [message]);

    const handleSend = () => {
        const text = message.trim();

        if (!text || isLoading) return;

        onSend(text);
        setMessage("");
        textareaRef.current?.focus();
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="shrink-0 border-t border-slate-100 bg-white px-3 py-3 sm:px-6 sm:py-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="@container mx-auto w-full max-w-4xl">
                <div className="flex items-end gap-2 rounded-xl border border-slate-300 bg-white p-1.5 shadow-sm transition-colors focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800">
                    {/* text-base on phones: iOS zooms the page when a focused field is under 16px */}
                    <textarea
                        ref={textareaRef}
                        rows={1}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask anything about HR..."
                        aria-label="Message the AI assistant"
                        className="min-w-0 flex-1 resize-none bg-transparent px-2.5 py-1.5 text-base leading-6 text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-sm sm:leading-6 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />

                    <button
                        type="button"
                        onClick={handleSend}
                        disabled={!message.trim() || isLoading}
                        title="Send message"
                        aria-label="Send message"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-600 text-white shadow-sm transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none dark:disabled:bg-slate-700 dark:disabled:text-slate-500"
                    >
                        {isLoading ? <Loader2 size={18} className="animate-spin" /> : <ArrowUp size={18} />}
                    </button>
                </div>

                <div className="mt-2 flex items-center justify-center gap-4 px-1 text-xs text-slate-500 @2xl:justify-between dark:text-slate-400">
                    <span className="text-center">AI can make mistakes. Please verify important information.</span>

                    <span className="hidden shrink-0 @2xl:inline">
                        <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-sans dark:bg-slate-800">Enter</kbd> to send,{" "}
                        <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-sans dark:bg-slate-800">Shift + Enter</kbd> for a new line
                    </span>
                </div>
            </div>
        </div>
    );
}
