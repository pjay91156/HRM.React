import { History, Plus } from "lucide-react";
import { Button, PageHeader } from "../ui";

interface ChatHeaderProps {
    onNewChat: () => void;
    onToggleHistory: () => void;
    isHistoryOpen: boolean;
}

export default function ChatHeader({
    onNewChat,
    onToggleHistory,
    isHistoryOpen,
}: ChatHeaderProps) {
    return (
        <PageHeader
            className="shrink-0"
            title="AI Assistant"
            description="Your intelligent HR companion"
            actions={
                <>
                    <Button
                        variant="secondary"
                        onClick={onToggleHistory}
                        aria-expanded={isHistoryOpen}
                        leftIcon={<History size={16} />}
                    >
                        History
                    </Button>

                    <Button
                        variant="primary"
                        onClick={onNewChat}
                        leftIcon={<Plus size={16} />}
                    >
                        New Chat
                    </Button>
                </>
            }
        />
    );
}
