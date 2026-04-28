import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCircle2, Clock, MessageSquare, Trash2, Loader2, BookOpen, Settings, AlertCircle, X, MoreVertical } from 'lucide-react';
import notificationApi, { NotificationDto } from '../services/notificationApi';

const NotificationsView: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'All' | 'project' | 'deadline' | 'discussion' | 'system'>('All');
  const [error, setError] = useState('');

  useEffect(() => {
    notificationApi.getAll()
      .then(res => setNotifications(res.data))
      .catch(() => setError('Failed to load notifications.'))
      .finally(() => setLoading(false));
  }, []);

  const handleMarkRead = async (id: number) => {
    try {
      const res = await notificationApi.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? res.data : n));
    } catch { setError('Failed to update notification.'); }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch { setError('Failed to mark all as read.'); }
  };

  const handleClearAll = async () => {
    if (!confirm('Clear all notifications?')) return;
    try {
      await notificationApi.clearAll();
      setNotifications([]);
    } catch { setError('Failed to clear notifications.'); }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'project': return <BookOpen className="w-5 h-5 text-blue-600" />;
      case 'deadline': return <Clock className="w-5 h-5 text-red-600" />;
      case 'discussion': return <MessageSquare className="w-5 h-5 text-emerald-600" />;
      default: return <Bell className="w-5 h-5 text-slate-600" />;
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case 'project': return 'bg-blue-50';
      case 'deadline': return 'bg-red-50';
      case 'discussion': return 'bg-emerald-50';
      default: return 'bg-slate-100';
    }
  };

  const filtered = notifications.filter(n => filter === 'All' || n.type === filter);
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="font-serif text-3xl text-[#0A2A66] font-medium italic">Notifications</h1>
          <p className="text-slate-500 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        <div className="flex gap-3">
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead}
              className="text-xs text-slate-500 font-bold uppercase tracking-widest hover:text-[#0A2A66] transition-colors">
              Mark all as read
            </button>
          )}
          {notifications.length > 0 && (
            <button onClick={handleClearAll}
              className="text-xs text-red-500 font-bold uppercase tracking-widest hover:text-red-600 transition-colors">
              Clear all
            </button>
          )}
        </div>
      </header>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="flex border-b border-slate-200 gap-8">
        {(['All', 'project', 'deadline', 'discussion', 'system'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`pb-4 text-xs font-bold uppercase tracking-widest transition-all relative ${
              filter === t ? 'text-[#0A2A66]' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {t}
            {filter === t && (
              <motion.div layoutId="activeNotifTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0A2A66]" />
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((notif, idx) => (
              <motion.div
                layout key={notif.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => !notif.read && handleMarkRead(notif.id)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer group flex gap-5 ${
                  notif.read
                    ? 'bg-white border-slate-100 opacity-60'
                    : 'bg-white border-slate-200 shadow-sm hover:border-blue-200 hover:shadow-md'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center ${getBg(notif.type)}`}>
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-sm font-bold text-slate-900">{notif.title}</h3>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest shrink-0 ml-2">
                      {new Date(notif.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{notif.message}</p>
                  <div className="flex items-center gap-4 mt-2">
                    {!notif.read && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
                      notif.type === 'project' ? 'text-blue-600 bg-blue-50' :
                      notif.type === 'deadline' ? 'text-red-600 bg-red-50' :
                      notif.type === 'discussion' ? 'text-emerald-600 bg-emerald-50' :
                      'text-slate-500 bg-slate-100'
                    }`}>{notif.type}</span>
                  </div>
                </div>
                <button className="p-2 text-slate-300 hover:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity self-start">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="py-20 text-center bg-white rounded-2xl border-2 border-dashed border-slate-100">
              <Bell className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-400">No notifications in this category.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationsView;
