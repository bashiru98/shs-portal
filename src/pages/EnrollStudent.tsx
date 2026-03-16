import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, ArrowLeft } from "lucide-react";
import { createStudent, generateStudentId } from "../lib/db";

const HOUSES = ["Kwame Nkrumah House", "J.B. Danquah House", "Aggrey House", "Guggisberg House"];
const CLASSES = ["Science 1", "Science 2", "Science 3", "Science 4"];

export default function EnrollStudent() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    other_names: "",
    gender: "Male" as "Male" | "Female",
    date_of_birth: "",
    guardian_name: "",
    guardian_phone: "",
    house: HOUSES[0],
    class: CLASSES[0],
    year_enrolled: new Date().getFullYear(),
  });

  function updateField(field: string, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.first_name.trim() || !form.last_name.trim()) {
      setError("First name and last name are required.");
      return;
    }
    if (!form.date_of_birth) {
      setError("Date of birth is required.");
      return;
    }

    setSaving(true);
    try {
      const studentId = await generateStudentId(form.year_enrolled);
      await createStudent({
        ...form,
        student_id: studentId,
        status: "Active",
      });
      navigate("/students");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to enroll student.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-8 max-w-2xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white">
          <UserPlus className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Enroll New Student</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">General Science Programme</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 rounded-lg text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-5">
        {/* Personal Info */}
        <fieldset>
          <legend className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Personal Information</legend>
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name *" value={form.first_name} onChange={(v) => updateField("first_name", v)} />
            <Input label="Last Name *" value={form.last_name} onChange={(v) => updateField("last_name", v)} />
            <Input label="Other Names" value={form.other_names} onChange={(v) => updateField("other_names", v)} />
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Gender *</label>
              <select
                value={form.gender}
                onChange={(e) => updateField("gender", e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-light"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <Input
              label="Date of Birth *"
              type="date"
              value={form.date_of_birth}
              onChange={(v) => updateField("date_of_birth", v)}
            />
          </div>
        </fieldset>

        {/* Guardian */}
        <fieldset>
          <legend className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Guardian Information</legend>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Guardian Name" value={form.guardian_name} onChange={(v) => updateField("guardian_name", v)} />
            <Input label="Guardian Phone" value={form.guardian_phone} onChange={(v) => updateField("guardian_phone", v)} placeholder="e.g. 024 123 4567" />
          </div>
        </fieldset>

        {/* Academic */}
        <fieldset>
          <legend className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Academic Details</legend>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Class</label>
              <select
                value={form.class}
                onChange={(e) => updateField("class", e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-light"
              >
                {CLASSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">House</label>
              <select
                value={form.house}
                onChange={(e) => updateField("house", e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-light"
              >
                {HOUSES.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Year Enrolled</label>
              <input
                type="number"
                value={form.year_enrolled}
                onChange={(e) => updateField("year_enrolled", parseInt(e.target.value))}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-light"
              />
            </div>
          </div>
        </fieldset>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            <UserPlus className="w-4 h-4" />
            {saving ? "Enrolling..." : "Enroll Student"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/students")}
            className="px-6 py-2.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-light"
      />
    </div>
  );
}
