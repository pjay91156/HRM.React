import React, { useEffect, useMemo, useState } from 'react';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Download,
    FileText
} from 'lucide-react';

import companyDocumentService from '../services/companyDocumentService';
import { type CompanyDocument, type CompanyDocumentFormData, DOCUMENT_TYPE_OPTIONS } from "../models/CompanyDocument";
import AddCompanyDocumentModal from '../components/modals/AddCompanyDocumentModal';
import DeleteCompanyDocumentModal from '../components/modals/DeleteCompanyDocumentModal';
import {
    Button,
    EmptyState,
    IconButton,
    Input,
    PageHeader,
    Pagination,
    Select,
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

const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const CompanyDocuments: React.FC = () => {
    const [documents, setDocuments] = useState<CompanyDocument[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [page, setPage] = useState(1);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingDocument, setEditingDocument] = useState<CompanyDocument | null>(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [documentToDelete, setDocumentToDelete] = useState<CompanyDocument | null>(null);

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = async () => {
        try {
            setLoading(true);
            const response = await companyDocumentService.getCompanyDocuments();
            setDocuments(response.data || []);
        } catch (error) {
            console.error("Error loading company documents:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredDocuments = useMemo(
        () =>
            documents.filter((document) => {
                const matchesSearch = document.title?.toLowerCase().includes(searchQuery.toLowerCase());
                const matchesCategory = !categoryFilter || String(document.documentType) === categoryFilter;
                return matchesSearch && matchesCategory;
            }),
        [documents, searchQuery, categoryFilter]
    );

    useEffect(() => {
        setPage(1);
    }, [searchQuery, categoryFilter]);

    const paginatedDocuments = useMemo(
        () => filteredDocuments.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        [filteredDocuments, page]
    );

    const openAddModal = () => {
        setEditingDocument(null);
        setIsModalOpen(true);
    };

    const openEditModal = (doc: CompanyDocument) => {
        setEditingDocument(doc);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingDocument(null);
    };

    const handleSubmitDocument = async (data: CompanyDocumentFormData) => {
        try {
            setSaving(true);

            if (editingDocument) {
                await companyDocumentService.updateCompanyDocument(editingDocument.id, data);
            } else {
                await companyDocumentService.addCompanyDocument(data);
            }

            closeModal();
            await loadDocuments();
        } catch (error) {
            console.error("Error saving company document:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteClick = (doc: CompanyDocument) => {
        setDocumentToDelete(doc);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!documentToDelete) return;

        try {
            setDeleting(true);
            await companyDocumentService.deleteCompanyDocument(documentToDelete.id);

            setIsDeleteModalOpen(false);
            setDocumentToDelete(null);
            await loadDocuments();
        } catch (error) {
            console.error("Error deleting company document:", error);
        } finally {
            setDeleting(false);
        }
    };

    const handleDownload = async (doc: CompanyDocument) => {
        try {
            await companyDocumentService.downloadCompanyDocument(doc.id, doc.fileName);
        } catch (error) {
            console.error("Error downloading company document:", error);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Company Documents"
                description="Upload and manage company-wide policies, contracts and other documents"
                actions={
                    <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
                        Upload Document
                    </Button>
                }
            />

            {/* SEARCH + FILTER */}
            <div className="flex flex-col sm:flex-row gap-3">
                <Input
                    className="flex-1"
                    leftIcon={<Search size={16} />}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search documents..."
                />
                <Select
                    className="sm:w-64"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                >
                    <option value="">All Categories</option>
                    {DOCUMENT_TYPE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </Select>
            </div>

            <TableContainer>
                <Table>
                    <THead>
                        <tr>
                            <TH>Title</TH>
                            <TH>Category</TH>
                            <TH>File</TH>
                            <TH>Size</TH>
                            <TH className="text-right">Actions</TH>
                        </tr>
                    </THead>

                    <TBody>
                        {paginatedDocuments.map(doc => (
                            <TR key={doc.id}>
                                <TD>
                                    <div className="font-medium text-slate-900 dark:text-slate-100 text-sm">{doc.title}</div>
                                    {doc.description && (
                                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{doc.description}</div>
                                    )}
                                </TD>
                                <TD>
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-400">
                                        {doc.documentTypeName}
                                    </span>
                                </TD>
                                <TD>{doc.fileName}</TD>
                                <TD>{formatFileSize(doc.fileSize)}</TD>
                                <TD className="text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <IconButton label="Download document" tone="primary" onClick={() => handleDownload(doc)}>
                                            <Download size={15} />
                                        </IconButton>
                                        <IconButton label="Edit document" tone="primary" onClick={() => openEditModal(doc)}>
                                            <Edit2 size={15} />
                                        </IconButton>
                                        <IconButton label="Delete document" tone="danger" onClick={() => handleDeleteClick(doc)}>
                                            <Trash2 size={15} />
                                        </IconButton>
                                    </div>
                                </TD>
                            </TR>
                        ))}
                    </TBody>
                </Table>
                <TableLoadingOverlay show={loading} />
            </TableContainer>

            {!loading && filteredDocuments.length === 0 && (
                <EmptyState
                    icon={FileText}
                    title="No documents found"
                    description="Try adjusting your search or filters, or upload a new document to get started."
                />
            )}

            {filteredDocuments.length > 0 && (
                <Pagination page={page} pageSize={PAGE_SIZE} totalItems={filteredDocuments.length} onPageChange={setPage} />
            )}

            <AddCompanyDocumentModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onSubmit={handleSubmitDocument}
                loading={saving}
                editingDocument={editingDocument}
            />
            <DeleteCompanyDocumentModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                documentTitle={documentToDelete?.title ?? ""}
                loading={deleting}
            />
        </div>
    );
};

export default CompanyDocuments;
