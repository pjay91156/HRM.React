import AssistantAvatar from "./AssistantAvatar";

export default function TypingIndicator() {
    return (
        <div className="flex items-start gap-3" role="status">
            <AssistantAvatar />

            <div className="flex items-center gap-3 rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary-500 motion-safe:animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-primary-500 motion-safe:animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-primary-500 motion-safe:animate-bounce" />
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">Thinking…</span>
            </div>
        </div>
    );
}
