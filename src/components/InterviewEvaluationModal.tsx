import React, { useState, useEffect } from 'react';
import { Candidate, InterviewEvaluation } from '../types';
import { X, Star, Save, ClipboardCheck, User, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, 
  PolarRadiusAxis, ResponsiveContainer 
} from 'recharts';

interface InterviewEvaluationModalProps {
  candidate: Candidate | null;
  onClose: () => void;
  onSave: (id: string, evaluation: InterviewEvaluation) => void;
}

const INITIAL_EVALUATION: InterviewEvaluation = {
  jobCompetencies: {
    attentionToDetail: 0,
    problemSolving: 0,
    communication: 0,
    timeManagement: 0,
    technicalLiteracy: 0,
  },
  cultureCompetencies: {
    collaboration: 0,
    ownership: 0,
    growthMindset: 0,
    discipline: 0,
    commitment: 0,
  },
  overallComment: '',
  interviewer: '',
  interviewDate: new Date().toISOString().split('T')[0],
  proposedSalary: 0,
  recommendation: undefined,
};

const JOB_CRITERIA = [
  { id: 'attentionToDetail', name: 'Sự tỉ mỉ và Chỉn chu', description: 'Khả năng kiểm soát sai sót trong bản vẽ, con số hoặc văn bản hành chính.' },
  { id: 'problemSolving', name: 'Tư duy giải quyết vấn đề', description: 'Khả năng chủ động đưa ra giải pháp thay vì chỉ nêu ra khó khăn.' },
  { id: 'communication', name: 'Kỹ năng Giao tiếp và Truyền tải', description: 'Khả năng diễn đạt ý tưởng mạch lạc để đồng nghiệp và khách hàng hiểu đúng.' },
  { id: 'timeManagement', name: 'Quản lý thời gian và Áp lực', description: 'Khả năng ưu tiên công việc để đảm bảo tiến độ trong môi trường áp lực.' },
  { id: 'technicalLiteracy', name: 'Năng lực sử dụng Công cụ/Công nghệ', description: 'Khả năng làm chủ các phần mềm chuyên ngành (BIM, CAD, Revit...) hoặc công cụ văn phòng.' },
];

const CULTURE_CRITERIA = [
  { id: 'collaboration', name: 'Khả năng phối hợp', description: 'Sẵn sàng chia sẻ thông tin, hỗ trợ đồng nghiệp chéo bộ phận vì mục tiêu chung.' },
  { id: 'ownership', name: 'Sự Tận tâm và Trách nhiệm', description: 'Coi sản phẩm của công ty như sản phẩm của chính mình, hướng tới kết quả hoàn hảo.' },
  { id: 'growthMindset', name: 'Thái độ cầu tiến và Tự học', description: 'Tinh thần chủ động cập nhật xu hướng mới, công nghệ mới và không ngại thay đổi.' },
  { id: 'discipline', name: 'Tính kỷ luật và Sự chuyên nghiệp', description: 'Tuân thủ quy trình làm việc, giờ giấc và các chuẩn mực đạo đức nghề nghiệp.' },
  { id: 'commitment', name: 'Sự gắn kết và Định hướng dài hạn', description: 'Sự tương đồng giữa mục tiêu cá nhân và lộ trình phát triển của công ty.' },
];

