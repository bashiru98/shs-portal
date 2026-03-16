use tauri_plugin_sql::{Migration, MigrationKind};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![
        Migration {
            version: 1,
            description: "create initial tables",
            sql: "
                CREATE TABLE IF NOT EXISTS students (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    student_id TEXT NOT NULL UNIQUE,
                    first_name TEXT NOT NULL,
                    last_name TEXT NOT NULL,
                    other_names TEXT DEFAULT '',
                    gender TEXT NOT NULL CHECK(gender IN ('Male', 'Female')),
                    date_of_birth TEXT NOT NULL,
                    guardian_name TEXT DEFAULT '',
                    guardian_phone TEXT DEFAULT '',
                    house TEXT DEFAULT '',
                    class TEXT NOT NULL DEFAULT 'Science 1',
                    year_enrolled INTEGER NOT NULL,
                    status TEXT NOT NULL DEFAULT 'Active' CHECK(status IN ('Active', 'Graduated', 'Transferred', 'Suspended')),
                    created_at TEXT NOT NULL DEFAULT (datetime('now')),
                    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
                );

                CREATE TABLE IF NOT EXISTS scores (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    student_id INTEGER NOT NULL,
                    subject TEXT NOT NULL,
                    term TEXT NOT NULL CHECK(term IN ('Term 1', 'Term 2', 'Term 3')),
                    academic_year TEXT NOT NULL,
                    class_score REAL DEFAULT 0,
                    exam_score REAL DEFAULT 0,
                    total_score REAL GENERATED ALWAYS AS (class_score + exam_score) STORED,
                    grade TEXT DEFAULT '',
                    remarks TEXT DEFAULT '',
                    created_at TEXT NOT NULL DEFAULT (datetime('now')),
                    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
                    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
                    UNIQUE(student_id, subject, term, academic_year)
                );

                CREATE TABLE IF NOT EXISTS settings (
                    key TEXT PRIMARY KEY,
                    value TEXT NOT NULL
                );

                INSERT OR IGNORE INTO settings (key, value) VALUES ('school_name', 'Ghana Senior High School');
                INSERT OR IGNORE INTO settings (key, value) VALUES ('academic_year', '2025/2026');
                INSERT OR IGNORE INTO settings (key, value) VALUES ('current_term', 'Term 1');
            ",
            kind: MigrationKind::Up,
        },
    ];

    tauri::Builder::default()
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:shs_portal.db", migrations)
                .build(),
        )
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
