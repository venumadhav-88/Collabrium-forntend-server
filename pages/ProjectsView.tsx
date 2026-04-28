import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Trash2, ChevronRight, X, BookOpen, Clock, CheckCircle2, AlertCircle, FolderOpen, Loader2 } from 'lucide-react';
import projectApi, { ProjectDto, CreateProjectDto } from '../services/projectApi';
import milestoneApi from '../services/milestoneApi';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  AT_RISK: 'bg-amber-50 text-amber-700 border-amber-200',
  COMPLETED: 'bg-slate-100 text-slate-600 border-slate-200',
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Active', AT_RISK: 'At Risk', COMPLETED: 'Completed',
};

const ProjectsView: React.FC = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProject, setSelectedProject] = useState<ProjectDto | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateProjectDto>({ title: '', description: '', status: 'ACTIVE' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      const res = await projectApi.getAll();
      setProjects(res.data);
    } catch {
      setError('Failed to load projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await projectApi.create(form);
      setProjects(p => [res.data, ...p]);
      setShowForm(false);
      setForm({ title: '', description: '', status: 'ACTIVE' });
    } catch {
      setError('Failed to create project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this project and all its data?')) return;
    try {
      await projectApi.delete(id);
      setProjects(p => p.filter(pr => pr.id !== id));
      if (selectedProject?.id === id) setSelectedProject(null);
    } catch {
      setError('Failed to delete project.');
    }
  };

  const handleToggleMilestone = async (projectId: number, milestoneId: number, current: string) => {
    const newStatus = current === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';
    const newPct = newStatus === 'COMPLETED' ? 100 : 50;
    try {
      await milestoneApi.update(milestoneId, { status: newStatus as any, progressPercentage: newPct });
      setProjects(prev => prev.map(p => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          milestones: (p.milestones || []).map(m =>
            m.id === milestoneId ? { ...m, status: newStatus as any, progressPercentage: newPct } : m
          )
        };
      }));
      if (selectedProject?.id === projectId) {
        setSelectedProject(prev => prev ? {
          ...prev,
          milestones: (prev.milestones || []).map(m =>
            m.id === milestoneId ? { ...m, status: newStatus as any, progressPercentage: newPct } : m
          )
        } : null);
      }
    } catch { setError('Failed to update milestone.'); }
  };

  const filtered = projects.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase())
  );

  const getProgress = (p: ProjectDto) => {
    const ms = p.milestones || [];
    if (ms.length === 0) return 0;
    const done = ms.filter(m => m.status === 'COMPLETED').length;
    return Math.round((done / ms.length) * 100);
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#0A2A66] font-medium italic">Research Projects</h1>
          <p className="text-slate-500 mt-1">{projects.length} projects in portfolio</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-6 py-3 bg-[#0A2A66] text-white rounded-xl font-bold shadow-xl shadow-blue-900/20 hover:-translate-y-0.5 transition-all"
        >
          <Plus className="w-5 h-5" /> New Project
        </button>
      </header>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-2xl border-2 border-dashed border-slate-100">
          <FolderOpen className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No projects found.</p>
          <button onClick={() => setShowForm(true)} className="mt-4 text-blue-600 text-sm font-bold hover:underline">
            + Create your first project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((project, idx) => {
            const progress = getProgress(project);
            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => setSelectedProject(project)}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border uppercase tracking-widest ${STATUS_COLORS[project.status] || STATUS_COLORS.ACTIVE}`}>
                      {STATUS_LABELS[project.status] || project.status}
                    </span>
                    <button
                      onClick={e => handleDelete(project.id, e)}
                      className="p-1.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="font-serif text-lg text-slate-900 font-medium mb-1 group-hover:text-[#0A2A66] transition-colors line-clamp-2">
                    {project.title}
                  </h3>
                  <p className="text-slate-500 text-sm line-clamp-2 mb-4">{project.description}</p>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-medium">Progress</span>
                      <span className="font-bold text-slate-700">{progress}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-700 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{(project.milestones || []).filter(m => m.status === 'COMPLETED').length}/{(project.milestones || []).length} milestones</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : '—'}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Project Detail Drawer */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="absolute right-0 top-0 h-full w-full max-w-lg bg-white shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-[#0A2A66] text-white">
                <div>
                  <span className="text-[10px] font-bold text-blue-300 uppercase tracking-widest">
                    {STATUS_LABELS[selectedProject.status] || selectedProject.status}
                  </span>
                  <h2 className="font-serif text-xl mt-1">{selectedProject.title}</h2>
                </div>
                <button onClick={() => setSelectedProject(null)} className="text-blue-200 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <p className="text-slate-600 text-sm leading-relaxed">{selectedProject.description}</p>

                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                    Milestones ({(selectedProject.milestones || []).length})
                  </h4>
                  {(selectedProject.milestones || []).length === 0 ? (
                    <p className="text-slate-400 text-sm text-center py-8">No milestones yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {(selectedProject.milestones || []).map(m => (
                        <div
                          key={m.id}
                          onClick={() => handleToggleMilestone(selectedProject.id, m.id, m.status)}
                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                            m.status === 'COMPLETED'
                              ? 'bg-emerald-50 border-emerald-200'
                              : 'bg-white border-slate-100 hover:border-blue-200'
                          }`}
                        >
                          <CheckCircle2 className={`w-5 h-5 shrink-0 ${m.status === 'COMPLETED' ? 'text-emerald-500' : 'text-slate-300'}`} />
                          <div className="flex-1">
                            <p className={`text-sm font-medium ${m.status === 'COMPLETED' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                              {m.title}
                            </p>
                            {m.dueDate && (
                              <p className="text-xs text-slate-400 mt-0.5">Due: {new Date(m.dueDate).toLocaleDateString()}</p>
                            )}
                          </div>
                          <span className="text-xs font-bold text-slate-400">{m.progressPercentage}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="text-xs text-slate-400 space-y-1 pt-4 border-t border-slate-50">
                  <p>Created by: <span className="font-semibold text-slate-600">{selectedProject.createdBy?.name || '—'}</span></p>
                  <p>Created: <span className="font-semibold text-slate-600">{selectedProject.createdAt ? new Date(selectedProject.createdAt).toLocaleDateString() : '—'}</span></p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Project Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="absolute inset-0 bg-blue-950/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 bg-[#0A2A66] text-white flex justify-between items-center">
                <h3 className="text-xl font-serif italic">New Research Project</h3>
                <button onClick={() => setShowForm(false)} className="text-blue-200 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleCreate} className="p-8 space-y-5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Project Title *</label>
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none transition-all"
                    placeholder="Enter project title..."
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Description *</label>
                  <textarea
                    required
                    rows={4}
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none transition-all"
                    placeholder="Describe the research objectives..."
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Status</label>
                  <select
                    value={form.status}
                    onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="AT_RISK">At Risk</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-4 bg-[#0A2A66] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-900 transition-all shadow-xl disabled:opacity-70"
                >
                  {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <BookOpen className="w-5 h-5" />}
                  {saving ? 'Creating...' : 'Create Project'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectsView;
