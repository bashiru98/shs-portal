import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users, UserCheck, UserPlus, ClipboardList, TrendingUp,
  GraduationCap, BookOpen, Trophy, ArrowRight,
  BarChart3, Loader2, Star, ChevronRight, Atom,
  FlaskConical, Dna, Binary, Globe, Calculator, Beaker, Languages,
} from "lucide-react";
import {
  getStudentCount, getActiveStudentCount, getSetting,
  getGenderDistribution, getHouseDistribution, getClassDistribution,
  getGradeDistributionData, getSubjectAverages, getTopStudents,
  getTotalScoreCount, getOverallClassAverage,
  type GenderCount, type HouseCount, type ClassCount,
  type GradeDistribution, type SubjectAverage, type TopStudent,
  CORE_SUBJECTS,
} from "../lib/db";
import { useDarkMode } from "../hooks/useDarkMode";
import { useNetworkStatus } from "../hooks/useNetworkStatus";
import { Wifi, WifiOff } from "lucide-react";

interface DashboardData {
  total: number;
  active: number;
  schoolName: string;
  academicYear: string;
  currentTerm: string;
  genders: GenderCount[];
  houses: HouseCount[];
  classes: ClassCount[];
  grades: GradeDistribution[];
  subjectAvgs: SubjectAverage[];
  topStudents: TopStudent[];
  scoreCount: number;
  classAverage: number;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { dark } = useDarkMode();
  const network = useNetworkStatus();

