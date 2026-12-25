import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

export function environment() {
  const run = process.env.SV_E2E_RUN_ID || '';
  const project = process.env.E2E_COMPOSE_PROJECT || '';
  const base = process.env.E2E_LIVE_BASE_URL || '';
  const mail = process.env.E2E_MAIL_URL || '';
  if (!/^sv-e2e-[a-f0-9]{16}$/.test(run) || project !== run ||
      !/^http:\/\/127\.0\.0\.1:\d+$/.test(base) || !/^http:\/\/127\.0\.0\.1:\d+$/.test(mail)) {
    throw Error('Use the root run-e2e-live-tests.sh runner; refusing an unverified environment.');
  }
  return {run, project, base, mail};
}
export async function verifyReady() {
  const {run, base, mail} = environment();
  const response = await fetch(base + '/api/schools-verify/e2e-ready', {redirect:'error',signal:AbortSignal.timeout(5000)});
  if (!response.ok) throw Error('Test app not ready');
  const data = await response.json();
  if (data.runId !== run || data.database !== 'school_verify_e2e' || !data.ready) throw Error('Wrong test stack');
  const smtp = await fetch(mail + '/api/v1/messages', {redirect:'error',signal:AbortSignal.timeout(5000)});
  if (!smtp.ok) throw Error('Mailpit not ready');
  db('SELECT 1');
}
export const sql = (value: string) => "'" + value.replace(/'/g, "''") + "'";

/** Independent read-only database assertion. No data mutation or production credentials. */
export function db(query: string): string {
  const {run, project} = environment();
  if (!/^SELECT\s/i.test(query) || /;/.test(query)) throw Error('Only a single SELECT is permitted');
  const result = execFileSync('docker', [
    'compose','--env-file',resolve(__dirname,'../../../e2e-live/compose.env'),'--project-name',project,'--file',resolve(__dirname,'../../../docker-compose.e2e.yml'),
    'exec','-T','-e','MYSQL_PWD=sv_e2e_reader_only','db',
    'mysql','--batch','--raw','--skip-column-names','-u','sv_e2e_reader','-D','school_verify_e2e',
    '-e',"SELECT CONCAT(DATABASE(), ':', run_id) FROM e2e_guard; "+query,
  ], {encoding:'utf8', timeout:15_000}).trim().split('\n');
  if (result.shift() !== 'school_verify_e2e:' + run) throw Error('Wrong database marker');
  return result.join('\n');
}
