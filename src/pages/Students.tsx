import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, UserPlus, Eye, Trash2, Filter } from "lucide-react";
import { getAllStudents, deleteStudent, type Student } from "../lib/db";

export default function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [filtered, setFiltered] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const data = await getAllStudents();
      setStudents(data);
      setFiltered(data);
    } catch (e) {
      console.error("Failed to load students:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    let result = students;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (s) =>
          s.first_name.toLowerCase().includes(q) ||
          s.last_name.toLowerCase().includes(q) ||
          s.student_id.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "All") {
      result = result.filter((s) => s.status === statusFilter);
    }
    setFiltered(result);
  }, [search, statusFilter, students]);

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Are you sure you want to remove ${name}? This will also delete all their scores.`)) return;
    await deleteStudent(id);
    await load();
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Students</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {filtered.length} student{filtered.length !== 1 ? "s" : ""} found
          </p>
        </div>
        <Link
          to="/students/enroll"
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Enroll Student
        </Link>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search by name or student ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="pl-10 pr-8 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-light appearance-none"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Graduated">Graduated</option>
            <option value="Transferred">Transferred</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 dark:text-slate-500">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-400 dark:text-slate-500 mb-2">No students found</p>
          <Link to="/students/enroll" className="text-primary text-sm hover:underline">
            Enroll your first student
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                <th className="text-left px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Student ID</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Name</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Gender</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Class</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Year</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400">{s.student_id}</td>
                  <td className="px-4 py-3">
                    <div>
                      <span className="font-medium text-slate-800 dark:text-slate-100">
                        {s.last_name}, {s.first_name}
                      </span>
                      {s.other_names && (
                        <span className="text-slate-400 dark:text-slate-500 ml-1">{s.other_names}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{s.gender}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{s.class}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{s.year_enrolled}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/students/${s.id}`}
                        className="p-2 text-slate-400 dark:text-slate-500 hover:text-primary rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(s.id!, `${s.first_name} ${s.last_name}`)}
                        className="p-2 text-slate-400 dark:text-slate-500 hover:text-danger rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        title="Delete student"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Active: "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-700/50",
    Graduated: "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-700/50",
    Transferred: "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-700/50",
    Suspended: "bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-700/50",
  };
  return (
    <span className={`text-xs px-2 py-1 rounded-full border ${colors[status] || "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400"}`}>
      {status}
    </span>
  );
}
