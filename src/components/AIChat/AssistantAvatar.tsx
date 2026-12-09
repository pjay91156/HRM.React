import { Sparkles } from "lucide-react";

export default function AssistantAvatar() {
    return (
        <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-800 text-white shadow-sm sm:h-9 sm:w-9"
        >
            <Sparkles size={16} />
        </span>
    );
}
