import Database from "@tauri-apps/plugin-sql";

let db: Database | null = null;

export async function getDb(): Promise<Database> {
  if (!db) {
    db = await Database.load("sqlite:shs_portal.db");
  }
  return db;
}

// ---- Student CRUD ----

export interface Student {
  id?: number;
  student_id: string;
  first_name: string;
  last_name: string;
  other_names: string;
  gender: "Male" | "Female";
  date_of_birth: string;
  guardian_name: string;
  guardian_phone: string;
  house: string;
  class: string;
  year_enrolled: number;
  status: "Active" | "Graduated" | "Transferred" | "Suspended";
  created_at?: string;
  updated_at?: string;
}

export async function getAllStudents(): Promise<Student[]> {
  const d = await getDb();
  return await d.select("SELECT * FROM students ORDER BY last_name, first_name");
}

export async function getStudentById(id: number): Promise<Student | null> {
  const d = await getDb();
  const rows: Student[] = await d.select("SELECT * FROM students WHERE id = $1", [id]);
  return rows[0] || null;
}

export async function searchStudents(query: string): Promise<Student[]> {
  const d = await getDb();
  const q = `%${query}%`;
  return await d.select(
    "SELECT * FROM students WHERE first_name LIKE $1 OR last_name LIKE $1 OR student_id LIKE $1 ORDER BY last_name, first_name",
    [q]
  );
}

