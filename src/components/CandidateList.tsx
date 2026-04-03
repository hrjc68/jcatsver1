import React, { useState, useMemo } from 'react';
import { Candidate, Stage, InterviewEvaluation, COOApproval } from '../types';
import { Search, Filter, CheckCircle2, CheckCircle, XCircle, Eye, UserCircle, Building, Briefcase, FileText, ExternalLink, Download, ChevronRight, Clock, MapPin, Phone, Mail, Award, Target, Edit2, ClipboardCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import CandidateDetailModal from './CandidateDetailModal';
import EditCandidateModal from './EditCandidateModal';
import InterviewEvaluationModal from './InterviewEvaluationModal';

interface CandidateListProps {
  candidates: Candidate[];
  onUpdateStage: (id: string, newStage: Stage) => void;
  onUpdateRejection: (id: string, reason: string, notes?: string) => void;
  onUpdateInterviewSchedule: (id: string, date: string, time: string) => void;
  onUpdateProposedLevel: (id: string, level: string) => void;
  onUpdateCandidate: (candidate: Candidate) => void;
  onSaveEvaluation: (id: string, evaluation: InterviewEvaluation) => void;
  onCOOApprove: (id: string, approval: COOApproval) => void;
}

const STAGE_LABELS: Record<Stage, string> = {
  Applied: 'Ứng tuyển',
  Screening: 'Sàng lọc',
  Interview: 'Phỏng vấn',
  Offer: 'Đề nghị',
  Contract: 'Offer',
  Hired: 'Đã tuyển',
  Rejected: 'Bị loại'
};

export default function CandidateList({ candidates, onUpdateStage, onUpdateRejection, onUpdateInterviewSchedule, onUpdateProposedLevel, onUpdateCandidate, onSaveEvaluation, onCOOApprove }: CandidateListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [positionFilter, setPositionFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [evaluatingCandidate, setEvaluatingCandidate] = useState<Candidate | null>(null);

  const selectedCandidate = useMemo(() => 
    candidates.find(c => c.id === selectedCandidateId) || null,
    [candidates, selectedCandidateId]
  );

  // Get unique positions, departments and locations for filters
  const positions = useMemo(() => 
    Array.from(new Set(candidates.map(c => c.jobPosition))).filter(Boolean).sort(),
    [candidates]
  );
  
  const departments = useMemo(() => 
    Array.from(new Set(candidates.map(c => c.department))).filter(Boolean).sort(),
    [candidates]
  );

  const locations = useMemo(() => 
    Array.from(new Set(candidates.map(c => c.location))).filter(Boolean).sort(),
    [candidates]
  );

  const filteredCandidates = useMemo(() => {
    return candidates.filter(c => {
      const matchesSearch = c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPosition = !positionFilter || c.jobPosition === positionFilter;
      const matchesDepartment = !departmentFilter || c.department === departmentFilter;
      const matchesLocation = !locationFilter || c.location === locationFilter;
      return matchesSearch && matchesPosition && matchesDepartment && matchesLocation;
    });
  }, [candidates, searchTerm, positionFilter, departmentFilter, locationFilter]);

  const handleApprove = (id: string) => {
    onUpdateStage(id, 'Interview');
  };

  const handleReject = (id: string) => {
    onUpdateStage(id, 'Rejected');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Danh sách ứng viên</h2>
          <p className="text-slate-500 text-sm">Quản lý và phê duyệt hồ sơ ứng viên tập trung.</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo tên hoặc email..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            value={positionFilter}
            onChange={(e) => setPositionFilter(e.target.value)}
          >
            <option value="">Tất cả vị trí</option>
            {positions.map(pos => (
              <option key={pos} value={pos}>{pos}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Building className="w-4 h-4 text-slate-400" />
          <select
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option value="">Tất cả phòng ban</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-slate-400" />
          <select
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
          >
            <option value="">Tất cả khu vực</option>
            {locations.map(loc => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Ứng viên</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Vị trí & Chức vụ</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Khu vực</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Phòng ban</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Match</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Điểm PV</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Trưởng phòng Duyệt</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Trưởng phòng Từ chối</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Trạng thái</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredCandidates.map(candidate => (
                <tr key={candidate.id} className="group hover:bg-slate-50/50 transition-all">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold text-sm">
                        {candidate.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{candidate.fullName}</p>
                        <p className="text-xs text-slate-400">{candidate.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <p className="text-sm text-slate-700 font-medium">{candidate.jobPosition}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{candidate.jobTitle || 'Nhân viên'}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {candidate.location ? (
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        candidate.location === 'Hà Nội' ? 'bg-blue-100 text-blue-700' : 
                        candidate.location === 'TP. HCM' ? 'bg-red-100 text-red-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {candidate.location}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 italic">N/A</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {candidate.department || 'Chưa xác định'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        candidate.matchScore > 70 ? 'bg-green-100 text-green-700' : 
                        candidate.matchScore >= 50 ? 'bg-amber-100 text-amber-700' : 
                        'bg-red-100 text-red-700'
                      }`}>
                        {candidate.matchScore}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      {candidate.interviewEvaluation ? (
                        <div className="flex flex-col items-center">
                          {(() => {
                            const jobScores = Object.values(candidate.interviewEvaluation.jobCompetencies) as number[];
                            const cultureScores = Object.values(candidate.interviewEvaluation.cultureCompetencies) as number[];
                            const avg = [...jobScores, ...cultureScores].reduce((a, b) => a + b, 0) / (jobScores.length + cultureScores.length);
                            return (
                              <div className="flex flex-col items-center gap-1">
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                  avg >= 4 ? 'bg-blue-100 text-blue-700' : 
                                  avg >= 3 ? 'bg-amber-100 text-amber-700' : 
                                  'bg-slate-100 text-slate-600'
                                }`}>
                                  {avg.toFixed(1)}/5
                                </span>
                                {candidate.interviewEvaluation.recommendation && (
                                  <span className={`text-[8px] font-bold uppercase px-1 rounded ${
                                    candidate.interviewEvaluation.recommendation === 'Hire' ? 'text-green-600' : 'text-red-600'
                                  }`}>
                                    {candidate.interviewEvaluation.recommendation === 'Hire' ? 'Đề xuất Tuyển' : 'Đề xuất Loại'}
                                  </span>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-300 italic">Chưa đánh giá</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      {(candidate.stage === 'Applied' || candidate.stage === 'Screening' || candidate.stage === 'Interview') && (
                        <button
                          onClick={() => handleApprove(candidate.id)}
                          disabled={candidate.stage === 'Interview'}
                          className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                            candidate.stage === 'Interview'
                              ? 'bg-green-500 border-green-500 text-white'
                              : 'border-slate-200 hover:border-green-500 text-transparent hover:text-green-500'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      {(candidate.stage === 'Applied' || candidate.stage === 'Screening' || candidate.stage === 'Interview' || candidate.stage === 'Rejected') && (
                        <button
                          onClick={() => handleReject(candidate.id)}
                          disabled={candidate.stage === 'Rejected'}
                          className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                            candidate.stage === 'Rejected'
                              ? 'bg-red-500 border-red-500 text-white'
                              : 'border-slate-200 hover:border-red-500 text-transparent hover:text-red-500'
                          }`}
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase w-fit ${
                        candidate.stage === 'Hired' ? 'bg-green-100 text-green-700' : 
                        candidate.stage === 'Rejected' ? 'bg-red-100 text-red-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {STAGE_LABELS[candidate.stage]}
                      </span>
                      {candidate.stage === 'Screening' && (
                        <div className="flex gap-1 mt-1">
                          <input 
                            type="date"
                            value={candidate.proposedInterviewDate || ''}
                            onChange={(e) => onUpdateInterviewSchedule(candidate.id, e.target.value, candidate.proposedInterviewTime || '')}
                            className="px-1 py-0.5 bg-blue-50 border border-blue-100 rounded text-[8px] focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                          />
                          <input 
                            type="time"
                            value={candidate.proposedInterviewTime || ''}
                            onChange={(e) => onUpdateInterviewSchedule(candidate.id, candidate.proposedInterviewDate || '', e.target.value)}
                            className="px-1 py-0.5 bg-blue-50 border border-blue-100 rounded text-[8px] focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                          />
                        </div>
                      )}
                      {candidate.stage === 'Rejected' && (
                        <select 
                          value={candidate.rejectionReason || ''}
                          onChange={(e) => onUpdateRejection(candidate.id, e.target.value)}
                          className="px-2 py-1 bg-red-50 border border-red-100 rounded text-[9px] font-medium text-red-700 focus:outline-none focus:ring-1 focus:ring-red-500/20"
                        >
                          <option value="">-- Lý do --</option>
                          <option value="CV không đạt yêu cầu">CV không đạt yêu cầu</option>
                          <option value="Phỏng vấn không đạt yêu cầu">Phỏng vấn không đạt yêu cầu</option>
                          <option value="Không đạt được mức lương mong muốn">Không đạt được mức lương mong muốn</option>
                          <option value="Khác">Khác</option>
                        </select>
                      )}
                      {candidate.stage === 'Rejected' && (
                        <div className="flex gap-1 mt-1">
                          {['Applied', 'Screening', 'Interview', 'Offer', 'Contract'].map((s) => (
                            <button
                              key={s}
                              onClick={() => onUpdateStage(candidate.id, s as Stage)}
                              title={`Khôi phục về ${s}`}
                              className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[8px] font-bold text-slate-400 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all"
                            >
                              {s === 'Applied' ? 'Ứng tuyển' : s === 'Screening' ? 'Sàng lọc' : s === 'Interview' ? 'Phỏng vấn' : s === 'Offer' ? 'Đề nghị' : 'Offer'}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      {candidate.stage === 'Interview' && (
                        <button 
                          onClick={() => setEvaluatingCandidate(candidate)}
                          className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                          title="Đánh giá phỏng vấn"
                        >
                          <ClipboardCheck className="w-4 h-4" />
                        </button>
                      )}
                      {candidate.stage === 'Contract' && (
                        <>
                          <button 
                            onClick={() => onUpdateStage(candidate.id, 'Hired')}
                            className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                            title="Ứng viên nhận việc"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => onUpdateStage(candidate.id, 'Rejected')}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Ứng viên từ chối"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => setEditingCandidate(candidate)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="Sửa thông tin"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setSelectedCandidateId(candidate.id)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="Xem chi tiết"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredCandidates.length === 0 && (
            <div className="text-center py-20 bg-slate-50/30">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium">Không tìm thấy ứng viên nào phù hợp.</p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <EditCandidateModal
        candidate={editingCandidate}
        onClose={() => setEditingCandidate(null)}
        onSave={onUpdateCandidate}
      />

      {/* Evaluation Modal */}
      <InterviewEvaluationModal
        candidate={evaluatingCandidate}
        onClose={() => setEvaluatingCandidate(null)}
        onSave={onSaveEvaluation}
      />

      {/* Enhanced Detail Modal */}
      <CandidateDetailModal 
        candidate={selectedCandidate} 
        onClose={() => setSelectedCandidateId(null)}
        onUpdateStage={onUpdateStage}
        onUpdateRejection={onUpdateRejection}
        onUpdateInterviewSchedule={onUpdateInterviewSchedule}
        onUpdateProposedLevel={onUpdateProposedLevel}
        onCOOApprove={onCOOApprove}
      />
    </div>
  );
}
