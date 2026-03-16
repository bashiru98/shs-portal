import { useEffect, useState, useRef, useCallback } from "react";
import { ClipboardList, Save, CheckCircle, Loader2, Sparkles } from "lucide-react";
import {
  getAllStudents,
  upsertScore,
  getScoresForStudent,
  getSetting,
  ALL_SUBJECTS,
  calculateGrade,
  type Student,
} from "../lib/db";
import { useDarkMode } from "../hooks/useDarkMode";

interface CellData {
  classScore: string;
  examScore: string;
  dirty: boolean;
}

type ScoreGrid = Record<string, Record<string, CellData>>;

export default function Scores() {
  const [students, setStudents] = useState<Student[]>([]);
  const [term, setTerm] = useState("Term 1");
  const [academicYear, setAcademicYear] = useState("2025/2026");
  const [grid, setGrid] = useState<ScoreGrid>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dirtyCount, setDirtyCount] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  const { dark } = useDarkMode();

  useEffect(() => {
    async function init() {
      const [ay, ct] = await Promise.all([getSetting("academic_year"), getSetting("current_term")]);
      if (ay) setAcademicYear(ay);
      if (ct) setTerm(ct);
    }
    init();
  }, []);

  useEffect(() => {
    async function loadGrid() {
      setLoading(true);
      try {
        const active = (await getAllStudents()).filter((s) => s.status === "Active");
        setStudents(active);
        const g: ScoreGrid = {};
        for (const st of active) {
          const scores = await getScoresForStudent(st.id!, term, academicYear);
          const map = new Map(scores.map((s) => [s.subject, s]));
          g[st.id!] = {};
          for (const sub of ALL_SUBJECTS) {
            const ex = map.get(sub);
            g[st.id!][sub] = { classScore: ex ? String(ex.class_score) : "", examScore: ex ? String(ex.exam_score) : "", dirty: false };
          }
        }
        setGrid(g);
        setDirtyCount(0);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    }
    loadGrid();
  }, [term, academicYear]);

  const updateCell = useCallback((sid: number, sub: string, field: "classScore" | "examScore", val: string) => {
    setGrid((prev) => {
      if (val !== "" && !/^\d*\.?\d*$/.test(val)) return prev;
      const u = { ...prev };
      const ss = { ...u[sid] };
      ss[sub] = { ...ss[sub], [field]: val, dirty: true };
      u[sid] = ss;
      return u;
    });
    setDirtyCount((c) => c + 1);
    setSaved(false);
  }, []);

  async function handleSaveAll() {
    setSaving(true); setSaved(false);
    try {
      for (const st of students) {
        const sg = grid[st.id!]; if (!sg) continue;
        for (const sub of ALL_SUBJECTS) {
          const c = sg[sub]; if (!c?.dirty) continue;
          const cs = parseFloat(c.classScore) || 0, es = parseFloat(c.examScore) || 0;
          const { grade, remarks } = calculateGrade(cs + es);
          await upsertScore({ student_id: st.id!, subject: sub, term, academic_year: academicYear, class_score: cs, exam_score: es, grade, remarks });
        }
      }
      setGrid((p) => {
        const u = { ...p };
        for (const sid of Object.keys(u)) for (const s of Object.keys(u[sid])) u[sid][s] = { ...u[sid][s], dirty: false };
        return u;
      });
      setDirtyCount(0); setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  }

  function handleKeyDown(e: React.KeyboardEvent, row: number, col: number) {
    const totalCols = ALL_SUBJECTS.length * 2;
    let nr = row, nc = col;
    if (e.key === "Tab") { e.preventDefault(); if (e.shiftKey) { nc--; if (nc < 0) { nc = totalCols - 1; nr--; } } else { nc++; if (nc >= totalCols) { nc = 0; nr++; } } }
    else if (e.key === "Enter" || e.key === "ArrowDown") { e.preventDefault(); nr++; }
    else if (e.key === "ArrowUp") { e.preventDefault(); nr--; }
    else return;
    nr = Math.max(0, Math.min(students.length - 1, nr));
    nc = Math.max(0, Math.min(totalCols - 1, nc));
    const el = gridRef.current?.querySelector(`[data-row="${nr}"][data-col="${nc}"]`) as HTMLInputElement;
    el?.focus(); el?.select();
  }

  const validCount = students.filter((s) => {
    const sg = grid[s.id!];
    return sg && ALL_SUBJECTS.some((sub) => sg[sub]?.classScore || sg[sub]?.examScore);
  }).length;

  if (loading) return <div className="flex items-center justify-center h-full"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;

  return (
    <div className="flex flex-col h-screen" style={{ background: dark ? "#0f172a" : "#f8fafc" }}>
      {/* Header */}
      <div className="shrink-0 px-6 py-4 border-b border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-teal" style={{ background: "linear-gradient(135deg, #0d9488, #06b6d4)" }}>
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 dark:text-white tracking-tight">Score Sheet</h1>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">{students.length} students &middot; {validCount} with scores</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select value={term} onChange={(e) => setTerm(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-teal-400 transition-all">
              <option>Term 1</option><option>Term 2</option><option>Term 3</option>
            </select>
            <input type="text" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="w-28 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-teal-400 transition-all" />
            <button onClick={handleSaveAll} disabled={saving || dirtyCount === 0}
              className={`inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-xl transition-colors shadow-sm ${saved ? "bg-emerald-500 text-white" : dirtyCount > 0 ? "bg-teal-600 hover:bg-teal-700 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed shadow-none"}`}>
              {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : saved ? <><CheckCircle className="w-4 h-4" /> Saved</> : <><Save className="w-4 h-4" /> Save {dirtyCount > 0 && `(${dirtyCount})`}</>}
            </button>
          </div>
        </div>
      </div>

      {/* Subject pills */}
      <div className="shrink-0 px-6 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Subjects:</span>
          {ALL_SUBJECTS.map((s, i) => (
            <span key={s} className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-lg border ${i < 4 ? "bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 border-teal-200/60 dark:border-teal-700/50" : "bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 border-violet-200/60 dark:border-violet-700/50"}`}>
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Table */}
      {students.length === 0 ? (
        <div className="flex-1 flex items-center justify-center"><div className="text-center"><ClipboardList className="w-10 h-10 mx-auto mb-3 text-slate-200 dark:text-slate-700" /><p className="text-sm text-slate-400 dark:text-slate-500">No active students</p></div></div>
      ) : (
        <div ref={gridRef} className="flex-1 overflow-auto p-6">
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-8 sticky left-0 bg-slate-50 dark:bg-slate-800/50 z-10">#</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider min-w-[160px] sticky left-[32px] bg-slate-50 dark:bg-slate-800/50 z-10">Name</th>
                  <th className="px-2 py-2.5 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-12">Sex</th>
                  {ALL_SUBJECTS.map((s, i) => {
                    const isCore = i < 4;
                    return (
                      <th key={s} colSpan={2} className={`px-1 py-2.5 text-center text-xs font-semibold uppercase tracking-wider min-w-[110px] ${isCore ? "text-teal-600 dark:text-teal-400 bg-teal-50/40 dark:bg-teal-900/20" : "text-violet-600 dark:text-violet-400 bg-violet-50/30 dark:bg-violet-900/15"}`} title={s}>
                        {s.length > 12 ? s.slice(0, 10) + ".." : s}
                      </th>
                    );
                  })}
                  <th className="px-3 py-2.5 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider min-w-[70px]">Avg</th>
                </tr>
                {/* CA / EX sub-row */}
                <tr className="bg-slate-50/60 dark:bg-slate-800/30 border-b border-slate-200 dark:border-slate-700">
                  <th className="sticky left-0 bg-slate-50/60 dark:bg-slate-800/30 z-10" />
                  <th className="sticky left-[32px] bg-slate-50/60 dark:bg-slate-800/30 z-10" />
                  <th />
                  {ALL_SUBJECTS.map((s) => (
                    <React.Fragment key={s}>
                      <th className="px-1 py-1 text-center text-[9px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">CA</th>
                      <th className="px-1 py-1 text-center text-[9px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">EX</th>
                    </React.Fragment>
                  ))}
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((student, ri) => {
                  const sg = grid[student.id!] || {};
                  let sumAll = 0, countAll = 0;
                  for (const sub of ALL_SUBJECTS) {
                    const c = sg[sub];
                    if (c && (c.classScore || c.examScore)) {
                      sumAll += (parseFloat(c.classScore) || 0) + (parseFloat(c.examScore) || 0);
                      countAll++;
                    }
                  }
                  const avg = countAll > 0 ? sumAll / countAll : 0;
                  const avgG = avg > 0 ? calculateGrade(avg) : null;

                  return (
                    <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                      <td className="px-3 py-1.5 text-xs text-slate-400 dark:text-slate-500 font-mono sticky left-0 bg-white dark:bg-[#0f172a] z-10">{ri + 1}</td>
                      <td className="px-3 py-1.5 sticky left-[32px] bg-white dark:bg-[#0f172a] z-10">
                        <p className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate" style={{ maxWidth: 150 }}>{student.last_name}, {student.first_name}</p>
                        <p className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">{student.student_id}</p>
                      </td>
                      <td className="px-2 py-1.5 text-center text-xs text-slate-500 dark:text-slate-400">{student.gender === "Male" ? "M" : "F"}</td>

                      {ALL_SUBJECTS.map((sub, si) => {
                        const cell = sg[sub] || { classScore: "", examScore: "", dirty: false };
                        const cs = parseFloat(cell.classScore) || 0;
                        const es = parseFloat(cell.examScore) || 0;
                        const total = cs + es;
                        const hasVal = cell.classScore !== "" || cell.examScore !== "";
                        const grade = hasVal && total > 0 ? calculateGrade(total) : null;
                        const colCA = si * 2;
                        const colEX = si * 2 + 1;
                        const inputBase = "w-12 px-1.5 py-1 text-xs text-center rounded border transition-all focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400/30";
                        const dirtyStyle = dark
                          ? "border-amber-600 bg-amber-900/30 text-amber-300"
                          : "border-amber-300 bg-amber-50/50 text-amber-800";
                        const cleanStyle = dark
                          ? "border-transparent hover:border-slate-600 bg-transparent text-slate-100"
                          : "border-transparent hover:border-slate-200 bg-transparent text-slate-900";
                        const emptyStyle = dark
                          ? "border-transparent hover:border-slate-600 bg-transparent text-slate-600"
                          : "border-transparent hover:border-slate-200 bg-transparent text-slate-300";

                        return (
                          <React.Fragment key={sub}>
                            {/* CA */}
                            <td className="px-1 py-1 text-center">
                              <div className="relative inline-block">
                                <input
                                  data-row={ri} data-col={colCA}
                                  type="text" inputMode="decimal"
                                  value={cell.classScore}
                                  onChange={(e) => updateCell(student.id!, sub, "classScore", e.target.value)}
                                  onFocus={(e) => e.target.select()}
                                  onKeyDown={(e) => handleKeyDown(e, ri, colCA)}
                                  placeholder="--"
                                  className={`${inputBase} ${cell.dirty ? dirtyStyle : cell.classScore ? cleanStyle : emptyStyle}`}
                                />
                              </div>
                            </td>
                            {/* EX */}
                            <td className="px-1 py-1 text-center">
                              <div className="relative inline-block">
                                <input
                                  data-row={ri} data-col={colEX}
                                  type="text" inputMode="decimal"
                                  value={cell.examScore}
                                  onChange={(e) => updateCell(student.id!, sub, "examScore", e.target.value)}
                                  onFocus={(e) => e.target.select()}
                                  onKeyDown={(e) => handleKeyDown(e, ri, colEX)}
                                  placeholder="--"
                                  className={`${inputBase} ${cell.dirty ? dirtyStyle : cell.examScore ? cleanStyle : emptyStyle}`}
                                />
                                {grade && (
                                  <span className={`absolute -top-1.5 -right-1 px-1 py-0.5 text-[9px] font-bold rounded ${getGradeColor(grade.grade)}`}>
                                    {grade.grade}
                                  </span>
                                )}
                              </div>
                            </td>
                          </React.Fragment>
                        );
                      })}

                      {/* AVG */}
                      <td className="px-3 py-1.5 text-center">
                        {avg > 0 ? (
                          <div className="flex items-center justify-center gap-1">
                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums">{avg.toFixed(1)}</span>
                            {avgG && <span className={`px-1 py-0.5 text-[9px] font-bold rounded ${getGradeColor(avgG.grade)}`}>{avgG.grade}</span>}
                          </div>
                        ) : <span className="text-xs text-slate-200 dark:text-slate-700">--</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <span className="text-xs text-slate-400 dark:text-slate-500">{validCount} student{validCount !== 1 ? "s" : ""} with scores &middot; Tab / Enter to navigate &middot; CA: 0-30 &middot; Exam: 0-70</span>
            {dirtyCount > 0 && <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-semibold"><Sparkles className="w-3 h-3" /> {dirtyCount} unsaved</span>}
          </div>
        </div>
      )}
    </div>
  );
}

import React from "react";

function getGradeColor(grade: string): string {
  if (grade === "A1") return "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400";
  if (grade === "B2") return "bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-400";
  if (grade === "B3") return "bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-400";
  if (grade === "C4") return "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400";
  if (grade === "C5") return "bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400";
  if (grade === "C6") return "bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400";
  if (grade === "D7") return "bg-orange-200 dark:bg-orange-900/40 text-orange-800 dark:text-orange-400";
  if (grade === "E8") return "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400";
  return "bg-red-200 dark:bg-red-900/40 text-red-800 dark:text-red-400";
}
