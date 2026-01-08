import React, { useState, useMemo, useEffect } from 'react';
import { User, Answers, AnalysisResult, Resource } from '../types';
import Sidebar from './Sidebar';
import { QUESTIONS, DEFAULT_RESOURCES } from '../constants';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import {
  Clock,
  AlertTriangle,
  PlayCircle,
  Zap,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Flame,
  X,
  ExternalLink,
  Cpu,
  Sparkles,
  Banknote,
  TrendingDown,
  History,
  ShieldCheck,
  Rocket,
  Calendar,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface DashboardProps {
  user: User | null;
  answers: Answers;
  apiResult: AnalysisResult | null;
  onLogout: () => void;
}

const ensureArray = (val: any): any[] => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'object') {
    if (val.graph_data && Array.isArray(val.graph_data)) return val.graph_data;
    if (val.roadmap && Array.isArray(val.roadmap)) return val.roadmap;
    const found = Object.values(val).find(v => Array.isArray(v));
    if (found) return found as any[];
    return [];
  }
  return [];
};

const GeminiInsight: React.FC<{
  user: User | null,
  answers: Answers,
  apiResult: AnalysisResult | null,
  persistentSummary: { text: string | null; strategies: Record<number, string> };
  onUpdate: (summary: string, strategies: Record<number, string>) => void;
}> = ({ user, answers, apiResult, persistentSummary, onUpdate }) => {
  const [loading, setLoading] = useState(false);

  // New Step: Check if we have the n8n generated summary first
  const storedSummary = apiResult?.ai_summary;

  const businessDescription = answers[1] as string || "a growing business";
  const moneyLost = apiResult?.money_lost || "$3,000+";
  const timeWasted = apiResult?.time_wasted || "15+ hours";

  useEffect(() => {
    const generateInsight = async () => {
      // 1. If we have a stored summary from n8n (Anatome), use it immediately and stop.
      if (storedSummary) {
        if (persistentSummary.text !== storedSummary) {
          onUpdate(storedSummary, {});
        }
        return;
      }

      // 2. If we already have a local persistent summary, stop.
      if (persistentSummary.text || loading || !apiResult) return;

      const isStoredSummaryReal = apiResult.recommendation &&
        apiResult.recommendation.length > 50 &&
        !apiResult.recommendation.includes("overhaul recommended.");

      if (isStoredSummaryReal) {
        onUpdate(apiResult.recommendation!, {});
        return;
      }

      setLoading(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        const rawActionPlan = ensureArray(apiResult.action_plan);
        const tasks = rawActionPlan.slice(0, 10).map((t: any, i: number) => ({
          id: i + 100,
          text: t.task || t.title || "Unknown Task"
        }));

        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Analyze this operator trap data for ${user?.name || 'a client'}.
          Business: "${businessDescription}".
          Revenue Leak: ${moneyLost} monthly. 
          Efficiency Waste: ${timeWasted} weekly.
          System Efficiency: ${apiResult.efficiency_score}%.
          
          TASK LIST FROM REPORT:
          ${JSON.stringify(tasks)}

          Provide a high-level executive summary and specific strategies for each task listed above.`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: {
                  type: Type.STRING,
                  description: "A punchy, professional 3-sentence executive summary focused on scaling."
                },
                strategies: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      taskId: { type: Type.INTEGER },
                      strategy: { type: Type.STRING, description: "One high-impact implementation tip." }
                    },
                    required: ["taskId", "strategy"]
                  }
                }
              },
              required: ["summary", "strategies"]
            }
          }
        });

        const jsonStr = response.text;
        if (!jsonStr) throw new Error("Empty AI response");

        const data = JSON.parse(jsonStr);
        const strategyMap: Record<number, string> = {};
        if (data.strategies) {
          data.strategies.forEach((s: any) => {
            strategyMap[s.taskId] = s.strategy;
          });
        }

        const finalSummary = data.summary || "Ready to scale.";
        onUpdate(finalSummary, strategyMap);

        if (user?.email) {
          await supabase
            .from('assessments')
            .update({ recommendation: finalSummary })
            .eq('email', user.email)
            .order('created_at', { ascending: false })
            .limit(1);
        }

      } catch (e) {
        console.error("AI Insight Error:", e);
        onUpdate("Your business is currently leaking significant revenue through manual friction. Activating the Zenith Leverage System is the primary path to recovering these hours and scaling profitably.", {});
      } finally {
        setLoading(false);
      }
    };

    generateInsight();
  }, [apiResult, businessDescription, user?.email]);

  return (
    <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl relative overflow-hidden mb-10">
      <div className="absolute top-0 right-0 p-4 opacity-10"><Sparkles className="w-12 h-12 text-cyan-400" /></div>
      <div className="flex items-center gap-2 mb-4">
        <div className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/20 rounded text-[10px] font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
          <Cpu className="w-3 h-3" />
          AI Strategic Insight
        </div>
      </div>
      {loading && !persistentSummary.text ? (
        <div className="space-y-3">
          <div className="h-4 bg-slate-800 animate-pulse rounded w-full" />
          <div className="h-4 bg-slate-800 animate-pulse rounded w-3/4" />
        </div>
      ) : (
        <p className="text-slate-200 text-lg leading-relaxed font-medium">
          {persistentSummary.text}
        </p>
      )}
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ user, answers, apiResult, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);
  const [expandedTask, setExpandedTask] = useState<number | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<Resource | null>(null);
  const [isChartReady, setIsChartReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsChartReady(true), 600);
    return () => clearTimeout(timer);
  }, []);

  const chartData = useMemo(() => {
    const dataArray = ensureArray(apiResult?.chart_data);
    if (dataArray.length > 0) {
      return dataArray.map((item: any) => ({
        subject: item.subject || item.category || 'System',
        fullMark: 100,
        score: typeof item.A !== 'undefined' ? parseFloat(String(item.A)) : (typeof item.score === 'number' ? item.score : 50)
      }));
    }
    return [
      { subject: 'Content', score: 40, fullMark: 100 },
      { subject: 'Leads', score: 30, fullMark: 100 },
      { subject: 'Onboarding', score: 50, fullMark: 100 },
      { subject: 'Support', score: 20, fullMark: 100 },
      { subject: 'Ops', score: 45, fullMark: 100 },
    ];
  }, [apiResult]);

  const forecastData = useMemo(() => {
    const monthlyLossRaw = apiResult?.money_lost ? parseFloat(apiResult.money_lost.replace(/[^0-9.]/g, '')) : 3400;
    const weeklyLoss = monthlyLossRaw / 4.33;
    const data = [];
    for (let i = 0; i <= 24; i += 4) {
      data.push({
        name: `W${i}`,
        manualLoss: Math.round(weeklyLoss * i),
      });
    }
    return data;
  }, [apiResult]);

  const opportunityLossValue = useMemo(() => {
    if (!apiResult?.time_wasted) return 81600;
    const hours = parseFloat(apiResult.time_wasted.replace(/[^0-9.]/g, ''));
    if (isNaN(hours)) return 81600;
    // Calculation: Wasted Hours * 24 Weeks * $200 hourly rate
    return Math.round(hours * 24 * 200);
  }, [apiResult]);

  const roadmapItems = useMemo(() => {
    const dataArray = ensureArray(apiResult?.action_plan);
    const items = dataArray.length > 0 ? dataArray : [];

    // Map items mapping logic
    const mappedItems = items.map((item: any, idx) => ({
      id: idx + 100,
      title: item.task || item.title || item.step || "Optimization Step",
      priority: (item.priority as any) || "Medium",
      explanation: item.explanation || item.summary || item.description || item.reason || "Manual process identified for automation.",
      // Fix: Check camelCase 'actionStep' first, which is likely from N8N
      actionStep: item.actionStep || item.action_step || item.task || item.step || "Process Improvement",
      status: item.status || "Pending",
      // Fix: Ensure implementation is clean text
      implementation: (typeof item.implementation === 'string' ? item.implementation : item.description) || "Identify manual steps and connect tools using Zenith logic."
    }));

    // Sort by Priority: High > Medium > Low
    const priorityOrder: Record<string, number> = { "High": 0, "Medium": 1, "Low": 2 };

    return mappedItems.sort((a, b) => {
      const pA = priorityOrder[a.priority] ?? 3;
      const pB = priorityOrder[b.priority] ?? 3;
      return pA - pB;
    });
  }, [apiResult]);

  const handleToggleTask = (taskId: number) => {
    setCompletedTasks(prev =>
      prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
    );
  };

  const videoResources = useMemo(() => {
    const dataArray = ensureArray(apiResult?.resources);
    if (dataArray.length === 0) return DEFAULT_RESOURCES;
    return dataArray.map((r: any, idx) => ({
      id: idx + 200,
      title: r.title || r.task_name || r.name || "Efficiency Training",
      type: 'video',
      description: r.description || r.summary || r.text || "Watch this training to optimize your workflow.",
      url: r.url || r.video_url || r.link || r.youtube_url || "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      thumbnail: r.thumbnail || r.image || "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
      duration: r.duration || "",
      tags: r.tags || ["Automation", "Systems"]
    }));
  }, [apiResult]);

  const completedCount = completedTasks.length;
  const totalTasks = roadmapItems.length;
  const completionRate = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const efficiencyGap = 100 - (apiResult?.efficiency_score || 35);

  return (
    <div className="min-h-screen bg-[#020617] text-white flex">
      <Sidebar user={user} activeTab={activeTab} onTabChange={setActiveTab} onLogout={onLogout} />

      <main className="flex-1 md:ml-64 p-6 md:p-12 overflow-x-hidden">
        {activeTab === 'dashboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <header className="flex justify-between items-center mb-10 mt-10 md:mt-0">
              <div>
                <h1 className="text-3xl font-bold">Analysis Complete</h1>
                <p className="text-slate-400 mt-1">Here is your Operator Trap breakdown, {user?.name?.split(' ')[0] || 'Operator'}.</p>
              </div>
              <div className="hidden md:block text-right">
                <div className="text-sm text-slate-500 uppercase tracking-wider font-bold">Overall Efficiency</div>
                <div className="text-4xl font-black text-zls-accent">{apiResult?.efficiency_score || 50}%</div>
              </div>
            </header>

            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl relative overflow-hidden mb-10">
              <div className="absolute top-0 right-0 p-4 opacity-10"><Sparkles className="w-12 h-12 text-cyan-400" /></div>
              <div className="flex items-center gap-2 mb-4">
                <div className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/20 rounded text-[10px] font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Cpu className="w-3 h-3" />
                  AI Strategic Insight
                </div>
              </div>
              <p className="text-slate-200 text-lg leading-relaxed font-medium">
                {apiResult?.recommendation || "System analysis is pending."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:shadow-[0_0_30px_rgba(34,211,238,0.2)] hover:border-cyan-500/50 transition-all duration-300">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:text-cyan-400 group-hover:opacity-20 transition-all"><Clock className="w-16 h-16" /></div>
                <h3 className="text-slate-400 font-medium text-sm uppercase tracking-wider mb-2">Time Wasted (Weekly)</h3>
                <div className="text-5xl font-bold text-white mb-1">{apiResult?.time_wasted || "15 hours"}</div>
                <div className="text-red-400 text-xs flex items-center gap-1 font-bold"><AlertTriangle className="w-3 h-3" /> Manual labor bottleneck</div>
              </div>

              <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:shadow-[0_0_30px_rgba(34,197,94,0.2)] hover:border-emerald-500/50 transition-all duration-300">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:text-emerald-400 group-hover:opacity-20 transition-all"><Banknote className="w-16 h-16" /></div>
                <h3 className="text-slate-400 font-medium text-sm uppercase tracking-wider mb-2">Money Lost (Monthly)</h3>
                <div className="text-5xl font-bold text-white mb-1">{apiResult?.money_lost || "$0"}</div>
                <div className="text-red-400 text-xs flex items-center gap-1 font-bold"><AlertTriangle className="w-3 h-3" /> Critical revenue leak</div>
              </div>

              <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:shadow-[0_0_30px_rgba(249,115,22,0.2)] hover:border-orange-500/50 transition-all duration-300">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:text-orange-500 group-hover:opacity-20 transition-all"><Flame className="w-16 h-16" /></div>
                <h3 className="text-slate-400 font-medium text-sm uppercase tracking-wider mb-2">Burn Out Index</h3>
                <div className="text-5xl font-bold text-white mb-1">{apiResult?.burnout_score || 50}%</div>
                <div className="text-orange-400 text-xs flex items-center gap-1 font-bold"><AlertTriangle className="w-3 h-3" /> Warning Levels</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
              <div className="lg:col-span-2 glass-panel p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-10"><History className="w-24 h-24 text-red-500" /></div>
                <div className="relative z-10 mb-8">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingDown className="w-5 h-5 text-red-400" />
                    <h3 className="text-xl font-bold">The 6-Month Cost of Inaction</h3>
                  </div>
                  <p className="text-slate-400 text-sm max-w-xl">If you choose not to deploy ZLS today, this is the projected cumulative drain on your executive bandwidth and revenue over the next 24 weeks.</p>
                </div>

                <div className="h-[280px] w-full">
                  {isChartReady && (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={forecastData}>
                        <defs>
                          <linearGradient id="colorManual" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val / 1000}k`} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                          formatter={(value: number) => [`$${value.toLocaleString()}`, 'Sunk Capital']}
                        />
                        <Area type="monotone" dataKey="manualLoss" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorManual)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-slate-800/50">
                  <div>
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Sunk Capital</div>
                    <div className="text-2xl font-black text-red-400">${forecastData[forecastData.length - 1].manualLoss.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Opportunity Loss</div>
                    <div className="text-2xl font-black text-orange-400">${(opportunityLossValue / 1000).toFixed(1)}k</div>
                  </div>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-transparent pointer-events-none" />
                <h3 className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-6 relative z-10">Workflow Anatomy Graph</h3>
                <div className="w-full h-[250px] relative z-10">
                  {isChartReady && (
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={chartData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                        <PolarGrid stroke="#334155" strokeWidth={0.5} />
                        <PolarAngleAxis
                          dataKey="subject"
                          tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
                        />
                        <PolarRadiusAxis
                          angle={30}
                          domain={[0, 100]}
                          tick={false}
                          axisLine={false}
                        />
                        <Radar
                          name="Efficiency"
                          dataKey="score"
                          stroke="#22d3ee"
                          strokeWidth={2}
                          fill="#06b6d4"
                          fillOpacity={0.3}
                          dot={{ r: 3, fill: '#22d3ee', fillOpacity: 1 }}
                        />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}
                          formatter={(value: number) => [`${value}%`, 'Score']}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            {/* Book a Call Section (Deploy ZLS Now) */}
            <section className="mb-10">
              <div className="glass-panel p-10 rounded-[2.5rem] border border-cyan-500/30 bg-[#0f172a] shadow-[0_20px_50px_rgba(6,182,212,0.15)] relative overflow-hidden">
                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                  <div className="max-w-2xl text-center lg:text-left">
                    <h2 className="text-4xl font-black text-white mb-4 tracking-tighter">Deploy ZLS Now</h2>
                    <p className="text-slate-300 leading-relaxed text-xl font-medium">
                      Bridge your <span className="text-zls-accent font-black">{efficiencyGap}%</span> efficiency gap by installing an AI clone of yourself which does the repetitive tasks for you.
                    </p>
                  </div>
                  <div className="w-full lg:w-auto shrink-0">
                    <a
                      href="https://cal.com/maksimilian-zurman/30min"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full px-12 py-6 bg-zls-accent hover:bg-cyan-400 text-slate-900 font-black text-xl rounded-2xl shadow-[0_0_40px_rgba(6,182,212,0.4)] transition-all transform hover:scale-[1.03] active:scale-[0.97] flex items-center justify-center gap-3 whitespace-nowrap border-b-4 border-cyan-700"
                    >
                      Book Your Free Bottleneck Analysis <ArrowRight className="w-6 h-6" />
                    </a>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-20">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Rocket className="w-6 h-6 text-cyan-400" />
                    Implementation Roadmap
                  </h2>
                  <p className="text-slate-500 text-sm">Follow these prioritized steps to reclaim your time.</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Progress</div>
                    <div className="text-sm font-black text-cyan-400">{completionRate}%</div>
                  </div>
                  <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${completionRate}%` }} className="h-full bg-cyan-500" />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {roadmapItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`glass-panel rounded-2xl overflow-hidden border transition-all duration-300 ${expandedTask === item.id ? 'border-cyan-500/50 bg-slate-900/60 shadow-xl' : 'border-slate-800/50 hover:border-slate-700'}`}
                  >
                    <div
                      onClick={() => setExpandedTask(expandedTask === item.id ? null : item.id)}
                      className="p-5 flex items-center gap-4 cursor-pointer group"
                    >
                      <button
                        onClick={(e) => { e.stopPropagation(); handleToggleTask(item.id); }}
                        className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${completedTasks.includes(item.id) ? 'bg-emerald-500 border-emerald-500 text-slate-900' : 'border-slate-700 group-hover:border-cyan-500'}`}
                      >
                        {completedTasks.includes(item.id) && <CheckSquare className="w-4 h-4" />}
                      </button>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className={`font-bold text-lg transition-colors ${completedTasks.includes(item.id) ? 'text-slate-500 line-through' : 'text-white'}`}>{item.title}</h4>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${item.priority === 'High' ? 'bg-red-500/10 text-red-500' :
                            item.priority === 'Medium' ? 'bg-yellow-500/10 text-yellow-500' :
                              'bg-green-500/10 text-green-500'
                            }`}>
                            {item.priority}
                          </span>
                        </div>
                        <p className="text-slate-400 text-sm truncate max-w-xl">{item.explanation}</p>
                      </div>

                      <div className="flex items-center gap-4">
                        {expandedTask === item.id ? <ChevronUp className="w-5 h-5 text-slate-600" /> : <ChevronDown className="w-5 h-5 text-slate-600" />}
                      </div>
                    </div>

                    <AnimatePresence>
                      {expandedTask === item.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-6 pt-2 ml-10 border-t border-slate-800/50">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
                              <div>
                                <h5 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                  <ShieldCheck className="w-3 h-3" />
                                  Zenith Strategy
                                </h5>
                                <p className="text-slate-300 text-sm leading-relaxed bg-cyan-500/5 p-4 rounded-xl border border-cyan-500/10">
                                  {item.implementation}
                                </p>
                              </div>
                              <div className="space-y-4">
                                <div>
                                  <h5 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Primary Objective</h5>
                                  <div className="flex items-center gap-2 text-sm text-slate-200">
                                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                                    {item.actionStep}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        )}

        {activeTab === 'resources' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <header className="mb-12">
              <h1 className="text-3xl font-bold">System Library</h1>
              <p className="text-slate-400 mt-1">Master the art of leverage through our curated trainings.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {videoResources.map((resource) => (
                <motion.div
                  key={resource.id}
                  className="glass-panel rounded-2xl overflow-hidden group hover:shadow-2xl hover:shadow-cyan-500/10 transition-all border border-slate-800 hover:border-slate-700"
                  whileHover={{ y: -5 }}
                >
                  <div className="aspect-video relative overflow-hidden bg-slate-800">
                    <img src={resource.thumbnail} alt={resource.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-60" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm">
                      <button
                        onClick={() => setSelectedVideo(resource)}
                        className="w-14 h-14 bg-cyan-500 rounded-full flex items-center justify-center text-slate-900 shadow-xl shadow-cyan-500/20 transform hover:scale-110 transition-transform"
                      >
                        <PlayCircle className="w-8 h-8" />
                      </button>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex gap-2 mb-3">
                      {resource.tags?.map(tag => (
                        <span key={tag} className="px-2 py-0.5 bg-slate-800 rounded text-[10px] font-bold text-slate-400 uppercase tracking-widest">{tag}</span>
                      ))}
                    </div>
                    <h3 className="font-bold text-lg mb-2 group-hover:text-cyan-400 transition-colors">{resource.title}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed mb-4">{resource.description}</p>
                    <button
                      onClick={() => setSelectedVideo(resource)}
                      className="flex items-center gap-2 text-cyan-400 text-xs font-black uppercase tracking-widest group/btn"
                    >
                      Start Lesson <ArrowRightIcon className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </main>

      {/* Video Modal */}
      <AnimatePresence>
        {selectedVideo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedVideo(null)}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-5xl bg-slate-900 rounded-[2.5rem] overflow-hidden border border-slate-800 shadow-2xl"
            >
              <button
                onClick={() => setSelectedVideo(null)}
                className="absolute top-6 right-6 z-20 w-10 h-10 bg-slate-800/80 hover:bg-slate-700 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-video bg-black flex items-center justify-center relative group">
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-10 z-10 bg-gradient-to-t from-black/80 via-transparent to-black/20">
                  <PlayCircle className="w-20 h-20 text-cyan-400 mb-6 animate-pulse" />
                  <h2 className="text-3xl font-black text-white mb-4">Training Video Playback</h2>
                  <p className="text-slate-400 max-w-lg mb-8">This module covers the core Zenith Framework implementation for {selectedVideo.title.toLowerCase()}.</p>
                  <a
                    href={selectedVideo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-8 py-4 bg-white text-slate-950 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-cyan-400 transition-colors flex items-center gap-2"
                  >
                    Open Full Screen <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <img src={selectedVideo.thumbnail} className="absolute inset-0 w-full h-full object-cover opacity-30 grayscale" />
              </div>

              <div className="p-8 md:p-12">
                <div className="flex items-center gap-3 mb-4">
                  {selectedVideo.tags?.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-cyan-500/10 text-cyan-400 rounded-full text-xs font-bold uppercase tracking-widest">{tag}</span>
                  ))}
                </div>
                <h2 className="text-3xl font-bold mb-4">{selectedVideo.title}</h2>
                <p className="text-slate-400 text-lg leading-relaxed">{selectedVideo.description}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;

// Internal Helpers
const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
  </svg>
);