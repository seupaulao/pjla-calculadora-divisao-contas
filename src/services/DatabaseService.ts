import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';

export interface AmigoData {
  nome: string;
  valor: number;
  percentual: number;
}

export interface RegistroData {
  id: string;
  data: string;
  valorTotal: number;
  amigos: AmigoData[];
}

let sqliteConnection: SQLiteConnection;
let db: SQLiteDBConnection | null = null;
let initialized = false;

async function ensureDb(): Promise<SQLiteDBConnection> {
  if (db) return db;

  sqliteConnection = new SQLiteConnection(CapacitorSQLite);

  try {
    await sqliteConnection.initWebStore();
  } catch {
    // not on web platform, ignore
  }

  db = await sqliteConnection.createConnection('divisao_contas', false, 'no-encryption', 1, false);
  await db.open();

  const regExists = await db.isTable('registros');
  if (!regExists.result) {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS registros (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        valor_total REAL NOT NULL
      );
    `);
  }

  const amigosExists = await db.isTable('amigos');
  if (!amigosExists.result) {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS amigos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        registro_id TEXT NOT NULL,
        nome TEXT NOT NULL,
        valor REAL NOT NULL,
        percentual REAL NOT NULL,
        FOREIGN KEY (registro_id) REFERENCES registros(id)
      );
    `);
  }

  return db;
}

export async function initDatabase(): Promise<void> {
  if (initialized) return;
  try {
    await ensureDb();
    initialized = true;
  } catch (err) {
    console.error('Database init error:', err);
    throw err;
  }
}

export async function saveRegistro(registro: RegistroData): Promise<void> {
  const conn = await ensureDb();
  await conn.run(
    'INSERT INTO registros (id, data, valor_total) VALUES (?, ?, ?)',
    [registro.id, registro.data, registro.valorTotal],
  );
  for (const amigo of registro.amigos) {
    await conn.run(
      'INSERT INTO amigos (registro_id, nome, valor, percentual) VALUES (?, ?, ?, ?)',
      [registro.id, amigo.nome, amigo.valor, amigo.percentual],
    );
  }
}

type Row = unknown[];
type AmigoRow = [string, number, number];
type RegistroRow = [string, string, number];

export async function listRegistros(): Promise<RegistroData[]> {
  const conn = await ensureDb();
  const regResult = await conn.query('SELECT id, data, valor_total FROM registros ORDER BY data DESC');
  const rows = (regResult.values ?? []) as Row[];

  const registros: RegistroData[] = [];
  for (const row of rows) {
    const r = row as RegistroRow;
    const id = r[0];
    const amigosResult = await conn.query(
      'SELECT nome, valor, percentual FROM amigos WHERE registro_id = ? ORDER BY id',
      [id],
    );
    const amigoRows = (amigosResult.values ?? []) as Row[];
    const amigos: AmigoData[] = amigoRows.map((a) => {
      const ar = a as AmigoRow;
      return {
        nome: ar[0],
        valor: ar[1],
        percentual: ar[2],
      };
    });
    registros.push({
      id,
      data: r[1],
      valorTotal: r[2],
      amigos,
    });
  }
  return registros;
}

export async function deleteRegistro(id: string): Promise<void> {
  const conn = await ensureDb();
  await conn.run('DELETE FROM amigos WHERE registro_id = ?', [id]);
  await conn.run('DELETE FROM registros WHERE id = ?', [id]);
}

export async function deleteAllRegistros(): Promise<void> {
  const conn = await ensureDb();
  await conn.run('DELETE FROM amigos', []);
  await conn.run('DELETE FROM registros', []);
}
