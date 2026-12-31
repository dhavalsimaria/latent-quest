import { useState } from 'react';
import { PASS_MARK, type QuizQuestion } from '../../lib/progress/quiz';
import { record } from '../../lib/progress/store';

export default function Quiz({
  moduleKey,
  questions,
}: {
  moduleKey: string;
  questions: QuizQuestion[];
}) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState(false);
  const right = questions.filter((q) => picked[q.id] === q.correctIndex).length;
  const complete = questions.every((q) => picked[q.id] !== undefined);

  const [earned, setEarned] = useState(0);

  const submit = () => {
    setMarked(true);
    const ids = [
      ...questions.map((q) => ({ id: q.id, ok: picked[q.id] === q.correctIndex })),
    ].flatMap(({ id, ok }) => record(`quiz:${moduleKey}:${id}`, { ok }));
    if (right >= PASS_MARK) ids.push(...record(`quiz:${moduleKey}:pass`));
    if (right === questions.length) ids.push(...record(`quiz:${moduleKey}:perfect`));
    setEarned(ids.reduce((n, r) => n + (r.type === 'xp' ? r.amount : 0), 0));
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <p className="muted">
        Five questions. {PASS_MARK} correct passes. Your first answer to each is the one that earns
        XP.
      </p>
      {questions.map((q, i) => (
        <fieldset key={q.id} className="plate">
          <legend className="label">Question {i + 1}</legend>
          <p>
            <strong>{q.prompt}</strong>
          </p>
          {q.options.map((o, j) => (
            <label key={o}>
              <input
                type="radio"
                name={`${moduleKey}-${q.id}`}
                value={j}
                checked={picked[q.id] === j}
                disabled={marked}
                onChange={() => setPicked({ ...picked, [q.id]: j })}
              />{' '}
              {o}
              {marked && j === q.correctIndex && <span className="label"> · correct answer</span>}
              {marked && j === picked[q.id] && j !== q.correctIndex && (
                <span className="label"> · your answer</span>
              )}
            </label>
          ))}
          {marked && <p className="muted">{q.explanation}</p>}
        </fieldset>
      ))}
      {marked ? (
        <div role="status">
          <p className="readout">
            {right} / {questions.length}{' '}
            <span className="verdict" data-ok={right >= PASS_MARK}>
              {right >= PASS_MARK ? 'passed' : 'not yet'}
            </span>
          </p>
          <p className="mono">
            {earned > 0
              ? `+${earned} XP from this attempt`
              : 'No new XP: first answers were already counted.'}
          </p>
          <button
            type="button"
            className="btn"
            data-variant="line"
            onClick={() => {
              setPicked({});
              setMarked(false);
            }}
          >
            Try again
          </button>
        </div>
      ) : (
        <button type="submit" className="btn" disabled={!complete}>
          Mark my answers
        </button>
      )}
    </form>
  );
}
