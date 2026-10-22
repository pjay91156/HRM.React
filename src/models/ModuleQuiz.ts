export interface ModuleQuizOption {
    id: string;
    optionText: string;
    isCorrect: boolean;
    sortOrder: number;
}

export interface ModuleQuizQuestion {
    id: string;
    questionText: string;
    isMultipleAnswer: boolean;
    sortOrder: number;
    options: ModuleQuizOption[];
}

// HR/Admin view of a quiz, including the answer key. A quiz belongs either to a
// module (moduleId set) or to a course as its final quiz (courseId set).
export interface ModuleQuiz {
    id: string;
    moduleId: string | null;
    courseId: string | null;
    passingPercentage: number;
    // null means unlimited attempts
    maxAttempts: number | null;
    isActive: boolean;
    questions: ModuleQuizQuestion[];
}

export interface ModuleQuizSettingsFormData {
    passingPercentage: number;
    maxAttempts: number | null;
}

export interface ModuleQuizQuestionFormData {
    questionText: string;
    isMultipleAnswer: boolean;
    // Complete option list in display order; id is set for options that already exist.
    options: { id?: string; optionText: string; isCorrect: boolean }[];
}

// A question as shown to someone taking the quiz: no answer key.
export interface QuizQuestionForTaking {
    id: string;
    questionText: string;
    isMultipleAnswer: boolean;
    options: { id: string; optionText: string }[];
}

// An employee who has completed a course, for the HR/Admin view.
export interface CourseCompletion {
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    startedAt: string;
    completedAt: string;
}

// Selected option ids keyed by question id.
export type QuizSelections = Record<string, string[]>;
