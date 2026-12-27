// Assets uploaded via GitHub mobile land in repo root; move them into public/ before build.
import { existsSync, mkdirSync, renameSync } from 'node:fs';
const map = {
  'public/images': ['avatar.webp','fullbody.webp','halfbody.webp','hero.webp','og.jpg','suit.webp','couch-warm.webp','red-profile.webp','sunglasses.webp','bw-portrait.webp'],
  'public/cv': ['Anand_George_CV_Detailed.pdf','Anand_George_Resume_Brief.pdf'],
  'public/work': ['ai-conversations.jpg','ai-conversations.mp4','deals-pipeline.jpg','deals-pipeline.mp4','glass-carousel.jpg','glass-carousel.mp4','sapphire-checkout.jpg','sapphire-checkout.mp4','wallet-cards.jpg','wallet-cards.mp4'],
  'public/character': ['wave.webp','stressed.webp','thinking.webp','side.webp','inspect.webp','tablet.webp','keyboard.webp','standing.webp','diginexai-n-logo.png','cut-wave.webp','cut-inspect.webp','cut-keyboard.webp','cut-confused.webp','cut-stressed.webp','cut-angry.webp','cut-shy.webp','cut-side.webp','cut-walk.webp','bubble.webp','nexus-excited.mp4','nexus-excited-poster.webp'],
};
for (const [dir, files] of Object.entries(map)) {
  mkdirSync(dir, { recursive: true });
  for (const f of files) if (existsSync(f)) { renameSync(f, `${dir}/${f}`); console.log(`moved ${f} -> ${dir}/`); }
}
