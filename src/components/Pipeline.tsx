import React, { useState } from 'react';
import { Candidate, Stage, InterviewEvaluation, COOApproval } from '../types';
import { motion } from 'motion/react';
import { MoreVertical, User, Mail, Phone, Calendar, Trash2, ChevronRight, ChevronLeft, XCircle, CheckCircle, Eye, ClipboardCheck, Target, Building, MapPin } from 'lucide-react';
import CandidateDetailModal from './CandidateDetailModal';
import InterviewEvaluationModal from './InterviewEvaluationModal';

interface PipelineProps {
  candidates: Candidate[];
  onUpdateStage: (id: string, newStage: Stage) => void;
  onUpdateRejection: (id: string, reason: string, notes?: string) => void;
  onUpdateInterviewSchedule: (id: string, date: string, time: string) => void;
  onUpdateProposedLevel: (id: string, level: string) => void;
  onDelete: (id: string) => void;
  onSaveEvaluation: (id: string, evaluation: InterviewEvaluation) => void;
  onCOOApprove: (id: string, approval: COOApproval) => void;
}

const STAGES: Stage[] = ['Applied', 'Screening', 'Interview', 'Offer', 'Contract', 'Hired', 'Rejected'];

const STAGE_LABELS: Record<Stage, string> = {
  Applied: 'Ứng tuyển',
  Screening: 'Sàng lọc',
  Interview: 'Phỏng vấn',
  Offer: 'Đề nghị',
  Contract: 'Offer',
  Hired: 'Đã tuyển',
  Rejected: 'Bị loại'
};

