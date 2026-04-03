import React, { useMemo, useState, useEffect } from 'react';
import { Candidate, Stage, COOApproval, InterviewEvaluation } from '../types';
import { Calendar, Clock, User, Briefcase, MapPin, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';
import CandidateDetailModal from './CandidateDetailModal';
import InterviewEvaluationModal from './InterviewEvaluationModal';

interface InterviewScheduleProps {
  candidates: Candidate[];
  onUpdateStage: (id: string, newStage: Stage) => void;
  onUpdateRejection: (id: string, reason: string, notes?: string) => void;
  onUpdateInterviewSchedule: (id: string, date: string, time: string) => void;
  onUpdateProposedLevel: (id: string, level: string) => void;
  onCOOApprove: (id: string, approval: COOApproval) => void;
  onSaveEvaluation: (id: string, evaluation: InterviewEvaluation) => void;
}

const DAYS_OF_WEEK = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

export default function InterviewSchedule({ 
  candidates, 
  onUpdateStage,
  onUpdateRejection,
  onUpdateInterviewSchedule,
  onUpdateProposedLevel,
  onCOOApprove,
  onSaveEvaluation
}: InterviewScheduleProps) {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [evaluatingCandidate, setEvaluatingCandidate] = useState<Candidate | null>(null);

  const selectedCandidate = useMemo(() => 
    candidates.find(c => c.id === selectedCandidateId) || null,
    [candidates, selectedCandidateId]
  );

  // Generate date range (15 days before and 15 days after today)
  const dateRange = useMemo(() => {
    const today = new Date('2026-04-02');
    const range = [];
    for (let i = -15; i <= 15; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      range.push(date);
    }
    return range;
  }, []);

  // Scroll to today on mount
  useEffect(() => {
    const todayIndex = 15;
    const cellWidth = 100;
    const container = document.querySelector('.interview-grid-container');
    if (container) {
      container.scrollLeft = todayIndex * cellWidth - 300;
    }
  }, []);

  // Filter candidates who have ever had an interview or have one scheduled
  const interviewCandidates = useMemo(() => {
    return candidates.filter(c => 
      c.proposedInterviewDate || 
      c.interviewEvaluation || 
      ['Interview', 'Offer', 'Contract', 'Hired'].includes(c.stage) ||
      (c.stage === 'Rejected' && c.rejectionHistory?.some(h => ['Interview', 'Offer', 'Contract', 'Hired'].includes(h.stageAtRejection)))
    );
  }, [candidates]);

  // Dynamically generate the list of positions based on candidates
  const dynamicPositions = useMemo(() => {
    const positions = new Set<string>();
    interviewCandidates.forEach(c => {
      if (c.jobPosition) positions.add(c.jobPosition);
    });
    // Convert to array and sort
    return Array.from(positions).sort();
  }, [interviewCandidates]);

  // Group candidates by position and date
  const groupedCandidates = useMemo(() => {
    const grouped: Record<string, Record<string, Candidate[]>> = {};
    interviewCandidates.forEach(c => {
      const pos = c.jobPosition || 'Khác';
      // Use interviewDate from evaluation if available, otherwise use proposedInterviewDate
      const date = c.interviewEvaluation?.interviewDate || c.proposedInterviewDate;
      
      if (date) {
        if (!grouped[pos]) grouped[pos] = {};
        if (!grouped[pos][date]) grouped[pos][date] = [];
        grouped[pos][date].push(c);
      }
    });
    return grouped;
  }, [interviewCandidates]);

  const formatDateKey = (date: Date) => date.toISOString().split('T')[0];
  const isToday = (date: Date) => formatDateKey(date) === '2026-04-02';

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] bg-white overflow-hidden rounded-3xl border border-slate-200 shadow-sm">
      {/* Top Header with Month */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Lịch phỏng vấn</h2>
          <p className="text-xs text-slate-500">Timeline chi tiết lịch phỏng vấn theo vị trí.</p>
        </div>
        <div className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
          tháng 4 2026
        </div>
      </div>

      {/* Scrollable Grid Container */}
      <div className="flex-1 overflow-auto relative interview-grid-container">
        <table className="border-collapse min-w-full table-fixed">
          <thead className="sticky top-0 z-40">
            <tr>
              {/* Top-Left Corner Cell */}
              <th className="sticky left-0 top-0 z-50 w-48 bg-slate-50 border-r border-b border-slate-200 p-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Vị trí
              </th>
              {/* Date Headers */}
              {dateRange.map((date, idx) => (
                <th 
                  key={idx} 
                  className={`w-[100px] min-w-[100px] border-b border-r border-slate-100 p-2 bg-slate-50/90 backdrop-blur-sm text-center ${
                    isToday(date) ? 'bg-blue-50/90' : ''
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-400 font-medium">{DAYS_OF_WEEK[date.getDay()]}</span>
                    <span className={`text-[11px] font-bold ${isToday(date) ? 'text-blue-600' : 'text-slate-600'}`}>{date.getDate()}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dynamicPositions.map((pos, pIdx) => (
              <tr key={pIdx} className="h-32 group hover:bg-slate-50/30 transition-colors">
                {/* Sticky Position Column */}
                <td className="sticky left-0 z-30 w-48 bg-white border-r border-b border-slate-100 p-4 group-hover:bg-slate-50 transition-colors">
                  <span className="text-xs font-bold text-slate-600 leading-tight">{pos}</span>
                </td>
                {/* Date Cells */}
                {dateRange.map((date, dIdx) => {
                  const dateKey = formatDateKey(date);
                  const cellCandidates = groupedCandidates[pos]?.[dateKey] || [];
                  
                  return (
                    <td 
                      key={dIdx} 
                      className={`w-[100px] min-w-[100px] border-r border-b border-slate-50 p-2 align-top relative ${
                        isToday(date) ? 'bg-blue-50/5' : ''
                      }`}
                    >
                      {/* Today's vertical line indicator */}
                      {isToday(date) && (
                        <div className="absolute inset-y-0 left-1/2 w-px bg-blue-200/30 pointer-events-none" />
                      )}
                      
                      <div className="flex flex-col gap-1.5 h-full overflow-y-auto no-scrollbar">
                        {cellCandidates.map(candidate => (
                          <motion.div
                            key={candidate.id}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={() => setSelectedCandidateId(candidate.id)}
                            className="bg-white border border-slate-200 rounded-lg p-2 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group/card relative z-20 flex items-start gap-2"
                          >
                            <div className={`w-1 h-full absolute left-0 top-0 rounded-l-lg transition-colors ${
                              candidate.stage === 'Hired' ? 'bg-green-400' :
                              candidate.stage === 'Rejected' ? 'bg-red-400' :
                              candidate.stage === 'Offer' || candidate.stage === 'Contract' ? 'bg-blue-400' :
                              'bg-amber-400'
                            }`} />
                            <div className="flex flex-col pl-1 w-full overflow-hidden">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[10px] font-bold text-slate-800 truncate">{candidate.fullName}</span>
                                {candidate.stage === 'Hired' && <div className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />}
                                {candidate.stage === 'Rejected' && <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />}
                              </div>
                              <span className="text-[8px] text-slate-400 font-medium leading-tight truncate">
                                {candidate.interviewEvaluation?.interviewDate || candidate.proposedInterviewDate ? 
                                  `PV: ${new Date(candidate.interviewEvaluation?.interviewDate || candidate.proposedInterviewDate!).toLocaleDateString('vi-VN', { month: 'numeric', day: 'numeric' })} ${candidate.proposedInterviewTime || ''}` : 
                                  'Chưa có ngày'}
                              </span>
                              <div className="mt-1 flex items-center gap-1">
                                <span className={`text-[7px] font-bold px-1 rounded uppercase ${
                                  candidate.stage === 'Hired' ? 'bg-green-50 text-green-600' :
                                  candidate.stage === 'Rejected' ? 'bg-red-50 text-red-600' :
                                  'bg-blue-50 text-blue-600'
                                }`}>
                                  {candidate.stage}
                                </span>
                              </div>
                              {candidate.stage === 'Interview' && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEvaluatingCandidate(candidate);
                                  }}
                                  className="mt-1 w-full py-0.5 bg-amber-50 text-amber-600 text-[8px] font-bold rounded border border-amber-100 hover:bg-amber-100 transition-colors"
                                >
                                  Đánh giá
                                </button>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {dynamicPositions.length === 0 && (
          <div className="p-12 text-center text-slate-400 text-sm font-medium italic">
            Không có lịch sử phỏng vấn
          </div>
        )}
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
