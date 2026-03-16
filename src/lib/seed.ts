import { getDb, ALL_SUBJECTS, calculateGrade } from "./db";

const FIRST_NAMES_MALE = [
  "Kwame", "Kofi", "Kwaku", "Yaw", "Kojo",
  "Kwabena", "Akwasi", "Nana", "Ebo", "Fiifi",
  "Samuel", "Emmanuel", "Daniel", "Isaac", "Joseph",
  "Michael", "David", "Benjamin", "Solomon", "Elijah",
  "Francis", "Patrick", "Richard", "Stephen", "George",
  "Albert", "Bernard", "Charles", "Desmond", "Felix",
  "Godfred", "Henry", "James", "Kenneth", "Lawrence",
];

const FIRST_NAMES_FEMALE = [
  "Ama", "Akua", "Afia", "Yaa", "Adjoa",
  "Abena", "Akosua", "Efua", "Adwoa", "Araba",
  "Abigail", "Beatrice", "Comfort", "Diana", "Esther",
  "Felicia", "Grace", "Hannah", "Irene", "Joyce",
  "Linda", "Mary", "Naomi", "Patience", "Rebecca",
  "Sarah", "Victoria", "Winifred", "Agnes", "Cecilia",
  "Dorothy", "Elizabeth", "Florence", "Gladys", "Helena",
];

const LAST_NAMES = [
  "Mensah", "Asante", "Owusu", "Boateng", "Agyemang",
  "Osei", "Adjei", "Amoah", "Appiah", "Bonsu",
  "Darko", "Frimpong", "Gyamfi", "Kwarteng", "Amponsah",
  "Acheampong", "Antwi", "Baffour", "Danquah", "Edusei",
  "Fordjour", "Gyasi", "Hammond", "Inkoom", "Jnr",
  "Kyei", "Larbi", "Manu", "Nkrumah", "Ofori",
  "Prempeh", "Quansah", "Sarpong", "Tetteh", "Yeboah",
  "Adomako", "Baah", "Donkor", "Essien", "Fokuo",
  "Gyan", "Henaku", "Kakari", "Marfo", "Nyarko",
  "Opoku", "Poku", "Adu", "Badu", "Twumasi",
];

const OTHER_NAMES = [
  "", "", "", "", "", // many students won't have other names
  "Kwadwo", "Akoto", "Nti", "Afriyie", "Asare",
  "Boakye", "Duah", "Enti", "Fosua", "Gyebi",
  "Junior", "Koranteng", "Aidoo", "Peprah", "Sarfo",
];

const HOUSES = [
  "Kwame Nkrumah House",
  "J.B. Danquah House",
  "Aggrey House",
  "Guggisberg House",
];

const CLASSES = ["Science 1", "Science 2", "Science 3", "Science 4"];