export async function createStudent(s: Omit<Student, "id" | "created_at" | "updated_at">): Promise<number> {
  const d = await getDb();
  const result = await d.execute(
    `INSERT INTO students (student_id, first_name, last_name, other_names, gender, date_of_birth, guardian_name, guardian_phone, house, class, year_enrolled, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [s.student_id, s.first_name, s.last_name, s.other_names, s.gender, s.date_of_birth, s.guardian_name, s.guardian_phone, s.house, s.class, s.year_enrolled, s.status]
  );
  return result.lastInsertId as number;
}

export async function updateStudent(id: number, s: Partial<Student>): Promise<void> {
  const d = await getDb();
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  for (const [key, value] of Object.entries(s)) {
    if (key === "id" || key === "created_at") continue;
    fields.push(`${key} = $${idx}`);
    values.push(value);
    idx++;
  }

  fields.push(`updated_at = datetime('now')`);
  values.push(id);

  await d.execute(
    `UPDATE students SET ${fields.join(", ")} WHERE id = $${idx}`,
    values
  );
}

export async function deleteStudent(id: number): Promise<void> {
  const d = await getDb();
  await d.execute("DELETE FROM students WHERE id = $1", [id]);
}

export async function getStudentCount(): Promise<number> {
  const d = await getDb();
  const rows: Array<{ count: number }> = await d.select("SELECT COUNT(*) as count FROM students");
  return rows[0].count;
}

export async function getActiveStudentCount(): Promise<number> {
  const d = await getDb();
  const rows: Array<{ count: number }> = await d.select("SELECT COUNT(*) as count FROM students WHERE status = 'Active'");
  return rows[0].count;
}

// ---- Scores CRUD ----

export interface Score {
  id?: number;
  student_id: number;
  subject: string;
  term: string;
  academic_year: string;
  class_score: number;
  exam_score: number;
  total_score?: number;
  grade: string;
  remarks: string;
  created_at?: string;
  updated_at?: string;
}

export const CORE_SUBJECTS = [
  "English Language",
  "Core Mathematics",
  "Integrated Science",
  "Social Studies",
] as const;

export const ELECTIVE_SUBJECTS = [
  "Physics",
  "Chemistry",
  "Biology",
  "Elective Mathematics",
] as const;

export const ALL_SUBJECTS = [...CORE_SUBJECTS, ...ELECTIVE_SUBJECTS];

export function calculateGrade(totalScore: number): { grade: string; remarks: string } {
  if (totalScore >= 80) return { grade: "A1", remarks: "Excellent" };
  if (totalScore >= 70) return { grade: "B2", remarks: "Very Good" };
  if (totalScore >= 65) return { grade: "B3", remarks: "Good" };
  if (totalScore >= 60) return { grade: "C4", remarks: "Credit" };
  if (totalScore >= 55) return { grade: "C5", remarks: "Credit" };
  if (totalScore >= 50) return { grade: "C6", remarks: "Credit" };
  if (totalScore >= 45) return { grade: "D7", remarks: "Pass" };
  if (totalScore >= 40) return { grade: "E8", remarks: "Pass" };
  return { grade: "F9", remarks: "Fail" };
}

export async function getScoresForStudent(studentId: number, term?: string, academicYear?: string): Promise<Score[]> {
  const d = await getDb();
  let query = "SELECT * FROM scores WHERE student_id = $1";
  const params: unknown[] = [studentId];

  if (term) {
    params.push(term);
    query += ` AND term = $${params.length}`;
  }
  if (academicYear) {
    params.push(academicYear);
    query += ` AND academic_year = $${params.length}`;
  }

  query += " ORDER BY subject";
  return await d.select(query, params);
}

export async function upsertScore(s: Omit<Score, "id" | "total_score" | "created_at" | "updated_at">): Promise<void> {
  const d = await getDb();
  await d.execute(
    `INSERT INTO scores (student_id, subject, term, academic_year, class_score, exam_score, grade, remarks)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT(student_id, subject, term, academic_year) DO UPDATE SET
       class_score = excluded.class_score,
       exam_score = excluded.exam_score,
       grade = excluded.grade,
       remarks = excluded.remarks,
       updated_at = datetime('now')`,
    [s.student_id, s.subject, s.term, s.academic_year, s.class_score, s.exam_score, s.grade, s.remarks]
  );
}

export async function getClassScoresSummary(term: string, academicYear: string): Promise<Array<{
  student_id: number;
  student_name: string;
  student_code: string;
  subject_count: number;
  avg_score: number;
}>> {
  const d = await getDb();
  return await d.select(
    `SELECT s.id as student_id,
            s.first_name || ' ' || s.last_name as student_name,
            s.student_id as student_code,
            COUNT(sc.id) as subject_count,
            ROUND(AVG(sc.total_score), 1) as avg_score
     FROM students s
     LEFT JOIN scores sc ON s.id = sc.student_id AND sc.term = $1 AND sc.academic_year = $2
     WHERE s.status = 'Active'
     GROUP BY s.id
     ORDER BY avg_score DESC`,
    [term, academicYear]
  );
}

// ---- Settings ----

export async function getSetting(key: string): Promise<string | null> {
  const d = await getDb();
  const rows: Array<{ value: string }> = await d.select("SELECT value FROM settings WHERE key = $1", [key]);
  return rows[0]?.value || null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const d = await getDb();
  await d.execute(
    "INSERT OR REPLACE INTO settings (key, value) VALUES ($1, $2)",
    [key, value]
  );
}

// ---- Dashboard Queries ----

export interface GenderCount {
  gender: string;
  count: number;
}

export interface HouseCount {
  house: string;
  count: number;
}

export interface ClassCount {
  class: string;
  count: number;
}

export interface GradeDistribution {
  grade: string;
  count: number;
}

export interface SubjectAverage {
  subject: string;
  avg_score: number;
}

export interface TopStudent {
  student_name: string;
  student_id: string;
  avg_score: number;
  grade: string;
}

export async function getGenderDistribution(): Promise<GenderCount[]> {
  const d = await getDb();
  return await d.select("SELECT gender, COUNT(*) as count FROM students WHERE status = 'Active' GROUP BY gender");
}

export async function getHouseDistribution(): Promise<HouseCount[]> {
  const d = await getDb();
  return await d.select("SELECT house, COUNT(*) as count FROM students WHERE status = 'Active' AND house != '' GROUP BY house ORDER BY count DESC");
}

export async function getClassDistribution(): Promise<ClassCount[]> {
  const d = await getDb();
  return await d.select("SELECT class, COUNT(*) as count FROM students WHERE status = 'Active' GROUP BY class ORDER BY class");
}

export async function getGradeDistributionData(term: string, academicYear: string): Promise<GradeDistribution[]> {
  const d = await getDb();
  return await d.select(
    `SELECT
       CASE
         WHEN total_score >= 80 THEN 'A1'
         WHEN total_score >= 70 THEN 'B2'
         WHEN total_score >= 65 THEN 'B3'
         WHEN total_score >= 60 THEN 'C4'
         WHEN total_score >= 55 THEN 'C5'
         WHEN total_score >= 50 THEN 'C6'
         WHEN total_score >= 45 THEN 'D7'
         WHEN total_score >= 40 THEN 'E8'
         ELSE 'F9'
       END as grade,
       COUNT(*) as count
     FROM scores
     WHERE term = $1 AND academic_year = $2
     GROUP BY grade
     ORDER BY grade`,
    [term, academicYear]
  );
}

export async function getSubjectAverages(term: string, academicYear: string): Promise<SubjectAverage[]> {
  const d = await getDb();
  return await d.select(
    `SELECT subject, ROUND(AVG(total_score), 1) as avg_score
     FROM scores
     WHERE term = $1 AND academic_year = $2
     GROUP BY subject
     ORDER BY avg_score DESC`,
    [term, academicYear]
  );
}

export async function getTopStudents(term: string, academicYear: string, limit: number = 5): Promise<TopStudent[]> {
  const d = await getDb();
  return await d.select(
    `SELECT
       s.first_name || ' ' || s.last_name as student_name,
       s.student_id,
       ROUND(AVG(sc.total_score), 1) as avg_score,
       CASE
         WHEN AVG(sc.total_score) >= 80 THEN 'A1'
         WHEN AVG(sc.total_score) >= 70 THEN 'B2'
         WHEN AVG(sc.total_score) >= 65 THEN 'B3'
         WHEN AVG(sc.total_score) >= 60 THEN 'C4'
         WHEN AVG(sc.total_score) >= 55 THEN 'C5'
         WHEN AVG(sc.total_score) >= 50 THEN 'C6'
         WHEN AVG(sc.total_score) >= 45 THEN 'D7'
         WHEN AVG(sc.total_score) >= 40 THEN 'E8'
         ELSE 'F9'
       END as grade
     FROM students s
     JOIN scores sc ON s.id = sc.student_id
     WHERE sc.term = $1 AND sc.academic_year = $2 AND s.status = 'Active'
     GROUP BY s.id
     HAVING COUNT(sc.id) >= 4
     ORDER BY avg_score DESC
     LIMIT $3`,
    [term, academicYear, limit]
  );
}

export async function getTotalScoreCount(term: string, academicYear: string): Promise<number> {
  const d = await getDb();
  const rows: Array<{ count: number }> = await d.select(
    "SELECT COUNT(*) as count FROM scores WHERE term = $1 AND academic_year = $2",
    [term, academicYear]
  );
  return rows[0].count;
}

export async function getOverallClassAverage(term: string, academicYear: string): Promise<number> {
  const d = await getDb();
  const rows: Array<{ avg: number | null }> = await d.select(
    "SELECT ROUND(AVG(total_score), 1) as avg FROM scores WHERE term = $1 AND academic_year = $2",
    [term, academicYear]
  );
  return rows[0].avg || 0;
}

// Generate a student ID like SHS/2025/001
export async function generateStudentId(year: number): Promise<string> {
  const d = await getDb();
  const rows: Array<{ count: number }> = await d.select(
    "SELECT COUNT(*) as count FROM students WHERE year_enrolled = $1",
    [year]
  );
  const num = (rows[0].count || 0) + 1;
  return `SHS/${year}/${String(num).padStart(4, "0")}`;
}
