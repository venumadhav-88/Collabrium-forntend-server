import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Trash2, Plus, X, Search, AlertCircle, Loader2, FolderOpen } from 'lucide-react';
import documentApi, { DocumentDto, CreateDocumentDto } from '../services/documentApi';
import projectApi, { ProjectDto } from '../services/projectApi';

const TAG_COLORS: Record<string, string> = {
  Dataset: 'bg-blue-50 text-blue-700',
  Paper: 'bg-purple-50 text-purple-700',
  Report: 'bg-amber-50 text-amber-700',
  Other: 'bg-slate-100 text-slate-600',
};

const FilesView: React.FC = () => {
  const [files, setFiles] = useState<DocumentDto[]>([]);
  const [projects, setProjects] = useState<ProjectDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [form, setForm] = useState<CreateDocumentDto & { projectId: number | '' }>({
    projectId: '', fileName: '', fileUrl: '', version: '1.0.0', tag: 'Other', fileSize: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([documentApi.getAll(), projectApi.getAll()])
      .then(([dRes, pRes]) => {
        setFiles(dRes.data);
        setProjects(pRes.data);
      })
      .catch(() => setError('Failed to load files.'))
      .finally(() => setLoading(false));
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.projectId) return;
    try {
      setSaving(true);
      const res = await documentApi.upload(Number(form.projectId), {
        fileName: form.fileName,
        fileUrl: form.fileUrl || '',
        version: form.version || '1.0.0',
        tag: form.tag || 'Other',
        fileSize: form.fileSize || '—',
      });
      setFiles(prev => [res.data, ...prev]);
      setShowUpload(false);
      setForm({ projectId: '', fileName: '', fileUrl: '', version: '1.0.0', tag: 'Other', fileSize: '' });
    } catch { setError('Failed to upload file record.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (doc: DocumentDto) => {
    if (!confirm(`Delete "${doc.fileName}"?`)) return;
    try {
      await documentApi.delete(doc.projectId, doc.id);
      setFiles(prev => prev.filter(f => f.id !== doc.id));
    } catch { setError('Failed to delete file.'); }
  };

  const filtered = files.filter(f =>
    f.fileName.toLowerCase().includes(search.toLowerCase()) ||
    (f.projectTitle || '').toLowerCase().includes(search.toLowerCase()) ||
    (f.tag || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#0A2A66] font-medium italic">Research Documents</h1>
          <p className="text-slate-500 mt-1">{files.length} documents in repository</p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 px-6 py-3 bg-[#0A2A66] text-white rounded-xl font-bold shadow-xl hover:-translate-y-0.5 transition-all"
        >
          <Upload className="w-5 h-5" /> Add Document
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
          type="text" placeholder="Search documents..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-2xl border-2 border-dashed border-slate-100">
          <FolderOpen className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <p className="text-slate-400 font-medium">No documents found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">File</th>
                <th className="text-left py-4 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Project</th>
                <th className="text-left py-4 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tag</th>
                <th className="text-left py-4 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Version</th>
                <th className="text-left py-4 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Uploaded</th>
                <th className="text-left py-4 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">By</th>
                <th className="py-4 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <AnimatePresence>
                {filtered.map((doc, idx) => (
                  <motion.tr
                    key={doc.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="hover:bg-slate-50/50 transition-colors group"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{doc.fileName}</p>
                          {doc.fileSize && doc.fileSize !== '—' && (
                            <p className="text-xs text-slate-400">{doc.fileSize}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-500 text-xs">{doc.projectTitle || '—'}</td>
                    <td className="py-4 px-4">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-widest ${TAG_COLORS[doc.tag || 'Other'] || TAG_COLORS.Other}`}>
                        {doc.tag || 'Other'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-500 text-xs">{doc.version || '1.0.0'}</td>
                    <td className="py-4 px-4 text-slate-500 text-xs">
                      {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-4 px-4 text-slate-500 text-xs">{doc.uploadedBy?.name || '—'}</td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleDelete(doc)}
                        className="p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowUpload(false)} className="absolute inset-0 bg-blue-950/40 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 bg-[#0A2A66] text-white flex justify-between items-center">
                <h3 className="font-serif text-xl italic">Add Document Record</h3>
                <button onClick={() => setShowUpload(false)}><X className="w-6 h-6 text-blue-200 hover:text-white" /></button>
              </div>
              <form onSubmit={handleUpload} className="p-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Project *</label>
                  <select required value={form.projectId}
                    onChange={e => setForm(f => ({ ...f, projectId: Number(e.target.value) }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none">
                    <option value="">Select a project...</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">File Name *</label>
                  <input required type="text" value={form.fileName}
                    onChange={e => setForm(f => ({ ...f, fileName: e.target.value }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none"
                    placeholder="e.g. research_data_q1.csv" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Tag</label>
                    <select value={form.tag}
                      onChange={e => setForm(f => ({ ...f, tag: e.target.value }))}
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none">
                      {['Dataset', 'Paper', 'Report', 'Other'].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Version</label>
                    <input type="text" value={form.version}
                      onChange={e => setForm(f => ({ ...f, version: e.target.value }))}
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none"
                      placeholder="1.0.0" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">File Size (optional)</label>
                  <input type="text" value={form.fileSize}
                    onChange={e => setForm(f => ({ ...f, fileSize: e.target.value }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none"
                    placeholder="e.g. 2.4 MB" />
                </div>
                <button type="submit" disabled={saving}
                  className="w-full py-4 bg-[#0A2A66] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-900 transition-all disabled:opacity-70">
                  {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                  {saving ? 'Saving...' : 'Save Document'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FilesView;
