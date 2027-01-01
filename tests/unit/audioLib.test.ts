import { describe, expect, it } from 'vitest';
import {
  encodeArgs,
  ffmpegProblem,
  filterChain,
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
} from '../../scripts/audio-lib';
import { VOICE_IDS } from '../../src/engine/clips';

describe('Audacity labels (D140c)', () => {
  it('reads region labels, skips spectral lines, accepts decimal commas', () => {
    const txt = '0.500000\t1.250000\t1\n\\\t100.0\t2000.0\r\n2,000000\t2,600000\t 2 \n\n';
    expect(parseLabels(txt)).toEqual([
      { start: 0.5, end: 1.25, text: '1', line: 1 },
      { start: 2, end: 2.6, text: '2', line: 3 },
    ]);
  });

  it('matches by number and reports missing, extra, duplicate, point and non-number labels', () => {
    const script = new Map([
      [1, 'num.0.lead'],
      [2, 'num.1.lead'],
      [3, 'num.2.lead'],
      [4, 'w.plus'],
    ]);
    const lab = (start: number, end: number, text: string, line: number) => ({
      start,
      end,
      text,
      line,
    });
    const r = matchLabels(script, [
      { file: 'a.txt', labels: [lab(0, 0.5, '1', 1), lab(1, 1.5, '9', 2), lab(2, 2, '3', 3)] },
      { file: 'b.txt', labels: [lab(0, 0.5, '1', 1), lab(1, 1.6, '2', 2), lab(3, 3.4, 'two', 3)] },
    ]);
    expect(r.takes.map((t) => [t.n, t.clip, t.file])).toEqual([
      [1, 'num.0.lead', 'a.txt'],
      [2, 'num.1.lead', 'b.txt'],
    ]);
    expect(r.missing).toEqual([3, 4]);
    expect(r.errors).toHaveLength(4);
    expect(r.errors.join('\n')).toMatch(/9 is not in the script/);
    expect(r.errors.join('\n')).toMatch(/3 is a point label/);
    expect(r.errors.join('\n')).toMatch(/1 is labelled twice/);
    expect(r.errors.join('\n')).toMatch(/"two" is not a script number/);
  });
});

describe('REAPER regions (D192)', () => {
  it('reads regions by column name, in seconds or minutes, and skips note markers', () => {
    const csv =
      '\uFEFF#,Name,Start,End,Length\r\nR1,1,0.500,1.250,0.750\r\nM1,"cough, redo",1.300,,\r\nR7,"2",1:02.500,1:03.100,0:00.600\r\n';
    expect(parseRegions(csv)).toEqual({
      labels: [
        { start: 0.5, end: 1.25, text: '1', line: 2 },
        { start: 62.5, end: 63.1, text: '2', line: 4 },
      ],
      errors: [],
    });
    expect(parseRegions('End,Start,Color,Name\n2,1,,"a ""b"", c"').labels).toEqual([
      { start: 1, end: 2, text: 'a "b", c', line: 2 },
    ]);
  });
  it('keeps unnamed regions and numbered markers so the match reports them', () => {
    const { labels } = parseRegions('#,Name,Start,End,Length\nR1,,0,1,1\nM1,3,2,,\n');
    const r = matchLabels(new Map([[3, 'num.2.lead']]), [{ file: 'a.csv', labels }]);
    expect(r.errors.join('\n')).toMatch(/this mark has no name/);
    expect(r.errors.join('\n')).toMatch(/3 is a point label/);
  });
  it('reports bars, frames and a missing header instead of skipping them', () => {
    const r = parseRegions(
      '#,Name,Start,End,Length\nR1,1,1.1.00,1.3.00,0.2.00\nR2,2,0:00:01:12,0:00:02:00,0',
    );
    expect(r.labels).toEqual([]);
    expect(r.errors).toHaveLength(2);
    expect(r.errors[0]).toMatch(/line 2: .*ruler to Seconds/);
    expect(parseRegions('R1,1,0,1,1').errors).toHaveLength(1);
    expect(parseRegions('').errors).toHaveLength(1);
  });
});

