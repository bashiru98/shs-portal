import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, User, BookOpen } from "lucide-react";
import { getStudentById, getScoresForStudent, getSetting, type Student, type Score, ALL_SUBJECTS, calculateGrade } from "../lib/db";

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [scores, setScores] = useState<Score[]>([]);
  const [term, setTerm] = useState("Term 1");
  const [academicYear, setAcademicYear] = useState("2025/2026");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const ay = await getSetting("academic_year");
        const ct = await getSetting("current_term");
        if (ay) setAcademicYear(ay);
        if (ct) setTerm(ct);
      } catch {}
    }
    load();
  }, []);

  useEffect(() => {
    async function load() {
      if (!id) return;
      setLoading(true);
      try {
        const s = await getStudentById(Number(id));
        setStudent(s);
        if (s) {
          const sc = await getScoresForStudent(s.id!, term, academicYear);
          setScores(sc);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, term, academicYear]);

  if (loading) return <div className="p-8 text-slate-400 dark:text-slate-500">Loading...</div>;
  if (!student) return <div className="p-8 text-slate-400 dark:text-slate-500">Student not found.</div>;

  const scoreMap = new Map(scores.map((s) => [s.subject, s]));
  const totalAll = scores.reduce((sum, s) => sum + (s.total_score || 0), 0);
  const avgAll = scores.length > 0 ? totalAll / scores.length : 0;

  return (
    <div className="p-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Student Info Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-primary-light/10 dark:bg-primary/20 rounded-full flex items-center justify-center">
            <User className="w-7 h-7 text-primary" />
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-slate-800 dark:text-white">
              {student.last_name}, {student.first_name} {student.other_names}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-mono">{student.student_id}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <Detail label="Gender" value={student.gender} />
              <Detail label="Date of Birth" value={student.date_of_birth} />
              <Detail label="Class" value={student.class} />
              <Detail label="House" value={student.house || "--"} />
              <Detail label="Year Enrolled" value={String(student.year_enrolled)} />
              <Detail label="Status" value={student.status} />
              <Detail label="Guardian" value={student.guardian_name || "--"} />
              <Detail label="Guardian Phone" value={student.guardian_phone || "--"} />
            </div>
          </div>
        </div>
      </div>

      {/* Scores Section */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Academic Scores</h2>
          </div>
          <div className="flex gap-2">
            <select
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
            >
              <option>Term 1</option>
              <option>Term 2</option>
              <option>Term 3</option>
            </select>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-28 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
              placeholder="2025/2026"
            />
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
              <th className="text-left px-4 py-2.5 font-semibold text-slate-600 dark:text-slate-400">Subject</th>
              <th className="text-center px-4 py-2.5 font-semibold text-slate-600 dark:text-slate-400">Class (30%)</th>
              <th className="text-center px-4 py-2.5 font-semibold text-slate-600 dark:text-slate-400">Exam (70%)</th>
              <th className="text-center px-4 py-2.5 font-semibold text-slate-600 dark:text-slate-400">Total (100%)</th>
              <th className="text-center px-4 py-2.5 font-semibold text-slate-600 dark:text-slate-400">Grade</th>
              <th className="text-left px-4 py-2.5 font-semibold text-slate-600 dark:text-slate-400">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {ALL_SUBJECTS.map((subject, i) => {
              const sc = scoreMap.get(subject);
              const total = sc ? (sc.total_score ?? sc.class_score + sc.exam_score) : null;
              const gradeInfo = total !== null ? calculateGrade(total) : null;
              return (
                <tr key={subject} className={`border-b border-slate-100 dark:border-slate-800 ${i === 3 ? "border-b-2 border-b-slate-300 dark:border-b-slate-600" : ""}`}>
                  <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">{subject}</td>
                  <td className="text-center px-4 py-2.5 text-slate-600 dark:text-slate-400">{sc?.class_score ?? "--"}</td>
                  <td className="text-center px-4 py-2.5 text-slate-600 dark:text-slate-400">{sc?.exam_score ?? "--"}</td>
                  <td className="text-center px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">{total ?? "--"}</td>
                  <td className="text-center px-4 py-2.5">
                    {gradeInfo ? (
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${getGradeColor(gradeInfo.grade)}`}>
                        {gradeInfo.grade}
                      </span>
                    ) : "--"}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{gradeInfo?.remarks ?? "--"}</td>
                </tr>
              );
            })}
          </tbody>
          {scores.length > 0 && (
            <tfoot>
              <tr className="bg-slate-50 dark:bg-slate-800/50 font-semibold">
                <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">Average</td>
                <td colSpan={2}></td>
                <td className="text-center px-4 py-2.5 text-slate-800 dark:text-slate-200">{avgAll.toFixed(1)}</td>
                <td className="text-center px-4 py-2.5">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${getGradeColor(calculateGrade(avgAll).grade)}`}>
                    {calculateGrade(avgAll).grade}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{calculateGrade(avgAll).remarks}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400 dark:text-slate-500">{label}</p>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{value}</p>
    </div>
  );
}

function getGradeColor(grade: string): string {
  if (grade.startsWith("A")) return "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400";
  if (grade.startsWith("B")) return "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400";
  if (grade.startsWith("C")) return "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400";
  if (grade.startsWith("D")) return "bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400";
  if (grade.startsWith("E")) return "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400";
  return "bg-red-200 dark:bg-red-900/40 text-red-800 dark:text-red-400";
}
