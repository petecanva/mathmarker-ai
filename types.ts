
export interface QuestionResult {
  questionNumber: number | string;
  status: 'Correct' | 'Partial' | 'Incorrect';
  teacherFeedback: string;
  marksAwarded: number;
  maxMarks: number;
}

export interface StudentGrading {
  studentName: string;
  studentId: string;
  pageNumber: number;
  totalMarksAwarded: number;
  totalMaxMarks: number;
  feedbackSummary: string;
  questions: QuestionResult[];
  imageUri?: string;
}

export interface MarkSheetRow {
  studentName: string;
  studentId: string;
  totalScore: number;
  maxPossible: number;
  grade: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  LOADING_PDF = 'LOADING_PDF',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
