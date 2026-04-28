import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Clock, Plus, X, Trash2, AlertCircle, Loader2, Target } from 'lucide-react';
import milestoneApi, { MilestoneDto, CreateMilestoneDto } from '../services/milestoneApi';
import projectApi, { ProjectDto } from '../services/projectApi';

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Pending', color: 'bg-slate-100 text-slate-600' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-blue-50 text-blue-700' },
  COMPLETED: { label: 'Completed', color: 'bg-emerald-50 text-emerald-700' },
};

const MilestonesView: React.FC = () => {
  const [milestones, setMilestones] = useState<MilestoneDto[]>([]);
  const [projects, setProjects] = useState<ProjectDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'>('ALL');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateMilestoneDto & { projectId: number | '' }>({
    projectId: '', title: '', dueDate: '', progressPercentage: 0,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([milestoneApi.getAll(), projectApi.getAll()])
      .then(([mRes, pRes]) => {
        setMilestones(mRes.data);
        setProjects(pRes.data);
      })
      .catch(() => setError('Failed to load milestones.'))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (m: MilestoneDto) => {
    const newStatus = m.status === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';
    const newPct = newStatus === 'COMPLETED' ? 100 : m.progressPercentage;
    try {
      const res = await milestoneApi.update(m.id, { status: newStatus, progressPercentage: newPct });
      setMilestones(prev => prev.map(ms => ms.id === m.id ? res.data : ms));
    } catch { setError('Failed to update milestone.'); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this milestone?')) return;
    try {
      await milestoneApi.delete(id);
      setMilestones(prev => prev.filter(m => m.id !== id));
    } catch { setError('Failed to delete milestone.'); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.projectId) return;
    try {
      setSaving(true);
      const res = await milestoneApi.create(Number(form.projectId), {
        title: form.title,
        dueDate: form.dueDate || undefined,
        progressPercentage: Number(form.progressPercentage) || 0,
      });
      setMilestones(prev => [res.data, ...prev]);
      setShowForm(false);
      setForm({ projectId: '', title: '', dueDate: '', progressPercentage: 0 });
    } catch { setError('Failed to create milestone.'); }
    finally { setSaving(false); }
  };

  const filtered = milestones.filter(m => filter === 'ALL' || m.status === filter);
  const stats = {
    total: milestones.length,
    done: milestones.filter(m => m.status === 'COMPLETED').length,
    pending: milestones.filter(m => m.status === 'PENDING').length,
    inProgress: milestones.filter(m => m.status === 'IN_PROGRESS').length,
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="font-serif text-3xl text-[#0A2A66] font-medium italic">Milestones</h1>
          <p className="text-slate-500 mt-1">{stats.done}/{stats.total} completed across all projects</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-5 py-3 bg-[#0A2A66] text-white rounded-xl font-bold shadow-xl shadow-blue-900/20 hover:-translate-y-0.5 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Milestone
        </button>
      </header>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', val: stats.total, color: 'text-slate-700' },
          { label: 'Completed', val: stats.done, color: 'text-emerald-600' },
          { label: 'In Progress', val: stats.inProgress, color: 'text-blue-600' },
          { label: 'Pending', val: stats.pending, color: 'text-slate-500' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-4 text-center shadow-sm">
            <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {(['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              filter === f ? 'bg-[#0A2A66] text-white' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            {f === 'ALL' ? 'All' : f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-100">
          <Target className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <p className="text-slate-400 font-medium">No milestones found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((m, idx) => (
              <motion.div
                key={m.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.03 }}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-5 group shadow-sm hover:shadow-md transition-all"
              >
                <button
                  onClick={() => handleToggle(m)}
                  className="shrink-0"
                >
                  <CheckCircle2 className={`w-7 h-7 transition-colors ${
                    m.status === 'COMPLETED' ? 'text-emerald-500' : 'text-slate-200 hover:text-emerald-400'
                  }`} />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <p className={`font-semibold text-sm ${m.status === 'COMPLETED' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                      {m.title}
                    </p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest ${STATUS_MAP[m.status]?.color || 'bg-slate-100 text-slate-600'}`}>
                      {STATUS_MAP[m.status]?.label || m.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
                    {m.projectTitle && <span className="text-blue-600 font-medium">{m.projectTitle}</span>}
                    {m.dueDate && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Due {new Date(m.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1 bg-slate-100 rounded-full overflow-hidden w-48">
                    <div
                      className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all"
                      style={{ width: `${m.progressPercentage}%` }}
                    />
                  </div>
                </div>

                <span className="text-sm font-bold text-slate-500 shrink-0">{m.progressPercentage}%</span>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)} className="absolute inset-0 bg-blue-950/40 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 bg-[#0A2A66] text-white flex justify-between items-center">
                <h3 className="font-serif text-xl italic">New Milestone</h3>
                <button onClick={() => setShowForm(false)}><X className="w-6 h-6 text-blue-200 hover:text-white" /></button>
              </div>
              <form onSubmit={handleCreate} className="p-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Project *</label>
                  <select
                    required
                    value={form.projectId}
                    onChange={e => setForm(f => ({ ...f, projectId: Number(e.target.value) }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none"
                  >
                    <option value="">Select a project...</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Title *</label>
                  <input required type="text" value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none"
                    placeholder="Milestone title..." />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Due Date</label>
                  <input type="date" value={form.dueDate as string}
                    onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Initial Progress: {form.progressPercentage}%
                  </label>
                  <input type="range" min={0} max={100}
                    value={form.progressPercentage}
                    onChange={e => setForm(f => ({ ...f, progressPercentage: Number(e.target.value) }))}
                    className="w-full accent-blue-700" />
                </div>
                <button type="submit" disabled={saving}
                  className="w-full py-3 bg-[#0A2A66] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-900 transition-all disabled:opacity-70">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
                  {saving ? 'Adding...' : 'Add Milestone'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MilestonesView;
