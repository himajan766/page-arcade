// Quiz mode: buzzer rounds against two AI rivals, then Final Jeopardy-style wagering.
// Weak spots weigh heavier: questions on your shakiest concepts come first and are worth double ("Hot topic").
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ShowPack, Question, SourceChunk } from '../game/types';
import { byWeakness, type Progress } from '../game/progress';
import { Sourced } from '../quest/Source';

const CLOCK_MS = 10_000;

type Phase =
  | { kind: 'ask' }                                         // clock running, anyone can buzz
  | { kind: 'rival'; who: number; right: boolean; pick: number } // a rival buzzed and answered
  | { kind: 'steal' }                                       // rival missed; you may answer
  | { kind: 'reveal'; you: number | null; by: 'you' | number | null }; // answer shown

interface Props {
  pack: ShowPack;
  progress: Progress;
  sources: Map<string, SourceChunk>;
  onAnswer: (concept: string, correct: boolean) => void;
  onExit: (won: boolean) => void;
}

export function Buzzer({ pack, progress, sources, onAnswer, onExit }: Props) {
  // Build the running order once: each round ordered weakest-first, hot topics flagged.
  const plan = useMemo(() => pack.rounds.map((r, ri) => ({
    name: r.name,
    mult: ri + 1,
    qs: byWeakness(r.questions, progress).map((q) => ({ q, hot: (progress.mastery[q.concept] ?? 0) < 0 })),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  })), [pack]);

  const [round, setRound] = useState(0);
  const [qi, setQi] = useState(0);
  const [scores, setScores] = useState([0, 0, 0]); // you, rival 0, rival 1
  const [phase, setPhase] = useState<Phase>({ kind: 'ask' });
  const [final, setFinal] = useState<null | { wager: number | null; pick: number | null }>(null);
  const timers = useRef<number[]>([]);

  const item = plan[round]?.qs[qi];
  const value = item ? 100 * plan[round].mult * (item.hot ? 2 : 1) : 0;
  const add = (who: number, pts: number) => setScores((s) => s.map((v, i) => (i === who ? v + pts : v)));
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  // Each question: schedule rival buzzes and the clock running out.
  useEffect(() => {
    if (final || !item || phase.kind !== 'ask') return;
    pack.rivals.forEach((r, i) => {
      const t = r.speedMs * (0.6 + Math.random() * 0.8);
      timers.current.push(window.setTimeout(() => {
        const right = Math.random() < r.accuracy;
        const wrongs = item.q.choices.map((_, k) => k).filter((k) => k !== item.q.answer);
        const pick = right ? item.q.answer : wrongs[Math.floor(Math.random() * wrongs.length)];
        clear();
        add(i + 1, right ? value : -value / 2);
        setPhase({ kind: 'rival', who: i, right, pick });
      }, t));
    });
    timers.current.push(window.setTimeout(() => { clear(); setPhase({ kind: 'reveal', you: null, by: null }); }, CLOCK_MS));
    return clear;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, qi, phase.kind, final]);

  // A rival's answer shows briefly, then either reveals (right) or opens a steal (wrong).
  useEffect(() => {
    if (phase.kind !== 'rival') return;
    const t = window.setTimeout(() => setPhase(phase.right ? { kind: 'reveal', you: null, by: phase.who } : { kind: 'steal' }), 1400);
    return () => clearTimeout(t);
  }, [phase]);

  const answer = (k: number) => {
    clear();
    const right = k === item.q.answer;
    onAnswer(item.q.concept, right);
    add(0, right ? value : -value / 2);
    setPhase({ kind: 'reveal', you: k, by: 'you' });
  };

  const next = () => {
    if (qi + 1 < plan[round].qs.length) setQi(qi + 1);
    else if (round + 1 < plan.length) { setRound(round + 1); setQi(0); }
    else setFinal({ wager: null, pick: null });
    setPhase({ kind: 'ask' });
  };

  const podiums = (
    <div className="podiums">
      {['You', ...pack.rivals.map((r) => r.name)].map((n, i) => (
        <div key={n} className={`podium ${i === 0 ? 'is-you' : ''} ${phase.kind === 'rival' && phase.who === i - 1 ? 'is-buzzed' : ''}`}>
          <span className="podium-name">{n}</span>
          <span className="podium-score">{scores[i]}</span>
          {i > 0 && <span className="podium-vibe">{pack.rivals[i - 1].vibe}</span>}
        </div>
      ))}
    </div>
  );

  // ---------- Final round ----------
  if (final) {
    const q: Question = pack.final.question;
    const max = Math.max(0, scores[0]);
    if (final.wager === null) {
      return (
        <section className="buzzer">
          {podiums}
          <p className="round-name">Final Round · {pack.final.category}</p>
          <p className="prompt">How much do you wager? (0–{max})</p>
          <div className="wagers">
            {[0, Math.round(max / 2), max].filter((v, i, a) => a.indexOf(v) === i).map((v) => (
              <button key={v} className="btn" onClick={() => setFinal({ wager: v, pick: null })}>{v === max && max > 0 ? `All in: ${v}` : v}</button>
            ))}
          </div>
        </section>
      );
    }
    const done = final.pick !== null;
    const right = final.pick === q.answer;
    const won = done && scores[0] > Math.max(scores[1], scores[2]);
    // Locking in settles everyone: you by your wager, rivals go all-in and answer at their accuracy.
    const lockIn = (k: number) => {
      const w = final.wager ?? 0;
      onAnswer(q.concept, k === q.answer);
      setScores((sc) => sc.map((v, i) => {
        if (i === 0) return v + (k === q.answer ? w : -w);
        const stake = Math.max(0, v);
        return v + (Math.random() < pack.rivals[i - 1].accuracy ? stake : -stake);
      }));
      setFinal({ ...final, pick: k });
    };
    return (
      <section className="buzzer">
        {podiums}
        <p className="round-name">Final Round · {pack.final.category} · wager {final.wager}</p>
        <p className="prompt">{q.prompt}</p>
        <div className="choices">
          {q.choices.map((c, k) => (
            <button key={k} disabled={done} onClick={() => lockIn(k)}
              className={`choice ${done && k === q.answer ? 'is-right' : ''} ${final.pick === k && !right ? 'is-wrong' : ''}`}>{c}</button>
          ))}
        </div>
        {done && (
          <div className="verdict">
            <Sourced text={right ? `Correct! You finish on ${scores[0]}.` : `Not this time. You finish on ${scores[0]}.`} cites={q.cites} sources={sources} startOpen={!right} />
            <p className="outcome">{won ? '🏆 Tonight\u2019s champion: you!' : `Tonight\u2019s champion: ${pack.rivals[scores[1] >= scores[2] ? 0 : 1].name}.`}</p>
            <button className="btn" onClick={() => onExit(won)}>Back to the lobby</button>
          </div>
        )}
      </section>
    );
  }

  // ---------- Buzzer rounds ----------
  const q = item.q;
  const canAnswer = phase.kind === 'ask' || phase.kind === 'steal';
  const shown = phase.kind === 'reveal';
  const rivalPick = phase.kind === 'rival' ? phase.pick : null;

  return (
    <section className="buzzer">
      {podiums}
      <p className="round-name">{plan[round].name} · Q{qi + 1}/{plan[round].qs.length} · {value} pts {item.hot && <span className="hot">Hot topic ×2</span>}</p>
      {phase.kind === 'ask' && <div className="clock" key={`${round}-${qi}`} style={{ animationDuration: `${CLOCK_MS}ms` }} />}
      <p className="prompt">{q.prompt}</p>
      {phase.kind === 'rival' && <p className="callout">{pack.rivals[phase.who].name} buzzes in{phase.right ? '…' : '… and fumbles!'}</p>}
      {phase.kind === 'steal' && <p className="callout">Steal it! Your answer?</p>}
      <div className="choices">
        {q.choices.map((c, k) => (
          <button key={k} disabled={!canAnswer || k === rivalPick} onClick={() => answer(k)}
            className={`choice ${(shown || (phase.kind === 'rival' && phase.right)) && k === q.answer ? 'is-right' : ''} ${(shown && phase.you === k && k !== q.answer) || (rivalPick === k && phase.kind === 'rival' && !phase.right) ? 'is-wrong' : ''}`}>{c}</button>
        ))}
      </div>
      {shown && (
        <div className="verdict">
          <Sourced
            key={`${round}-${qi}`}
            text={phase.by === 'you' ? (phase.you === q.answer ? `+${value}! Nice.` : `−${value / 2}. Here\u2019s the rule:`) : phase.by === null ? 'Time\u2019s up! The answer:' : `${pack.rivals[phase.by].name} takes it.`}
            cites={q.cites} sources={sources} startOpen={!(phase.by === 'you' && phase.you === q.answer)} />
          <button className="btn" onClick={next}>Next ▸</button>
        </div>
      )}
    </section>
  );
}
