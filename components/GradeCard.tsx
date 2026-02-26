
import React from 'react';
import { StudentGrading } from '../types';
import { CheckCircle2, XCircle, Info, ChevronRight, Calculator } from 'lucide-react';

interface GradeCardProps {
  grading: StudentGrading;
}

const GradeCard: React.FC<GradeCardProps> = ({ grading }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col md:flex-row h-full overflow-hidden">
      {/* Page Preview */}
      <div className="w-full md:w-1/2 bg-slate-900 flex items-center justify-center p-4 min-h-[400px]">
        <img 
          src={grading.imageUri} 
          alt={`Page ${grading.pageNumber}`} 
          className="max-w-full max-h-full object-contain rounded-md shadow-2xl"
        />
      </div>

      {/* Grading Detail */}
      <div className="w-full md:w-1/2 p-6 flex flex-col h-full bg-white overflow-y-auto">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h4 className="text-2xl font-bold text-slate-800">{grading.studentName}</h4>
            <p className="text-slate-500 text-sm flex items-center gap-2">
              <Info className="w-4 h-4" />
              ID: {grading.studentId} • Page {grading.pageNumber}
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-black text-indigo-600">
              {grading.totalMarksAwarded}
              <span className="text-lg text-slate-300 ml-1">/ {grading.totalMaxMarks}</span>
            </div>
            <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">Total Page Score</span>
          </div>
        </div>

        <div className="bg-indigo-50 border-l-4 border-indigo-400 p-4 mb-6 rounded-r-lg">
          <p className="text-slate-700 italic text-sm">
            "{grading.feedbackSummary}"
          </p>
        </div>

        <div className="space-y-4 flex-1">
          <h5 className="font-bold text-slate-800 text-sm uppercase tracking-wide flex items-center gap-2">
            <Calculator className="w-4 h-4" /> Itemized Grading
          </h5>
          {grading.questions.map((q, idx) => (
            <div key={idx} className="border border-slate-100 rounded-lg p-4 hover:border-slate-300 transition-all bg-slate-50/30">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-slate-800">Question {q.questionNumber}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                    q.status === 'Correct' ? 'bg-emerald-100 text-emerald-700' :
                    q.status === 'Partial' ? 'bg-amber-100 text-amber-700' :
                    'bg-rose-100 text-rose-700'
                  }`}>
                    {q.status === 'Correct' ? <CheckCircle2 className="w-3 h-3" /> : 
                     q.status === 'Partial' ? <Info className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {q.status}
                  </span>
                  <span className="text-slate-600 font-bold text-sm">{q.marksAwarded}/{q.maxMarks}</span>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{q.teacherFeedback}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GradeCard;
