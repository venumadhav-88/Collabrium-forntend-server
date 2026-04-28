import axiosInstance from './axiosInstance';
import { MilestoneDto } from './milestoneApi';

export interface ProjectDto {
  id: number;
  title: string;
  description: string;
  status: 'ACTIVE' | 'AT_RISK' | 'COMPLETED';
  createdBy?: { id: number; name: string; email: string };
  milestones?: MilestoneDto[];
  memberIds?: number[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProjectDto {
  title: string;
  description: string;
  status?: string;
}

const projectApi = {
  getAll: () => axiosInstance.get<ProjectDto[]>('/projects'),
  getById: (id: number) => axiosInstance.get<ProjectDto>(`/projects/${id}`),
  create: (dto: CreateProjectDto) => axiosInstance.post<ProjectDto>('/projects', dto),
  update: (id: number, dto: Partial<ProjectDto>) => axiosInstance.put<ProjectDto>(`/projects/${id}`, dto),
  delete: (id: number) => axiosInstance.delete(`/projects/${id}`),
};

export default projectApi;
