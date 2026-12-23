// Inject the account-specific database identifier only inside Workers Builds.
import { readFileSync, writeFileSync } from 'node:fs';
const file = new URL('./wrangler.jsonc', import.meta.url);
const config = JSON.parse(readFileSync(file, 'utf8'));
const database = config.d1_databases.find(({binding}) => binding === 'DB');
const id = process.env.D1_ID?.trim();
if (!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id ?? '')) {
  throw new Error('Set the D1_ID build variable to the comments database identifier.');
}
database.database_id = id;
writeFileSync(file, JSON.stringify(config, null, 2) + '\n');
