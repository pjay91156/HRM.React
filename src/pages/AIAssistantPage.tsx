import { useCallback, useEffect, useMemo, useState } from "react";
import ChatHeader from "../components/AIChat/ChatHeader";
import ChatHistoryPanel from "../components/AIChat/ChatHistoryPanel";
import ChatWindow from "../components/AIChat/ChatWindow";
import ChatInput from "../components/AIChat/ChatInput";
import { Card } from "../components/ui";
import type { ChatConversation, ChatFeedback, ChatMessage } from "../models/AIChat";
import profileService from "../services/profileService";

const createMessage = (role: ChatMessage["role"], content: string): ChatMessage => ({
    id: crypto.randomUUID(),
    role,
    content,
    createdAt: new Date().toISOString(),
});

export default function AIAssistantPage() {
    const [conversations, setConversations] = useState<ChatConversation[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [pendingIds, setPendingIds] = useState<string[]>([]);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [firstName, setFirstName] = useState("");

    const messages = conversations.find((c) => c.id === activeId)?.messages ?? [];
    const isLoading = activeId !== null && pendingIds.includes(activeId);

    const sortedConversations = useMemo(
        () => [...conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
        [conversations]
    );

    useEffect(() => {
        // Only personalises the greeting, so a failure here is not surfaced to the user.
        profileService
            .getMyProfile()
            .then((response) => {
                if (response.success) setFirstName(response.data?.firstName ?? "");
            })
            .catch((error) => console.error(error));
    }, []);

    const appendMessage = (conversationId: string, message: ChatMessage) => {
        setConversations((prev) =>
            prev.map((c) =>
                c.id === conversationId
                    ? { ...c, messages: [...c.messages, message], updatedAt: message.createdAt }
                    : c
            )
        );
    };

    const handleSend = async (text: string) => {
        // Captured up front so the reply lands in this chat even if the user switches away.
        const conversationId = activeId ?? crypto.randomUUID();
        const userMessage = createMessage("user", text);

        if (activeId === null) {
            setConversations((prev) => [
                ...prev,
                {
                    id: conversationId,
                    title: text,
                    messages: [userMessage],
                    updatedAt: userMessage.createdAt,
                },
            ]);
            setActiveId(conversationId);
        } else {
            appendMessage(conversationId, userMessage);
        }

        // Phase 2: Call your AI API here
        setPendingIds((prev) => [...prev, conversationId]);

        try {
            // Simulate AI response
            await new Promise((resolve) => setTimeout(resolve, 1000));

            appendMessage(
                conversationId,
                createMessage(
                    "assistant",
                    "This is a sample AI response.\n\nIn Phase 2, this message will come from your .NET AI API."
                )
            );
        } finally {
            setPendingIds((prev) => prev.filter((id) => id !== conversationId));
        }
    };

    const handleCloseHistory = useCallback(() => setIsHistoryOpen(false), []);

    const handleSelectConversation = (id: string) => {
        setActiveId(id);

        // Below lg the history covers the chat, so close it to reveal the selection.
        if (window.innerWidth < 1024) setIsHistoryOpen(false);
    };

    const handleFeedback = (messageId: string, feedback: ChatFeedback) => {
        setConversations((prev) =>
            prev.map((c) =>
                c.id === activeId
                    ? {
                          ...c,
                          messages: c.messages.map((m) =>
                              m.id === messageId
                                  ? { ...m, feedback: m.feedback === feedback ? null : feedback }
                                  : m
                          ),
                      }
                    : c
            )
        );
    };

    return (
        // Fills the viewport below the 4rem app header, minus Layout's p-4 / sm:p-6 / lg:p-8.
        <div className="flex h-[calc(100dvh-6rem)] min-h-[440px] flex-col gap-4 sm:h-[calc(100dvh-7rem)] sm:gap-6 lg:h-[calc(100dvh-8rem)]">
            <ChatHeader
                onNewChat={() => setActiveId(null)}
                onToggleHistory={() => setIsHistoryOpen((prev) => !prev)}
                isHistoryOpen={isHistoryOpen}
            />

            <Card
                padding="none"
                className="flex min-h-0 flex-1 overflow-hidden"
                bodyClassName="relative flex min-w-0 flex-1"
            >
                <div className="flex min-w-0 flex-1 flex-col">
                    <ChatWindow
                        key={activeId ?? "new"}
                        messages={messages}
                        isLoading={isLoading}
                        firstName={firstName}
                        onSelectPrompt={handleSend}
                        onFeedback={handleFeedback}
                    />

                    <ChatInput onSend={handleSend} isLoading={isLoading} />
                </div>

                {isHistoryOpen && (
                    <ChatHistoryPanel
                        conversations={sortedConversations}
                        activeId={activeId}
                        onSelect={handleSelectConversation}
                        onClose={handleCloseHistory}
                    />
                )}
            </Card>
        </div>
    );
}
