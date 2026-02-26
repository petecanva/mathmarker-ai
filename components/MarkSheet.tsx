
import React from 'react';
import { StudentGrading } from '../types';
import { Download, FileText, User, Hash, Star } from 'lucide-react';

interface MarkSheetProps {
  gradings: StudentGrading[];
}

const MarkSheet: React.FC<MarkSheetProps> = ({ gradings }) => {
  // Aggregate by student ID in case one student spans multiple pages
  const students = React.useMemo(() => {
    const map = new Map<string, { name: string; id: string; scored: number; total: number; pages: number }>();
    
    gradings.forEach(g => {
      const key = g.studentId || g.studentName;
      if (!map.has(key)) {
        map.set(key, { name: g.studentName, id: g.studentId, scored: 0, total: 0, pages: 0 });
      }
      const existing = map.get(key)!;
      existing.scored += g.totalMarksAwarded;
      existing.total += g.totalMaxMarks;
      existing.pages += 1;
    });

    return Array.from(map.values()).sort((a, b) => b.scored / b.total - a.scored / a.total);
  }, [gradings]);

  const getGrade = (score: number, total: number) => {
    const pct = (score / total) * 100;
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B';
    if (pct >= 60) return 'C';
    if (pct >= 50) return 'D';
    return 'F';
  };

  const exportToCSV = () => {
    const headers = ['Student Name', 'Student ID', 'Pages', 'Score', 'Max Marks', 'Percentage', 'Grade'];
    const rows = students.map(s => {
      const percentage = ((s.scored / s.total) * 100).toFixed(1);
      const grade = getGrade(s.scored, s.total);
      return [
        `"${s.name.replace(/"/g, '""')}"`,
        `"${s.id.replace(/"/g, '""')}"`,
        s.pages,
        s.scored,
        s.total,
        `${percentage}%`,
        grade
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `marksheet_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-600" />
          Final Marksheet
        </h3>
        <button 
          onClick={exportToCSV}
          className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 uppercase text-xs font-bold">
              <th className="px-6 py-4 border-b border-slate-200">
                <div className="flex items-center gap-2"><User className="w-4 h-4" /> Student Name</div>
              </th>
              <th className="px-6 py-4 border-b border-slate-200">
                <div className="flex items-center gap-2"><Hash className="w-4 h-4" /> Student ID</div>
              </th>
              <th className="px-6 py-4 border-b border-slate-200">Pages</th>
              <th className="px-6 py-4 border-b border-slate-200">Score</th>
              <th className="px-6 py-4 border-b border-slate-200">Percentage</th>
              <th className="px-6 py-4 border-b border-slate-200">
                <div className="flex items-center gap-2"><Star className="w-4 h-4" /> Grade</div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map((student, idx) => {
              const percentage = ((student.scored / student.total) * 100).toFixed(1);
              const grade = getGrade(student.scored, student.total);
              
              return (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-slate-800 font-medium">{student.name}</td>
                  <td className="px-6 py-4 text-slate-600">{student.id}</td>
                  <td className="px-6 py-4 text-slate-600">{student.pages}</td>
                  <td className="px-6 py-4 text-slate-800 font-bold">
                    {student.scored} <span className="text-slate-400 font-normal">/ {student.total}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${Number(percentage) > 60 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-slate-600">{percentage}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      grade.startsWith('A') ? 'bg-emerald-100 text-emerald-700' :
                      grade.startsWith('B') ? 'bg-blue-100 text-blue-700' :
                      grade.startsWith('F') ? 'bg-rose-100 text-rose-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {grade}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MarkSheet;