const GUARDIAN_FIRST_NAMES = [
  "Mr. Kwame", "Mrs. Akua", "Mr. Kofi", "Mrs. Ama", "Mr. Yaw",
  "Mrs. Yaa", "Mr. Samuel", "Mrs. Grace", "Mr. Emmanuel", "Mrs. Comfort",
  "Mr. Francis", "Mrs. Beatrice", "Mr. Daniel", "Mrs. Esther", "Mr. Isaac",
  "Mrs. Joyce", "Mr. Patrick", "Mrs. Hannah", "Mr. Richard", "Mrs. Mary",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateDOB(): string {
  const year = randInt(2006, 2009);
  const month = String(randInt(1, 12)).padStart(2, "0");
  const day = String(randInt(1, 28)).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function generatePhone(): string {
  const prefixes = ["024", "020", "027", "026", "054", "055", "059", "050"];
  const prefix = pick(prefixes);
  const rest = String(randInt(1000000, 9999999));
  return `${prefix} ${rest.slice(0, 3)} ${rest.slice(3)}`;
}

// Generate realistic scores - some students are strong, some average, some weak
function generateClassScore(ability: number): number {
  // ability: 0-1, higher = better student
  const base = ability * 22 + 5; // range: 5-27
  const variance = randInt(-3, 3);
  return Math.max(0, Math.min(30, Math.round(base + variance)));
}

function generateExamScore(ability: number): number {
  const base = ability * 52 + 10; // range: 10-62
  const variance = randInt(-8, 8);
  return Math.max(0, Math.min(70, Math.round(base + variance)));
}

export async function seedDatabase(): Promise<{ students: number; scores: number }> {
  const db = await getDb();

  // Check if data already exists
  const existing: Array<{ count: number }> = await db.select(
    "SELECT COUNT(*) as count FROM students"
  );
  if (existing[0].count > 0) {
    // Clear existing data for fresh seed
    await db.execute("DELETE FROM scores");
    await db.execute("DELETE FROM students");
  }

  const studentCount = 60;
  let scoreCount = 0;

  for (let i = 0; i < studentCount; i++) {
    const isFemale = Math.random() > 0.55; // slightly more males in science
    const firstName = isFemale ? pick(FIRST_NAMES_FEMALE) : pick(FIRST_NAMES_MALE);
    const lastName = pick(LAST_NAMES);
    const otherNames = pick(OTHER_NAMES);
    const gender = isFemale ? "Female" : "Male";
    const dob = generateDOB();
    const yearEnrolled = pick([2024, 2025, 2025, 2025]); // most are 2025
    const studentClass = pick(CLASSES);
    const house = pick(HOUSES);
    const guardianFirst = pick(GUARDIAN_FIRST_NAMES);
    const guardianName = `${guardianFirst} ${lastName}`;
    const guardianPhone = generatePhone();
    const studentId = `SHS/${yearEnrolled}/${String(i + 1).padStart(4, "0")}`;

    // Most students are active
    const statusRoll = Math.random();
    const status = statusRoll > 0.95 ? "Transferred" : statusRoll > 0.9 ? "Suspended" : "Active";

    await db.execute(
      `INSERT INTO students (student_id, first_name, last_name, other_names, gender, date_of_birth, guardian_name, guardian_phone, house, class, year_enrolled, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [studentId, firstName, lastName, otherNames, gender, dob, guardianName, guardianPhone, house, studentClass, yearEnrolled, status]
    );

    // Get the inserted student ID
    const rows: Array<{ id: number }> = await db.select(
      "SELECT id FROM students WHERE student_id = $1",
      [studentId]
    );
    const dbId = rows[0].id;

    // Only active students get scores
    if (status !== "Active") continue;

    // Each student has an "ability" factor that affects all their scores
    const ability = Math.random() * 0.85 + 0.15; // 0.15 to 1.0

    // Some subject-specific variance
    const subjectStrengths: Record<string, number> = {};
    for (const subject of ALL_SUBJECTS) {
      subjectStrengths[subject] = ability + (Math.random() - 0.5) * 0.3;
      subjectStrengths[subject] = Math.max(0.05, Math.min(1, subjectStrengths[subject]));
    }

    // Generate scores for Term 1 (all students) and Term 2 (some students)
    const terms = Math.random() > 0.3 ? ["Term 1", "Term 2"] : ["Term 1"];

    for (const term of terms) {
      // Most students have all 8 subjects, some might be missing 1-2
      const subjectsToScore = Math.random() > 0.15 ? ALL_SUBJECTS : ALL_SUBJECTS.slice(0, randInt(6, 7));

      for (const subject of subjectsToScore) {
        const strength = subjectStrengths[subject];
        const classScore = generateClassScore(strength);
        const examScore = generateExamScore(strength);
        const total = classScore + examScore;
        const { grade, remarks } = calculateGrade(total);

        await db.execute(
          `INSERT INTO scores (student_id, subject, term, academic_year, class_score, exam_score, grade, remarks)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [dbId, subject, term, "2025/2026", classScore, examScore, grade, remarks]
        );
        scoreCount++;
      }
    }
  }

  return { students: studentCount, scores: scoreCount };
}
