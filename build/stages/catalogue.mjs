// catalogue: the hub's own catalogue-check on package/ (online: compared with the wall; offline only if unreachable)
export default async ({ run }) => {
  let r = run('node', ['hubkit/ai-hub/lib/hub/catalogue-check.mjs', 'package']), how = 'online';
  if (/could not reach|offline|fetch failed|ENOTFOUND/i.test(r.out) && !/compared with the \d+ games/.test(r.out)) { r = run('node', ['hubkit/ai-hub/lib/hub/catalogue-check.mjs', 'package', '--offline']); how = '--offline'; }
  const last = r.out.trim().split('\n').filter(Boolean).pop() || '';
  const marks = r.out.split('\n').filter(l => /^\s*[✗!]/.test(l)).map(l => l.trim());
  const ok = r.code === 0 && /All 4 games pass/.test(last);
  return { status: ok ? 'PASS' : 'FAIL', detail: `catalogue-check package: ${last} (${how})`, echo: [last, ...marks.slice(0, 10)] };
};
