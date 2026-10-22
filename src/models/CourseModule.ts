export interface CourseModule {
    id: string;
    courseId: string;
    title: string;
    description: string | null;
    content: string | null;
    hasVideo: boolean;
    videoFileName: string | null;
    sortOrder: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string | null;
}

export interface CourseModuleFormData {
    title: string;
    description?: string;
    content?: string;
    video?: File | null;
    removeVideo?: boolean;
}

export const getModuleContentType = (module: Pick<CourseModule, "content" | "hasVideo">): string => {
    if (module.hasVideo && module.content) return "Video + Text";
    if (module.hasVideo) return "Video";
    if (module.content) return "Text";
    return "No content";
};