describe('processing chain (D140, D145)', () => {
  it('narrator is unshifted; other voices use formant-preserving rubberband', () => {
    expect(filterChain('narrator', 0)).not.toContain('rubberband');
    const pip = filterChain('pip', 3);
    expect(pip).toContain('rubberband=pitch=1.41421:tempo=1:formant=preserved');
    expect(pip).toContain('volume=3dB');
    expect(pip).toMatch(/^aresample=48000,highpass/);
  });
  it('cuts with a pad and encodes AAC-LC mono 48 kbps', () => {
    const a = encodeArgs('m.wav', { start: 1, end: 1.5 }, 'pip', 0, 'out.m4a');
    expect(a.slice(a.indexOf('-ss'), a.indexOf('-ss') + 4)).toEqual([
      '-ss',
      '0.960',
      '-t',
      '0.580',
    ]);
    expect(a.join(' ')).toContain('-ac 1 -ar 48000 -c:a aac -b:a 48k');
    expect(encodeArgs('m.wav', { start: 0.01, end: 0.5 }, 'pip', 0, 'o.m4a')).toContain('0.000');
  });
  it('gain targets the loudness and is clamped', () => {
    expect(gainFor(-24)).toBe(6);
    expect(gainFor(-70)).toBe(24);
    expect(gainFor(Number.NaN)).toBe(0);
  });
  it('parses loudnorm JSON and the encoded duration', () => {
    expect(parseLoudness('junk\n{\n\t"input_i" : "-23.41",\n\t"input_tp" : "-4.0"\n}\n')).toBe(
      -23.41,
    );
    expect(parseLoudness('nothing')).toBeNaN();
    expect(parseDurationMs('size=1kB time=00:00:00.25 x\nsize=6kB time=00:00:01.53 bitrate=')).toBe(
      1530,
    );
  });
  it('the spike goes to every voice; the full set follows the inventory', () => {
    expect(voicesForClip('num.1.lead', null, VOICE_IDS)).toEqual(VOICE_IDS);
    const inv = new Map([['pip', new Set(['num.1.end'])]]);
    expect(voicesForClip('num.1.end', inv, VOICE_IDS)).toEqual(['pip']);
  });
  it('reports sizes per voice and in total', () => {
    const r = sizeReport(
      new Map([
        ['pip', [2048, 2048]],
        ['narrator', [1024]],
      ]),
    );
    expect(r[0]).toMatch(/pip\s+2 clips\s+4 KB/);
    expect(r[2]).toMatch(/total\s+3 clips\s+5 KB/);
  });
});

describe('ffmpeg check', () => {
  it('tells a blocked download from an unsupported computer', () => {
    expect(ffmpegProblem('/x/ffmpeg', true, 'linux x64')).toBeNull();
    const blocked = ffmpegProblem('C:\\x\\ffmpeg.exe', false, 'win32 x64');
    expect(blocked).toContain('C:\\x\\ffmpeg.exe is missing');
    expect(blocked).toContain('npm install-scripts approve ffmpeg-static');
    expect(blocked).toContain('npm rebuild ffmpeg-static');
    expect(ffmpegProblem(null, false, 'win32 arm64')).toMatch(/win32 arm64[^]*FFMPEG_BIN/);
  });
});

describe('marks against the WAV length', () => {
  const at = (start: number, end: number) => ({ start, end, text: '1', line: 2 });
  it('reads the length and reports marks past the end', () => {
    expect(parseInputSeconds('  Duration: 00:01:04.50, bitrate: 1152 kb/s')).toBe(64.5);
    expect(parseInputSeconds('nothing')).toBeNaN();
    expect(marksPastEnd('a.csv', [at(1, 2), at(3, 4.1)], 4)).toBeNull();
    expect(marksPastEnd('a.csv', [at(1, 2), at(10, 11)], 4)).toMatch(
      /1 of 2 marks end after the WAV does \(it is 4\.0 s long; the last mark ends at 11\.0 s\)/,
    );
  });
});
