import { useState } from 'react';
import type { BrainAnswer, BrainQuestion } from '../shared/brain-challenges.js';
import { gradeBrainAnswer } from '../shared/brain-challenges.js';

export interface BrainAnswerResult {
  correct: boolean;
  usedHint: boolean;
}

export function BrainPractice({ question, index, total, onResult, onNext }: {
  question: BrainQuestion;
  index: number;
  total: number;
  onResult: (result: BrainAnswerResult) => void;
  onNext: () => void;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  const [number, setNumber] = useState('');
  const [order, setOrder] = useState<number[]>([]);
  const [hintLevel, setHintLevel] = useState(0);
  const [correct, setCorrect] = useState<boolean | null>(null);

  const answer: BrainAnswer = question.kind === 'choice'
    ? choice ?? -1
    : question.kind === 'number'
      ? number
      : order;
  const ready = question.kind === 'choice'
    ? choice !== null
    : question.kind === 'number'
      ? number.trim() !== ''
      : order.length === question.options.length;

  const submit = () => {
    if (!ready || correct !== null) return;
    const result = gradeBrainAnswer(question, answer);
    setCorrect(result);
    onResult({ correct: result, usedHint: hintLevel > 0 });
  };

  const addStep = (optionIndex: number) => {
    if (correct !== null || order.includes(optionIndex)) return;
    setOrder(current => [...current, optionIndex]);
  };

  return <section className="brain-practice" aria-labelledby="brain-question-title">
    <div className="brain-practice-top">
      <span>随堂挑战 {index + 1} / {total}</span>
      <div className="brain-progress-dots" aria-label={`第 ${index + 1} 题，共 ${total} 题`}>
        {Array.from({ length: total }, (_, dot) => <i key={dot} className={dot <= index ? 'active' : ''} />)}
      </div>
    </div>
    <h2 id="brain-question-title">{question.prompt}</h2>
    {question.visual && <div className="brain-visual">{question.visual}</div>}

    {correct === null ? <>
      {question.kind === 'choice' && <div className="brain-options">
        {question.options.map((option, optionIndex) => <button
          key={option}
          type="button"
          className="brain-option"
          aria-pressed={choice === optionIndex}
          onClick={() => setChoice(optionIndex)}
        >
          <span>{String.fromCharCode(65 + optionIndex)}</span>{option}
        </button>)}
      </div>}

      {question.kind === 'number' && <label className="brain-number-answer">
        <span>把答案写在这里</span>
        <span className="brain-number-row">
          <input
            type="number"
            inputMode="numeric"
            value={number}
            onChange={event => setNumber(event.target.value)}
            onKeyDown={event => { if (event.key === 'Enter') submit(); }}
            aria-label="答案"
          />
          {question.suffix && <b>{question.suffix}</b>}
        </span>
      </label>}

      {question.kind === 'order' && <div className="brain-order">
        <div className="brain-order-answer" aria-label="已排好的步骤">
          {order.length === 0
            ? <span className="brain-order-placeholder">按顺序点击下面的步骤</span>
            : order.map((optionIndex, position) => <button
              key={optionIndex}
              type="button"
              className="brain-order-chip"
              disabled={correct !== null}
              onClick={() => setOrder(current => current.filter(item => item !== optionIndex))}
            >
              <b>{position + 1}</b>{question.options[optionIndex]}
            </button>)}
        </div>
        <div className="brain-order-source">
          {question.options.map((option, optionIndex) => <button
            key={option}
            type="button"
            className="brain-option"
            disabled={order.includes(optionIndex) || correct !== null}
            onClick={() => addStep(optionIndex)}
          >
            {option}
          </button>)}
        </div>
        <button type="button" className="brain-link-button" disabled={!order.length} onClick={() => setOrder([])}>
          重新排列
        </button>
      </div>}

      <div className="brain-question-actions">
        <button type="button" className="brain-secondary" onClick={() => setHintLevel(level => Math.min(question.hints.length, level + 1))}>
          {hintLevel === 0 ? '给我一点提示' : hintLevel < question.hints.length ? '再给一点提示' : '提示已全部打开'}
        </button>
        <button type="button" className="brain-primary" disabled={!ready} onClick={submit}>检查答案</button>
      </div>
      {hintLevel > 0 && <div className="brain-hint" role="status">
        <strong>小提示 {hintLevel}</strong>
        {question.hints.slice(0, hintLevel).map((hint, hintIndex) => <p key={hint}>{hintIndex + 1}. {hint}</p>)}
      </div>}
    </> : <div className={`brain-feedback ${correct ? 'correct' : 'wrong'}`} role="status">
      <span className="brain-feedback-mark" aria-hidden="true">{correct ? '✓' : '↗'}</span>
      <div>
        <h3>{correct ? '想对了，思路很清楚！' : '没关系，一起把这一步想明白'}</h3>
        <p>{question.explanation}</p>
        <button type="button" className="brain-primary" onClick={onNext}>
          {index + 1 === total ? '完成本课' : '下一题'}
        </button>
      </div>
    </div>}
  </section>;
}
