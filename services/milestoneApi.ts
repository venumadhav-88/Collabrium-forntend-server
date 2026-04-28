import axiosInstance from './axiosInstance';

export interface MilestoneDto {
  id: number;
  projectId: number;
  projectTitle?: string;
  title: string;
  dueDate?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  progressPercentage: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateMilestoneDto {
  title: string;
  dueDate?: string;
  status?: string;
  progressPercentage?: number;
}

const milestoneApi = {
  getAll: () => axiosInstance.get<MilestoneDto[]>('/milestones'),
  getByProject: (projectId: number) =>
    axiosInstance.get<MilestoneDto[]>(`/projects/${projectId}/milestones`),
  create: (projectId: number, dto: CreateMilestoneDto) =>
    axiosInstance.post<MilestoneDto>(`/projects/${projectId}/milestones`, dto),
  update: (id: number, dto: Partial<MilestoneDto>) =>
    axiosInstance.put<MilestoneDto>(`/milestones/${id}`, dto),
  delete: (id: number) => axiosInstance.delete(`/milestones/${id}`),
};

export default milestoneApi;
