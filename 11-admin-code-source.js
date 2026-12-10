/* ÉTAPE 11 — Administration générale : export du code source de la plateforme (ZIP).
   « Pour que rien ne se perde » : depuis l'administration de l'école, la direction
   télécharge l'intégralité du code source de LERNIX sous forme d'archive .zip —
   assemblée dans le navigateur au moment du téléchargement (aucune dépendance :
   CRC32 + deflate natif via CompressionStream, sinon méthode « stockée »).
   Fonctionne via http (F5 / Live Server / GitHub Pages) ; en file:// le navigateur
   interdit la lecture des fichiers locaux et un message d'aide s'affiche. */

/* ---------- Manifeste : tout ce qui constitue la plateforme ---------- */
function srcManifest() {
  const js = Array.from(document.querySelectorAll('script[src^="js/"]')).map((s) =>
    s.getAttribute('src'),
  );
  const css = Array.from(document.querySelectorAll('link[rel="stylesheet"][href^="css/"]')).map(
    (l) => l.getAttribute('href'),
  );
  const fixes = [
    'lernix.html',
    'index.html',
    'README.md',
    'GUIDE-VS-CODE.md',
    'GUIDE-GITHUB.md',
    'LICENSE',
    'package.json',
    'SECURITY.md',
    '.env.example',
    '.vscode/launch.json',
    '.vscode/tasks.json',
    '.github/workflows/checks.yml',
    'tools/server.js',
    'tools/check-project.js',
    'tools/build-single-file.js',
    '.editorconfig',
    '.gitignore',
    'docs/ARCHITECTURE.md',
    'docs/rapport-modernisation.md',
    'docs/plan-integration.md',
    'docs/COMMUNICATION.md',
    'docs/DEPLOYMENT.md',
    'Dockerfile',
    '.dockerignore',
    'docker-compose.yml',
    '.env.example',
    'tests/README.md',
    'tests/fixtures/donnees-test.js',
    'tests/suites/elx_tests.js',
    'tests/suites/elxint_tests.js',
    'tests/suites/test_resources.js',
    'assets/lernix-logo.png',
    'assets/lernix-icon.png',
    'assets/lernix-favicon.png',
    'outils/construire-lernix-fichier-unique.py',
  ];
  return Array.from(new Set([...js, ...css, ...fixes]));
}

