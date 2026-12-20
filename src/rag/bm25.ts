// Minimal BM25 keyword index.

const STOP = new Set('a an the of to and or in on is it its at by be as for if no not can may their they this that with from'.split(' '));

export function tokenize(s: string): string[] {
  return s.toLowerCase().match(/[a-z0-9]+/g)?.filter((t) => !STOP.has(t)) ?? [];
}

export class BM25 {
  private docs: string[][];
  private df = new Map<string, number>();
  private avgLen: number;

  private k1 = 1.5;
  private b = 0.75;

  constructor(texts: string[]) {
    this.docs = texts.map(tokenize);
    for (const d of this.docs) for (const t of new Set(d)) this.df.set(t, (this.df.get(t) ?? 0) + 1);
    this.avgLen = this.docs.reduce((n, d) => n + d.length, 0) / Math.max(this.docs.length, 1);
  }

  scores(query: string): number[] {
    const q = tokenize(query);
    const N = this.docs.length;
    return this.docs.map((d) => {
      let s = 0;
      for (const t of q) {
        const f = d.filter((x) => x === t).length;
        if (!f) continue;
        const n = this.df.get(t) ?? 0;
        const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
        s += (idf * f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * d.length) / this.avgLen));
      }
      return s;
    });
  }
}
