"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine
} from "recharts";
import { 
  Activity, UploadCloud, LogOut, AlertTriangle, CheckCircle, Info, FileText, ChevronDown, ChevronUp, 
  Search, MessageCircle, X, ArrowUpRight, ArrowDownRight, Share, Download, Send, Clock
} from "lucide-react";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [healthParams, setHealthParams] = useState<any>({});
  const [timeline, setTimeline] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // UI State
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedReport, setExpandedReport] = useState<number | null>(null);
  const [reportDetails, setReportDetails] = useState<any>({});
  
  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user'|'ai', text: string}[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Comparison State
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [compareR1, setCompareR1] = useState<number | null>(null);
  const [compareR2, setCompareR2] = useState<number | null>(null);
  const [compareData, setCompareData] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/");
    } else {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      fetchDashboardData(parsedUser.id);
    }
  }, [router]);

  const fetchDashboardData = async (userId: number) => {
    try {
      const [summaryRes, trendsRes, reportsRes, paramsRes, timelineRes] = await Promise.all([
        axios.get(`http://localhost:8000/api/dashboard/${userId}/summary`),
        axios.get(`http://localhost:8000/api/dashboard/${userId}/trends`),
        axios.get(`http://localhost:8000/api/dashboard/${userId}/reports`),
        axios.get(`http://localhost:8000/api/dashboard/health_params`),
        axios.get(`http://localhost:8000/api/dashboard/${userId}/timeline`)
      ]);
      setSummary(summaryRes.data);
      setTrends(trendsRes.data);
      setReports(reportsRes.data);
      setHealthParams(paramsRes.data);
      setTimeline(timelineRes.data);
    } catch (err: any) {
      console.error("Failed to fetch dashboard data", err);
      if (err.response && err.response.status === 404) {
        // User not found in DB (e.g. DB was reset)
        localStorage.removeItem("user");
        router.push("/");
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("user_id", user.id.toString());
    try {
      await axios.post("http://localhost:8000/api/reports/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
      await fetchDashboardData(user.id);
    } catch (err: any) {
      alert(err.response?.data?.detail || "Upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const loadReportDetails = async (reportId: number) => {
    if (expandedReport === reportId) { setExpandedReport(null); return; }
    setExpandedReport(reportId);
    if (!reportDetails[reportId]) {
      const res = await axios.get(`http://localhost:8000/api/dashboard/${user.id}/reports/${reportId}`);
      setReportDetails(prev => ({ ...prev, [reportId]: res.data.normalized_data }));
    }
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim() || !user) return;
    const msg = chatInput;
    setChatInput("");
    setChatMessages(prev => [...prev, {role: 'user', text: msg}]);
    setIsChatLoading(true);
    try {
      const res = await axios.post(`http://localhost:8000/api/dashboard/${user.id}/chat`, { message: msg });
      setChatMessages(prev => [...prev, {role: 'ai', text: res.data.reply}]);
    } catch {
      setChatMessages(prev => [...prev, {role: 'ai', text: "Error connecting to AI."}]);
    }
    setIsChatLoading(false);
  };

  const runComparison = async () => {
    if (!compareR1 || !compareR2 || !user) return;
    try {
      const res = await axios.get(`http://localhost:8000/api/dashboard/${user.id}/compare?r1_id=${compareR1}&r2_id=${compareR2}`);
      setCompareData(res.data);
    } catch (err) {
      alert("Failed to compare reports.");
    }
  };

  const getAvailableParameters = () => {
    if (!trends.length) return [];
    const keys = new Set<string>();
    trends.forEach(t => Object.keys(t).forEach(k => { if (k !== "date" && k !== "ReportDate") keys.add(k); }));
    return Array.from(keys);
  };

  const getParamInfo = (paramName: string) => {
    for (const organ in healthParams) if (healthParams[organ][paramName]) return { ...healthParams[organ][paramName], organ };
    return null;
  };

  const availableParams = getAvailableParameters();
  const categories = ["All", ...Array.from(new Set(availableParams.map(p => getParamInfo(p)?.organ).filter(Boolean)))];
  
  const filteredParams = availableParams.filter(p => {
    const info = getParamInfo(p);
    const matchesCategory = activeCategory === "All" || info?.organ === activeCategory;
    const matchesSearch = p.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (!user || !summary) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div></div>
  );

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-900 font-sans selection:bg-blue-100 pb-20">
      
      {/* Premium Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/50">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white"><Activity size={18} /></div>
            <h1 className="text-xl font-bold tracking-tight">Vital</h1>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="hidden sm:flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-slate-800 transition">
              {uploading ? <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> : <UploadCloud size={16} />}
              Upload Report
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              {user.picture ? <img src={user.picture} className="w-8 h-8 rounded-full border border-slate-200" /> : <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-semibold">{user.name.charAt(0)}</div>}
              <button onClick={() => { localStorage.removeItem("user"); router.push("/"); }} className="text-slate-400 hover:text-slate-900"><LogOut size={18} /></button>
            </div>
            <input type="file" accept="application/pdf" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-8 space-y-8">
        
        {/* Top Row: Storytelling & Score */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Health Score Card */}
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 uppercase tracking-widest mb-1">Health Score</p>
              <div className="flex items-end gap-3">
                <h2 className="text-6xl font-bold tracking-tighter text-slate-900">{summary.health_score ?? "--"}</h2>
                {summary.score_change !== 0 && summary.score_change !== null && (
                  <div className={`flex items-center gap-1 pb-2 font-medium ${summary.score_change > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {summary.score_change > 0 ? <ArrowUpRight size={20}/> : <ArrowDownRight size={20}/>}
                    {Math.abs(summary.score_change)} pts
                  </div>
                )}
              </div>
            </div>
            <div className="mt-8 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Status</span>
                <span className="font-semibold px-3 py-1 bg-slate-100 rounded-full">{summary.category}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Previous Score</span>
                <span className="font-semibold">{summary.previous_score ?? "N/A"}</span>
              </div>
            </div>
          </motion.div>

          {/* Today's Summary & Good News */}
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} transition={{delay:0.1}} className="lg:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-8 shadow-md flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-blue-500/10 blur-[100px] rounded-full" />
            <div className="relative z-10">
              <h3 className="text-lg font-medium text-white/80 mb-2">Today's AI Summary</h3>
              <p className="text-2xl font-light leading-relaxed tracking-tight">{summary.todays_summary}</p>
            </div>
            {summary.good_news && summary.good_news.length > 0 && (
              <div className="relative z-10 mt-8 pt-6 border-t border-white/10">
                <p className="text-sm font-semibold text-emerald-400 uppercase tracking-widest mb-3 flex items-center gap-2"><CheckCircle size={16}/> Positive Highlights</p>
                <div className="flex flex-wrap gap-2">
                  {summary.good_news.map((news: string, i: number) => (
                    <span key={i} className="px-3 py-1.5 bg-white/10 rounded-lg text-sm">{news}</span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Middle Row: Organ Progress Bars & Risk Factors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Organ Health Progress Bars */}
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} transition={{delay:0.2}} className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
            <h3 className="text-lg font-semibold mb-6">System Health</h3>
            <div className="space-y-5">
              {summary.organ_scores?.map((organ: any, i: number) => (
                <div key={i}>
                  <div className="flex justify-between items-end mb-2">
                    <span className="font-medium text-slate-800">{organ.organ}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      organ.status === 'Optimal' ? 'bg-green-100 text-green-700' : 
                      organ.status === 'Monitor' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}>{organ.status} {organ.score}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{width: 0}} animate={{width: `${organ.score}%`}} transition={{duration: 1, delay: i*0.1}}
                      className={`h-full rounded-full ${
                        organ.status === 'Optimal' ? 'bg-green-500' : 
                        organ.status === 'Monitor' ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                    />
                  </div>
                  {summary.organ_summaries && summary.organ_summaries[organ.organ] && (
                    <p className="text-xs text-slate-500 mt-1.5">{summary.organ_summaries[organ.organ]}</p>
                  )}
                </div>
              ))}
              {(!summary.organ_scores || summary.organ_scores.length === 0) && <p className="text-slate-400 text-sm">No data yet.</p>}
            </div>
          </motion.div>

          {/* Areas to Monitor */}
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} transition={{delay:0.3}} className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <AlertTriangle size={20} className="text-orange-500"/> Areas to Monitor
            </h3>
            {summary.risk_factors.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-slate-400 pb-10">
                 <CheckCircle size={48} className="mb-4 text-green-400 opacity-50"/>
                 <p>All extracted parameters are within optimal ranges.</p>
               </div>
            ) : (
              <div className="space-y-4">
                {summary.risk_factors.map((risk: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-orange-50/50 border border-orange-100/50">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-orange-600 uppercase">{risk.organ}</span>
                        <span className="text-xs bg-white text-slate-500 px-1.5 rounded">{risk.status}</span>
                      </div>
                      <p className="font-semibold text-slate-800">{risk.param}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-900">{risk.value} <span className="text-sm font-normal text-slate-500">{risk.unit}</span></p>
                      <p className="text-xs text-slate-500">Normal: {risk.normal_range}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Categorized Trends */}
        <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} transition={{delay:0.4}} className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <h3 className="text-lg font-semibold">Biomarker Trends</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" placeholder="Search biomarkers..." 
                  className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm outline-none focus:ring-2 focus:ring-slate-900 w-full sm:w-64 transition-all"
                  value={searchQuery} onChange={(e)=>setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-8 pb-2">
            {categories.map(cat => (
              <button 
                key={cat} onClick={()=>setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeCategory === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Charts Grid */}
          {filteredParams.length === 0 ? (
            <div className="py-20 text-center text-slate-400">No biomarkers match your criteria.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredParams.map(param => {
                const info = getParamInfo(param);
                const lower = info ? info.range[0] : null;
                const upper = info ? info.range[1] : null;
                return (
                  <div key={param} className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-semibold text-slate-800">{param}</h4>
                        <p className="text-xs text-slate-500">{info?.organ} • {info?.unit}</p>
                      </div>
                    </div>
                    <div className="h-40 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={trends}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="date" tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, {month: 'short'})} stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                          <YAxis domain={['auto', 'auto']} stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} width={30} />
                          <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px' }} />
                          {lower !== null && <ReferenceLine y={lower} stroke="#f59e0b" strokeDasharray="3 3" strokeOpacity={0.3} />}
                          {upper !== null && <ReferenceLine y={upper} stroke="#ef4444" strokeDasharray="3 3" strokeOpacity={0.3} />}
                          <Line type="monotone" dataKey={param} stroke="#0f172a" strokeWidth={2} dot={{ r: 3, fill: '#0f172a' }} activeDot={{ r: 5 }} connectNulls />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* History, Timeline & Compare */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Report History */}
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} transition={{delay:0.5}} className="lg:col-span-2 bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Report History</h3>
              <button onClick={()=>setIsCompareMode(true)} className="text-sm font-medium text-blue-600 hover:text-blue-700">Compare Reports</button>
            </div>
            <div className="space-y-3">
              {reports.map((report) => (
                <div key={report.id} className="border border-slate-100 rounded-2xl overflow-hidden bg-slate-50/50">
                  <button onClick={() => loadReportDetails(report.id)} className="w-full flex items-center justify-between p-5 hover:bg-slate-100/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center flex-col shadow-sm">
                        <span className="text-xs font-bold text-slate-400 uppercase leading-none">{new Date(report.report_date).toLocaleString('default', {month:'short'})}</span>
                        <span className="text-lg font-bold text-slate-800 leading-none mt-1">{new Date(report.report_date).getDate()}</span>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-slate-800">Health Report</p>
                        <p className="text-xs text-slate-500">{report.data_summary} parameters extracted</p>
                      </div>
                    </div>
                    {expandedReport === report.id ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
                  </button>
                  <AnimatePresence>
                    {expandedReport === report.id && (
                      <motion.div initial={{height:0}} animate={{height:'auto'}} exit={{height:0}} className="overflow-hidden">
                        <div className="p-5 border-t border-slate-100 bg-white">
                          <div className="flex justify-end gap-3 mb-4">
                            <button className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"><Share size={14}/> Share</button>
                            <button className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"><Download size={14}/> Download</button>
                          </div>
                          {reportDetails[report.id] ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                              {Object.entries(reportDetails[report.id]).map(([key, value]) => {
                                if (key === "ReportDate") return null;
                                return (
                                  <div key={key} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate" title={key}>{key}</p>
                                    <p className="font-semibold text-slate-800 mt-1">{String(value)}</p>
                                  </div>
                                )
                              })}
                            </div>
                          ) : (
                            <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-slate-900"></div></div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Timeline */}
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} transition={{delay:0.6}} className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
             <h3 className="text-lg font-semibold mb-6 flex items-center gap-2"><Clock size={20}/> Journey</h3>
             <div className="relative border-l border-slate-200 ml-3 space-y-8 py-2">
               {timeline.map((m, i) => (
                 <div key={i} className="relative pl-6">
                   <div className="absolute -left-1.5 top-1.5 w-3 h-3 bg-slate-900 rounded-full ring-4 ring-white" />
                   <p className="text-xs font-bold text-slate-400 mb-1">{new Date(m.date).toLocaleDateString()}</p>
                   <p className="font-semibold text-slate-800">{m.title}</p>
                   <p className="text-sm text-slate-500 mt-1">{m.description}</p>
                 </div>
               ))}
               {timeline.length === 0 && <p className="pl-6 text-slate-400 text-sm">No milestones yet.</p>}
             </div>
          </motion.div>

        </div>
      </main>

      {/* Floating AI Assistant */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div initial={{opacity:0, y:20, scale:0.95}} animate={{opacity:1, y:0, scale:1}} exit={{opacity:0, y:20, scale:0.95}} className="absolute bottom-16 right-0 w-[350px] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[500px]">
              <div className="bg-slate-900 p-4 text-white flex justify-between items-center">
                <div className="flex items-center gap-2 font-medium"><MessageCircle size={18}/> Health Assistant</div>
                <button onClick={()=>setIsChatOpen(false)}><X size={18}/></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 text-sm text-slate-700 shadow-sm">
                  Hi {user.name.split(' ')[0]}! I've analyzed your medical history. What would you like to know?
                </div>
                {chatMessages.map((m, i) => (
                  <div key={i} className={`p-3 rounded-2xl text-sm shadow-sm ${m.role === 'user' ? 'bg-slate-900 text-white rounded-tr-none ml-auto max-w-[85%]' : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none mr-auto max-w-[85%]'}`}>
                    {m.text}
                  </div>
                ))}
                {isChatLoading && <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 text-sm w-16 flex justify-center"><div className="animate-pulse flex gap-1"><div className="w-1.5 h-1.5 bg-slate-400 rounded-full"/><div className="w-1.5 h-1.5 bg-slate-400 rounded-full animation-delay-200"/><div className="w-1.5 h-1.5 bg-slate-400 rounded-full animation-delay-400"/></div></div>}
              </div>
              <div className="p-3 bg-white border-t border-slate-100">
                <div className="relative">
                  <input type="text" value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter') sendChatMessage()}} placeholder="Ask about your health..." className="w-full bg-slate-50 border border-slate-200 rounded-full pl-4 pr-10 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-900"/>
                  <button onClick={sendChatMessage} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-slate-900 text-white rounded-full"><Send size={14}/></button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={()=>setIsChatOpen(!isChatOpen)} className="w-14 h-14 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition-transform">
          {isChatOpen ? <X size={24} /> : <MessageCircle size={24} />}
        </button>
      </div>

      {/* Comparison Modal */}
      <AnimatePresence>
        {isCompareMode && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{scale:0.95}} animate={{scale:1}} exit={{scale:0.95}} className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h2 className="text-xl font-bold">Compare Reports</h2>
                <button onClick={()=>setIsCompareMode(false)} className="p-2 bg-white rounded-full text-slate-500 hover:text-slate-900 border border-slate-200"><X size={20}/></button>
              </div>
              <div className="p-6 overflow-y-auto">
                <div className="flex gap-4 mb-6">
                  <select className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" onChange={e=>setCompareR1(Number(e.target.value))}>
                    <option value="">Select Baseline Report</option>
                    {reports.map(r => <option key={r.id} value={r.id}>{new Date(r.report_date).toLocaleDateString()}</option>)}
                  </select>
                  <select className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" onChange={e=>setCompareR2(Number(e.target.value))}>
                    <option value="">Select Newer Report</option>
                    {reports.map(r => <option key={r.id} value={r.id}>{new Date(r.report_date).toLocaleDateString()}</option>)}
                  </select>
                  <button onClick={runComparison} disabled={!compareR1 || !compareR2} className="px-6 py-3 bg-slate-900 text-white rounded-xl font-medium disabled:opacity-50">Compare</button>
                </div>
                
                {compareData && (
                  <div className="space-y-6">
                    <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100 text-blue-900">
                      <h4 className="font-semibold mb-2">AI Summary</h4>
                      <p>{compareData.ai_summary}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-4 font-medium text-sm text-slate-500 px-4">
                      <div>Parameter</div>
                      <div>{compareData.report1_date}</div>
                      <div>{compareData.report2_date}</div>
                    </div>
                    <div className="space-y-2">
                      {Object.keys(compareData.data2).map(k => {
                        if (k === "ReportDate") return null;
                        const v1 = compareData.data1[k];
                        const v2 = compareData.data2[k];
                        if (!v1 && !v2) return null;
                        const diff = (parseFloat(v2) - parseFloat(v1)).toFixed(2);
                        const isDiff = v1 && v2 && v1 !== v2;
                        return (
                          <div key={k} className="grid grid-cols-3 gap-4 p-4 rounded-xl border border-slate-100 items-center">
                            <div className="font-semibold text-slate-800 truncate">{k}</div>
                            <div>{v1 || "-"}</div>
                            <div className="flex items-center gap-2">
                              {v2 || "-"}
                              {isDiff && <span className={`text-xs px-2 py-0.5 rounded-full ${parseFloat(diff) > 0 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>{parseFloat(diff) > 0 ? '+' : ''}{diff}</span>}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
