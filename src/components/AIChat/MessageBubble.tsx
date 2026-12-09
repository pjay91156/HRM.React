import { useEffect, useState } from "react";
import { Check, Copy, ThumbsDown, ThumbsUp } from "lucide-react";
import AssistantAvatar from "./AssistantAvatar";
import type { ChatFeedback, ChatMessage } from "../../models/AIChat";
import { IconButton } from "../ui";
import { cn } from "../../utils/cn";

interface MessageBubbleProps {
    message: ChatMessage;
    onFeedback: (messageId: string, feedback: ChatFeedback) => void;
}

const ENTER_CLASSES =
    "transition duration-300 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none";

export default function MessageBubble({ message, onFeedback }: MessageBubbleProps) {
    const [isCopied, setIsCopied] = useState(false);

    useEffect(() => {
        if (!isCopied) return;

        const timer = window.setTimeout(() => setIsCopied(false), 2000);
        return () => window.clearTimeout(timer);
    }, [isCopied]);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(message.content);
            setIsCopied(true);
        } catch (error) {
            console.error(error);
        }
    };

    const time = new Date(message.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });

    if (message.role === "user") {
        return (
            <div className={cn("flex flex-col items-end", ENTER_CLASSES)}>
                <div className="max-w-[88%] rounded-2xl rounded-br-md bg-gradient-to-br from-primary-600 to-primary-800 px-4 py-3 text-white shadow-sm sm:max-w-[75%]">
                    <p className="whitespace-pre-wrap text-sm leading-6 [overflow-wrap:anywhere]">
                        {message.content}
                    </p>
                </div>
                <span className="mt-1.5 px-1 text-xs text-slate-500 dark:text-slate-400">{time}</span>
            </div>
        );
    }

    const isLiked = message.feedback === "like";
    const isDisliked = message.feedback === "dislike";

    return (
        <div className={cn("flex items-start gap-3", ENTER_CLASSES)}>
            <AssistantAvatar />

            <div className="flex min-w-0 max-w-[88%] flex-col items-start sm:max-w-[85%]">
                <div className="max-w-full rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-800 [overflow-wrap:anywhere] dark:text-slate-100">
                        {message.content}
                    </p>
                </div>

                <div className="mt-1 flex items-center gap-1 px-1">
                    <span className="mr-1 text-xs text-slate-500 dark:text-slate-400">{time}</span>

                    <IconButton
                        label={isCopied ? "Copied" : "Copy response"}
                        tone="primary"
                        onClick={handleCopy}
                    >
                        {isCopied ? (
                            <Check size={15} className="text-emerald-600 dark:text-emerald-400" />
                        ) : (
                            <Copy size={15} />
                        )}
                    </IconButton>

                    <IconButton
                        label="Like response"
                        tone="primary"
                        aria-pressed={isLiked}
                        onClick={() => onFeedback(message.id, "like")}
                    >
                        <ThumbsUp
                            size={15}
                            className={isLiked ? "fill-primary-100 text-primary-600 dark:fill-primary-900 dark:text-primary-400" : undefined}
                        />
                    </IconButton>

                    <IconButton
                        label="Dislike response"
                        tone="danger"
                        aria-pressed={isDisliked}
                        onClick={() => onFeedback(message.id, "dislike")}
                    >
                        <ThumbsDown
                            size={15}
                            className={isDisliked ? "fill-rose-100 text-rose-600 dark:fill-rose-950 dark:text-rose-400" : undefined}
                        />
                    </IconButton>
                </div>
            </div>
        </div>
    );
}
