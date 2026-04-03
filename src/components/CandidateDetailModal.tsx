import React from 'react';
import { Candidate, Stage, COOApproval } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  XCircle, UserCircle, Building, FileText, ExternalLink, 
  Download, Clock, MapPin, Phone, Mail, Award, Target, 
  Globe, CheckCircle2, CheckCircle, Star, ClipboardCheck, ShieldCheck,
  Banknote, MessageSquare, Calendar
} from 'lucide-react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, 
  PolarRadiusAxis, ResponsiveContainer 
} from 'recharts';

interface CandidateDetailModalProps {
  candidate: Candidate | null;
  onClose: () => void;
  onUpdateStage?: (id: string, newStage: Stage) => void;
  onUpdateRejection?: (id: string, reason: string, notes?: string) => void;
  onUpdateInterviewSchedule?: (id: string, date: string, time: string) => void;
  onUpdateProposedLevel?: (id: string, level: string) => void;
  onCOOApprove?: (id: string, approval: COOApproval) => void;
}

export default function CandidateDetailModal({ candidate, onClose, onUpdateStage, onUpdateRejection, onUpdateInterviewSchedule, onUpdateProposedLevel, onCOOApprove }: CandidateDetailModalProps) {
  const [showCOOForm, setShowCOOForm] = React.useState(false);
  const [cooSalary, setCooSalary] = React.useState<number>(0);
  const [cooComment, setCooComment] = React.useState('');

  if (!candidate) return null;

  const handleApprove = () => {
    if (onUpdateStage) {
      onUpdateStage(candidate.id, 'Interview');
      onClose();
    }
  };

  const handleReject = () => {
    if (onUpdateStage) {
      onUpdateStage(candidate.id, 'Rejected');
      onClose();
    }
  };

  const handleCOOSubmit = () => {
    if (onCOOApprove && cooSalary > 0) {
      onCOOApprove(candidate.id, {
        approvedSalary: cooSalary,
        approvedAt: new Date().toISOString(),
        approver: 'COO Manager',
        comment: cooComment
      });
      setShowCOOForm(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
        >
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                <UserCircle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Hồ sơ chi tiết ứng viên</h3>
            </div>
            <button 
              onClick={onClose} 
              className="p-2 hover:bg-slate-100 rounded-full transition-colors"
            >
              <XCircle className="w-6 h-6 text-slate-400" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Profile & Stats */}
              <div className="lg:col-span-1 space-y-6">
                <div className="text-center space-y-4">
                  <div className="w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center text-white text-4xl font-bold mx-auto shadow-xl shadow-blue-200">
                    {candidate.fullName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-slate-900">{candidate.fullName}</h4>
                    <p className="text-slate-500 font-medium">{candidate.jobTitle || 'Nhân viên'} - {candidate.jobPosition}</p>
                    <div className="flex items-center justify-center gap-2 mt-2 text-slate-400 text-sm">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{candidate.location || 'Chưa xác định'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Điểm phù hợp</span>
                    <Target className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="flex items-end gap-2">
                    <span className={`text-4xl font-black ${
                      candidate.matchScore >= 80 ? 'text-green-600' : 
                      candidate.matchScore >= 50 ? 'text-amber-600' : 
                      'text-red-600'
                    }`}>
                      {candidate.matchScore}%
                    </span>
                    <span className="text-slate-400 text-sm mb-1 font-medium">/ 100%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${candidate.matchScore}%` }}
                      className={`h-full rounded-full ${
                        candidate.matchScore >= 80 ? 'bg-green-500' : 
                        candidate.matchScore >= 50 ? 'bg-amber-500' : 
                        'bg-red-500'
                      }`}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <ContactItem icon={<Mail className="w-4 h-4" />} label="Email" value={candidate.email} />
                  <ContactItem icon={<Phone className="w-4 h-4" />} label="Điện thoại" value={candidate.phone} />
                  <ContactItem icon={<Building className="w-4 h-4" />} label="Phòng ban" value={candidate.department || 'N/A'} />
                  <ContactItem icon={<Clock className="w-4 h-4" />} label="Kinh nghiệm" value={`${candidate.yearsOfExperience} năm`} />
                </div>

                {onUpdateProposedLevel && ['Screening', 'Interview', 'Offer', 'Contract', 'Hired'].includes(candidate.stage) && (
                  <div className={`rounded-2xl p-5 border space-y-3 ${
                    ['Offer', 'Contract', 'Hired'].includes(candidate.stage) 
                      ? 'bg-green-50 border-green-100' 
                      : 'bg-blue-50 border-blue-100'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold uppercase tracking-wider ${
                        ['Offer', 'Contract', 'Hired'].includes(candidate.stage) ? 'text-green-600' : 'text-blue-600'
                      }`}>
                        {['Offer', 'Contract', 'Hired'].includes(candidate.stage) ? 'Level chính thức' : 'Đề xuất Level'}
                      </span>
                      <Award className={`w-4 h-4 ${
                        ['Offer', 'Contract', 'Hired'].includes(candidate.stage) ? 'text-green-500' : 'text-blue-500'
                      }`} />
                    </div>
                    <select
                      value={candidate.proposedLevel || ''}
                      onChange={(e) => onUpdateProposedLevel(candidate.id, e.target.value)}
                      className={`w-full bg-white border rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 focus:ring-2 transition-all ${
                        ['Offer', 'Contract', 'Hired'].includes(candidate.stage) 
                          ? 'border-green-200 focus:ring-green-500 focus:border-green-500' 
                          : 'border-blue-200 focus:ring-blue-500 focus:border-blue-500'
                      }`}
                    >
                      <option value="">Chọn Level</option>
                      <option value="Level 1">Level 1</option>
                      <option value="Level 2">Level 2</option>
                      <option value="Level 3">Level 3</option>
                      <option value="Level 4">Level 4</option>
                      <option value="Level 5">Level 5</option>
                    </select>
                    <p className={`text-[10px] italic ${
                      ['Offer', 'Contract', 'Hired'].includes(candidate.stage) ? 'text-green-500' : 'text-blue-500'
                    }`}>
                      {['Offer', 'Contract', 'Hired'].includes(candidate.stage) 
                        ? 'Level này đã được xác định chính thức cho ứng viên.' 
                        : 'Level này có thể được điều chỉnh trong các bước tiếp theo.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column: Details & CV */}
              <div className="lg:col-span-2 space-y-8">
                {/* Recruitment Progress */}
                <div className="space-y-4">
                  <h5 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-500" />
                    Tiến trình ứng tuyển
                  </h5>
                  <div className="relative flex items-center justify-between px-4">
                    <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-0.5 bg-slate-100 -z-10" />
                    <ProgressStep 
                      label="Applied" 
                      active={['Applied', 'Screening', 'Interview', 'Offer', 'Contract', 'Hired'].includes(candidate.stage)} 
                      current={candidate.stage === 'Applied'}
                    />
                    <ProgressStep 
                      label="Screening" 
                      active={['Screening', 'Interview', 'Offer', 'Contract', 'Hired'].includes(candidate.stage)} 
                      current={candidate.stage === 'Screening'}
                    />
                    <ProgressStep 
                      label="Interview" 
                      active={['Interview', 'Offer', 'Contract', 'Hired'].includes(candidate.stage)} 
                      current={candidate.stage === 'Interview'}
                    />
                    <ProgressStep 
                      label="Đề nghị" 
                      active={['Offer', 'Contract', 'Hired'].includes(candidate.stage)} 
                      current={candidate.stage === 'Offer'}
                    />
                    <ProgressStep 
                      label="Offer" 
                      active={['Contract', 'Hired'].includes(candidate.stage)} 
                      current={candidate.stage === 'Contract'}
                    />
                    <ProgressStep 
                      label="Hired" 
                      active={['Hired'].includes(candidate.stage)} 
                      current={candidate.stage === 'Hired'}
                    />
                    {candidate.stage === 'Rejected' && (
                      <ProgressStep 
                        label="Rejected" 
                        active={true} 
                        current={true}
                        isRejected={true}
                      />
                    )}
                  </div>
                </div>

                {/* AI Evaluation */}
                <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Award className="w-12 h-12 text-blue-600" />
                  </div>
                  <p className="text-xs font-bold text-blue-600 uppercase mb-3 tracking-widest flex items-center gap-2">
                    <Target className="w-3 h-3" />
                    Đánh giá từ AI
                  </p>
                  <p className="text-slate-700 leading-relaxed font-medium italic">
                    "{candidate.evaluation || 'Chưa có đánh giá chi tiết cho ứng viên này.'}"
                  </p>
                </div>

                {/* Interview Evaluation Display */}
                {candidate.interviewEvaluation && (
                  <div className="space-y-8">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                      <ClipboardCheck className="w-5 h-5 text-amber-500" />
                      <h5 className="text-sm font-bold text-slate-900">Kết quả đánh giá phỏng vấn</h5>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Job Competencies Radar */}
                      <div className="space-y-4">
                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest text-center">Năng lực công việc</p>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                              { subject: 'Tỉ mỉ', A: candidate.interviewEvaluation.jobCompetencies.attentionToDetail, fullMark: 5 },
                              { subject: 'Giải quyết vđ', A: candidate.interviewEvaluation.jobCompetencies.problemSolving, fullMark: 5 },
                              { subject: 'Giao tiếp', A: candidate.interviewEvaluation.jobCompetencies.communication, fullMark: 5 },
                              { subject: 'Quản lý tg', A: candidate.interviewEvaluation.jobCompetencies.timeManagement, fullMark: 5 },
                              { subject: 'Công nghệ', A: candidate.interviewEvaluation.jobCompetencies.technicalLiteracy, fullMark: 5 },
                            ]}>
                              <PolarGrid stroke="#e2e8f0" />
                              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} />
                              <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
                              <Radar
                                name="Năng lực"
                                dataKey="A"
                                stroke="#3b82f6"
                                fill="#3b82f6"
                                fillOpacity={0.5}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Culture Competencies Radar */}
                      <div className="space-y-4">
                        <p className="text-[10px] font-bold text-purple-600 uppercase tracking-widest text-center">Văn hóa - Thái độ</p>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                              { subject: 'Phối hợp', A: candidate.interviewEvaluation.cultureCompetencies.collaboration, fullMark: 5 },
                              { subject: 'Tận tâm', A: candidate.interviewEvaluation.cultureCompetencies.ownership, fullMark: 5 },
                              { subject: 'Cầu tiến', A: candidate.interviewEvaluation.cultureCompetencies.growthMindset, fullMark: 5 },
                              { subject: 'Kỷ luật', A: candidate.interviewEvaluation.cultureCompetencies.discipline, fullMark: 5 },
                              { subject: 'Gắn kết', A: candidate.interviewEvaluation.cultureCompetencies.commitment, fullMark: 5 },
                            ]}>
                              <PolarGrid stroke="#e2e8f0" />
                              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} />
                              <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
                              <Radar
                                name="Văn hóa"
                                dataKey="A"
                                stroke="#a855f7"
                                fill="#a855f7"
                                fillOpacity={0.5}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {candidate.interviewEvaluation.overallComment && (
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                        <p className="text-xs font-bold text-slate-400 uppercase mb-2">Nhận xét từ người phỏng vấn</p>
                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                          {candidate.interviewEvaluation.overallComment}
                        </p>
                        <div className="mt-3 pt-3 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400 font-medium">
                          <div className="flex flex-col gap-1">
                            <span>Người PV: {candidate.interviewEvaluation.interviewer || 'N/A'}</span>
                            {candidate.interviewEvaluation.proposedSalary && (
                              <span className="text-amber-600 font-bold">Đề xuất lương: {candidate.interviewEvaluation.proposedSalary.toLocaleString('en-US')} VNĐ</span>
                            )}
                          </div>
                          <span>Ngày: {candidate.interviewEvaluation.interviewDate || 'N/A'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* COO Approval Display */}
                {candidate.cooApproval && (
                  <div className="bg-green-50/50 rounded-2xl p-6 border border-green-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-green-600" />
                        <h5 className="text-sm font-bold text-slate-900">Giám đốc Vận hành đã duyệt</h5>
                      </div>
                      <span className="text-[10px] font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full uppercase tracking-wider">Đã duyệt</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-white rounded-xl border border-green-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Lương duyệt cuối</p>
                        <p className="text-lg font-black text-green-600">{candidate.cooApproval.approvedSalary.toLocaleString('en-US')} VNĐ</p>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-green-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Ngày duyệt</p>
                        <p className="text-sm font-bold text-slate-900">{new Date(candidate.cooApproval.approvedAt).toLocaleDateString('vi-VN')}</p>
                      </div>
                    </div>
                    {candidate.cooApproval.comment && (
                      <div className="text-sm text-slate-600 italic">
                        "{candidate.cooApproval.comment}"
                      </div>
                    )}
                  </div>
                )}

                {/* COO Approval Form (Only for Offer stage and if not approved) */}
                {candidate.stage === 'Offer' && !candidate.cooApproval && onCOOApprove && (
                  <div className="bg-amber-50/50 rounded-2xl p-6 border border-amber-100 space-y-4">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-amber-600" />
                      <h5 className="text-sm font-bold text-slate-900">Duyệt ứng viên (Giám đốc Vận hành)</h5>
                    </div>
                    
                    {!showCOOForm ? (
                      <button 
                        onClick={() => {
                          setShowCOOForm(true);
                          setCooSalary(candidate.interviewEvaluation?.proposedSalary || 0);
                        }}
                        className="w-full py-3 bg-amber-600 text-white rounded-xl text-sm font-bold hover:bg-amber-700 transition-all shadow-lg shadow-amber-200 flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Tiến hành Duyệt Tuyển dụng
                      </button>
                    ) : (
                      <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                              <Banknote className="w-3 h-3" /> Lương duyệt cuối cùng
                            </label>
                            <input 
                              type="text"
                              value={cooSalary ? cooSalary.toLocaleString('en-US') : ''}
                              onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '');
                                setCooSalary(parseInt(val) || 0);
                              }}
                              className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                              placeholder="Nhập mức lương..."
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" /> Ghi chú duyệt
                            </label>
                            <input 
                              type="text"
                              value={cooComment}
                              onChange={(e) => setCooComment(e.target.value)}
                              className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                              placeholder="Nhập ghi chú..."
                            />
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setShowCOOForm(false)}
                            className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all"
                          >
                            Hủy
                          </button>
                          <button 
                            onClick={handleCOOSubmit}
                            disabled={cooSalary <= 0}
                            className="flex-[2] py-2 bg-green-600 text-white rounded-xl text-sm font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-200 disabled:opacity-50 disabled:shadow-none"
                          >
                            Xác nhận Duyệt & Chốt lương
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Offer Actions (Candidate accepts/rejects) */}
                {candidate.stage === 'Contract' && (
                  <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100 space-y-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-blue-600" />
                      <h5 className="text-sm font-bold text-slate-900">Phản hồi Offer từ ứng viên</h5>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => onUpdateStage(candidate.id, 'Hired')}
                        className="flex-1 py-3 bg-green-600 text-white rounded-xl text-sm font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-200 flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Ứng viên nhận việc
                      </button>
                      <button 
                        onClick={() => onUpdateStage(candidate.id, 'Rejected')}
                        className="flex-1 py-3 bg-white border border-red-200 text-red-600 rounded-xl text-sm font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Ứng viên từ chối
                      </button>
                    </div>
                  </div>
                )}

                {/* Interview Schedule (Only for Screening stage) */}
                {candidate.stage === 'Screening' && (
                  <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100 space-y-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <h5 className="text-sm font-bold text-slate-900">Đề xuất lịch phỏng vấn</h5>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ngày đề xuất</label>
                        <input 
                          type="date"
                          value={candidate.proposedInterviewDate || ''}
                          onChange={(e) => onUpdateInterviewSchedule?.(candidate.id, e.target.value, candidate.proposedInterviewTime || '')}
                          className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Giờ đề xuất</label>
                        <input 
                          type="time"
                          value={candidate.proposedInterviewTime || ''}
                          onChange={(e) => onUpdateInterviewSchedule?.(candidate.id, candidate.proposedInterviewDate || '', e.target.value)}
                          className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Rejection Reason Display/Edit */}
                {candidate.stage === 'Rejected' && (
                  <div className="space-y-4">
                    <div className="bg-red-50/50 rounded-2xl p-6 border border-red-100 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <XCircle className="w-5 h-5 text-red-600" />
                          <h5 className="text-sm font-bold text-slate-900">Thông tin loại ứng viên</h5>
                        </div>
                        <div className="flex gap-2">
                          {['Applied', 'Screening', 'Interview', 'Offer', 'Contract'].map((s) => (
                            <button
                              key={s}
                              onClick={() => {
                                if (onUpdateStage) {
                                  onUpdateStage(candidate.id, s as Stage);
                                  onClose();
                                }
                              }}
                              className="px-2 py-1 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all"
                            >
                              Khôi phục về {s === 'Applied' ? 'Ứng tuyển' : s === 'Screening' ? 'Sàng lọc' : s === 'Interview' ? 'Phỏng vấn' : s === 'Offer' ? 'Đề nghị' : 'Offer'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lý do loại</label>
                          <select 
                            value={candidate.rejectionReason || ''}
                            onChange={(e) => onUpdateRejection?.(candidate.id, e.target.value)}
                            className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20"
                          >
                            <option value="">-- Chọn lý do --</option>
                            <option value="CV không đạt yêu cầu">CV không đạt yêu cầu</option>
                            <option value="Phỏng vấn không đạt yêu cầu">Phỏng vấn không đạt yêu cầu</option>
                            <option value="Không đạt được mức lương mong muốn">Không đạt được mức lương mong muốn</option>
                            <option value="Khác">Khác</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ghi chú thêm</label>
                          <textarea 
                            value={candidate.rejectionNotes || ''}
                            onChange={(e) => onUpdateRejection?.(candidate.id, candidate.rejectionReason || 'Khác', e.target.value)}
                            className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 min-h-[80px]"
                            placeholder="Nhập ghi chú chi tiết..."
                          />
                        </div>
                      </div>
                    </div>

                    {candidate.rejectionHistory && candidate.rejectionHistory.length > 0 && (
                      <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 space-y-4">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-slate-400" />
                          <h5 className="text-sm font-bold text-slate-900">Lịch sử loại ứng viên</h5>
                        </div>
                        <div className="space-y-3">
                          {candidate.rejectionHistory.map((record, idx) => (
                            <div key={idx} className="p-3 bg-white rounded-xl border border-slate-100 text-xs space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-red-600">{record.reason}</span>
                                <span className="text-slate-400">{new Date(record.rejectedAt).toLocaleString('vi-VN')}</span>
                              </div>
                              <p className="text-slate-600 italic">"{record.notes || 'Không có ghi chú'}"</p>
                              <div className="text-[10px] text-slate-400 font-medium">
                                Loại tại bước: <span className="text-slate-600">{record.stageAtRejection}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* CV Viewer Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-500" />
                      Hồ sơ CV chi tiết
                    </h5>
                    {candidate.cvSource === 'URL' && (
                      <a 
                        href={candidate.cvData} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                      >
                        Mở link gốc <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
                    {candidate.cvSource === 'File' ? (
                      <div className="p-12 text-center space-y-4">
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-sm border border-slate-100">
                          <FileText className="w-8 h-8 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{candidate.cvFileName || 'CV_Candidate.pdf'}</p>
                          <p className="text-xs text-slate-400 mt-1">Định dạng PDF - Đã được AI phân tích</p>
                        </div>
                        <button 
                          onClick={() => {
                            if (!candidate.cvData) return;
                            try {
                              const byteCharacters = atob(candidate.cvData);
                              const byteNumbers = new Array(byteCharacters.length);
                              for (let i = 0; i < byteCharacters.length; i++) {
                                byteNumbers[i] = byteCharacters.charCodeAt(i);
                              }
                              const byteArray = new Uint8Array(byteNumbers);
                              const blob = new Blob([byteArray], { type: 'application/pdf' });
                              const fileURL = URL.createObjectURL(blob);
                              window.open(fileURL, '_blank');
                            } catch (e) {
                              console.error("Error opening PDF:", e);
                            }
                          }}
                          className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Xem CV chi tiết
                        </button>
                      </div>
                    ) : candidate.cvSource === 'URL' ? (
                      <div className="p-12 text-center space-y-4">
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-sm border border-slate-100">
                          <Globe className="w-8 h-8 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">Hồ sơ trực tuyến</p>
                          <p className="text-xs text-slate-400 mt-1 truncate max-w-xs mx-auto">{candidate.cvData}</p>
                        </div>
                        <a 
                          href={candidate.cvData}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Xem hồ sơ trực tuyến
                        </a>
                      </div>
                    ) : (
                      <div className="p-6 max-h-64 overflow-y-auto bg-white m-4 rounded-xl border border-slate-100">
                        <p className="text-xs font-mono text-slate-600 whitespace-pre-wrap leading-relaxed">
                          {candidate.cvData || candidate.rawText || 'Không có dữ liệu văn bản.'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
            <button 
              onClick={onClose}
              className="px-6 py-2 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
            >
              Đóng
            </button>
            {onUpdateStage && (candidate.stage === 'Applied' || candidate.stage === 'Screening' || candidate.stage === 'Interview') && (
              <>
                <button 
                  onClick={handleReject}
                  className="px-6 py-2 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors"
                >
                  Từ chối ứng viên
                </button>
                {candidate.stage !== 'Interview' && (
                  <button 
                    onClick={handleApprove}
                    className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                  >
                    Duyệt phỏng vấn
                  </button>
                )}
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function ContactItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
      <div className="w-8 h-8 bg-white border border-slate-100 rounded-lg flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors">
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1">{label}</p>
        <p className="text-sm font-bold text-slate-900 leading-none">{value}</p>
      </div>
    </div>
  );
}

function ProgressStep({ label, active, current, isRejected }: { label: string; active: boolean; current: boolean; isRejected?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 relative z-10">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
        isRejected ? 'bg-red-500 border-red-500 text-white' :
        current ? 'bg-blue-600 border-blue-600 text-white scale-110 shadow-lg shadow-blue-200' :
        active ? 'bg-green-500 border-green-500 text-white' :
        'bg-white border-slate-200 text-slate-300'
      }`}>
        {isRejected ? <XCircle className="w-4 h-4" /> : 
         active && !current ? <CheckCircle2 className="w-4 h-4" /> : 
         <div className="w-1.5 h-1.5 rounded-full bg-current" />}
      </div>
      <span className={`text-[10px] font-bold uppercase tracking-wider ${
        isRejected ? 'text-red-500' :
        current ? 'text-blue-600' :
        active ? 'text-green-600' :
        'text-slate-400'
      }`}>
        {isRejected ? 'Rejected' : label}
      </span>
    </div>
  );
}
