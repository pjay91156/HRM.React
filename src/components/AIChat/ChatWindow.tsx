import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import { type ChatMessage } from "../../models/AIChat";

interface ChatWindowProps {
    messages: ChatMessage[];
}

export default function ChatWindow({
    messages,
}: ChatWindowProps) {
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages]);

    return (
        <div className="h-full overflow-y-auto bg-slate-50 px-6 py-6 dark:bg-slate-950">

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">

                {messages.map((message) => (
                    <MessageBubble
                        key={message.id}
                        message={message}
                    />
                ))}

                <div ref={bottomRef} />

            </div>

        </div>
    );
}