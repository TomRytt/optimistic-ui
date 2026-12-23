// Requires `npm run dev` running. Output: gifs/demoN-pokeball.gif, gifs/demoN-masterball.gif
import { chromium } from 'playwright';
import ffmpeg from 'ffmpeg-static';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';

const BASE = 'http://localhost:3000';
const DELAY = 2;
const DEMOS = [1, 2, 3];
const BALLS = [
  { name: 'pokeball', button: 'Throw Pokeball' },
  { name: 'masterball', button: 'Throw Master Ball' },
];
const MAX_ATTEMPTS = 10;
const OUT = 'gifs';
const TMP = 'gifs/.tmp';
const SIZE = { width: 1024, height: 768 };
// Hide the nav and compact the layout so everything fits the frame.
const RECORD_CSS = `
  nav { display: none !important; }
  [class*="_container_"] { padding: 1rem !important; min-height: 100vh !important; box-sizing: border-box; }
  h1 { font-size: 3rem !important; margin-bottom: 1rem !important; }
`;

rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });

const browser = await chromium.launch();

// One throw recorded to webm; reports whether the catch escaped.
async function attempt(n, ball, id) {
  const dir = `${TMP}/${id}`;
  const context = await browser.newContext({
    viewport: SIZE,
    recordVideo: { dir, size: SIZE },
  });
  const page = await context.newPage();
  await page.goto(`${BASE}/demo${n}`);
  await page.addStyleTag({ content: RECORD_CSS });
  await page.selectOption('#delay', String(DELAY));
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: ball.button }).click();
  await page.waitForTimeout(DELAY * 1000 + 1500);
  const escaped = await page.getByText('Charizard Escaped!').isVisible();
  await context.close(); // flushes the video
  return { webm: `${dir}/${readdirSync(dir).find((f) => f.endsWith('.webm'))}`, escaped };
}

for (const n of DEMOS) {
  for (const ball of BALLS) {
    const file = `demo${n}-${ball.name}`;
    let rec;
    // Pokeball is 50/50; re-record until it fails so the rollback shows.
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      rec = await attempt(n, ball, `${file}-${i}`);
      if (ball.name !== 'pokeball' || rec.escaped) break;
    }
    execFileSync(
      ffmpeg,
      [
        '-y',
        '-i',
        rec.webm,
        '-vf',
        'fps=15,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse',
        `${OUT}/${file}.gif`,
      ],
      { stdio: 'ignore' }
    );
    console.log(`${OUT}/${file}.gif`);
  }
}

await browser.close();
rmSync(TMP, { recursive: true, force: true });
