import { type QuizQuestionForTaking } from "./ModuleQuiz";

export interface LearningCourse {
    id: string;
    name: string;
    description: string;
    thumbnail: string | null;
    moduleCount: number;
    completedModuleCount: number;
    status: LearningCourseStatus;
    startedAt: string | null;
    // Set once the final course quiz has been passed.
    completedAt: string | null;
}

export type LearningCourseStatus = "NotStarted" | "InProgress" | "FinalQuizAvailable" | "Completed";

export const LEARNING_COURSE_STATUS_LABELS: Record<LearningCourseStatus, string> = {
    NotStarted: "Not started",
    InProgress: "In progress",
    FinalQuizAvailable: "Final quiz available",
    Completed: "Completed",
};

export type ModuleQuizStatus = "None" | "NotAttempted" | "Failed" | "Passed";

export interface LearningFinalQuiz {
    // Unavailable: no active final quiz. Locked: modules remain.
    state: "Unavailable" | "Locked" | "Available" | "NoAttemptsLeft" | "Passed";
    message: string;
    // null while the final quiz is unavailable or locked
    quiz: LearningQuizSummary | null;
}

export interface LearningModuleSummary {
    id: string;
    title: string;
    description: string | null;
    hasVideo: boolean;
    hasText: boolean;
    hasQuiz: boolean;
    learningCompleted: boolean;
    quizPassed: boolean;
    quizStatus: ModuleQuizStatus;
    // Learning content marked complete and, when the module has a quiz, the quiz passed.
    isCompleted: boolean;
}

export interface LearningCourseDetail extends LearningCourse {
    modules: LearningModuleSummary[];
    finalQuiz: LearningFinalQuiz;
}

export interface LearningQuizSummary {
    questionCount: number;
    passingPercentage: number;
    maxAttempts: number | null;
    attemptsUsed: number;
    // null when attempts are unlimited
    attemptsRemaining: number | null;
    isPassed: boolean;
    hasOpenAttempt: boolean;
    canStartAttempt: boolean;
}

export interface LearningModule extends LearningModuleSummary {
    courseId: string;
    courseName: string;
    content: string | null;
    // null when the module has no quiz or the learning content is not completed yet
    quiz: LearningQuizSummary | null;
}

export interface QuizAttemptForTaking {
    attemptId: string;
    attemptNumber: number;
    passingPercentage: number;
    startedAt: string;
    questions: QuizQuestionForTaking[];
    // Answers saved earlier with "Save for Later"; empty for a new attempt.
    savedAnswers: { questionId: string; selectedOptionIds: string[] }[];
}

export interface QuizAttemptSummary {
    attemptId: string;
    attemptNumber: number;
    isSubmitted: boolean;
    totalQuestions: number;
    correctAnswers: number;
    scorePercentage: number;
    passingPercentage: number;
    isPassed: boolean;
    startedAt: string;
    submittedAt: string | null;
}

export interface QuizAttemptResult extends QuizAttemptSummary {
    attemptsRemaining: number | null;
    canRetry: boolean;
    // The answer key is included only once the quiz has been passed.
    correctAnswersRevealed: boolean;
    // For a final course quiz: when the course was completed; otherwise null.
    courseCompletedAt: string | null;
    answers: {
        questionText: string;
        isMultipleAnswer: boolean;
        isCorrect: boolean;
        options: { optionText: string; isSelected: boolean; isCorrect: boolean | null }[];
    }[];
}
