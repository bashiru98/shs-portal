import { useEffect, useState } from "react";
import { BarChart3, Trophy, TrendingUp } from "lucide-react";
import { getClassScoresSummary, getSetting, calculateGrade } from "../lib/db";

interface StudentSummary {
  student_id: number;
  student_name: string;
  student_code: string;
  subject_count: number;
  avg_score: number;
}

export default function Reports() {
  const [rankings, setRankings] = useState<StudentSummary[]>([]);
  const [term, setTerm] = useState("Term 1");
  const [academicYear, setAcademicYear] = useState("2025/2026");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSettings() {
      const [ay, ct] = await Promise.all([
        getSetting("academic_year"),
        getSetting("current_term"),
      ]);
      if (ay) setAcademicYear(ay);
      if (ct) setTerm(ct);
    }
    loadSettings();
  }, []);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getClassScoresSummary(term, academicYear);
        setRankings(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [term, academicYear]);

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center text-white">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Reports & Rankings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">View class performance and student rankings</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <select
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
        >
          <option>Term 1</option>
          <option>Term 2</option>
          <option>Term 3</option>
        </select>
        <input
          type="text"
          value={academicYear}
          onChange={(e) => setAcademicYear(e.target.value)}
          className="w-32 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
          placeholder="2025/2026"
        />
      </div>

      {loading ? (
        <div className="text-slate-400 dark:text-slate-500">Loading...</div>
      ) : rankings.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
          <BarChart3 className="w-12 h-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
          <p className="text-slate-400 dark:text-slate-500">No scores recorded yet for {term} {academicYear}</p>
          <p className="text-sm text-slate-300 dark:text-slate-600 mt-1">Enroll students and enter scores to see rankings</p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {rankings.filter((r) => r.avg_score > 0).length >= 3 && (
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[1, 0, 2].map((idx) => {
                const r = rankings.filter((r) => r.avg_score > 0)[idx];
                if (!r) return null;
                const pos = idx === 0 ? 2 : idx === 1 ? 1 : 3;
                return (
                  <div
                    key={r.student_id}
                    className={`bg-white dark:bg-slate-900 rounded-xl border p-5 text-center ${
                      pos === 1 ? "border-amber-300 dark:border-amber-600/50 bg-amber-50/50 dark:bg-amber-900/10 ring-2 ring-amber-200 dark:ring-amber-700/50" : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-2 ${
                      pos === 1 ? "bg-amber-100 dark:bg-amber-900/40" : pos === 2 ? "bg-slate-100 dark:bg-slate-800" : "bg-orange-100 dark:bg-orange-900/40"
                    }`}>
                      <Trophy className={`w-6 h-6 ${
                        pos === 1 ? "text-amber-500 dark:text-amber-400" : pos === 2 ? "text-slate-400 dark:text-slate-500" : "text-orange-400 dark:text-orange-400"
                      }`} />
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">{pos === 1 ? "1st" : pos === 2 ? "2nd" : "3rd"} Place</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{r.student_name}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">{r.student_code}</p>
                    <div className="mt-2">
                      <span className="text-2xl font-bold text-primary">{r.avg_score}</span>
                      <span className="text-sm text-slate-400 dark:text-slate-500 ml-1">avg</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{r.subject_count} subjects</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full Rankings Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                  <th className="text-center px-4 py-3 font-semibold text-slate-600 dark:text-slate-400 w-16">Pos</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Student ID</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Name</th>
                  <th className="text-center px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Subjects</th>
                  <th className="text-center px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Avg Score</th>
                  <th className="text-center px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Grade</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {rankings.map((r, i) => {
                  const g = r.avg_score > 0 ? calculateGrade(r.avg_score) : null;
                  return (
                    <tr key={r.student_id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/20">
                      <td className="text-center px-4 py-2.5">
                        {r.avg_score > 0 ? (
                          <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                            i === 0 ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400" :
                            i === 1 ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400" :
                            i === 2 ? "bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400" :
                            "text-slate-400 dark:text-slate-500"
                          }`}>
                            {i + 1}
                          </span>
                        ) : "--"}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-500 dark:text-slate-400">{r.student_code}</td>
                      <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-100">{r.student_name}</td>
                      <td className="text-center px-4 py-2.5 text-slate-600 dark:text-slate-400">{r.subject_count}</td>
                      <td className="text-center px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                        {r.avg_score > 0 ? r.avg_score : "--"}
                      </td>
                      <td className="text-center px-4 py-2.5">
                        {g ? <span className="font-medium text-primary">{g.grade}</span> : "--"}
                      </td>
                      <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{g?.remarks ?? "No scores"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Stats Summary */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {(() => {
              const scored = rankings.filter((r) => r.avg_score > 0);
              if (scored.length === 0) return null;
              const highest = Math.max(...scored.map((r) => r.avg_score));
              const lowest = Math.min(...scored.map((r) => r.avg_score));
              const classAvg = scored.reduce((sum, r) => sum + r.avg_score, 0) / scored.length;
              return (
                <>
                  <StatCard label="Class Average" value={classAvg.toFixed(1)} icon={<TrendingUp className="w-5 h-5" />} />
                  <StatCard label="Highest Average" value={String(highest)} icon={<Trophy className="w-5 h-5" />} />
                  <StatCard label="Lowest Average" value={String(lowest)} icon={<BarChart3 className="w-5 h-5" />} />
                </>
              );
            })()}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex items-center gap-3">
      <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-slate-400 dark:text-slate-500">{icon}</div>
      <div>
        <p className="text-xs text-slate-400 dark:text-slate-500">{label}</p>
        <p className="text-xl font-bold text-slate-800 dark:text-white">{value}</p>
      </div>
    </div>
  );
}
