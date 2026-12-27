import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

const sqlHost = process.env['SQL_HOST'];
const sqlPort = process.env['SQL_PORT'] ? Number(process.env['SQL_PORT']) : undefined;
const sqlDbName = process.env['SQL_DB_NAME'];
const user = process.env['SQL_ADMIN_USER'];
const password = process.env['SQL_ADMIN_PASSWORD'];

if (!sqlHost) throw new Error('SQL_HOST wajib diisi di file .env.');
if (!sqlDbName) throw new Error('SQL_DB_NAME wajib diisi di file .env.');
if (!user) throw new Error('SQL_ADMIN_USER wajib diisi di file .env.');
if (!password) throw new Error('SQL_ADMIN_PASSWORD wajib diisi di file .env.');

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['public'],
  dbCredentials: {
    host: sqlHost,
    port: sqlPort && Number.isFinite(sqlPort) ? sqlPort : undefined,
    user,
    password,
    database: sqlDbName,
    ssl: false,
  },
  verbose: true,
});
