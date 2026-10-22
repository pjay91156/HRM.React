import { Bot, Plus, History } from "lucide-react";
import { Button, Card } from "../ui";

interface ChatHeaderProps {
    onNewChat?: () => void;
    onHistory?: () => void;
}

export default function ChatHeader({
    onNewChat,
    onHistory,
}: ChatHeaderProps) {
    return (
        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            {/* Left Section */}
            <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg">
                    <Bot size={28} />
                </div>

                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                        AI HR Assistant
                    </h1>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Your intelligent HR companion
                    </p>
                </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-3">

                <Button
                    variant="secondary"
                    onClick={onHistory}
                    leftIcon={<History size={18} />}
                >
                    <span className="hidden sm:inline">History</span>
                </Button>

                <Button
                    variant="primary"
                    onClick={onNewChat}
                    leftIcon={<Plus size={18} />}
                >
                    New Chat
                </Button>

            </div>
        </Card>
    );
}