export default function Pipeline({ candidates, onUpdateStage, onUpdateRejection, onUpdateInterviewSchedule, onUpdateProposedLevel, onDelete, onSaveEvaluation, onCOOApprove }: PipelineProps) {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [evaluatingCandidate, setEvaluatingCandidate] = useState<Candidate | null>(null);
  
  // Filter states
  const [positionFilter, setPositionFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  const selectedCandidate = React.useMemo(() => 
    candidates.find(c => c.id === selectedCandidateId) || null,
    [candidates, selectedCandidateId]
  );

  // Get unique values for filters
  const positions = React.useMemo(() => 
    Array.from(new Set(candidates.map(c => c.jobPosition))).filter(Boolean).sort(),
    [candidates]
  );
  
  const departments = React.useMemo(() => 
    Array.from(new Set(candidates.map(c => c.department))).filter(Boolean).sort(),
    [candidates]
  );

  const locations = React.useMemo(() => 
    Array.from(new Set(candidates.map(c => c.location))).filter(Boolean).sort(),
    [candidates]
  );

  // Filter candidates
  const filteredCandidates = React.useMemo(() => {
    return candidates.filter(c => {
      const matchesPosition = !positionFilter || c.jobPosition === positionFilter;
      const matchesDepartment = !departmentFilter || c.department === departmentFilter;
      const matchesLocation = !locationFilter || c.location === locationFilter;
      return matchesPosition && matchesDepartment && matchesLocation;
    });
  }, [candidates, positionFilter, departmentFilter, locationFilter]);

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-12rem)]">
      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-slate-400" />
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

        {(positionFilter || departmentFilter || locationFilter) && (
          <button 
            onClick={() => {
              setPositionFilter('');
              setDepartmentFilter('');
              setLocationFilter('');
            }}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 underline"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-6 h-full min-w-max">
          {STAGES.map(stage => (
            <div key={stage} className="w-80 flex flex-col bg-blue-50/30 rounded-2xl border border-blue-100/50 shadow-sm">
              {/* Column Header */}
              <div className="p-4 border-b border-blue-100/50 flex items-center justify-between bg-white rounded-t-2xl">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900">{STAGE_LABELS[stage]}</h3>
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs font-bold rounded-full">
                    {filteredCandidates.filter(c => c.stage === stage).length}
                  </span>
                </div>
                <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
              </div>

              {/* Column Content */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {filteredCandidates
                  .filter(c => c.stage === stage)
                  .map(candidate => (
                    <CandidateCard 
                      key={candidate.id} 
                      candidate={candidate} 
                      onView={() => setSelectedCandidateId(candidate.id)}
                      onEvaluate={() => setEvaluatingCandidate(candidate)}
                      onUpdateStage={onUpdateStage}
                      onUpdateRejection={onUpdateRejection}
                      onUpdateInterviewSchedule={onUpdateInterviewSchedule}
                      onUpdateProposedLevel={onUpdateProposedLevel}
                      onMove={(dir) => {
                        const currentIndex = STAGES.indexOf(stage);
                        
                        if (stage === 'Rejected' && dir === -1) {
                          // Move back to the stage before rejection or Applied
                          const lastHistory = candidate.rejectionHistory?.[candidate.rejectionHistory.length - 1];
                          const targetStage = lastHistory?.stageAtRejection || 'Applied';
                          onUpdateStage(candidate.id, targetStage);
                          return;
                        }

                        const nextIndex = currentIndex + dir;
                        if (nextIndex >= 0 && nextIndex < STAGES.length - 1) { // -1 to avoid moving into Rejected via Chevron
                          const targetStage = STAGES[nextIndex];
                          if (targetStage === 'Hired') {
                            alert(`Chúc mừng! Ứng viên ${candidate.fullName} đã được chuyển sang trạng thái Đã tuyển.`);
                          }
                          onUpdateStage(candidate.id, targetStage);
                        }
                      }}
                      onReject={() => {
                        alert(`Ứng viên ${candidate.fullName} đã được chuyển sang trạng thái Bị loại.`);
                        onUpdateStage(candidate.id, 'Rejected');
                      }}
                      onDelete={() => onDelete(candidate.id)}
                    />
                  ))}
                
                {filteredCandidates.filter(c => c.stage === stage).length === 0 && (
                  <div className="h-32 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-400 text-sm italic">
                    Trống
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <CandidateDetailModal 
        candidate={selectedCandidate}
        onClose={() => setSelectedCandidateId(null)}
        onUpdateStage={onUpdateStage}
        onUpdateRejection={onUpdateRejection}
        onUpdateInterviewSchedule={onUpdateInterviewSchedule}
        onUpdateProposedLevel={onUpdateProposedLevel}
        onCOOApprove={onCOOApprove}
      />

      <InterviewEvaluationModal
        candidate={evaluatingCandidate}
        onClose={() => setEvaluatingCandidate(null)}
        onSave={onSaveEvaluation}
      />
    </div>
  );
}

function CandidateCard({ 
  candidate, 
  onView,
  onEvaluate,
  onMove, 
  onReject, 
  onDelete,
  onUpdateStage,
  onUpdateRejection,
  onUpdateInterviewSchedule,
  onUpdateProposedLevel
}: { 
  candidate: Candidate; 
  onView: () => void;
  onEvaluate: () => void;
  onMove: (dir: number) => void; 
  onReject: () => void;
  onDelete: () => void; 
  onUpdateStage: (id: string, stage: Stage) => void;
  onUpdateRejection: (id: string, reason: string, notes?: string) => void;
  onUpdateInterviewSchedule: (id: string, date: string, time: string) => void;
  onUpdateProposedLevel: (id: string, level: string) => void;
  key?: string 
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group ${
        candidate.stage === 'Rejected' ? 'opacity-75 grayscale-[0.5]' : ''
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold relative">
            {candidate.fullName.charAt(0)}
            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[8px] font-bold ${
              candidate.matchScore > 70 ? 'bg-green-500 text-white' : 
              candidate.matchScore >= 50 ? 'bg-amber-500 text-white' : 
              'bg-red-500 text-white'
            }`}>
              {candidate.matchScore}
            </div>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">{candidate.fullName}</h4>
            <p className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider">{candidate.jobTitle} - {candidate.jobPosition}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {candidate.stage === 'Interview' && (
            <button 
              onClick={onEvaluate}
              title="Đánh giá phỏng vấn"
              className="p-1.5 text-slate-300 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
            >
              <ClipboardCheck className="w-4 h-4" />
            </button>
          )}
          <button 
            onClick={onView}
            title="Xem chi tiết"
            className="p-1.5 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
          >
            <Eye className="w-4 h-4" />
          </button>
          {(candidate.stage === 'Applied' || candidate.stage === 'Screening' || candidate.stage === 'Interview') && (
            <button 
              onClick={onReject}
              title="Loại ứng viên"
              className="p-1.5 text-slate-300 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
          <button 
            onClick={onDelete}
            title="Xóa vĩnh viễn"
            className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Mail className="w-3 h-3" />
          <span className="truncate">{candidate.email}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Phone className="w-3 h-3" />
          <span>{candidate.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Calendar className="w-3 h-3" />
          <span>{new Date(candidate.appliedAt).toLocaleDateString('vi-VN')}</span>
        </div>
        
        {['Screening', 'Interview', 'Offer', 'Contract', 'Hired'].includes(candidate.stage) && (
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {['Offer', 'Contract', 'Hired'].includes(candidate.stage) ? 'Level chính thức' : 'Đề xuất Level'}
              </span>
              <select
                value={candidate.proposedLevel || ''}
                onChange={(e) => onUpdateProposedLevel(candidate.id, e.target.value)}
                className={`text-[10px] border-none rounded px-1 py-0.5 font-bold focus:ring-0 ${
                  ['Offer', 'Contract', 'Hired'].includes(candidate.stage) 
                    ? 'bg-green-50 text-green-600' 
                    : 'bg-blue-50 text-blue-600'
                }`}
              >
                <option value="">Chọn Level</option>
                <option value="Level 1">Level 1</option>
                <option value="Level 2">Level 2</option>
                <option value="Level 3">Level 3</option>
                <option value="Level 4">Level 4</option>
                <option value="Level 5">Level 5</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1 mb-4">
        {candidate.skills.slice(0, 3).map((skill, i) => (
          <span key={i} className="px-2 py-0.5 bg-slate-50 text-slate-600 text-[10px] font-medium rounded border border-slate-100">
            {skill}
          </span>
        ))}
      </div>

      {candidate.interviewEvaluation && (
        <div className="mb-4 p-2 bg-amber-50/50 rounded-xl border border-amber-100/50">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[9px] font-bold text-amber-600 uppercase tracking-tighter">Đánh giá PV</span>
            <div className="flex gap-0.5">
              {(() => {
                const jobScores = Object.values(candidate.interviewEvaluation.jobCompetencies) as number[];
                const cultureScores = Object.values(candidate.interviewEvaluation.cultureCompetencies) as number[];
                const avg = [...jobScores, ...cultureScores].reduce((a, b) => a + b, 0) / (jobScores.length + cultureScores.length);
                return (
                  <span className="text-[9px] font-bold text-amber-700">{avg.toFixed(1)}/5.0</span>
                );
              })()}
            </div>
          </div>
          <div className="flex gap-1">
            <div className="flex-1 h-1 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500" 
                style={{ width: `${((Object.values(candidate.interviewEvaluation.jobCompetencies) as number[]).reduce((a, b) => a + b, 0) / 25) * 100}%` }} 
              />
            </div>
            <div className="flex-1 h-1 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-purple-500" 
                style={{ width: `${((Object.values(candidate.interviewEvaluation.cultureCompetencies) as number[]).reduce((a, b) => a + b, 0) / 25) * 100}%` }} 
              />
            </div>
          </div>
          {candidate.interviewEvaluation.recommendation && (
            <div className={`mt-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md inline-block ${
              candidate.interviewEvaluation.recommendation === 'Hire' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {candidate.interviewEvaluation.recommendation === 'Hire' ? 'Đề xuất Tuyển' : 'Đề xuất Loại'}
            </div>
          )}
        </div>
      )}

      {candidate.stage === 'Contract' && (
        <div className="mt-4 flex gap-2">
          <button 
            onClick={() => onUpdateStage(candidate.id, 'Hired')}
            className="flex-1 py-2 bg-green-600 text-white rounded-xl text-[10px] font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100 flex items-center justify-center gap-1"
          >
            <CheckCircle className="w-3 h-3" />
            Nhận việc
          </button>
          <button 
            onClick={() => onUpdateStage(candidate.id, 'Rejected')}
            className="flex-1 py-2 bg-white border border-red-100 text-red-600 rounded-xl text-[10px] font-bold hover:bg-red-100 transition-all flex items-center justify-center gap-1"
          >
            <XCircle className="w-3 h-3" />
            Từ chối
          </button>
        </div>
      )}

      {candidate.stage === 'Screening' && (
        <div className="mb-4 p-3 bg-blue-50/50 rounded-xl border border-blue-100/50 space-y-2">
          <label className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">Đề xuất lịch phỏng vấn</label>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <span className="text-[8px] font-bold text-slate-400 uppercase">Ngày</span>
              <input 
                type="date"
                value={candidate.proposedInterviewDate || ''}
                onChange={(e) => onUpdateInterviewSchedule(candidate.id, e.target.value, candidate.proposedInterviewTime || '')}
                className="w-full px-2 py-1 bg-white border border-blue-100 rounded text-[10px] focus:outline-none focus:ring-1 focus:ring-blue-500/50"
              />
            </div>
            <div className="space-y-1">
              <span className="text-[8px] font-bold text-slate-400 uppercase">Giờ</span>
              <input 
                type="time"
                value={candidate.proposedInterviewTime || ''}
                onChange={(e) => onUpdateInterviewSchedule(candidate.id, candidate.proposedInterviewDate || '', e.target.value)}
                className="w-full px-2 py-1 bg-white border border-blue-100 rounded text-[10px] focus:outline-none focus:ring-1 focus:ring-blue-500/50"
              />
            </div>
          </div>
        </div>
      )}

      {candidate.stage === 'Rejected' && (
        <div className="mb-4">
          <label className="text-[10px] font-bold text-red-400 uppercase tracking-wider mb-1 block">Lý do loại</label>
          <select 
            value={candidate.rejectionReason || ''}
            onChange={(e) => onUpdateRejection(candidate.id, e.target.value)}
            className="w-full px-2 py-1.5 bg-red-50 border border-red-100 rounded-lg text-[10px] font-medium text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500/20"
          >
            <option value="">-- Chọn lý do --</option>
            <option value="CV không đạt yêu cầu">CV không đạt yêu cầu</option>
            <option value="Phỏng vấn không đạt yêu cầu">Phỏng vấn không đạt yêu cầu</option>
            <option value="Không đạt được mức lương mong muốn">Không đạt được mức lương mong muốn</option>
            <option value="Khác">Khác</option>
          </select>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-slate-50">
        <button 
          onClick={() => onMove(-1)}
          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-0"
          disabled={candidate.stage === 'Applied'}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        
        {candidate.stage === 'Hired' ? (
          <div className="flex items-center gap-1 text-green-600 font-bold text-[10px] uppercase tracking-widest">
            <CheckCircle className="w-3 h-3" />
            Đã tuyển
          </div>
        ) : candidate.stage === 'Rejected' ? (
          <div className="flex items-center gap-1 text-red-600 font-bold text-[10px] uppercase tracking-widest">
            <XCircle className="w-3 h-3" />
            Bị loại
          </div>
        ) : (
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tiến độ</span>
        )}

        <button 
          onClick={() => onMove(1)}
          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-0"
          disabled={candidate.stage === 'Hired' || candidate.stage === 'Rejected'}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
