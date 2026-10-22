import api from "./api";
import { type ModuleQuizQuestionFormData, type ModuleQuizSettingsFormData } from "../models/ModuleQuiz";

// Without a module id the course's final quiz is addressed.
const quizUrl = (courseId: string, moduleId?: string) =>
    moduleId ? `course/${courseId}/modules/${moduleId}/quiz` : `course/${courseId}/final-quiz`;

// data is null when the module has no quiz yet.
const getQuiz = async (courseId: string, moduleId: string | undefined) => {
    const response = await api.get(quizUrl(courseId, moduleId));
    return response.data;
};

const saveSettings = async (courseId: string, moduleId: string | undefined, data: ModuleQuizSettingsFormData) => {
    const response = await api.put(quizUrl(courseId, moduleId), data);
    return response.data;
};

const setQuizActive = async (courseId: string, moduleId: string | undefined, isActive: boolean) => {
    const response = await api.put(`${quizUrl(courseId, moduleId)}/active`, { isActive });
    return response.data;
};

const addQuestion = async (courseId: string, moduleId: string | undefined, data: ModuleQuizQuestionFormData) => {
    const response = await api.post(`${quizUrl(courseId, moduleId)}/questions`, data);
    return response.data;
};

const updateQuestion = async (courseId: string, moduleId: string | undefined, questionId: string, data: ModuleQuizQuestionFormData) => {
    const response = await api.put(`${quizUrl(courseId, moduleId)}/questions/${questionId}`, data);
    return response.data;
};

const deleteQuestion = async (courseId: string, moduleId: string | undefined, questionId: string) => {
    const response = await api.delete(`${quizUrl(courseId, moduleId)}/questions/${questionId}`);
    return response.data;
};

// questionIds must list every question of the quiz in the wanted display order.
const reorderQuestions = async (courseId: string, moduleId: string | undefined, questionIds: string[]) => {
    const response = await api.put(
        `${quizUrl(courseId, moduleId)}/questions/reorder`,
        { questionIds },
        { skipSuccessToast: true }
    );
    return response.data;
};

// The quiz as an employee would see it, without the answer key.
const getPreview = async (courseId: string, moduleId: string | undefined) => {
    const response = await api.get(`${quizUrl(courseId, moduleId)}/preview`);
    return response.data;
};

// Employees who have completed the course.
const getCourseCompletions = async (courseId: string) => {
    const response = await api.get(`course/${courseId}/final-quiz/completions`);
    return response.data;
};

const moduleQuizService = {
    getQuiz,
    saveSettings,
    setQuizActive,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    reorderQuestions,
    getPreview,
    getCourseCompletions
};

export default moduleQuizService;
