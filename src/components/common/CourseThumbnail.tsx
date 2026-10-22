import React, { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import courseService from "../../services/courseService";
import learningService from "../../services/learningService";
import { cn } from "../../utils/cn";

interface CourseThumbnailProps {
    courseId: string;
    thumbnail?: string | null;
    alt: string;
    className?: string;
    iconSize?: number;
    // "learning" loads the thumbnail through the employee learning endpoint instead of the admin one.
    source?: "manage" | "learning";
}

const CourseThumbnail: React.FC<CourseThumbnailProps> = ({ courseId, thumbnail, alt, className, iconSize = 16, source = "manage" }) => {
    const [loaded, setLoaded] = useState<{ thumbnail: string; url: string } | null>(null);

    useEffect(() => {
        if (!thumbnail) return;

        let cancelled = false;
        let objectUrl: string | null = null;

        (source === "learning" ? learningService.getCourseThumbnail(courseId) : courseService.getCourseThumbnail(courseId))
            .then((blob) => {
                if (cancelled) return;
                objectUrl = URL.createObjectURL(blob);
                setLoaded({ thumbnail, url: objectUrl });
            })
            .catch(() => {
                // Falls back to the placeholder below.
            });

        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [courseId, thumbnail, source]);

    const src = thumbnail && loaded?.thumbnail === thumbnail ? loaded.url : null;

    if (!src) {
        return (
            <div
                className={cn(
                    "flex shrink-0 items-center justify-center bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300",
                    className
                )}
            >
                <BookOpen size={iconSize} />
            </div>
        );
    }

    return <img src={src} alt={alt} className={cn("shrink-0 object-cover", className)} />;
};

export default CourseThumbnail;
