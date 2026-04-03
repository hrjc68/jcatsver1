/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Users, ScanLine, Search, Bell, UserCircle, Target, Calendar } from 'lucide-react';
import { Candidate, Stage, InterviewEvaluation, HeadcountPlan } from './types';
import { generateId } from './utils/uuid';
import CVScanner from './components/CVScanner';
import Pipeline from './components/Pipeline';
import Dashboard from './components/Dashboard';
import CandidateList from './components/CandidateList';
import HeadcountPlanning from './components/HeadcountPlanning';
import InterviewSchedule from './components/InterviewSchedule';
import { motion, AnimatePresence } from 'motion/react';

type Tab = 'dashboard' | 'pipeline' | 'scanner' | 'candidates' | 'headcount' | 'interview-schedule';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('scanner');
  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    const saved = localStorage.getItem('ats_candidates');
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      // Ensure each candidate has required fields to prevent crashes
      return parsed.map((c: any) => ({
        ...c,
        id: c.id || generateId(),
        skills: Array.isArray(c.skills) ? c.skills : [],
        stage: c.stage || 'Applied',
        appliedAt: c.appliedAt || new Date().toISOString(),
        fullName: c.fullName || 'Unknown',
        jobPosition: c.jobPosition || 'Unknown',
        jobTitle: c.jobTitle || 'Nhân viên',
        matchScore: typeof c.matchScore === 'number' ? c.matchScore : 0,
        location: c.location || 'Hà Nội' // Default to Hà Nội for existing data
      }));
    } catch (e) {
      console.error("Error parsing candidates from localStorage:", e);
      return [];
    }
  });

  const [headcountPlans, setHeadcountPlans] = useState<HeadcountPlan[]>(() => {
    const saved = localStorage.getItem('ats_headcount_plans');
    if (!saved) return [
      {
        id: '1',
        department: 'JCA 1',
        position: 'Thiết kế Kiến trúc',
        role: 'KTS',
        salaryRange: '30,000,000 - 45,000,000',
        level: 'Level 4',
        location: 'Hà Nội',
        requiredCount: 5,
        currentCount: 2
      },
      {
        id: '2',
        department: 'Marcom',
        position: 'Marcom',
        role: 'Chuyên viên',
        salaryRange: '15,000,000 - 25,000,000',
        level: 'Level 2',
        location: 'TP. HCM',
        requiredCount: 3,
        currentCount: 1
      }
    ];
    try {
      return JSON.parse(saved);
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('ats_candidates', JSON.stringify(candidates));
  }, [candidates]);

  useEffect(() => {
    localStorage.setItem('ats_headcount_plans', JSON.stringify(headcountPlans));
  }, [headcountPlans]);

  const handleCandidateAdded = (candidate: Candidate) => {
    setCandidates(prev => [candidate, ...prev]);
    setActiveTab('pipeline');
  };

  const handleUpdateStage = (id: string, newStage: Stage) => {
    const STAGES: Stage[] = ['Applied', 'Screening', 'Interview', 'Offer', 'Contract', 'Hired', 'Rejected'];
    
    setCandidates(prev => prev.map(c => {
      if (c.id === id) {
        const currentIndex = STAGES.indexOf(c.stage);
        const nextIndex = STAGES.indexOf(newStage);
        
        let updatedCandidate = { ...c, stage: newStage };

        // If moving TO Rejected, record history
        if (newStage === 'Rejected') {
          const history = updatedCandidate.rejectionHistory || [];
          updatedCandidate.rejectionHistory = [
            ...history,
            {
              reason: c.rejectionReason || 'Chưa xác định',
              notes: c.rejectionNotes,
              rejectedAt: new Date().toISOString(),
              stageAtRejection: c.stage
            }
          ];
        }

        // If moving FROM Rejected back to a pipeline stage, clear current rejection info
        if (c.stage === 'Rejected' && newStage !== 'Rejected') {
          delete updatedCandidate.rejectionReason;
          delete updatedCandidate.rejectionNotes;
        }
        
        // If moving backwards (or from Rejected), reset data for future stages
        const isMovingBackwards = nextIndex < currentIndex || c.stage === 'Rejected';
        
        if (isMovingBackwards) {
          // Reset data based on the target stage
          // If moving back to Applied: Clear everything
          if (newStage === 'Applied') {
            delete updatedCandidate.proposedInterviewDate;
            delete updatedCandidate.proposedInterviewTime;
            delete updatedCandidate.interviewEvaluation;
            delete updatedCandidate.cooApproval;
          }
          // If moving back to Screening: Clear Interview and Offer data
          else if (newStage === 'Screening') {
            delete updatedCandidate.interviewEvaluation;
            delete updatedCandidate.cooApproval;
          }
          // If moving back to Interview: Clear Offer data
          else if (newStage === 'Interview') {
            delete updatedCandidate.cooApproval;
          }
          // If moving back to Offer: Clear COO approval (which moves to Contract)
          else if (newStage === 'Offer') {
            delete updatedCandidate.cooApproval;
          }
        }
        
        return updatedCandidate;
      }
      return c;
    }));
  };

  const handleUpdateRejection = (id: string, reason: string, notes?: string) => {
    setCandidates(prev => prev.map(c => {
      if (c.id === id) {
        const updatedCandidate = { 
          ...c, 
          rejectionReason: reason as any,
          rejectionNotes: notes 
        };

        // If already in Rejected stage, update the latest history entry as well
        if (c.stage === 'Rejected' && updatedCandidate.rejectionHistory && updatedCandidate.rejectionHistory.length > 0) {
          const lastIndex = updatedCandidate.rejectionHistory.length - 1;
          updatedCandidate.rejectionHistory[lastIndex] = {
            ...updatedCandidate.rejectionHistory[lastIndex],
            reason: reason,
            notes: notes
          };
        }

        return updatedCandidate;
      }
      return c;
    }));
  };

  const handleUpdateInterviewSchedule = (id: string, date: string, time: string) => {
    setCandidates(prev => prev.map(c => c.id === id ? { 
      ...c, 
      proposedInterviewDate: date,
      proposedInterviewTime: time 
    } : c));
  };

  const handleUpdateProposedLevel = (id: string, level: string) => {
    setCandidates(prev => prev.map(c => c.id === id ? { 
      ...c, 
      proposedLevel: level as any
    } : c));
  };

  const handleUpdateCandidate = (updatedCandidate: Candidate) => {
    setCandidates(prev => prev.map(c => c.id === updatedCandidate.id ? updatedCandidate : c));
  };

  const handleSaveEvaluation = (id: string, evaluation: InterviewEvaluation) => {
    setCandidates(prev => prev.map(c => {
      if (c.id === id) {
        let newStage = c.stage;
        if (evaluation.recommendation === 'Hire') {
          newStage = 'Offer';
        } else if (evaluation.recommendation === 'Reject') {
          newStage = 'Rejected';
        }
        return { ...c, interviewEvaluation: evaluation, stage: newStage };
      }
      return c;
    }));
  };

  const handleCOOApprove = (id: string, approval: any) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, cooApproval: approval, stage: 'Contract' } : c));
  };

  const handleDeleteCandidate = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa ứng viên này?')) {
      setCandidates(prev => prev.filter(c => c.id !== id));
    }
  };

  const handleAddHeadcountPlan = (plan: HeadcountPlan) => {
    setHeadcountPlans(prev => [plan, ...prev]);
  };

  const handleUpdateHeadcountPlan = (updatedPlan: HeadcountPlan) => {
    setHeadcountPlans(prev => prev.map(p => p.id === updatedPlan.id ? updatedPlan : p));
  };

  const handleDeleteHeadcountPlan = (id: string) => {
    setHeadcountPlans(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-slate-900 font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-[#0F172A] border-r border-slate-800 flex flex-col shrink-0 z-50 shadow-xl">
        {/* Logo Section */}
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800/50">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-bold text-xl">A</span>
          </div>
          <span className="text-xl font-bold tracking-tight text-white">ATS Pro</span>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 py-6 px-4 flex flex-col gap-1 overflow-y-auto">
          <div className="px-2 mb-2">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Menu chính</p>
          </div>
          <TabButton 
            active={activeTab === 'scanner'} 
            onClick={() => setActiveTab('scanner')} 
            label="CV Scanner" 
            icon={<ScanLine className="w-5 h-5" />}
          />
          <TabButton 
            active={activeTab === 'pipeline'} 
            onClick={() => setActiveTab('pipeline')} 
            label="Pipeline" 
            icon={<Users className="w-5 h-5" />}
          />
          <TabButton 
            active={activeTab === 'interview-schedule'} 
            onClick={() => setActiveTab('interview-schedule')} 
            label="Lịch phỏng vấn" 
            icon={<Calendar className="w-5 h-5" />}
          />
          <TabButton 
            active={activeTab === 'candidates'} 
            onClick={() => setActiveTab('candidates')} 
            label="Danh sách ứng viên" 
            icon={<Users className="w-5 h-5" />}
          />
          <TabButton 
            active={activeTab === 'headcount'} 
            onClick={() => setActiveTab('headcount')} 
            label="Định biên nhân sự" 
            icon={<Target className="w-5 h-5" />}
          />
          <TabButton 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            label="Reports" 
            icon={<LayoutDashboard className="w-5 h-5" />}
          />
        </nav>

        {/* User Profile Section at Bottom */}
        <div className="p-4 border-t border-slate-800/50 bg-slate-900/50">
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/50 transition-colors cursor-pointer group">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 group-hover:border-blue-500/50 transition-colors">
              <UserCircle className="w-7 h-7 text-slate-400 group-hover:text-blue-400 transition-colors" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">HR Manager</p>
              <p className="text-[10px] text-slate-500 truncate">hr@jcgroup.vn</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 z-40">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold text-slate-800 capitalize">
              {activeTab === 'interview-schedule' ? 'Lịch phỏng vấn' : 
               activeTab === 'headcount' ? 'Định biên nhân sự' : 
               activeTab === 'dashboard' ? 'Reports' : 
               activeTab === 'scanner' ? 'CV Scanner' : 
               activeTab === 'pipeline' ? 'Pipeline' : 'Danh sách ứng viên'}
            </h1>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative hidden md:block w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Tìm kiếm ứng viên, vị trí..." 
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </button>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto bg-[#F8FAFC]">
          <div className="max-w-[1600px] mx-auto w-full p-8">
            <AnimatePresence mode="wait">
              {activeTab === 'scanner' && (
                <motion.div
                  key="scanner"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <CVScanner onCandidateAdded={handleCandidateAdded} />
                </motion.div>
              )}

              {activeTab === 'pipeline' && (
                <motion.div
                  key="pipeline"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">Pipeline</h2>
                    <p className="text-slate-500">Quản lý trạng thái của các ứng viên trong hệ thống.</p>
                  </div>
                  <Pipeline 
                    candidates={candidates} 
                    onUpdateStage={handleUpdateStage}
                    onUpdateRejection={handleUpdateRejection}
                    onUpdateInterviewSchedule={handleUpdateInterviewSchedule}
                    onUpdateProposedLevel={handleUpdateProposedLevel}
                    onDelete={handleDeleteCandidate}
                    onSaveEvaluation={handleSaveEvaluation}
                    onCOOApprove={handleCOOApprove}
                  />
                </motion.div>
              )}

              {activeTab === 'candidates' && (
                <motion.div
                  key="candidates"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <CandidateList 
                    candidates={candidates} 
                    onUpdateStage={handleUpdateStage}
                    onUpdateRejection={handleUpdateRejection}
                    onUpdateInterviewSchedule={handleUpdateInterviewSchedule}
                    onUpdateProposedLevel={handleUpdateProposedLevel}
                    onUpdateCandidate={handleUpdateCandidate}
                    onSaveEvaluation={handleSaveEvaluation}
                    onCOOApprove={handleCOOApprove}
                  />
                </motion.div>
              )}

              {activeTab === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <Dashboard candidates={candidates} />
                </motion.div>
              )}

              {activeTab === 'headcount' && (
                <motion.div
                  key="headcount"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <HeadcountPlanning 
                    plans={headcountPlans}
                    candidates={candidates}
                    onAddPlan={handleAddHeadcountPlan}
                    onUpdatePlan={handleUpdateHeadcountPlan}
                    onDeletePlan={handleDeleteHeadcountPlan}
                  />
                </motion.div>
              )}

              {activeTab === 'interview-schedule' && (
                <motion.div
                  key="interview-schedule"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <InterviewSchedule 
                    candidates={candidates}
                    onUpdateStage={handleUpdateStage}
                    onUpdateRejection={handleUpdateRejection}
                    onUpdateInterviewSchedule={handleUpdateInterviewSchedule}
                    onUpdateProposedLevel={handleUpdateProposedLevel}
                    onCOOApprove={handleCOOApprove}
                    onSaveEvaluation={handleSaveEvaluation}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, label, icon }: { active: boolean; onClick: () => void; label: string; icon: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group ${
        active 
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
          : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
      }`}
    >
      <span className={`${active ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'} transition-colors`}>
        {icon}
      </span>
      {label}
    </button>
  );
}

