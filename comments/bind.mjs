// Inject the account-specific database identifier only inside Workers Builds.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const file = new URL('./wrangler.jsonc', import.meta.url);
const config = JSON.parse(readFileSync(file, 'utf8'));
const database = config.d1_databases.find(({binding}) => binding === 'DB');
const id = process.env.D1_ID?.trim();
if (!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id ?? '')) {
  throw new Error('Set the D1_ID build variable to the comments database identifier.');
}
database.database_id = id;
// Publish only known Markdown paths. No client-supplied URL can add arbitrary rows.
const notes = readdirSync(new URL('../', import.meta.url))
  .map(name => /^\d{4}-\d{2}-\d{2}-([a-z0-9-]+)\.md$/.exec(name))
  .filter(Boolean).map(match => 'notes/' + match[1] + '/');
if (notes.length) config.vars.NOTE_PAGE_KEYS = notes.join(',');
writeFileSync(file, JSON.stringify(config, null, 2) + '\n');
