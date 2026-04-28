import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend, AreaChart, Area
} from 'recharts';
import { TrendingUp, CheckCircle2, Clock, ArrowUpRight, FileText, Loader2, FolderOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import projectApi, { ProjectDto } from '../services/projectApi';
import milestoneApi, { MilestoneDto } from '../services/milestoneApi';
import documentApi, { DocumentDto } from '../services/documentApi';

const AnalyticsView: React.FC = () => {
  const [projects, setProjects] = useState<ProjectDto[]>([]);
  const [milestones, setMilestones] = useState<MilestoneDto[]>([]);
  const [documents, setDocuments] = useState<DocumentDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([projectApi.getAll(), milestoneApi.getAll(), documentApi.getAll()])
      .then(([pRes, mRes, dRes]) => {
        setProjects(pRes.data);
        setMilestones(mRes.data);
        setDocuments(dRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const statusData = [
    { name: 'Active', value: projects.filter(p => p.status === 'ACTIVE').length, color: '#0A2A66' },
    { name: 'At Risk', value: projects.filter(p => p.status === 'AT_RISK').length, color: '#EF4444' },
    { name: 'Completed', value: projects.filter(p => p.status === 'COMPLETED').length, color: '#10B981' },
  ];

  const milestoneData = [
    { name: 'Pending', value: milestones.filter(m => m.status === 'PENDING').length, color: '#94a3b8' },
    { name: 'In Progress', value: milestones.filter(m => m.status === 'IN_PROGRESS').length, color: '#3b82f6' },
    { name: 'Completed', value: milestones.filter(m => m.status === 'COMPLETED').length, color: '#10b981' },
  ];

  // Timeline: project creation by month (last 6 months)
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { label: d.toLocaleString('default', { month: 'short' }), year: d.getFullYear(), month: d.getMonth() };
  });

  const timelineData = months.map(m => ({
    name: m.label,
    projects: projects.filter(p => {
      const d = p.createdAt ? new Date(p.createdAt) : null;
      return d && d.getMonth() === m.month && d.getFullYear() === m.year;
    }).length,
    milestones: milestones.filter(ms => {
      const d = ms.createdAt ? new Date(ms.createdAt) : null;
      return d && d.getMonth() === m.month && d.getFullYear() === m.year;
    }).length,
  }));

  const docTagData = ['Dataset', 'Paper', 'Report', 'Other'].map(tag => ({
    name: tag,
    value: documents.filter(d => (d.tag || 'Other') === tag).length,
  })).filter(d => d.value > 0);

  const COLORS = ['#0A2A66', '#3b82f6', '#10b981', '#f59e0b'];

  const stats = [
    {
      label: 'Total Projects', value: projects.length,
      sub: `${projects.filter(p => p.status === 'ACTIVE').length} active`, color: 'text-blue-700',
      icon: FolderOpen, bg: 'bg-blue-50', trend: '+', trendColor: 'text-emerald-600',
    },
    {
      label: 'Total Milestones', value: milestones.length,
      sub: `${milestones.filter(m => m.status === 'COMPLETED').length} completed`, color: 'text-emerald-700',
      icon: CheckCircle2, bg: 'bg-emerald-50', trend: '+', trendColor: 'text-emerald-600',
    },
    {
      label: 'Pending Tasks', value: milestones.filter(m => m.status === 'PENDING').length,
      sub: 'awaiting start', color: 'text-amber-700',
      icon: Clock, bg: 'bg-amber-50', trend: '', trendColor: '',
    },
    {
      label: 'Documents', value: documents.length,
      sub: 'in repository', color: 'text-purple-700',
      icon: FileText, bg: 'bg-purple-50', trend: '+', trendColor: 'text-emerald-600',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="font-serif text-3xl text-[#0A2A66] font-medium italic">Research Analytics</h1>
          <p className="text-slate-500 mt-1">Live performance dashboard from database</p>
        </div>
        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">
          Live Data • {new Date().toLocaleDateString()}
        </span>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div key={stat.label}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.08 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              {stat.trend && (
                <div className={`flex items-center gap-1 text-[11px] font-bold ${stat.trendColor}`}>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
            <p className={`text-3xl font-bold font-serif ${stat.color}`}>{stat.value}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{stat.label}</p>
            <p className="text-xs text-slate-500 mt-1">{stat.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Activity Timeline Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-serif text-lg text-[#0A2A66] italic">Activity Timeline (6 months)</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <defs>
                  <linearGradient id="pGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0A2A66" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0A2A66" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="mGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis hide />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Legend />
                <Area type="monotone" dataKey="projects" stroke="#0A2A66" strokeWidth={2.5} fill="url(#pGrad)" name="Projects" />
                <Area type="monotone" dataKey="milestones" stroke="#10b981" strokeWidth={2.5} fill="url(#mGrad)" name="Milestones" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Project Status Pie */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-serif text-lg text-[#0A2A66] mb-6 italic">Project Status</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                  dataKey="value" paddingAngle={3}>
                  {statusData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {statusData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="text-slate-600">{d.name}</span>
                </div>
                <span className="font-bold text-slate-800">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Milestone Status Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-serif text-lg text-[#0A2A66] mb-6 italic">Milestone Progress</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={milestoneData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false}
                  tick={{ fontSize: 11, fill: '#64748b' }} width={80} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {milestoneData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Document Tags Pie */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-serif text-lg text-[#0A2A66] mb-6 italic">Document Categories</h3>
          {docTagData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-300">
              <FileText className="w-12 h-12 mb-2" />
              <p className="text-sm">No documents uploaded yet</p>
            </div>
          ) : (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={docTagData} cx="50%" cy="50%" outerRadius={70}
                    dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}>
                    {docTagData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsView;