  useEffect(() => {
    async function load() {
      try {
        const [total, active, schoolName, academicYear, currentTerm] = await Promise.all([
          getStudentCount(), getActiveStudentCount(),
          getSetting("school_name"), getSetting("academic_year"), getSetting("current_term"),
        ]);
        const ay = academicYear || "2025/2026";
        const ct = currentTerm || "Term 1";
        const [genders, houses, classes, grades, subjectAvgs, topStudents, scoreCount, classAverage] =
          await Promise.all([
            getGenderDistribution(), getHouseDistribution(), getClassDistribution(),
            getGradeDistributionData(ct, ay), getSubjectAverages(ct, ay),
            getTopStudents(ct, ay, 5), getTotalScoreCount(ct, ay), getOverallClassAverage(ct, ay),
          ]);
        setData({
          total, active, schoolName: schoolName || "Ghana Senior High School",
          academicYear: ay, currentTerm: ct,
          genders, houses, classes, grades, subjectAvgs, topStudents, scoreCount, classAverage,
        });
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }
  if (!data) return null;

  const maleCount = data.genders.find((g) => g.gender === "Male")?.count || 0;
  const femaleCount = data.genders.find((g) => g.gender === "Female")?.count || 0;
  const totalGrades = data.grades.reduce((s, g) => s + g.count, 0);

  return (
    <div className="min-h-screen mesh-gradient overflow-y-auto" style={{ background: dark ? "#0f172a" : "#f8fafc" }}>
      {/* -- Header -- */}
      <header
        className="relative border-b border-slate-200/80 dark:border-slate-700/60"
        style={{ background: dark ? "linear-gradient(to right, #0f172a, #0f172a, rgba(13,148,136,0.06))" : "linear-gradient(to right, #fff, #fff, rgba(13,148,136,0.03))" }}
      >
        {/* Top accent bar */}
        <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: "linear-gradient(to right, #0d9488, #14b8a6, #0d9488)" }} />
        <div className="px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-teal"
              style={{ background: "linear-gradient(135deg, #0d9488, #06b6d4)" }}
            >
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">{data.schoolName}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Pill color="teal">{data.academicYear}</Pill>
                <Pill color="violet">{data.currentTerm}</Pill>
                <Pill color="slate">General Science</Pill>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-[3px] rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                  network.online
                    ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200/50 dark:border-emerald-700/50"
                    : "text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-slate-200/50 dark:border-slate-700/50"
                }`}>
                  {network.online ? (
                    <Wifi className="w-3 h-3" />
                  ) : (
                    <WifiOff className="w-3 h-3" />
                  )}
                  <span className={`w-1.5 h-1.5 rounded-full ${network.online ? "bg-emerald-400 animate-pulse" : "bg-slate-400 dark:bg-slate-500"}`} />
                  {network.online ? "Online" : "Offline"}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right hidden md:block">
            <p className="text-[10px] uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500 font-bold">Today</p>
            <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
              {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
        </div>
      </header>

      <div className="px-8 py-6 space-y-6 relative z-10">
        {/* -- Stats Grid -- */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={<Users className="w-5 h-5" />} label="Total Students" value={data.total} color="teal" />
          <StatCard icon={<UserCheck className="w-5 h-5" />} label="Active Students" value={data.active} color="emerald" />
          <StatCard icon={<ClipboardList className="w-5 h-5" />} label="Scores Recorded" value={data.scoreCount} color="violet" />
          <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Class Average" value={data.classAverage} suffix="%" color="amber" />
        </div>

        {/* -- Row: Actions + Leaderboard -- */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-2 space-y-3">
            <Label>Quick Actions</Label>
            <ActionCard to="/students/enroll" icon={<UserPlus className="w-5 h-5" />} title="Enroll Student" sub="Register into General Science" color="teal" />
            <ActionCard to="/scores" icon={<ClipboardList className="w-5 h-5" />} title="Score Sheet" sub="Open the spreadsheet editor" color="violet" />
            <ActionCard to="/reports" icon={<BarChart3 className="w-5 h-5" />} title="View Reports" sub="Rankings & performance analysis" color="amber" />

            {/* Gender Ratio Card */}
            <Label>Gender Ratio</Label>
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-6 mb-4">
                <div className="flex-1 text-center">
                  <p className="text-2xl font-bold tabular-nums" style={{ color: "#3b82f6" }}>{maleCount}</p>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500 font-bold mt-0.5">Male</p>
                </div>
                <div className="w-px h-8 bg-slate-200/80 dark:bg-slate-700/80" />
                <div className="flex-1 text-center">
                  <p className="text-2xl font-bold tabular-nums" style={{ color: "#ec4899" }}>{femaleCount}</p>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500 font-bold mt-0.5">Female</p>
                </div>
              </div>
              {data.active > 0 && (
                <div className="h-2.5 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800">
                  <div className="h-full rounded-l-full" style={{ width: `${(maleCount / data.active) * 100}%`, background: "linear-gradient(90deg, #3b82f6, #6366f1)" }} />
                  <div className="h-full rounded-r-full" style={{ width: `${(femaleCount / data.active) * 100}%`, background: "linear-gradient(90deg, #ec4899, #f43f5e)" }} />
                </div>
              )}
            </div>
          </div>

          {/* Leaderboard */}
          <div className="lg:col-span-3">
            <Label badge={data.currentTerm}>Top Performers</Label>
            <div className="glass-card rounded-2xl overflow-hidden">
              {data.topStudents.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <Trophy className="w-10 h-10 text-slate-200 dark:text-slate-700 mx-auto mb-3" />
                  <p className="text-sm text-slate-400 dark:text-slate-500">No scores recorded yet</p>
                  <p className="text-xs text-slate-300 dark:text-slate-600 mt-1">Enter scores to see rankings</p>
                </div>
              ) : (
                <>
                  {data.topStudents.map((s, i) => (
                    <div
                      key={s.student_id}
                      className={`flex items-center gap-4 px-5 py-4 transition-colors ${
                        i < data.topStudents.length - 1 ? "border-b border-slate-100/80 dark:border-slate-700/50" : ""
                      } ${i === 0 ? "bg-gradient-to-r from-amber-50/40 dark:from-amber-900/10 to-transparent" : "hover:bg-slate-50/50 dark:hover:bg-slate-800/20"}`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                        i === 0 ? "text-white shadow-lg" : i === 1 ? "text-white shadow" : i === 2 ? "text-white shadow" : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                      }`} style={i === 0 ? { background: "linear-gradient(135deg, #f59e0b, #eab308)" } : i === 1 ? { background: "linear-gradient(135deg, #94a3b8, #64748b)" } : i === 2 ? { background: "linear-gradient(135deg, #f97316, #ea580c)" } : undefined}>
                        {i === 0 ? <Star className="w-4 h-4" /> : i + 1}
                      </div>

