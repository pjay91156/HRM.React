import { useState } from "react";
import ChatHeader from "../components/AIChat/ChatHeader";
import ChatWindow from "../components/AIChat/ChatWindow";
import ChatInput from "../components/AIChat/ChatInput";
import { Card } from "../components/ui";
import type { ChatMessage } from "../models/AIChat";

export default function AIAssistantPage() {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
                "👋 Hello!\n\nI'm your AI HR Assistant.\n\nI can help you with:\n\n• Leave Management\n• Attendance\n• Employee Information\n• Performance Reviews\n• Company Policies\n\nHow can I help you today?",
            createdAt: new Date().toISOString(),
        },
    ]);

    const [isLoading, setIsLoading] = useState(false);

    const handleSend = async (message: string) => {
        const userMessage: ChatMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: message,
            createdAt: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, userMessage]);

        // Phase 2: Call your AI API here
        setIsLoading(true);

        try {
            // Simulate AI response
            await new Promise((resolve) => setTimeout(resolve, 1000));

            const aiMessage: ChatMessage = {
                id: crypto.randomUUID(),
                role: "assistant",
                content:
                    "This is a sample AI response.\n\nIn Phase 2, this message will come from your .NET AI API.",
                createdAt: new Date().toISOString(),
            };

            setMessages((prev) => [...prev, aiMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleNewChat = () => {
        setMessages([
            {
                id: crypto.randomUUID(),
                role: "assistant",
                content:
                    "👋 Hello!\n\nI'm your AI HR Assistant.\n\nHow can I help you today?",
                createdAt: new Date().toISOString(),
            },
        ]);
    };

    const handleHistory = () => {
        console.log("History clicked");
    };

    return (
        <div className="flex h-[calc(100vh-120px)] flex-col gap-6">

            <ChatHeader
                onNewChat={handleNewChat}
                onHistory={handleHistory}
            />

            <Card
                padding="none"
                className="flex flex-1 flex-col overflow-hidden"
                bodyClassName="flex flex-1 flex-col overflow-hidden"
            >
                <ChatWindow
                    messages={messages}
                />
            </Card>

            <ChatInput
                onSend={handleSend}
                isLoading={isLoading}
            />

        </div>
    );
}