export default function InterviewEvaluationModal({ candidate, onClose, onSave }: InterviewEvaluationModalProps) {
  const [evaluation, setEvaluation] = useState<InterviewEvaluation>(INITIAL_EVALUATION);

  useEffect(() => {
    if (candidate?.interviewEvaluation) {
      setEvaluation(candidate.interviewEvaluation);
    } else {
      setEvaluation({
        ...INITIAL_EVALUATION,
        interviewDate: new Date().toISOString().split('T')[0]
      });
    }
  }, [candidate]);

  if (!candidate) return null;

  const handleScoreChange = (group: 'jobCompetencies' | 'cultureCompetencies', criterionId: string, score: number) => {
    setEvaluation(prev => ({
      ...prev,
      [group]: {
        ...prev[group],
        [criterionId]: score
      }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(candidate.id, evaluation);
    onClose();
  };

  const RatingStars = ({ group, criterionId, currentScore }: { group: 'jobCompetencies' | 'cultureCompetencies', criterionId: string, currentScore: number }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => handleScoreChange(group, criterionId, star)}
          className={`p-1 transition-all ${star <= currentScore ? 'text-amber-500 scale-110' : 'text-slate-200 hover:text-amber-200'}`}
        >
          <Star className={`w-6 h-6 ${star <= currentScore ? 'fill-current' : ''}`} />
        </button>
      ))}
    </div>
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Đánh giá Phỏng vấn</h3>
                <p className="text-sm text-slate-500">Ứng viên: <span className="font-semibold text-slate-700">{candidate.fullName}</span></p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
            {/* Left: Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-10 border-r border-slate-100">
              {/* Interview Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <User className="w-3 h-3" /> Người phỏng vấn
                  </label>
                  <input
                    type="text"
                    value={evaluation.interviewer}
                    onChange={(e) => setEvaluation(prev => ({ ...prev, interviewer: e.target.value }))}
                    placeholder="Nhập tên người phỏng vấn..."
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <Calendar className="w-3 h-3" /> Ngày phỏng vấn
                  </label>
                  <input
                    type="date"
                    value={evaluation.interviewDate}
                    onChange={(e) => setEvaluation(prev => ({ ...prev, interviewDate: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* Job Competencies */}
              <section className="space-y-6">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <h4 className="text-lg font-bold text-slate-800">Năng lực công việc</h4>
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full uppercase">Chuyên môn</span>
                </div>
                <div className="grid gap-6">
                  {JOB_CRITERIA.map((criterion) => (
                    <div key={criterion.id} className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                      <div className="max-w-md">
                        <p className="font-bold text-slate-900 text-sm">{criterion.name}</p>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{criterion.description}</p>
                      </div>
                      <RatingStars 
                        group="jobCompetencies" 
                        criterionId={criterion.id} 
                        currentScore={(evaluation.jobCompetencies as any)[criterion.id]} 
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Culture Competencies */}
              <section className="space-y-6">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <h4 className="text-lg font-bold text-slate-800">Năng lực văn hóa - thái độ</h4>
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-bold rounded-full uppercase">Văn hóa</span>
                </div>
                <div className="grid gap-6">
                  {CULTURE_CRITERIA.map((criterion) => (
                    <div key={criterion.id} className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                      <div className="max-w-md">
                        <p className="font-bold text-slate-900 text-sm">{criterion.name}</p>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{criterion.description}</p>
                      </div>
                      <RatingStars 
                        group="cultureCompetencies" 
                        criterionId={criterion.id} 
                        currentScore={(evaluation.cultureCompetencies as any)[criterion.id]} 
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Overall Comment */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-slate-800">Nhận xét chung</label>
                <textarea
                  value={evaluation.overallComment}
                  onChange={(e) => setEvaluation(prev => ({ ...prev, overallComment: e.target.value }))}
                  rows={4}
                  placeholder="Nhập nhận xét chi tiết về ứng viên sau buổi phỏng vấn..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
                />
              </div>

              {/* Interviewer Recommendation */}
              <section className="space-y-6 bg-amber-50/30 p-6 rounded-2xl border border-amber-100">
                <div className="flex items-center gap-2 pb-2 border-b border-amber-100">
                  <h4 className="text-lg font-bold text-slate-800">Đề xuất của Người phỏng vấn</h4>
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-full uppercase">Quan trọng</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Đề xuất mức lương (VNĐ)</label>
                    <input
                      type="text"
                      value={evaluation.proposedSalary ? evaluation.proposedSalary.toLocaleString('en-US') : ''}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        setEvaluation(prev => ({ ...prev, proposedSalary: parseInt(val) || 0 }));
                      }}
                      placeholder="Ví dụ: 15,000,000"
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quyết định đề xuất</label>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setEvaluation(prev => ({ ...prev, recommendation: 'Hire' }))}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all border ${
                          evaluation.recommendation === 'Hire' 
                            ? 'bg-green-600 border-green-600 text-white shadow-lg shadow-green-200' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-green-200'
                        }`}
                      >
                        Tuyển dụng
                      </button>
                      <button
                        type="button"
                        onClick={() => setEvaluation(prev => ({ ...prev, recommendation: 'Reject' }))}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all border ${
                          evaluation.recommendation === 'Reject' 
                            ? 'bg-red-600 border-red-600 text-white shadow-lg shadow-red-200' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-red-200'
                        }`}
                      >
                        Từ chối
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Footer */}
              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-8 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Lưu đánh giá
                </button>
              </div>
            </form>

            {/* Right: Radar Charts Preview */}
            <div className="hidden lg:flex w-80 bg-slate-50/50 p-6 flex-col gap-8 overflow-y-auto">
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Xem trước năng lực</p>
                
                <div className="space-y-8">
                  {/* Job Radar */}
                  <div className="space-y-2">
                    <p className="text-[9px] font-bold text-blue-600 uppercase tracking-tighter text-center">Chuyên môn</p>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={[
                          { subject: 'Tỉ mỉ', A: evaluation.jobCompetencies.attentionToDetail, fullMark: 5 },
                          { subject: 'Giải quyết', A: evaluation.jobCompetencies.problemSolving, fullMark: 5 },
                          { subject: 'Giao tiếp', A: evaluation.jobCompetencies.communication, fullMark: 5 },
                          { subject: 'Quản lý', A: evaluation.jobCompetencies.timeManagement, fullMark: 5 },
                          { subject: 'Công nghệ', A: evaluation.jobCompetencies.technicalLiteracy, fullMark: 5 },
                        ]}>
                          <PolarGrid stroke="#e2e8f0" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 8, fontWeight: 600 }} />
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

                  {/* Culture Radar */}
                  <div className="space-y-2">
                    <p className="text-[9px] font-bold text-purple-600 uppercase tracking-tighter text-center">Văn hóa</p>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={[
                          { subject: 'Phối hợp', A: evaluation.cultureCompetencies.collaboration, fullMark: 5 },
                          { subject: 'Tận tâm', A: evaluation.cultureCompetencies.ownership, fullMark: 5 },
                          { subject: 'Cầu tiến', A: evaluation.cultureCompetencies.growthMindset, fullMark: 5 },
                          { subject: 'Kỷ luật', A: evaluation.cultureCompetencies.discipline, fullMark: 5 },
                          { subject: 'Gắn kết', A: evaluation.cultureCompetencies.commitment, fullMark: 5 },
                        ]}>
                          <PolarGrid stroke="#e2e8f0" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 8, fontWeight: 600 }} />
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
              </div>

              <div className="mt-auto p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Điểm trung bình</p>
                <div className="flex items-end gap-1">
                  {(() => {
                    const jobScores = Object.values(evaluation.jobCompetencies) as number[];
                    const cultureScores = Object.values(evaluation.cultureCompetencies) as number[];
                    const allScores = [...jobScores, ...cultureScores];
                    const avg = allScores.reduce((a, b) => a + b, 0) / allScores.length;
                    return (
                      <>
                        <span className="text-3xl font-black text-slate-900">{avg.toFixed(1)}</span>
                        <span className="text-slate-400 text-xs mb-1 font-bold">/ 5.0</span>
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
