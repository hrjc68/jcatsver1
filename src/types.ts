export type Stage = 'Applied' | 'Screening' | 'Interview' | 'Offer' | 'Contract' | 'Hired' | 'Rejected';

export interface InterviewEvaluation {
  jobCompetencies: {
    attentionToDetail: number;
    problemSolving: number;
    communication: number;
    timeManagement: number;
    technicalLiteracy: number;
  };
  cultureCompetencies: {
    collaboration: number;
    ownership: number;
    growthMindset: number;
    discipline: number;
    commitment: number;
  };
  overallComment?: string;
  interviewer?: string;
  interviewDate?: string;
  proposedSalary?: number;
  recommendation?: 'Hire' | 'Reject';
}

export interface COOApproval {
  approvedSalary: number;
  approvedAt: string;
  approver: string;
  comment?: string;
}

export interface Candidate {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  yearsOfExperience: number;
  skills: string[];
  education: string;
  jobPosition: string;
  matchScore: number;
  stage: Stage;
  appliedAt: string;
  rawText?: string;
  cvSource?: 'File' | 'URL' | 'Text';
  cvData?: string;
  cvFileName?: string;
  evaluation?: string;
  department?: string;
  source?: string;
  location?: string;
  jobTitle?: string;
  interviewEvaluation?: InterviewEvaluation;
  cooApproval?: COOApproval;
  rejectionReason?: 'CV không đạt yêu cầu' | 'Phỏng vấn không đạt yêu cầu' | 'Không đạt được mức lương mong muốn' | 'Khác';
  rejectionNotes?: string;
  rejectionHistory?: RejectionRecord[];
  proposedInterviewDate?: string;
  proposedInterviewTime?: string;
  proposedLevel?: 'Level 1' | 'Level 2' | 'Level 3' | 'Level 4' | 'Level 5';
}

export interface RejectionRecord {
  reason: string;
  notes?: string;
  rejectedAt: string;
  stageAtRejection: Stage;
}

export interface HeadcountPlan {
  id: string;
  department: string;
  position: string;
  role: string;
  salaryRange: string;
  level: string;
  location: string;
  requiredCount: number;
  currentCount: number;
}

export interface ExtractionResult {
  fullName: string;
  email: string;
  phone: string;
  yearsOfExperience: number;
  skills: string[];
  education: string;
  matchScore: number;
  evaluation?: string;
  cvSource?: 'File' | 'URL' | 'Text';
  cvData?: string;
  cvFileName?: string;
  location?: string;
  jobTitle?: string;
}
