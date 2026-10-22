import { useState, type KeyboardEvent } from "react";
import { SendHorizontal } from "lucide-react";
import { Card, IconButton, Textarea } from "../ui";

interface ChatInputProps {
    onSend: (message: string) => void;
    isLoading?: boolean;
}

export default function ChatInput({
    onSend,
    isLoading = false,
}: ChatInputProps) {
    const [message, setMessage] = useState("");

    const handleSend = () => {
        const text = message.trim();

        if (!text || isLoading) return;

        onSend(text);
        setMessage("");
    };

    const handleKeyDown = (
        e: KeyboardEvent<HTMLTextAreaElement>
    ) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <Card padding="sm">

            <div className="flex items-end gap-3">

                <Textarea
                    rows={1}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask anything about HR..."
                    className="min-h-[48px] max-h-40 flex-1 resize-none"
                />

                <IconButton
                    label="Send message"
                    tone="primary"
                    onClick={handleSend}
                    disabled={!message.trim() || isLoading}
                >
                    <SendHorizontal size={20} />
                </IconButton>

            </div>

            <div className="mt-2 flex items-center justify-between px-1">

                <span className="text-xs text-slate-400 dark:text-slate-500">
                    Press <kbd className="rounded bg-slate-100 px-1 dark:bg-slate-700">Enter</kbd> to send,
                    <kbd className="ml-1 rounded bg-slate-100 px-1 dark:bg-slate-700">Shift + Enter</kbd> for a new line.
                </span>

            </div>

        </Card>
    );
}