                      <div className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                        style={{ background: `linear-gradient(135deg, ${nameColor(s.student_name)})` }}>
                        {s.student_name.split(" ").map((n) => n[0]).join("")}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{s.student_name}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">{s.student_id}</p>
                      </div>

                      <p className="text-lg font-bold tabular-nums" style={{ color: "#0d9488" }}>{s.avg_score}</p>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${gradeBadge(s.grade)}`}>
                        {s.grade}
                      </span>
                    </div>
                  ))}
                  <Link to="/reports" className="flex items-center justify-center gap-1.5 px-5 py-3 text-xs font-medium text-primary hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors border-t border-slate-100 dark:border-slate-700/50">
                    View Full Rankings <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* -- Row: Subject Performance + Grades + Houses -- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Subject Performance */}
          <div className="lg:col-span-2">
            <Label badge="Average Scores">Subject Performance</Label>
            <div className="glass-card rounded-2xl p-6">
              {data.subjectAvgs.length === 0 ? (
                <Empty icon={<BookOpen className="w-10 h-10" />} text="No score data yet" />
              ) : (
                <div className="space-y-3.5">
                  {data.subjectAvgs.map((sa, i) => {
                    const isCore = (CORE_SUBJECTS as readonly string[]).includes(sa.subject);
                    const pct = Math.min(100, sa.avg_score);
                    return (
                      <div key={sa.subject} className="group">
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${isCore ? "bg-primary" : "bg-accent"}`} />
                            <span className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{sa.subject}</span>
                            {i === 0 && <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-[9px] font-bold">BEST</span>}
                          </div>
                          <span className="text-[13px] font-bold tabular-nums text-slate-800 dark:text-slate-200">{sa.avg_score}</span>
                        </div>
                        <div className="h-[10px] bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700 ease-out group-hover:brightness-110"
                            style={{
                              width: `${pct}%`,
                              background: isCore
                                ? "linear-gradient(90deg, #0d9488, #06b6d4)"
                                : "linear-gradient(90deg, #8b5cf6, #a855f7)",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex items-center gap-4 pt-2 mt-2 border-t border-slate-100 dark:border-slate-700/50">
                    <span className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500">
                      <span className="w-2 h-2 rounded-full bg-primary" /> Core
                    </span>
                    <span className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500">
                      <span className="w-2 h-2 rounded-full bg-accent" /> Elective
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Grade Distribution */}
          <div>
            <Label>Grade Distribution</Label>
            <div className="glass-card rounded-2xl p-6">
              {data.grades.length === 0 ? (
                <Empty icon={<BarChart3 className="w-10 h-10" />} text="No grades yet" />
              ) : (
                <div className="space-y-2.5">
                  {["A1", "B2", "B3", "C4", "C5", "C6", "D7", "E8", "F9"].map((grade) => {
                    const count = data.grades.find((g) => g.grade === grade)?.count || 0;
                    if (count === 0 && totalGrades > 0) return null;
                    const pct = totalGrades > 0 ? (count / totalGrades) * 100 : 0;
                    return (
                      <div key={grade} className="flex items-center gap-2.5 group">
                        <span className={`w-9 text-center text-[10px] font-bold py-[3px] rounded ${gradeBadge(grade)}`}>
                          {grade}
                        </span>
                        <div className="flex-1 h-[8px] bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500 group-hover:brightness-110"
                            style={{ width: `${Math.max(pct, 3)}%`, background: gradeBarColor(grade) }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold tabular-nums text-slate-500 dark:text-slate-400 w-8 text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Houses Mini */}
            <div className="mt-6">
              <Label>Houses</Label>
              <div className="glass-card rounded-2xl p-5 space-y-3">
                {data.houses.length === 0 ? (
                  <p className="text-sm text-slate-400 dark:text-slate-500 text-center">No data</p>
                ) : data.houses.map((h, i) => {
                  const houseColors = ["#f59e0b", "#3b82f6", "#10b981", "#8b5cf6"];
                  const maxC = data.houses[0]?.count || 1;
                  return (
                    <div key={h.house}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[12px] font-medium text-slate-600 dark:text-slate-400 truncate">{h.house.replace(" House", "")}</span>
                        <span className="text-[12px] font-bold tabular-nums text-slate-700 dark:text-slate-300">{h.count}</span>
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${(h.count / maxC) * 100}%`, background: houseColors[i % houseColors.length] }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* -- Row: Classes + Subjects -- */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Class Tiles */}
          <div>
            <Label>Classes</Label>
            <div className="grid grid-cols-2 gap-3">
              {data.classes.length === 0 ? (
                <p className="col-span-2 text-sm text-slate-400 dark:text-slate-500 text-center py-8">No students enrolled</p>
              ) : data.classes.map((c, i) => {
                const bgs = [
                  "linear-gradient(135deg, #0d9488, #06b6d4)",
                  "linear-gradient(135deg, #8b5cf6, #a855f7)",
                  "linear-gradient(135deg, #3b82f6, #6366f1)",
                  "linear-gradient(135deg, #f59e0b, #f97316)",
                ];
                return (
                  <div key={c.class} className="rounded-2xl p-5 text-white shine" style={{ background: bgs[i % bgs.length] }}>
                    <p className="text-3xl font-bold tabular-nums">{c.count}</p>
                    <p className="text-[11px] text-white/70 font-medium mt-0.5">{c.class}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subject Cards */}
          <div>
            <Label>Programme Subjects</Label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { name: "English Language", type: "Core", icon: <Languages className="w-4 h-4" /> },
                { name: "Core Mathematics", type: "Core", icon: <Calculator className="w-4 h-4" /> },
                { name: "Integrated Science", type: "Core", icon: <Beaker className="w-4 h-4" /> },
                { name: "Social Studies", type: "Core", icon: <Globe className="w-4 h-4" /> },
                { name: "Physics", type: "Elective", icon: <Atom className="w-4 h-4" /> },
                { name: "Chemistry", type: "Elective", icon: <FlaskConical className="w-4 h-4" /> },
                { name: "Biology", type: "Elective", icon: <Dna className="w-4 h-4" /> },
                { name: "Elective Maths", type: "Elective", icon: <Binary className="w-4 h-4" /> },
              ].map((s) => (
                <div key={s.name} className="glass-card-hover rounded-xl px-4 py-3 cursor-default">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                      style={{
                        background: s.type === "Core"
                          ? "linear-gradient(135deg, #0d9488, #06b6d4)"
                          : "linear-gradient(135deg, #8b5cf6, #a855f7)",
                      }}
                    >
                      {s.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-slate-700 dark:text-slate-300 truncate">{s.name}</p>
                      <p className="text-[9px] uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500 font-bold">{s.type}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="h-2" />
      </div>
    </div>
  );
}

/* -- Components -- */

function Pill({ children, color }: { children: React.ReactNode; color: "teal" | "violet" | "slate" }) {
  const styles = {
    teal: "text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 border-teal-200/50 dark:border-teal-700/50",
    violet: "text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/30 border-violet-200/50 dark:border-violet-700/50",
    slate: "text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-slate-200/50 dark:border-slate-700/50",
  };
  return (
    <span className={`px-2.5 py-[3px] rounded-md text-[10px] font-bold uppercase tracking-wider border ${styles[color]}`}>
      {children}
    </span>
  );
}

function Label({ children, badge }: { children: React.ReactNode; badge?: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">{children}</span>
      {badge && <span className="px-2 py-0.5 rounded-full bg-primary/5 dark:bg-primary/10 text-primary text-[9px] font-bold">{badge}</span>}
    </div>
  );
}

function StatCard({ icon, label, value, color, suffix }: {
  icon: React.ReactNode; label: string; value: number; color: string; suffix?: string;
}) {
  const gradients: Record<string, string> = {
    teal: "linear-gradient(135deg, #0d9488, #14b8a6)",
    emerald: "linear-gradient(135deg, #059669, #10b981)",
    violet: "linear-gradient(135deg, #8b5cf6, #a855f7)",
    amber: "linear-gradient(135deg, #f59e0b, #f97316)",
  };
  const glows: Record<string, string> = {
    teal: "0 4px 14px rgba(13,148,136,0.15)", emerald: "0 4px 14px rgba(5,150,105,0.15)",
    violet: "0 4px 14px rgba(139,92,246,0.15)", amber: "0 4px 14px rgba(245,158,11,0.15)",
  };
  return (
    <div className="glass-card-hover rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
          style={{ background: gradients[color], boxShadow: glows[color] }}
        >
          {icon}
        </div>
      </div>
      <p className="text-[28px] font-bold text-slate-800 dark:text-white tabular-nums tracking-tight leading-none">
        {value}{suffix && <span className="text-lg text-slate-400 dark:text-slate-500">{suffix}</span>}
      </p>
      <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium mt-1.5">{label}</p>
    </div>
  );
}

function ActionCard({ to, icon, title, sub, color }: {
  to: string; icon: React.ReactNode; title: string; sub: string; color: string;
}) {
  const gradients: Record<string, string> = {
    teal: "linear-gradient(135deg, #0d9488, #06b6d4)",
    violet: "linear-gradient(135deg, #8b5cf6, #a855f7)",
    amber: "linear-gradient(135deg, #f59e0b, #f97316)",
  };
  return (
    <Link to={to} className="group glass-card-hover rounded-xl px-4 py-3.5 flex items-center gap-4">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform"
        style={{ background: gradients[color] }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</p>
        <p className="text-[11px] text-slate-400 dark:text-slate-500">{sub}</p>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
    </Link>
  );
}

function Empty({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="py-10 text-center">
      <div className="text-slate-200 dark:text-slate-700 mx-auto mb-2 flex justify-center">{icon}</div>
      <p className="text-sm text-slate-400 dark:text-slate-500">{text}</p>
    </div>
  );
}

/* -- Helpers -- */

function nameColor(name: string): string {
  const g = ["#0d9488,#06b6d4", "#8b5cf6,#a855f7", "#3b82f6,#6366f1", "#f59e0b,#f97316", "#ec4899,#f43f5e", "#10b981,#06b6d4", "#6366f1,#8b5cf6"];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return g[Math.abs(h) % g.length];
}

function gradeBadge(grade: string): string {
  if (grade === "A1") return "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400";
  if (grade === "B2") return "bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-400";
  if (grade === "B3") return "bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-400";
  if (grade.startsWith("C")) return "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400";
  if (grade === "D7") return "bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400";
  if (grade === "E8") return "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400";
  return "bg-red-200 dark:bg-red-900/40 text-red-800 dark:text-red-400";
}

function gradeBarColor(grade: string): string {
  if (grade === "A1") return "linear-gradient(90deg, #10b981, #059669)";
  if (grade === "B2") return "linear-gradient(90deg, #14b8a6, #0d9488)";
  if (grade === "B3") return "linear-gradient(90deg, #06b6d4, #0891b2)";
  if (grade === "C4") return "linear-gradient(90deg, #f59e0b, #d97706)";
  if (grade === "C5") return "linear-gradient(90deg, #eab308, #ca8a04)";
  if (grade === "C6") return "linear-gradient(90deg, #f97316, #ea580c)";
  if (grade === "D7") return "linear-gradient(90deg, #fb923c, #f97316)";
  if (grade === "E8") return "linear-gradient(90deg, #ef4444, #dc2626)";
  return "linear-gradient(90deg, #dc2626, #b91c1c)";
}
