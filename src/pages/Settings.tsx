import { useEffect, useState } from "react";
import { Settings as SettingsIcon, Save, CheckCircle, Database, Loader2, Moon, Sun } from "lucide-react";
import { getSetting, setSetting } from "../lib/db";
import { seedDatabase } from "../lib/seed";
import { useDarkMode } from "../hooks/useDarkMode";

export default function Settings() {
  const [schoolName, setSchoolName] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [currentTerm, setCurrentTerm] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const { dark, toggle } = useDarkMode();

  useEffect(() => {
    async function load() {
      try {
        const [name, year, term] = await Promise.all([
          getSetting("school_name"),
          getSetting("academic_year"),
          getSetting("current_term"),
        ]);
        setSchoolName(name || "");
        setAcademicYear(year || "");
        setCurrentTerm(term || "");
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave() {
    setSaving(true);
    setSuccess(false);
    try {
      await Promise.all([
        setSetting("school_name", schoolName),
        setSetting("academic_year", academicYear),
        setSetting("current_term", currentTerm),
      ]);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (e) {
      console.error(e);
      alert("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-8 text-slate-400 dark:text-slate-500">Loading...</div>;

  return (
    <div className="p-8 max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-slate-700 dark:bg-slate-600 rounded-lg flex items-center justify-center text-white">
          <SettingsIcon className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Configure school and academic year details</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">School Name</label>
          <input
            type="text"
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-light"
            placeholder="e.g. Achimota Senior High School"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Academic Year</label>
          <input
            type="text"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-light"
            placeholder="e.g. 2025/2026"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Current Term</label>
          <select
            value={currentTerm}
            onChange={(e) => setCurrentTerm(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-light"
          >
            <option>Term 1</option>
            <option>Term 2</option>
            <option>Term 3</option>
          </select>
        </div>

        <div className="pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {success ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Settings"}
              </>
            )}
          </button>
        </div>

        {/* Dark Mode Toggle */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">Appearance</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Switch between light and dark mode for a comfortable viewing experience.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { if (dark) toggle(); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                !dark
                  ? "bg-white dark:bg-slate-800 border-primary text-primary shadow-sm"
                  : "bg-transparent border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
            >
              <Sun className="w-4 h-4" />
              Light
            </button>
            <button
              onClick={() => { if (!dark) toggle(); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                dark
                  ? "bg-slate-800 border-primary text-primary shadow-sm"
                  : "bg-transparent border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
            >
              <Moon className="w-4 h-4" />
              Dark
            </button>
          </div>
        </div>

        {/* Seed Data */}
        <SeedDataSection />

        {/* Info */}
        <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
          <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">About SHS Portal</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            SHS Portal is an offline-first school management system designed for Ghana Senior High Schools.
            All data is stored locally on your computer using SQLite -- no internet connection required.
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Version 0.1.0 &middot; General Science Department</p>
        </div>
      </div>
    </div>
  );
}

function SeedDataSection() {
  const [seeding, setSeeding] = useState(false);
  const [confirmStep, setConfirmStep] = useState(false);
  const [result, setResult] = useState<{ students: number; scores: number } | null>(null);
  const [error, setError] = useState("");

  async function handleSeed() {
    if (!confirmStep) {
      setConfirmStep(true);
      return;
    }
    setSeeding(true);
    setResult(null);
    setError("");
    setConfirmStep(false);
    try {
      console.log("Starting seed...");
      const res = await seedDatabase();
      console.log("Seed complete:", res);
      setResult(res);
    } catch (e: unknown) {
      console.error("Seed failed:", e);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-700/40 rounded-lg">
      <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-400 mb-1">Demo Data</h3>
      <p className="text-xs text-amber-600 dark:text-amber-500 mb-3">
        Populate the database with 60 realistic Ghana SHS students and their scores across all 8 subjects.
      </p>
      {error && (
        <p className="text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 rounded px-3 py-2 mb-3">
          Error: {error}
        </p>
      )}
      {result && (
        <p className="text-xs text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700/50 rounded px-3 py-2 mb-3">
          Seeded {result.students} students and {result.scores} score records.
        </p>
      )}
      <div className="flex items-center gap-2">
        <button
          onClick={handleSeed}
          disabled={seeding}
          className={`flex items-center gap-2 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 ${
            confirmStep ? "bg-red-600 hover:bg-red-700" : "bg-amber-600 hover:bg-amber-700"
          }`}
        >
          {seeding ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Seeding data... (this may take a moment)
            </>
          ) : confirmStep ? (
            "Click again to confirm -- this replaces all data"
          ) : (
            <>
              <Database className="w-4 h-4" />
              Load Demo Data
            </>
          )}
        </button>
        {confirmStep && !seeding && (
          <button
            onClick={() => setConfirmStep(false)}
            className="px-3 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
