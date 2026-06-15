// Minimal type declarations for the built-in (experimental) node:sqlite module.
declare module "node:sqlite" {
  type SQLValue = string | number | bigint | Buffer | null;

  interface StatementSync {
    run(...params: SQLValue[]): { changes: number; lastInsertRowid: number | bigint };
    get(...params: SQLValue[]): unknown;
    all(...params: SQLValue[]): unknown[];
  }

  export class DatabaseSync {
    constructor(path: string, options?: { open?: boolean });
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
  }
}
