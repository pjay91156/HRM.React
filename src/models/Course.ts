export type CourseStatus = "Draft" | "Published" | "Archived";

export const COURSE_STATUS_OPTIONS: CourseStatus[] = ["Draft", "Published", "Archived"];

export interface Course {
    id: string;
    name: string;
    description: string;
    // Storage path of the thumbnail; the file itself is loaded through courseService.getCourseThumbnail
    thumbnail: string | null;
    status: CourseStatus;
    isActive: boolean;
    createdAt: string;
    updatedAt: string | null;
}

export interface CourseFormData {
    name: string;
    description: string;
    status: CourseStatus;
    thumbnail?: File | null;
    removeThumbnail?: boolean;
}
