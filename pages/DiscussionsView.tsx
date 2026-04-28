import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Search, Plus, ChevronRight, ArrowLeft,
  Send, User, Clock, CheckCircle2, Loader2, AlertCircle, X
} from 'lucide-react';
import discussionApi, { DiscussionThreadDto, MessageDto } from '../services/discussionApi';
import projectApi, { ProjectDto } from '../services/projectApi';

const DiscussionsView: React.FC = () => {
  const { user } = useAuth();
  const [threads, setThreads] = useState<DiscussionThreadDto[]>([]);
  const [projects, setProjects] = useState<ProjectDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'detail'>('list');
  const [selectedThread, setSelectedThread] = useState<DiscussionThreadDto | null>(null);
  const [messages, setMessages] = useState<MessageDto[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ projectId: '' as number | '', title: '' });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([discussionApi.getAll(), projectApi.getAll()])
      .then(([tRes, pRes]) => { setThreads(tRes.data); setProjects(pRes.data); })
      .catch(() => setError('Failed to load discussions.'))
      .finally(() => setLoading(false));
  }, []);

  const openThread = async (thread: DiscussionThreadDto) => {
    setSelectedThread(thread);
    setView('detail');
    setMessagesLoading(true);
    try {
      const res = await discussionApi.getMessages(thread.id);
      setMessages(res.data);
    } catch { setError('Failed to load messages.'); }
    finally { setMessagesLoading(false); }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedThread) return;
    try {
      setSendingMsg(true);
      const res = await discussionApi.sendMessage(selectedThread.id, newMessage.trim());
      setMessages(prev => [...prev, res.data]);
      setNewMessage('');
      setThreads(prev => prev.map(t =>
        t.id === selectedThread.id ? { ...t, messageCount: t.messageCount + 1 } : t
      ));
    } catch { setError('Failed to send message.'); }
    finally { setSendingMsg(false); }
  };

  const handleResolve = async () => {
    if (!selectedThread) return;
    try {
      const res = await discussionApi.resolve(selectedThread.id);
      setSelectedThread(res.data);
      setThreads(prev => prev.map(t => t.id === res.data.id ? res.data : t));
    } catch { setError('Failed to update thread.'); }
  };

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.projectId) return;
    try {
      setCreating(true);
      const res = await discussionApi.create({ projectId: Number(form.projectId), title: form.title });
      setThreads(prev => [res.data, ...prev]);
      setShowForm(false);
      setForm({ projectId: '', title: '' });
    } catch { setError('Failed to create thread.'); }
    finally { setCreating(false); }
  };

  const filteredThreads = threads.filter(t =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.projectTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (view === 'detail' && selectedThread) {
    return (
      <div className="p-6 lg:p-8 max-w-5xl mx-auto h-[calc(100vh-120px)] flex flex-col">
        <button onClick={() => setView('list')}
          className="flex items-center gap-2 text-slate-500 hover:text-[#0A2A66] transition-colors font-bold text-xs uppercase tracking-widest mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Discussions
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col flex-1 overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest mb-1">{selectedThread.projectTitle}</p>
                <h1 className="font-serif text-2xl text-[#0A2A66] font-medium italic">{selectedThread.title}</h1>
                <p className="text-xs text-slate-400 mt-1">Started by {selectedThread.createdByName}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest ${
                  selectedThread.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                }`}>{selectedThread.status}</span>
                {selectedThread.status === 'ACTIVE' && (
                  <button onClick={handleResolve}
                    className="text-xs font-bold px-3 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Resolve
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
            {messagesLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>
            ) : messages.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">No messages yet. Be the first to reply!</div>
            ) : (
              messages.map((msg, idx) => {
                const isMe = String(msg.senderId) === String(user?.id);
                return (
                  <div key={idx} className={`flex gap-4 ${isMe ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-bold text-sm ${
                      isMe ? 'bg-[#0A2A66] text-white' : 'bg-slate-100 text-slate-600'
                    }`}>{msg.senderName.charAt(0)}</div>
                    <div className={`max-w-[70%] space-y-1 ${isMe ? 'text-right' : ''}`}>
                      <div className={`flex items-center gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
                        <span className="text-xs font-bold text-slate-900">{msg.senderName}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                        isMe ? 'bg-blue-50 text-slate-800 rounded-tr-none' : 'bg-slate-50 text-slate-800 rounded-tl-none border border-slate-100'
                      }`}>{msg.content}</div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {selectedThread.status === 'ACTIVE' && (
            <div className="p-6 border-t border-slate-100 bg-slate-50/50">
              <form onSubmit={handleSend} className="flex gap-3">
                <input type="text" value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                <button type="submit" disabled={!newMessage.trim() || sendingMsg}
                  className="bg-[#0A2A66] text-white p-3 rounded-xl hover:bg-blue-900 transition-all disabled:opacity-50 shadow-lg">
                  {sendingMsg ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="font-serif text-3xl text-[#0A2A66] font-medium italic">Research Forum</h1>
          <p className="text-slate-500 mt-1">Collaborative discussions and peer review threads.</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="bg-[#0A2A66] text-white px-6 py-3 rounded-xl font-bold text-sm shadow-xl hover:bg-blue-900 transition-all flex items-center gap-2">
          <Plus className="w-5 h-5" /> Start Discussion
        </button>
      </header>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input type="text" placeholder="Search discussions..."
          value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
      ) : filteredThreads.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border-2 border-dashed border-slate-100">
          <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <p className="text-slate-400">No discussion threads found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredThreads.map((thread, idx) => (
            <motion.div key={thread.id}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04 }}
              onClick={() => openThread(thread)}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-[#0A2A66] group-hover:text-white transition-colors">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{thread.projectTitle}</p>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#0A2A66] transition-colors">{thread.title}</h3>
                  <div className="flex items-center gap-4 mt-1">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <User className="w-3.5 h-3.5" />
                      <span>By <span className="font-semibold">{thread.createdByName}</span></span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(thread.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-8">
                <div className="text-center px-6 border-x border-slate-100 hidden md:block">
                  <p className="text-xl font-bold text-[#0A2A66]">{thread.messageCount}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Replies</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest ${
                    thread.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                  }`}>{thread.status}</span>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-[#0A2A66] transition-colors" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Thread Modal */}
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
                <h3 className="font-serif text-xl italic">Start a Discussion</h3>
                <button onClick={() => setShowForm(false)}><X className="w-6 h-6 text-blue-200" /></button>
              </div>
              <form onSubmit={handleCreateThread} className="p-6 space-y-4">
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
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Discussion Title *</label>
                  <input required type="text" value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 outline-none"
                    placeholder="What would you like to discuss?" />
                </div>
                <button type="submit" disabled={creating}
                  className="w-full py-3 bg-[#0A2A66] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-900 transition-all disabled:opacity-70">
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
                  {creating ? 'Creating...' : 'Start Discussion'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DiscussionsView;
