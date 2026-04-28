import axiosInstance from './axiosInstance';

export interface DocumentDto {
  id: number;
  projectId: number;
  projectTitle?: string;
  fileName: string;
  fileUrl?: string;
  version?: string;
  tag?: string;
  fileSize?: string;
  uploadedBy?: { id: number; name: string; email: string };
  uploadedAt?: string;
}

export interface CreateDocumentDto {
  fileName: string;
  fileUrl?: string;
  version?: string;
  tag?: string;
  fileSize?: string;
}

const documentApi = {
  getAll: () => axiosInstance.get<DocumentDto[]>('/documents'),
  getByProject: (projectId: number) =>
    axiosInstance.get<DocumentDto[]>(`/projects/${projectId}/documents`),
  upload: (projectId: number, dto: CreateDocumentDto) =>
    axiosInstance.post<DocumentDto>(`/projects/${projectId}/documents`, dto),
  delete: (projectId: number, documentId: number) =>
    axiosInstance.delete(`/projects/${projectId}/documents/${documentId}`),
};

export default documentApi;
