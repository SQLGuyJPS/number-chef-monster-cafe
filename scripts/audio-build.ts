// `npm run audio:build -- --src <folder>` (SPEC §8.4, D140c, D144): the owner's masters
// (WAV + Audacity label export or REAPER region CSV, D192) → public/audio/<voice>/<clipId>.m4a + public/audio/manifest.json.
//
// Options: --src <folder> (default voice-masters), --script <md> (default docs/VOICE_SPIKE.md when
// the folder name contains "spike", else docs/VOICE_SCRIPT.md), --voices a,b (only these),
// --kbps 48|64, --jobs N, --dry-run (match labels and report only).
import { spawn } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpegPath from 'ffmpeg-static';
import { VOICE_IDS } from '../src/engine/clips';
import {
  emptyManifest,
  mergeManifest,
  parseManifest,
  type VoiceManifest,
} from '../src/engine/voiceManifest';
import { parseScript, voiceInventory } from '../src/engine/voiceScript';
import {
  encodeArgs,
  ffmpegProblem,
  gainFor,
  marksPastEnd,
  matchLabels,
  parseDurationMs,
  parseInputSeconds,
  parseLabels,
  parseLoudness,
  parseRegions,
  sizeReport,
  voicesForClip,
  type Take,
} from './audio-lib';
import { MONSTER_LINES, TICKETS } from './voice-data';

const repo = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const opt = (name: string): string | undefined => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const src = resolve(repo, opt('src') ?? 'voice-masters');
const isSpike = /spike/i.test(basename(src));
const scriptFile = resolve(
  repo,
  opt('script') ?? (isSpike ? 'docs/VOICE_SPIKE.md' : 'docs/VOICE_SCRIPT.md'),
);
const onlyVoices = opt('voices')
  ?.split(',')
  .map((v) => v.trim())
  .filter(Boolean);
const kbps = Number(opt('kbps') ?? 48);
const jobs = Math.max(1, Number(opt('jobs') ?? 4));
const dryRun = args.includes('--dry-run');
const outRoot = join(repo, 'public/audio');

function fail(msg: string): never {
  console.error(`audio:build: ${msg}`);
  process.exit(1);
}

function run(argv: string[]): Promise<{ code: number; stderr: string }> {
  return new Promise((res) => {
    const p = spawn(ffmpegPath as unknown as string, argv, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    p.stderr.on('data', (d: Buffer) => (stderr += d.toString()));
    p.on('error', (e) => res({ code: 1, stderr: String(e) }));
    p.on('close', (code) => res({ code: code ?? 1, stderr }));
  });
}

async function pool<T>(items: readonly T[], n: number, f: (t: T) => Promise<void>): Promise<void> {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (next < items.length) await f(items[next++]!);
    }),
  );
}

