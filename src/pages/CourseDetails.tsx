import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    Edit2,
    Layers,
    ListChecks,
    Play,
    Plus,
    Power,
    RotateCcw
} from 'lucide-react';

import courseService from '../services/courseService';
import courseModuleService from '../services/courseModuleService';
import { type Course } from "../models/Course";
import { type CourseModule, type CourseModuleFormData, getModuleContentType } from "../models/CourseModule";
import AddCourseModuleModal from '../components/modals/AddCourseModuleModal';
import ToggleCourseModuleActiveModal from '../components/modals/ToggleCourseModuleActiveModal';
import CourseThumbnail from '../components/common/CourseThumbnail';
import {
    Button,
    Card,
    EmptyState,
    IconButton,
    Modal,
    PageHeader,
    StatusBadge,
    Table,
    TableContainer,
    TableLoadingOverlay,
    TBody,
    TD,
    TH,
    THead,
    TR
} from "../components/ui";

const CourseDetails: React.FC = () => {
    const { courseId } = useParams<{ courseId: string }>();
    const navigate = useNavigate();

    const [course, setCourse] = useState<Course | null>(null);
    const [modules, setModules] = useState<CourseModule[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [saving, setSaving] = useState(false);
    const [uploadProgress, setUploadProgress] = useState<number | null>(null);
    const [toggling, setToggling] = useState(false);
    const [reordering, setReordering] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingModule, setEditingModule] = useState<CourseModule | null>(null);

    const [moduleToToggle, setModuleToToggle] = useState<CourseModule | null>(null);

    const [previewModule, setPreviewModule] = useState<CourseModule | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!courseId) return;

        let ignore = false;

        Promise.all([courseService.getCourseById(courseId), courseModuleService.getModules(courseId)])
            .then(([courseResponse, modulesResponse]) => {
                if (ignore) return;
                setCourse(courseResponse.data ?? null);
                setModules(modulesResponse.data || []);
            })
            .catch((error) => {
                if (ignore) return;
                console.error("Error loading course modules:", error);
                setLoadFailed(true);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [courseId]);

    const loadModules = async () => {
        if (!courseId) return;

        try {
            setLoading(true);
            const response = await courseModuleService.getModules(courseId);
            setModules(response.data || []);
        } catch (error) {
            console.error("Error loading course modules:", error);
        } finally {
            setLoading(false);
        }
    };

    const canEdit = !!course?.isActive;

    const openAddModal = () => {
        setEditingModule(null);
        setIsModalOpen(true);
    };

    const openEditModal = (module: CourseModule) => {
        setEditingModule(module);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingModule(null);
    };

    const handleSubmitModule = async (data: CourseModuleFormData) => {
        if (!courseId) return;

        try {
            setSaving(true);
            setUploadProgress(data.video ? 0 : null);

            if (editingModule) {
                await courseModuleService.updateModule(courseId, editingModule.id, data, setUploadProgress);
            } else {
                await courseModuleService.addModule(courseId, data, setUploadProgress);
            }

            closeModal();
            await loadModules();
        } catch (error) {
            console.error("Error saving course module:", error);
        } finally {
            setSaving(false);
            setUploadProgress(null);
        }
    };

    const handleConfirmToggle = async () => {
        if (!moduleToToggle || !courseId) return;

        try {
            setToggling(true);
            await courseModuleService.setModuleActive(courseId, moduleToToggle.id, !moduleToToggle.isActive);

            setModuleToToggle(null);
            await loadModules();
        } catch (error) {
            console.error("Error changing module active state:", error);
        } finally {
            setToggling(false);
        }
    };

    const handleMove = async (index: number, direction: -1 | 1) => {
        const targetIndex = index + direction;
        if (!courseId || targetIndex < 0 || targetIndex >= modules.length) return;

        const reordered = [...modules];
        [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];

        try {
            setReordering(true);
            await courseModuleService.reorderModules(courseId, reordered.map((module) => module.id));
        } catch (error) {
            console.error("Error reordering course modules:", error);
        } finally {
            setReordering(false);
        }

        // Reload either way so the list always shows the order saved on the server.
        await loadModules();
    };

    const openPreview = async (module: CourseModule) => {
        if (!courseId) return;

        setPreviewModule(module);
        setPreviewUrl(null);

        try {
            setPreviewUrl(await courseModuleService.getModuleVideoUrl(courseId, module.id));
        } catch (error) {
            console.error("Error loading module video:", error);
            setPreviewModule(null);
        }
    };

    const closePreview = () => {
        setPreviewModule(null);
        setPreviewUrl(null);
    };

    return (
        <div className="space-y-6">
            <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft size={14} />}
                onClick={() => navigate("/courses")}
                className="-ml-3"
            >
                Back to Courses
            </Button>

            <PageHeader
                title={course ? course.name : "Course"}
                description="Manage the modules that make up this course"
                actions={
                    <>
                        <Button
                            variant="secondary"
                            leftIcon={<ListChecks size={16} />}
                            onClick={() => navigate(`/courses/${courseId}/final-quiz`)}
                            disabled={!course}
                        >
                            Final Quiz
                        </Button>
                        <Button
                            variant="primary"
                            leftIcon={<Plus size={16} />}
                            onClick={openAddModal}
                            disabled={!canEdit}
                            title={course && !canEdit ? "Activate the course to add modules" : undefined}
                        >
                            Add Module
                        </Button>
                    </>
                }
            />

            {/* COURSE SUMMARY */}
            {course && (
                <Card>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        <CourseThumbnail
                            courseId={course.id}
                            thumbnail={course.thumbnail}
                            alt={course.name}
                            className="h-24 w-full rounded-lg sm:w-40"
                            iconSize={24}
                        />
                        <div className="min-w-0 flex-1 space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <StatusBadge status={course.status} />
                                <StatusBadge status={course.isActive ? "Active" : "Inactive"} />
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                    {modules.length} {modules.length === 1 ? "module" : "modules"}
                                </span>
                            </div>
                            <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{course.description}</p>
                            {!course.isActive && (
                                <p className="text-xs text-amber-600 dark:text-amber-400">
                                    This course is inactive. Activate it from the course list to change its modules.
                                </p>
                            )}
                        </div>
                    </div>
                </Card>
            )}

            {/* MODULES */}
            <div className="space-y-3">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Modules</h2>

                <TableContainer>
                    <Table>
                        <THead>
                            <tr>
                                <TH className="w-16">Order</TH>
                                <TH>Module</TH>
                                <TH>Content</TH>
                                <TH>Status</TH>
                                <TH className="text-right">Actions</TH>
                            </tr>
                        </THead>

                        <TBody>
                            {modules.map((module, index) => (
                                <TR
                                    key={module.id}
                                    onClick={() => navigate(`/courses/${courseId}/modules/${module.id}/quiz`)}
                                    className="cursor-pointer"
                                >
                                    <TD>{index + 1}</TD>
                                    <TD>
                                        <div className="max-w-md truncate font-medium text-slate-900 dark:text-slate-100 text-sm" title={module.title}>
                                            {module.title}
                                        </div>
                                        {module.description && (
                                            <div className="max-w-md truncate text-xs text-slate-500 dark:text-slate-400 mt-0.5" title={module.description}>
                                                {module.description}
                                            </div>
                                        )}
                                    </TD>
                                    <TD>
                                        <StatusBadge
                                            status={getModuleContentType(module)}
                                            tone={module.hasVideo || module.content ? "primary" : "neutral"}
                                            className="normal-case"
                                        />
                                    </TD>
                                    <TD>
                                        <StatusBadge status={module.isActive ? "Active" : "Inactive"} />
                                    </TD>
                                    <TD className="text-right" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex items-center justify-end gap-1.5">
                                            <IconButton
                                                label="Move up"
                                                disabled={!canEdit || reordering || index === 0}
                                                onClick={() => handleMove(index, -1)}
                                            >
                                                <ArrowUp size={15} />
                                            </IconButton>
                                            <IconButton
                                                label="Move down"
                                                disabled={!canEdit || reordering || index === modules.length - 1}
                                                onClick={() => handleMove(index, 1)}
                                            >
                                                <ArrowDown size={15} />
                                            </IconButton>
                                            {module.hasVideo && (
                                                <IconButton label="Preview video" tone="primary" onClick={() => openPreview(module)}>
                                                    <Play size={15} />
                                                </IconButton>
                                            )}
                                            <IconButton
                                                label="Manage quiz"
                                                tone="primary"
                                                onClick={() => navigate(`/courses/${courseId}/modules/${module.id}/quiz`)}
                                            >
                                                <ListChecks size={15} />
                                            </IconButton>
                                            <IconButton
                                                label="Edit module"
                                                tone="primary"
                                                disabled={!canEdit}
                                                onClick={() => openEditModal(module)}
                                            >
                                                <Edit2 size={15} />
                                            </IconButton>
                                            {module.isActive ? (
                                                <IconButton
                                                    label="Deactivate module"
                                                    tone="danger"
                                                    disabled={!canEdit}
                                                    onClick={() => setModuleToToggle(module)}
                                                >
                                                    <Power size={15} />
                                                </IconButton>
                                            ) : (
                                                <IconButton
                                                    label={module.hasVideo || module.content ? "Activate module" : "Add text content or a video to activate"}
                                                    tone="primary"
                                                    disabled={!canEdit || (!module.hasVideo && !module.content)}
                                                    onClick={() => setModuleToToggle(module)}
                                                >
                                                    <RotateCcw size={15} />
                                                </IconButton>
                                            )}
                                        </div>
                                    </TD>
                                </TR>
                            ))}
                        </TBody>
                    </Table>
                    <TableLoadingOverlay show={loading} />
                </TableContainer>

                {!loading && loadFailed && (
                    <EmptyState
                        icon={Layers}
                        title="Course could not be loaded"
                        description="The course was not found or something went wrong while loading it."
                        action={
                            <Button variant="secondary" size="sm" onClick={() => navigate("/courses")}>
                                Back to Courses
                            </Button>
                        }
                    />
                )}

                {!loading && !loadFailed && modules.length === 0 && (
                    <EmptyState
                        icon={Layers}
                        title="No modules yet"
                        description="Add the first module to start building this course."
                    />
                )}
            </div>

            {isModalOpen && (
                <AddCourseModuleModal
                    onClose={closeModal}
                    onSubmit={handleSubmitModule}
                    loading={saving}
                    uploadProgress={uploadProgress}
                    editingModule={editingModule}
                />
            )}
            <ToggleCourseModuleActiveModal
                isOpen={!!moduleToToggle}
                onClose={() => setModuleToToggle(null)}
                onConfirm={handleConfirmToggle}
                moduleTitle={moduleToToggle?.title ?? ""}
                isActive={moduleToToggle?.isActive ?? true}
                loading={toggling}
            />
            <Modal isOpen={!!previewModule} onClose={closePreview} title={previewModule?.title} size="xl">
                {previewUrl ? (
                    <video src={previewUrl} controls autoPlay className="max-h-[70vh] w-full rounded-lg bg-black" />
                ) : (
                    <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">Loading video...</div>
                )}
            </Modal>
        </div>
    );
};

export default CourseDetails;
