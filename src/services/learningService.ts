import api from "./api";
import { type QuizSelections } from "../models/ModuleQuiz";

const moduleUrl = (courseId: string, moduleId: string) => `learning/courses/${courseId}/modules/${moduleId}`;

// Without a module id the course's final quiz is addressed.
const quizUrl = (courseId: string, moduleId?: string) =>
    moduleId ? `${moduleUrl(courseId, moduleId)}/quiz` : `learning/courses/${courseId}/final-quiz`;

const getCourses = async () => {
    const response = await api.get("learning/courses");
    return response.data;
};

const getCourse = async (courseId: string) => {
    const response = await api.get(`learning/courses/${courseId}`);
    return response.data;
};

const getCourseThumbnail = async (courseId: string): Promise<Blob> => {
    const response = await api.get(`learning/courses/${courseId}/thumbnail`, {
        responseType: "blob"
    });
    return response.data;
};

const getModule = async (courseId: string, moduleId: string) => {
    const response = await api.get(moduleUrl(courseId, moduleId));
    return response.data;
};

// A video player cannot send the auth header, so playback uses a short-lived link issued to the signed-in user.
const getModuleVideoUrl = async (courseId: string, moduleId: string): Promise<string> => {
    const response = await api.get(`${moduleUrl(courseId, moduleId)}/video-token`);
    const baseUrl = (import.meta.env.VITE_API_BASE_URL as string).replace(/\/$/, "");
    return `${baseUrl}/course/${courseId}/modules/${moduleId}/video?token=${encodeURIComponent(response.data.data)}`;
};

const completeLearning = async (courseId: string, moduleId: string) => {
    const response = await api.post(`${moduleUrl(courseId, moduleId)}/complete-learning`);
    return response.data;
};

// Starts a new attempt or resumes the one that is still open.
const startQuizAttempt = async (courseId: string, moduleId?: string) => {
    const response = await api.post(`${quizUrl(courseId, moduleId)}/attempts`, undefined, {
        skipSuccessToast: true
    });
    return response.data;
};

const toAnswers = (selections: QuizSelections) =>
    Object.entries(selections).map(([questionId, selectedOptionIds]) => ({
        questionId,
        selectedOptionIds
    }));

// Only the selections are sent; the score is calculated on the server.
const submitQuizAttempt = async (courseId: string, moduleId: string | undefined, attemptId: string, selections: QuizSelections) => {
    const response = await api.post(
        `${quizUrl(courseId, moduleId)}/attempts/${attemptId}/submit`,
        { answers: toAnswers(selections) },
        { skipSuccessToast: true }
    );
    return response.data;
};

// Saves the answers chosen so far on an open attempt ("Save for Later").
const saveQuizAnswers = async (courseId: string, moduleId: string | undefined, attemptId: string, selections: QuizSelections) => {
    const response = await api.put(
        `${quizUrl(courseId, moduleId)}/attempts/${attemptId}/answers`,
        { answers: toAnswers(selections) }
    );
    return response.data;
};

const getQuizAttempts = async (courseId: string, moduleId?: string) => {
    const response = await api.get(`${quizUrl(courseId, moduleId)}/attempts`);
    return response.data;
};

const getQuizAttemptResult = async (courseId: string, moduleId: string | undefined, attemptId: string) => {
    const response = await api.get(`${quizUrl(courseId, moduleId)}/attempts/${attemptId}`);
    return response.data;
};

const learningService = {
    getCourses,
    getCourse,
    getCourseThumbnail,
    getModule,
    getModuleVideoUrl,
    completeLearning,
    startQuizAttempt,
    submitQuizAttempt,
    saveQuizAnswers,
    getQuizAttempts,
    getQuizAttemptResult
};

export default learningService;
