export type ChatFeedback = "like" | "dislike";

export interface ChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    createdAt: string;
    feedback?: ChatFeedback | null;
}

export interface ChatConversation {
    id: string;
    title: string;
    messages: ChatMessage[];
    updatedAt: string;
}