/* ---------- Écriture ZIP en pur JavaScript ---------- */
const SRC_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function srcCrc32(u8) {
  let c = 0xffffffff;
  for (let i = 0; i < u8.length; i++) c = SRC_CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

async function srcDeflate(u8) {
  if (typeof CompressionStream === 'undefined') return null;
  try {
    const cs = new CompressionStream('deflate-raw');
    const w = cs.writable.getWriter();
    w.write(u8);
    w.close();
    const out = new Uint8Array(await new Response(cs.readable).arrayBuffer());
    return out.length < u8.length ? out : null;
  } catch (e) {
    return null;
  }
}

function srcU16(v) {
  return new Uint8Array([v & 255, (v >>> 8) & 255]);
}
function srcU32(v) {
  return new Uint8Array([v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]);
}

async function srcZip(items) {
  const d = new Date();
  const heure = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xffff;
  const date = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xffff;
  const enc = new TextEncoder();
  const loc = [];
  const cen = [];
  let off = 0;
  for (const it of items) {
    const nm = enc.encode(it.name);
    const crc = srcCrc32(it.u8);
    const comp = await srcDeflate(it.u8);
    const donnees = comp || it.u8;
    const m = comp ? 8 : 0;
    loc.push(
      srcU32(0x04034b50),
      srcU16(20),
      srcU16(0x0800),
      srcU16(m),
      srcU16(heure),
      srcU16(date),
      srcU32(crc),
      srcU32(donnees.length),
      srcU32(it.u8.length),
      srcU16(nm.length),
      srcU16(0),
      nm,
      donnees,
    );
    cen.push(
      srcU32(0x02014b50),
      srcU16(20),
      srcU16(20),
      srcU16(0x0800),
      srcU16(m),
      srcU16(heure),
      srcU16(date),
      srcU32(crc),
      srcU32(donnees.length),
      srcU32(it.u8.length),
      srcU16(nm.length),
      srcU16(0),
      srcU16(0),
      srcU16(0),
      srcU16(0),
      srcU32(0),
      srcU32(off),
      nm,
    );
    off += 30 + nm.length + donnees.length;
  }
  const cdSize = cen.reduce((s, p) => s + p.length, 0);
  const tout = [
    ...loc,
    ...cen,
    srcU32(0x06054b50),
    srcU16(0),
    srcU16(0),
    srcU16(items.length),
    srcU16(items.length),
    srcU32(cdSize),
    srcU32(off),
    srcU16(0),
  ];
  let n = 0;
  for (const p of tout) n += p.length;
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of tout) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

/* ---------- Collecte puis export ---------- */
async function srcCollect(st) {
  const files = srcManifest();
  const got = [];
  const fails = [];
  if (st) st.innerHTML = `<p>Récupération de ${files.length} fichiers…</p>`;
  for (const f of files) {
    try {
      const r = await fetch(f, { cache: 'no-cache' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      got.push({ name: f, u8: new Uint8Array(await r.arrayBuffer()) });
    } catch (e) {
      fails.push(f);
    }
  }
  return { got, fails };
}

async function srcExport() {
  const out = document.getElementById('srcout');
  if (!out) return;
  const { got, fails } = await srcCollect(out);
  if (!got.length || fails.includes('lernix.html')) {
    out.innerHTML = `<div class="strip" style="border-color:var(--rd);color:var(--rd)">Lecture impossible ici. Si vous avez ouvert lernix.html par double-clic (adresse « file:// »), le navigateur interdit au JavaScript de lire les fichiers locaux : ouvrez la plateforme via F5 dans VS Code, Live Server ou GitHub Pages (adresse « http:// »), puis réessayez.</div>`;
    return;
  }
  out.innerHTML = `<p>Assemblage de l'archive ZIP (${got.length} fichiers)…</p>`;
  const zip = await srcZip(got);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([zip], { type: 'application/zip' }));
  a.download = 'lernix-code-source-' + new Date().toISOString().slice(0, 10) + '.zip';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  out.innerHTML = `<div class="strip" style="border-color:#1a7f37;color:#1a7f37">${got.length} fichiers archivés — ${(zip.length / 1048576).toFixed(2)} Mo.${fails.length ? ' Introuvables (ignorés) : ' + fails.join(', ') + '.' : ''} Conservez cette archive hors de ce navigateur (cloud, disque externe) et téléchargez-la de nouveau après chaque mise à jour du code.</div>`;
}
window.srcExport = srcExport;
/* Accès de test / débogage : archive complète sans téléchargement */
window.srcZipU8 = async () => {
  const { got } = await srcCollect();
  return srcZip(got);
};
window.srcManifest = srcManifest;

/* ---------- Vue « Code source » dans l'administration ---------- */
V.src = () => `
<div class="cd"><h2>Code source de la plateforme</h2>
<p class="mu">Téléchargez l'intégralité du code source de LERNIX — pages, styles, modules JavaScript « ÉTAPE n », documentation, tests et outils — sous forme d'archive ZIP : c'est exactement le projet qui s'ouvre dans VS Code et se publie sur GitHub. Conservez au moins une copie hors de ce navigateur (cloud, clé USB, disque externe) : c'est votre assurance que rien ne se perde, même si le navigateur est réinitialisé ou l'ordinateur changé.</p>
<div class="act" style="justify-content:flex-start"><button class="p" onclick="srcExport()">Télécharger le code source (.zip)</button></div>
<div id="srcout"></div></div>
<div class="cd"><h2>Contenu de l'archive</h2>
<p class="mu">${srcManifest().length} fichiers : <b>lernix.html</b> (page d'entrée), <b>js/</b> (les modules de la plateforme), <b>css/</b> (styles), <b>docs/</b> (architecture détaillée des fonctions et rapports), <b>tests/</b> (campagnes automatisées), <b>outils/</b>, <b>assets/</b> (logo et icônes) et les fichiers du dépôt (README, GUIDE-VS-CODE, GUIDE-GITHUB, LICENSE, package.json, .editorconfig, .gitignore).</p>
<p class="mu">L'archive est assemblée dans votre navigateur au moment du téléchargement : elle reflète toujours le code réellement exécuté par votre plateforme, pas une copie ancienne. Après chaque modification du code, téléchargez de nouveau l'archive.</p></div>`;

/* Branchement dans la navigation de l'administration (avant « Paramètres ») */
if (!NAV.some((n) => n[0] === 'src'))
  NAV.splice(
    Math.max(
      0,
      NAV.findIndex((n) => n[0] === 'parametres'),
    ),
    0,
    ['src', 'Code source'],
  );
if (!APPV.includes('src')) APPV.push('src');
Object.assign(SBICO, { src: 'bag' });
