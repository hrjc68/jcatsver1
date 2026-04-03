import React, { useState } from 'react';
import { Candidate, Stage } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { Users, UserCheck, Clock, Award, Download, FileText, TrendingUp, X, Mail, Phone, Briefcase, GraduationCap, Calendar, Eye, ChevronRight, ExternalLink, FileSearch, Globe, AlertCircle, MapPin, Building, Share2, UserCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardProps {
  candidates: Candidate[];
}

const STAGE_COLORS: Record<Stage, string> = {
  Applied: '#94a3b8',
  Screening: '#60a5fa',
  Interview: '#818cf8',
  Offer: '#fbbf24',
  Contract: '#8b5cf6',
  Hired: '#10b981',
  Rejected: '#ef4444'
};

const STAGE_LABELS: Record<Stage, string> = {
  Applied: 'Ứng tuyển',
  Screening: 'Sàng lọc',
  Interview: 'Phỏng vấn',
  Offer: 'Đề nghị',
  Contract: 'Offer',
  Hired: 'Đã tuyển',
  Rejected: 'Bị loại'
};

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Dashboard({ candidates }: DashboardProps) {
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const handleSelectCandidate = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    if (candidate.cvSource === 'File' && candidate.cvData) {
      try {
        const byteCharacters = atob(candidate.cvData);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
      } catch (e) {
        console.error("Error creating PDF blob:", e);
        setPdfUrl(null);
      }
    } else {
      setPdfUrl(null);
    }
  };

  const handleCloseModal = () => {
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
    }
    setSelectedCandidate(null);
    setPdfUrl(null);
  };

  // Data for Stage Bar Chart
  const stageData = Object.entries(STAGE_LABELS).map(([stage, label]) => ({
    name: label,
    count: candidates.filter(c => c.stage === stage).length,
    stage: stage as Stage
  }));

  // Data for Position Pie Chart
  const positionCounts = candidates.reduce((acc, c) => {
    acc[c.jobPosition] = (acc[c.jobPosition] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const positionData = Object.entries(positionCounts).map(([name, value]) => ({
    name,
    value
  })).sort((a, b) => b.value - a.value).slice(0, 6);

  // Data for Location Pie Chart
  const locationCounts = candidates.reduce((acc, c) => {
    const loc = c.location || 'Chưa xác định';
    acc[loc] = (acc[loc] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const locationData = Object.entries(locationCounts).map(([name, value]) => ({
    name,
    value
  })).sort((a, b) => b.value - a.value);

  // Data for Department Bar Chart
  const deptCounts = candidates.reduce((acc, c) => {
    const dept = c.department || 'Chưa xác định';
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const deptData = Object.entries(deptCounts).map(([name, count]) => ({
    name,
    count
  })).sort((a, b) => b.count - a.count);

  // Data for Source & Status Stacked Bar Chart
  const sourceStages = candidates.reduce((acc, c) => {
    const source = c.source || 'Khác';
    if (!acc[source]) {
      acc[source] = { name: source };
      Object.keys(STAGE_LABELS).forEach(s => acc[source][s] = 0);
    }
    acc[source][c.stage]++;
    return acc;
  }, {} as Record<string, any>);

  const sourceData = Object.values(sourceStages);

  // Data for Weekly Line Chart
  const getWeekNumber = (date: Date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  };

  const weeklyCounts = candidates.reduce((acc, c) => {
    const date = new Date(c.appliedAt);
    const week = `Tuần ${getWeekNumber(date)}`;
    acc[week] = (acc[week] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const weeklyData = Object.entries(weeklyCounts).map(([name, count]) => ({
    name,
    count
  })).slice(-8); // Show last 8 weeks

  // KPI Calculations
  const totalCandidates = candidates.length;
  const activeCount = candidates.filter(c => !['Hired', 'Rejected'].includes(c.stage)).length;
  
  const now = new Date();
  const hiredThisMonth = candidates.filter(c => {
    const appliedDate = new Date(c.appliedAt);
    return c.stage === 'Hired' && 
           appliedDate.getMonth() === now.getMonth() && 
           appliedDate.getFullYear() === now.getFullYear();
  }).length;

  const avgMatchScore = candidates.length > 0
    ? (candidates.reduce((acc, c) => acc + c.matchScore, 0) / candidates.length).toFixed(0)
    : 0;

  const exportToCSV = () => {
    if (candidates.length === 0) return;
    
    const headers = ['Họ tên', 'Email', 'SĐT', 'Vị trí', 'Kinh nghiệm', 'Học vấn', 'Điểm Match', 'Trạng thái', 'Ngày ứng tuyển'];
    const rows = candidates.map(c => [
      c.fullName,
      c.email,
      c.phone,
      c.jobPosition,
      c.yearsOfExperience,
      c.education,
      c.matchScore,
      STAGE_LABELS[c.stage],
      new Date(c.appliedAt).toLocaleDateString('vi-VN')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ATS_Report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* Header with Export */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Báo cáo tuyển dụng</h2>
          <p className="text-slate-500 text-sm">Phân tích dữ liệu ứng viên và hiệu suất quy trình.</p>
        </div>
        <button 
          onClick={exportToCSV}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
        >
          <Download className="w-4 h-4" />
          Xuất CSV
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<Users className="w-6 h-6 text-blue-600" />}
          label="Tổng ứng viên"
          value={totalCandidates}
          color="bg-blue-50"
        />
        <StatCard 
          icon={<TrendingUp className="w-6 h-6 text-indigo-600" />}
          label="Đang xử lý (Active)"
          value={activeCount}
          color="bg-indigo-50"
        />
        <StatCard 
          icon={<UserCheck className="w-6 h-6 text-green-600" />}
          label="Đã tuyển (Tháng này)"
          value={hiredThisMonth}
          color="bg-green-50"
        />
        <StatCard 
          icon={<Award className="w-6 h-6 text-amber-600" />}
          label="Điểm Match TB"
          value={`${avgMatchScore}%`}
          color="bg-amber-50"
        />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bar Chart: Stages */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Ứng viên theo giai đoạn</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={32}>
                  {stageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STAGE_COLORS[entry.stage]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line Chart: Weekly Growth */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Tăng trưởng ứng viên theo tuần</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bar Chart: Departments */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Phân bổ theo phòng ban</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} width={100} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stacked Bar Chart: Source & Status */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Nguồn ứng tuyển & Tình trạng</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '20px' }} />
                {Object.entries(STAGE_LABELS).map(([stage, label]) => (
                  <Bar key={stage} dataKey={stage} name={label} stackId="a" fill={STAGE_COLORS[stage as Stage]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie Chart: Positions */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Phân bổ theo vị trí</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={positionData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {positionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Locations */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Phân bổ theo khu vực</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={locationData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {locationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[(index + 2) % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Candidate Detail Modal */}
      <AnimatePresence>
        {selectedCandidate && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-600/20">
                    {selectedCandidate.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{selectedCandidate.fullName}</h3>
                    <p className="text-sm text-slate-500 font-medium">{selectedCandidate.jobTitle} - {selectedCandidate.jobPosition}</p>
                  </div>
                </div>
                <button 
                  onClick={handleCloseModal}
                  className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-8 overflow-y-auto space-y-8">
                {/* Quick Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InfoItem icon={<Mail className="w-4 h-4" />} label="Email" value={selectedCandidate.email} />
                  <InfoItem icon={<Phone className="w-4 h-4" />} label="Số điện thoại" value={selectedCandidate.phone} />
                  <InfoItem icon={<UserCircle className="w-4 h-4" />} label="Chức vụ" value={selectedCandidate.jobTitle || 'N/A'} />
                  <InfoItem icon={<MapPin className="w-4 h-4" />} label="Khu vực" value={selectedCandidate.location || 'N/A'} />
                  <InfoItem icon={<Building className="w-4 h-4" />} label="Phòng ban" value={selectedCandidate.department || 'Chưa xác định'} />
                  <InfoItem icon={<Share2 className="w-4 h-4" />} label="Nguồn ứng tuyển" value={selectedCandidate.source || 'N/A'} />
                  <InfoItem icon={<Briefcase className="w-4 h-4" />} label="Kinh nghiệm" value={`${selectedCandidate.yearsOfExperience} năm`} />
                  <InfoItem icon={<GraduationCap className="w-4 h-4" />} label="Học vấn" value={selectedCandidate.education} />
                  <InfoItem icon={<Calendar className="w-4 h-4" />} label="Ngày ứng tuyển" value={new Date(selectedCandidate.appliedAt).toLocaleDateString('vi-VN')} />
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
                      <Award className="w-4 h-4 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Match Score</p>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              selectedCandidate.matchScore > 70 ? 'bg-green-500' : 
                              selectedCandidate.matchScore >= 50 ? 'bg-amber-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${selectedCandidate.matchScore}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold text-slate-900">{selectedCandidate.matchScore}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Skills Section */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <Award className="w-3 h-3" /> Kỹ năng chuyên môn
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.skills.map((skill, i) => (
                      <span key={i} className="px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-xl border border-blue-100 shadow-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* AI Evaluation Summary */}
                {selectedCandidate.evaluation && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <FileSearch className="w-3 h-3" /> Đánh giá tóm tắt năng lực
                    </h4>
                    <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100 text-sm text-slate-700 leading-relaxed italic relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-blue-400" />
                      "{selectedCandidate.evaluation}"
                    </div>
                  </div>
                )}

                {/* CV Content / Preview Section */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <FileText className="w-3 h-3" /> Chi tiết hồ sơ CV
                  </h4>
                  
                  {selectedCandidate.cvSource === 'File' && selectedCandidate.cvData ? (
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm text-blue-600">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{selectedCandidate.cvFileName || 'CV_Candidate.pdf'}</p>
                          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Định dạng: PDF / File</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = pdfUrl || `data:application/pdf;base64,${selectedCandidate.cvData}`;
                            link.download = selectedCandidate.cvFileName || 'CV_Candidate.pdf';
                            link.click();
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
                        >
                          Tải xuống <Download className="w-3 h-3" />
                        </button>
                        <button 
                          onClick={() => {
                            if (pdfUrl) window.open(pdfUrl);
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-xl text-xs font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20"
                        >
                          Mở rộng <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ) : selectedCandidate.cvSource === 'URL' && selectedCandidate.cvData ? (
                    <div className="p-8 bg-blue-50 rounded-3xl border border-blue-100 text-center space-y-4">
                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-md text-blue-600">
                        <Globe className="w-8 h-8" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-slate-900">Hồ sơ trực tuyến</p>
                        <p className="text-sm text-slate-500 mt-1 truncate max-w-xs mx-auto">{selectedCandidate.cvData}</p>
                      </div>
                      <a 
                        href={selectedCandidate.cvData} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-2xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                      >
                        Truy cập Link CV <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-600 leading-relaxed max-h-80 overflow-y-auto font-sans whitespace-pre-wrap shadow-inner">
                        {selectedCandidate.cvData || selectedCandidate.rawText || 'Không có nội dung hồ sơ chi tiết.'}
                      </div>
                      {/* If it looks like a filename but we don't have cvSource, it's an old candidate */}
                      {(!selectedCandidate.cvSource || selectedCandidate.cvSource === 'Text') && 
                       (selectedCandidate.cvData?.toLowerCase().endsWith('.pdf') || selectedCandidate.rawText?.toLowerCase().endsWith('.pdf')) && (
                        <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-3">
                          <AlertCircle className="w-5 h-5 text-amber-500" />
                          <p className="text-xs text-amber-700">
                            Ứng viên này được thêm từ phiên bản cũ. File CV gốc không còn khả dụng trong bộ nhớ đệm. Vui lòng quét lại CV mới để xem bản xem trước.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Current Status */}
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-2xl border border-blue-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                      <TrendingUp className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Trạng thái hiện tại</p>
                      <p className="text-sm font-bold text-blue-700">{STAGE_LABELS[selectedCandidate.stage]}</p>
                    </div>
                  </div>
                  <div className="px-4 py-2 bg-white rounded-xl text-xs font-bold text-slate-600 shadow-sm border border-blue-100">
                    ID: {selectedCandidate.id.split('-')[0]}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={handleCloseModal}
                  className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm text-slate-400">
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-sm font-bold text-slate-900 truncate max-w-[180px]">{value || 'N/A'}</p>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string | number; color: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-md flex items-center gap-4 hover:border-blue-300 transition-all cursor-default">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center shadow-sm`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}
