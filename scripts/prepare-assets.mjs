// Assets uploaded via GitHub mobile land in repo root; move them into public/ before build.
// Character files also ship as base64 text in assets-src/character/ so they can be
// pushed through the GitHub connector (which cannot carry binaries) with no manual upload.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
const b64Dir = 'assets-src/character';
if (existsSync(b64Dir)) {
  mkdirSync('public/character', { recursive: true });
  for (const f of readdirSync(b64Dir).filter((n) => n.endsWith('.b64.txt'))) {
    const out = `public/character/${f.slice(0, -'.b64.txt'.length)}`;
    writeFileSync(out, Buffer.from(readFileSync(`${b64Dir}/${f}`, 'utf8').replace(/\s/g, ''), 'base64'));
    console.log(`decoded ${f} -> ${out}`);
  }
}
const map = {
  'public/images': ['avatar.webp','fullbody.webp','halfbody.webp','hero.webp','og.jpg','suit.webp','couch-warm.webp','red-profile.webp','sunglasses.webp','bw-portrait.webp'],
  'public/cv': ['Anand_George_CV_Detailed.pdf','Anand_George_Resume_Brief.pdf'],
  'public/work': ['ai-conversations.jpg','ai-conversations.mp4','deals-pipeline.jpg','deals-pipeline.mp4','glass-carousel.jpg','glass-carousel.mp4','sapphire-checkout.jpg','sapphire-checkout.mp4','wallet-cards.jpg','wallet-cards.mp4'],
  'public/character': ['wave.webp','stressed.webp','thinking.webp','side.webp','inspect.webp','tablet.webp','keyboard.webp','standing.webp','diginexai-n-logo.png','cut-wave.webp','cut-inspect.webp','cut-keyboard.webp','cut-confused.webp','cut-stressed.webp','cut-angry.webp','cut-shy.webp','cut-side.webp','cut-walk.webp','bubble.webp','nexus-excited.mp4','nexus-excited-poster.webp','nexus-run.webm','nexus-stop.webm','nexus-jump.webm','nexus-badge.webm','nexus-idle.webm'],
};
for (const [dir, files] of Object.entries(map)) {
  mkdirSync(dir, { recursive: true });
  for (const f of files) if (existsSync(f)) { renameSync(f, `${dir}/${f}`); console.log(`moved ${f} -> ${dir}/`); }
}
