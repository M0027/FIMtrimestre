import { openDatabaseAsync, SQLiteDatabase, SQLiteRunResult } from 'expo-sqlite';

let _db: SQLiteDatabase | null = null;

async function getDb(): Promise<SQLiteDatabase> {
  if (_db === null) {
    _db = await openDatabaseAsync('fimtrimestre.db');
  }
  return _db;
}

export class DatabaseService {
  static init(): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        const db = await getDb();
        await db.withExclusiveTransactionAsync(async (txn) => {
          await txn.runAsync(
            `CREATE TABLE IF NOT EXISTS classes (
              id TEXT PRIMARY KEY NOT NULL,
              name TEXT NOT NULL,
              subject TEXT,
              trimester INTEGER,
              year INTEGER,
              weights TEXT,
              students TEXT,
              createdAt TEXT
            );`
          );
        });
        console.log('Database initialized');
        resolve();
      } catch (error) {
        console.error('Database error:', error);
        reject(error);
      }
    });
  }

  static saveClass(classData: any): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        const db = await getDb();
        await db.withExclusiveTransactionAsync(async (txn) => {
          await txn.runAsync(
            `INSERT OR REPLACE INTO classes 
           (id, name, subject, trimester, year, weights, students, createdAt) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            classData.id,
            classData.name,
            classData.subject,
            classData.trimester,
            classData.year,
            JSON.stringify(classData.weights),
            JSON.stringify(classData.students),
            classData.createdAt.toISOString()
          ]);
        });
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  static loadClasses(): Promise<any[]> {
    return new Promise(async (resolve, reject) => {
      try {
        const db = await getDb();
        const result = await db.getAllAsync('SELECT * FROM classes ORDER BY createdAt DESC');
        const classes = result.map((row: any) => ({
          ...row,
          weights: JSON.parse(row.weights),
          students: JSON.parse(row.students),
          createdAt: new Date(row.createdAt)
        }));
        resolve(classes);
      } catch (error) {
        reject(error);
      }
    });
  }
}