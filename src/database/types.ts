export type SqlValue = string | number | null;

/** The part of expo-sqlite the app uses. Tests supply the same shape using Node's SQLite. */
export interface Database {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params: SqlValue[]): Promise<unknown>;
  getFirstAsync<T>(sql: string, params: SqlValue[]): Promise<T | null>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}
