import axiosInstance from './axiosInstance';

export interface MessageDto {
  id: number;
  threadId: number;
  senderId: number;
  senderName: string;
  content: string;
  sentAt: string;
}

export interface DiscussionThreadDto {
  id: number;
  projectId: number;
  projectTitle: string;
  title: string;
  status: 'ACTIVE' | 'RESOLVED';
  createdByName: string;
  messageCount: number;
  messages?: MessageDto[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateThreadDto {
  projectId: number;
  title: string;
}

const discussionApi = {
  getAll: () => axiosInstance.get<DiscussionThreadDto[]>('/discussions'),
  create: (dto: CreateThreadDto) => axiosInstance.post<DiscussionThreadDto>('/discussions', dto),
  getMessages: (threadId: number) => axiosInstance.get<MessageDto[]>(`/discussions/${threadId}/messages`),
  sendMessage: (threadId: number, content: string) =>
    axiosInstance.post<MessageDto>(`/discussions/${threadId}/messages`, { content }),
  resolve: (threadId: number) => axiosInstance.put<DiscussionThreadDto>(`/discussions/${threadId}/resolve`),
};

export default discussionApi;
