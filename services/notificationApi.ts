import axiosInstance from './axiosInstance';

export interface NotificationDto {
  id: number;
  title: string;
  message: string;
  type: 'project' | 'discussion' | 'deadline' | 'system';
  read: boolean;
  createdAt: string;
}

const notificationApi = {
  getAll: () => axiosInstance.get<NotificationDto[]>('/notifications'),
  markRead: (id: number) => axiosInstance.patch<NotificationDto>(`/notifications/${id}/read`),
  markAllRead: () => axiosInstance.patch('/notifications/read-all'),
  clearAll: () => axiosInstance.delete('/notifications'),
};

export default notificationApi;