async function main() {
  const ffmpeg = ffmpegPath as unknown as string | null;
  const noFfmpeg = ffmpegProblem(
    ffmpeg,
    !!ffmpeg && existsSync(ffmpeg),
    `${process.platform} ${process.arch}`,
  );
  // A dry run only reads the marks, so it still works and says what the real build will need.
  if (noFfmpeg && !dryRun) fail(noFfmpeg);
  if (!existsSync(src) || !statSync(src).isDirectory())
    fail(
      `no folder ${src}\n  Create it and put the WAV and its marks there, or name another one: npm run audio:build -- --src <folder>`,
    );
  if (!existsSync(scriptFile))
    fail(`no script ${scriptFile} (run npm run audio:todo${isSpike ? ' -- --spike' : ''})`);
  if (!Number.isFinite(kbps) || kbps < 32 || kbps > 128) fail('--kbps must be 32–128');
  const unknown = onlyVoices?.filter((v) => !VOICE_IDS.includes(v));
  if (unknown?.length)
    fail(`unknown voice(s): ${unknown.join(', ')} (voices: ${VOICE_IDS.join(', ')})`);

  const script = parseScript(readFileSync(scriptFile, 'utf8'));
  console.log(`audio:build: ${src} against ${scriptFile} (${script.size} lines)`);

  // Every WAV needs its label file (same name, .txt from Audacity or .csv from REAPER) and the other way round.
  const names = readdirSync(src).filter((f) => statSync(join(src, f)).isFile());
  const wavs = names.filter((f) => extname(f).toLowerCase() === '.wav');
  const labelFiles = names.filter((f) => /^\.(txt|csv)$/i.test(extname(f)));
  const stem = (f: string) => f.slice(0, -extname(f).length);
  if (wavs.length === 0)
    fail(
      `no WAV files in ${src}\n  ${names.length ? `It has: ${names.slice(0, 10).join(', ')}` : 'The folder is empty.'}\n  Render the recording as WAV into this folder, with its marks beside it under the same name.`,
    );
  const problems: string[] = [];
  for (const t of labelFiles)
    if (!wavs.some((w) => stem(w) === stem(t))) problems.push(`${t} has no WAV with the same name`);
  const pairs = wavs.flatMap((w) => {
    const [t, other] = labelFiles.filter((x) => stem(x) === stem(w));
    if (!t) {
      problems.push(
        `${w} has no marks beside it; export them as ${stem(w)}.csv (REAPER) or ${stem(w)}.txt (Audacity)`,
      );
      return [];
    }
    if (other) {
      problems.push(`${w} has two label files (${t} and ${other}); keep one`);
      return [];
    }
    const text = readFileSync(join(src, t), 'utf8');
    if (extname(t).toLowerCase() === '.txt')
      return [{ wav: join(src, w), file: t, labels: parseLabels(text) }];
    const regions = parseRegions(text);
    problems.push(...regions.errors.map((e) => `${t} ${e}`));
    return [{ wav: join(src, w), file: t, labels: regions.labels }];
  });
  const report = matchLabels(
    script,
    pairs.map((p) => ({ file: p.file, labels: p.labels })),
  );
  problems.push(...report.errors);
  console.log(
    `  ${report.takes.length} labelled, ${report.missing.length} missing${report.missing.length ? `: ${report.missing.join(', ')}` : ''}`,
  );
  // Marks from another render, or in another time unit, would cut nothing from every clip.
  if (!noFfmpeg)
    for (const p of pairs.filter((x) => x.labels.length)) {
      const seconds = parseInputSeconds((await run(['-hide_banner', '-i', p.wav])).stderr);
      if (Number.isNaN(seconds)) continue; // unreadable: reported by the loudness pass below
      const first = Math.min(...p.labels.map((l) => l.start));
      const last = Math.max(...p.labels.map((l) => l.end));
      console.log(
        `  ${basename(p.wav)}: ${seconds.toFixed(1)} s long, marks from ${first.toFixed(1)} s to ${last.toFixed(1)} s`,
      );
      const late = marksPastEnd(p.file, p.labels, seconds);
      if (late) problems.push(late);
    }
  if (problems.length) fail(`fix these first:\n  ${problems.join('\n  ')}`);
  if (report.takes.length === 0)
    fail('the marks are empty: no regions or labels found; mark the words and export again');
  if (dryRun) {
    console.log('audio:build: the marks are fine (dry run, nothing written)');
    if (noFfmpeg) console.log(`audio:build: before the real build: ${noFfmpeg}`);
    return;
  }

  // One loudness measurement per master, so every clip from a take gets the same gain (D140b).
  const gain = new Map<string, number>();
  for (const p of pairs) {
    const r = await run([
      '-hide_banner',
      '-nostats',
      '-i',
      p.wav,
      '-af',
      'loudnorm=print_format=json',
      '-f',
      'null',
      '-',
    ]);
    if (r.code !== 0)
      fail(
        `ffmpeg could not read ${p.wav}; render it again as WAV\n  ${r.stderr.split('\n').filter(Boolean).slice(-2).join('\n  ')}`,
      );
    gain.set(p.file, gainFor(parseLoudness(r.stderr)));
    console.log(`  ${p.file}: gain ${gain.get(p.file)} dB`);
  }

  const inventory = isSpike ? null : voiceInventory(MONSTER_LINES, TICKETS);
  const voices = onlyVoices ?? VOICE_IDS;
  const work: { take: Take; voice: string; wav: string }[] = [];
  for (const take of report.takes) {
    const wav = pairs.find((p) => p.file === take.file)!.wav;
    for (const voice of voicesForClip(take.clip, inventory, voices))
      work.push({ take, voice, wav });
  }

  const written: VoiceManifest['voices'] = {};
  const sizes = new Map<string, number[]>();
  const failed: string[] = [];
  const silent = new Map<number, Take>();
  let done = 0;
  await pool(work, jobs, async ({ take, voice, wav }) => {
    const out = join(outRoot, voice, `${take.clip}.m4a`);
    mkdirSync(dirname(out), { recursive: true });
    // Written beside the clip and renamed, so a failed cut leaves no stub and keeps an older clip.
    const part = join(outRoot, voice, `${take.clip}.part.m4a`);
    const r = await run(encodeArgs(wav, take, voice, gain.get(take.file) ?? 0, part, kbps));
    const ms = parseDurationMs(r.stderr);
    if (r.code !== 0 || ms <= 0) {
      rmSync(part, { force: true });
      if (r.code === 0) silent.set(take.n, take);
      else
        failed.push(
          `${voice}/${take.clip}: ${r.stderr
            .split(/[\r\n]+/)
            .filter(Boolean)
            .slice(-2)
            .join(' | ')}`,
        );
      return;
    }
    renameSync(part, out);
    (written[voice] ??= {})[take.clip] = ms;
    sizes.set(voice, [...(sizes.get(voice) ?? []), statSync(out).size]);
    if (++done % 50 === 0) console.log(`  ${done} / ${work.length}`);
  });
  if (silent.size)
    fail(
      `no sound at ${silent.size} of ${report.takes.length} marks, so nothing was cut there:\n  ${[
        ...silent.values(),
      ]
        .sort((a, b) => a.n - b.n)
        .slice(0, 10)
        .map(
          (t) =>
            `line ${t.n} (${t.clip}): ${t.start.toFixed(2)}–${t.end.toFixed(2)} s in ${t.file}`,
        )
        .join(
          '\n  ',
        )}\n  Play the WAV at those times. If the words are elsewhere, render the entire project from 0:00 and export the marks again.`,
    );
  if (failed.length)
    fail(`${failed.length} clip(s) failed:\n  ${failed.slice(0, 10).join('\n  ')}`);

  const manifestPath = join(outRoot, 'manifest.json');
  const base = existsSync(manifestPath)
    ? parseManifest(JSON.parse(readFileSync(manifestPath, 'utf8')))
    : emptyManifest();
  if (!base) fail('public/audio/manifest.json is not a valid manifest; fix or delete it');
  if (base.ext !== 'm4a') fail('public/audio/manifest.json is not an m4a manifest');
  writeFileSync(manifestPath, `${JSON.stringify(mergeManifest(base, written), null, 1)}\n`);
  console.log(`audio:build: wrote ${done} clips and public/audio/manifest.json`);
  for (const l of sizeReport(
    new Map([...sizes].sort(([a], [b]) => VOICE_IDS.indexOf(a) - VOICE_IDS.indexOf(b))),
  ))
    console.log(`  ${l}`);
}

void main();
