import axiosInstance from './axiosInstance';

export interface AnnouncementDto {
  id: number;
  title: string;
  content: string;
  authorName: string;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

export interface CreateAnnouncementDto {
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
}

const announcementApi = {
  getAll: () => axiosInstance.get<AnnouncementDto[]>('/announcements'),
  create: (dto: CreateAnnouncementDto) => axiosInstance.post<AnnouncementDto>('/announcements', dto),
  delete: (id: number) => axiosInstance.delete(`/announcements/${id}`),
};

export default announcementApi;
