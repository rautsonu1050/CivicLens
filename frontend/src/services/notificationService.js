import api from './api.js';
import { APP_CONFIG } from '../constants/config.js';

const mockNotifications = [
  {
    id: 'n1',
    type: 'status',
    title: 'Report RPT-1042 is now In Progress',
    message: 'Roads crew started repair on MG Road.',
    time: '25m ago',
    isRead: false,
  },
  {
    id: 'n2',
    type: 'comment',
    title: 'Authority update on RPT-1039',
    message: 'Assigned to Sanitation unit #4.',
    time: '3h ago',
    isRead: false,
  },
  {
    id: 'n3',
    type: 'resolved',
    title: 'Report RPT-1031 Resolved',
    message: 'Streetlight pole #14 replaced.',
    time: '2d ago',
    isRead: true,
  },
];

export const notificationService = {
  async list() {
    if (APP_CONFIG.useMockApi) return mockNotifications;
    const { data } = await api.get('/notifications');
    return data.data?.notifications || [];
  },

  async markRead(id) {
    if (APP_CONFIG.useMockApi) return { id, isRead: true };
    const { data } = await api.patch(`/notifications/${id}/read`);
    return data.data?.notification || data;
  },

  async markAllRead() {
    if (APP_CONFIG.useMockApi) return { success: true };
    const { data } = await api.patch('/notifications/read-all');
    return data;
  },
};

export default notificationService;