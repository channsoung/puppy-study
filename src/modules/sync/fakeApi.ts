import type { Api, Table } from './api';

type Row = Record<string, unknown>;

/** Online storage in memory, for tests. It knows the few questions the app asks. */
export function makeFakeApi() {
  const tables: Record<Table, Row[]> = { families: [], children: [], backups: [], tasks: [] };
  /** Runs once before the next change, to act as another device. */
  let interrupt: (() => Promise<void>) | null = null;

  const matches = (row: Row, query: Record<string, string>) =>
    Object.entries(query).every(([column, test]) => {
      if (['select', 'order', 'limit', 'offset'].includes(column) || test === 'not.is.null') return true;
      const [, how, value] = /^(eq|lte)\.(.*)$/.exec(test) ?? [];
      if (!how || value === undefined) throw new Error(`Unknown test ${test}`);
      return how === 'eq' ? String(row[column]) === value : String(row[column]) <= value;
    });
  const sameKey = (a: Row, b: Row, key: string) =>
    key.split(',').every((column) => column === 'owner' || a[column] === b[column]);

  const api: Api = {
    async read<T>(table: Table, query: Record<string, string>) {
      const rows = tables[table].filter((row) => matches(row, query));
      const [column, direction] = (query.order ?? '').split('.');
      if (column)
        rows.sort((a, b) => (String(a[column]) < String(b[column]) ? -1 : 1) * (direction === 'desc' ? -1 : 1));
      const from = Number(query.offset ?? 0);
      return rows.slice(from, query.limit ? from + Number(query.limit) : undefined).map((row) => ({ ...row })) as T[];
    },
    async add<T>(table: Table, rows: object[], key: string) {
      const added = (rows as Row[]).filter((row) => !tables[table].some((old) => sameKey(old, row, key)));
      tables[table].push(...added.map((row) => ({ ...(table === 'tasks' && { version: 1 }), ...row })));
      return added as T[];
    },
    async put(table, row, key) {
      tables[table] = tables[table].filter((old) => !sameKey(old, row as Row, key));
      tables[table].push({ saved_at: 'now', ...row });
    },
    async change(table, query, values) {
      const other = interrupt;
      interrupt = null;
      await other?.();
      const rows = tables[table].filter((row) => matches(row, query));
      for (const row of rows) Object.assign(row, values);
      return rows.length;
    },
    async remove(table, query) {
      tables[table] = tables[table].filter((row) => !matches(row, query));
    },
  };
  return {
    api,
    tables,
    beforeNextChange: (task: () => Promise<void>) => {
      interrupt = task;
    },
  };
}
