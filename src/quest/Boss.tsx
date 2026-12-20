// Quiz mode: each right answer strikes the boss; each wrong one costs a heart and unrolls the source so you learn from it.
import { useState } from 'react';
import type { Boss as BossT, SourceChunk } from '../game/types';
import { byWeakness, type Progress } from '../game/progress';
import { Sourced } from './Source';

const HEARTS = 3;

interface Props {
  boss: BossT;
  progress: Progress;
  sources: Map<string, SourceChunk>;
  onAnswer: (concept: string, correct: boolean) => void;
  onWin: () => void;
  onLeave: () => void;
}

export function Boss({ boss, progress, sources, onAnswer, onWin, onLeave }: Props) {
  // Weakest concepts are asked first, ordered once per fight so answering doesn't reshuffle.
  const [questions, setQuestions] = useState(() => byWeakness(boss.questions, progress));
  const [i, setI] = useState(0);
  const [hp, setHp] = useState(boss.questions.length);
  const [hearts, setHearts] = useState(HEARTS);
  const [picked, setPicked] = useState<number | null>(null);
  const [hit, setHit] = useState(0); // bumps to replay the hit animation

  const q = questions[i];
  const won = hp === 0;
  const lost = hearts === 0;

  const pick = (c: number) => {
    if (picked !== null) return;
    setPicked(c);
    const right = c === q.answer;
    onAnswer(q.concept, right);
    if (right) { setHp(hp - 1); setHit(hit + 1); } else setHearts(hearts - 1);
  };

  const next = () => {
    if (won) return onWin();
    setPicked(null);
    // Missed questions go back to the end of the queue until the boss falls.
    if (picked !== q.answer) setQuestions([...questions, q]);
    setI(i + 1);
  };

  return (
    <section className="boss-fight">
      <button className="link" onClick={onLeave}>← Retreat</button>
      <div className={`boss-card ${won ? 'is-down' : ''}`} key={hit}>
        <h2>{boss.name}</h2>
        <p className="taunt">“{boss.taunt}”</p>
        <div className="hp" role="meter" aria-valuemin={0} aria-valuemax={boss.questions.length} aria-valuenow={hp} aria-label="Boss health">
          {Array.from({ length: boss.questions.length }, (_, k) => <span key={k} className={k < hp ? 'full' : ''} />)}
        </div>
      </div>
      <p className="hearts" aria-label={`${hearts} hearts left`}>{'♥'.repeat(hearts)}<span>{'♥'.repeat(HEARTS - hearts)}</span></p>

      {won ? (
        <div className="result win">
          <p>{boss.name} falls!</p>
          <button className="btn" onClick={onWin}>Claim victory</button>
        </div>
      ) : lost && picked === null ? (
        <div className="result lose">
          <p>You’re out of hearts. Review the clue cards and try again.</p>
          <button className="btn" onClick={onLeave}>Back to town</button>
        </div>
      ) : (
        <div className="question">
          <p className="prompt">{q.prompt}</p>
          <div className="choices">
            {q.choices.map((c, k) => (
              <button
                key={k}
                className={`choice ${picked !== null && k === q.answer ? 'is-right' : ''} ${picked === k && k !== q.answer ? 'is-wrong' : ''}`}
                onClick={() => pick(k)}
                disabled={picked !== null}
              >{c}</button>
            ))}
          </div>
          {picked !== null && (
            <div className="verdict">
              <p className="verdict-head">{picked === q.answer ? 'A clean strike!' : 'The blow misses.'}</p>
              <Sourced key={q.id + i} text="Here’s what the doc says:" cites={q.cites} sources={sources} startOpen={picked !== q.answer} />
              <button className="btn" onClick={lost ? () => setPicked(null) : next}>{lost ? 'Continue' : 'Next ▸'}</button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
