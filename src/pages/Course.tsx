import React, { useEffect, useMemo, useState } from 'react';
import {
    Plus,
    Search,
    Edit2,
    Layers,
    Power,
    RotateCcw,
    BookOpen
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import courseService from '../services/courseService';
import { type Course, type CourseFormData, COURSE_STATUS_OPTIONS } from "../models/Course";
import AddCourseModal from '../components/modals/AddCourseModal';
import ToggleCourseActiveModal from '../components/modals/ToggleCourseActiveModal';
import CourseThumbnail from '../components/common/CourseThumbnail';
import { formatDateDMY } from '../utils/datetime';
import {
    Button,
    EmptyState,
    IconButton,
    Input,
    PageHeader,
    Pagination,
    Select,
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

const PAGE_SIZE = 10;

const CoursePage: React.FC = () => {
    const navigate = useNavigate();
    const [courses, setCourses] = useState<Course[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [activeFilter, setActiveFilter] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [saving, setSaving] = useState(false);
    const [toggling, setToggling] = useState(false);
    const [page, setPage] = useState(1);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);

    const [courseToToggle, setCourseToToggle] = useState<Course | null>(null);

    const loadCourses = async () => {
        try {
            setLoading(true);
            const response = await courseService.getCourses();
            setCourses(response.data || []);
            setLoadFailed(false);
        } catch (error) {
            console.error("Error loading courses:", error);
            setLoadFailed(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let ignore = false;

        courseService
            .getCourses()
            .then((response) => {
                if (ignore) return;
                setCourses(response.data || []);
            })
            .catch((error) => {
                if (ignore) return;
                console.error("Error loading courses:", error);
                setLoadFailed(true);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, []);

    const filteredCourses = useMemo(() => {
        const term = searchQuery.trim().toLowerCase();

        return courses.filter((course) => {
            const matchesSearch =
                !term ||
                course.name?.toLowerCase().includes(term) ||
                course.description?.toLowerCase().includes(term);
            const matchesStatus = !statusFilter || course.status === statusFilter;
            const matchesActive = !activeFilter || String(course.isActive) === activeFilter;
            return matchesSearch && matchesStatus && matchesActive;
        });
    }, [courses, searchQuery, statusFilter, activeFilter]);

    const paginatedCourses = useMemo(
        () => filteredCourses.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        [filteredCourses, page]
    );

    const openAddModal = () => {
        setEditingCourse(null);
        setIsModalOpen(true);
    };

    const openEditModal = (course: Course) => {
        setEditingCourse(course);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCourse(null);
    };

    const handleSubmitCourse = async (data: CourseFormData) => {
        try {
            setSaving(true);

            if (editingCourse) {
                await courseService.updateCourse(editingCourse.id, data);
            } else {
                await courseService.addCourse(data);
            }

            closeModal();
            await loadCourses();
        } catch (error) {
            console.error("Error saving course:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleConfirmToggle = async () => {
        if (!courseToToggle) return;

        try {
            setToggling(true);
            await courseService.setCourseActive(courseToToggle.id, !courseToToggle.isActive);

            setCourseToToggle(null);
            await loadCourses();
        } catch (error) {
            console.error("Error changing course active state:", error);
        } finally {
            setToggling(false);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Courses"
                description="Create and manage training courses for your company"
                actions={
                    <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
                        Add Course
                    </Button>
                }
            />

            {/* SEARCH + FILTERS */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                    <Input
                        leftIcon={<Search size={16} />}
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Search courses..."
                    />
                </div>
                <div className="sm:w-48">
                    <Select
                        aria-label="Filter by status"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All Statuses</option>
                        {COURSE_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </Select>
                </div>
                <div className="sm:w-48">
                    <Select
                        aria-label="Filter by active state"
                        value={activeFilter}
                        onChange={(e) => {
                            setActiveFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">Active & Inactive</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </Select>
                </div>
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Course</TH>
                            <TH>Status</TH>
                            <TH>Active</TH>
                            <TH>Created</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>

                    <TBody>
                        {paginatedCourses.map(course => (
                            <TR
                                key={course.id}
                                onClick={() => navigate(`/courses/${course.id}`)}
                                className="cursor-pointer"
                            >
                                <TD>
                                    <div className="flex items-center gap-3">
                                        <CourseThumbnail
                                            courseId={course.id}
                                            thumbnail={course.thumbnail}
                                            alt={course.name}
                                            className="h-10 w-14 rounded-lg"
                                        />
                                        <div className="min-w-0">
                                            <div className="max-w-xs truncate font-medium text-slate-900 dark:text-slate-100 text-sm" title={course.name}>
                                                {course.name}
                                            </div>
                                            <div className="max-w-xs truncate text-xs text-slate-500 dark:text-slate-400 mt-0.5" title={course.description}>
                                                {course.description}
                                            </div>
                                        </div>
                                    </div>
                                </TD>
                                <TD>
                                    <StatusBadge status={course.status} />
                                </TD>
                                <TD>
                                    <StatusBadge status={course.isActive ? "Active" : "Inactive"} />
                                </TD>
                                <TD>{formatDateDMY(course.createdAt)}</TD>
                                <TD className="text-right" onClick={(e) => e.stopPropagation()}>
                                    <div className="flex items-center justify-end gap-1.5">
                                        <IconButton label="Manage modules" tone="primary" onClick={() => navigate(`/courses/${course.id}`)}>
                                            <Layers size={15} />
                                        </IconButton>
                                        <IconButton
                                            label={course.isActive ? "Edit course" : "Activate the course to edit it"}
                                            tone="primary"
                                            disabled={!course.isActive}
                                            onClick={() => openEditModal(course)}
                                        >
                                            <Edit2 size={15} />
                                        </IconButton>
                                        {course.isActive ? (
                                            <IconButton label="Deactivate course" tone="danger" onClick={() => setCourseToToggle(course)}>
                                                <Power size={15} />
                                            </IconButton>
                                        ) : (
                                            <IconButton label="Activate course" tone="primary" onClick={() => setCourseToToggle(course)}>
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

            {!loading && loadFailed && courses.length === 0 && (
                <EmptyState
                    icon={BookOpen}
                    title="Courses could not be loaded"
                    description="Something went wrong while loading courses. Please try again."
                    action={
                        <Button variant="secondary" size="sm" onClick={loadCourses}>
                            Retry
                        </Button>
                    }
                />
            )}

            {!loading && !loadFailed && filteredCourses.length === 0 && (
                <EmptyState
                    icon={BookOpen}
                    title="No courses found"
                    description={
                        courses.length === 0
                            ? "Add your first course to start building training content."
                            : "Try adjusting your search or filters."
                    }
                />
            )}

            {filteredCourses.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredCourses.length} onPageChange={setPage} />
            )}

            {isModalOpen && (
                <AddCourseModal
                    onClose={closeModal}
                    onSubmit={handleSubmitCourse}
                    loading={saving}
                    editingCourse={editingCourse}
                />
            )}
            <ToggleCourseActiveModal
                isOpen={!!courseToToggle}
                onClose={() => setCourseToToggle(null)}
                onConfirm={handleConfirmToggle}
                courseName={courseToToggle?.name ?? ""}
                isActive={courseToToggle?.isActive ?? true}
                loading={toggling}
            />
        </div>
    );
};

export default CoursePage;
