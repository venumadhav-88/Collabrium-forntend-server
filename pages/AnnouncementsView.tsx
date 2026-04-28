import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, Pin, Clock, User, AlertCircle, Plus, Send, X, Loader2 } from 'lucide-react';
import announcementApi, { AnnouncementDto } from '../services/announcementApi';

const AnnouncementsView: React.FC = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<AnnouncementDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', priority: 'low' as 'low' | 'medium' | 'high' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    announcementApi.getAll()
      .then(res => setAnnouncements(res.data))
      .catch(() => setError('Failed to load announcements.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await announcementApi.create(form);
      setAnnouncements(prev => [res.data, ...prev]);
      setForm({ title: '', content: '', priority: 'low' });
      setShowForm(false);
    } catch { setError('Failed to create announcement.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await announcementApi.delete(id);
      setAnnouncements(prev => prev.filter(a => a.id !== id));
    } catch { setError('Failed to delete announcement.'); }
  };

  return (
    <div className="p-6 lg:p-10 space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif text-blue-950 italic">Institutional Bulletin</h2>
          <p className="text-slate-500 mt-1">Official communications and lab updates</p>
        </div>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-950 text-white rounded-lg font-bold shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <Plus className="w-5 h-5" /> Create Announcement
          </button>
        )}
      </header>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
          ) : announcements.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-100">
              <Megaphone className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-400">No announcements yet.</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {announcements.map((ann, idx) => (
                <motion.div
                  key={ann.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm relative group overflow-hidden"
                >
                  {ann.priority === 'high' && (
                    <div className="absolute top-0 right-0 p-4">
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100">
                        <AlertCircle className="w-3 h-3" /> High Priority
                      </div>
                    </div>
                  )}
                  {user?.role === 'ADMIN' && (
                    <button
                      onClick={() => handleDelete(ann.id)}
                      className="absolute top-3 right-3 p-1.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <div className="flex items-start gap-6">
                    <div className={`shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center ${ann.priority === 'high' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                      <Megaphone className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-serif text-slate-900 group-hover:text-blue-900 transition-colors">{ann.title}</h3>
                      <div className="flex items-center gap-6 my-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                        <div className="flex items-center gap-2"><User className="w-4 h-4" /> {ann.authorName}</div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" /> {new Date(ann.createdAt).toLocaleDateString()}
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] ${
                          ann.priority === 'high' ? 'bg-red-50 text-red-600' :
                          ann.priority === 'medium' ? 'bg-amber-50 text-amber-600' :
                          'bg-slate-100 text-slate-500'
                        }`}>{ann.priority}</span>
                      </div>
                      <p className="text-slate-600 leading-relaxed text-sm">{ann.content}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <h4 className="text-lg font-serif text-blue-950 mb-4">Laboratory Etiquette</h4>
            <div className="space-y-4">
              {[
                'Always verify chemical serial numbers.',
                'Log all vacuum calibrations daily.',
                'Request peer review before major pushes.',
              ].map((tip, i) => (
                <div key={i} className="flex gap-3 text-sm text-slate-600">
                  <Pin className="w-4 h-4 text-blue-400 shrink-0" /> {tip}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)} className="absolute inset-0 bg-blue-950/40 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 bg-blue-950 text-white flex justify-between items-center">
                <h3 className="text-xl font-serif italic">Broadcast Update</h3>
                <button onClick={() => setShowForm(false)}><X className="w-6 h-6 text-blue-200 hover:text-white" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Subject</label>
                  <input required type="text" value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Priority Level</label>
                  <div className="flex gap-4">
                    {(['low', 'medium', 'high'] as const).map(p => (
                      <button key={p} type="button" onClick={() => setForm(f => ({ ...f, priority: p }))}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border-2 transition-all ${
                          form.priority === p
                            ? (p === 'high' ? 'bg-red-50 border-red-500 text-red-600' : 'bg-blue-50 border-blue-500 text-blue-600')
                            : 'bg-white border-slate-100 text-slate-400'
                        }`}>{p}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Message Content</label>
                  <textarea required rows={4} value={form.content}
                    onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none transition-all" />
                </div>
                <button type="submit" disabled={saving}
                  className="w-full py-4 bg-blue-950 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-900 transition-all disabled:opacity-70">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {saving ? 'Publishing...' : 'Publish Announcement'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AnnouncementsView;
