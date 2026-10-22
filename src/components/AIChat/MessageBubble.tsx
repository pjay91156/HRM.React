import { Bot } from "lucide-react";
import { type ChatMessage } from "../../models/AIChat";
import { IconButton } from "../ui";

interface MessageBubbleProps {
    message: ChatMessage;
}

export default function MessageBubble({
    message,
}: MessageBubbleProps) {
    const isAssistant = message.role === "assistant";

    const time = new Date(message.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });

    if (isAssistant) {
        return (
            <div className="flex items-start gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-md">
                    <Bot size={20} />
                </div>

                <div className="max-w-[85%] rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">

                    <div className="whitespace-pre-wrap text-sm leading-7 text-slate-800 dark:text-slate-100">
                        {message.content}
                    </div>

                    <div className="mt-3 flex items-center justify-between">

                        <span className="text-xs text-slate-400 dark:text-slate-500">
                            {time}
                        </span>

                        <div className="flex items-center gap-2">

                            {/* TODO(design-pass): these feedback actions have no onClick handlers (pre-existing, not added/removed here) */}
                            <IconButton label="Like response" tone="primary">
                                👍
                            </IconButton>

                            <IconButton label="Dislike response" tone="primary">
                                👎
                            </IconButton>

                            <IconButton label="Copy response" tone="primary">
                                📋
                            </IconButton>

                        </div>

                    </div>

                </div>

            </div>
        );
    }

    return (
        <div className="flex justify-end">

            <div className="max-w-[75%] rounded-2xl bg-gradient-to-r from-primary-600 to-primary-700 px-5 py-4 text-white shadow-md">

                <div className="whitespace-pre-wrap text-sm leading-7">
                    {message.content}
                </div>

                <div className="mt-2 text-right text-xs text-primary-100">
                    {time}
                </div>

            </div>

        </div>
    );
}
