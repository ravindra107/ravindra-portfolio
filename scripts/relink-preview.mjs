// Turns a PREVIEW=1 build into a folder that works when served from any sub-path (relative links, flat .html pages).
import fs from 'fs'; import path from 'path';
const dir = process.argv[2] || 'preview/site';
// The preview host reserves names starting with _, so rename _astro -> assets.
if (fs.existsSync(path.join(dir, '_astro'))) fs.renameSync(path.join(dir, '_astro'), path.join(dir, 'assets'));
const pages = ['about', 'projects', 'skills', 'contact'];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(dir)) {
  if (f.endsWith('.html')) {
    let s = fs.readFileSync(f, 'utf8');
    s = s.replace(/(href|src|srcset)="\/_astro\//g, '$1="_astro/').replace(/, \/_astro\//g, ', _astro/');
    s = s.replace(/href="\/favicon.svg"/g, 'href="favicon.svg"').replace('content="/sounds/"', 'content="sounds/"').replace(/url\(\/_astro\//g, 'url(_astro/');
    s = s.replace(/href="\/"/g, 'href="index.html"');
    for (const p of pages) s = s.replace(new RegExp(`href="/${p}"`, 'g'), `href="${p}.html"`);
    s = s.replace(/import\("\/_astro\//g, 'import("./_astro/').replace(/from"\/_astro\//g, 'from"./_astro/');
    s = s.replace(/(<title>[^<]*<\/title>)/, '$1<meta name="claude:search" content="A dark cyberpunk developer portfolio with neon green glowing headings, an octagon-framed profile photo with HUD labels, a typing terminal, animated skill bars, project cards and a contact form. Multi-page personal website with home, about, projects, skills and contact pages.">');
    fs.writeFileSync(f, s);
  } else if (f.endsWith('.css') || f.endsWith('.js')) {
    let s = fs.readFileSync(f, 'utf8');
    s = s.replace(/url\(\/_astro\//g, 'url(./').replace(/"\/_astro\//g, '"./');
    fs.writeFileSync(f, s);
  }
}
for (const f of walk(dir)) {
  if (/\.(html|css|js)$/.test(f)) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/_astro\//g, 'assets/'));
}
