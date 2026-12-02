import { useEffect, useRef, useState } from 'react';
import type { BrainAnswer, BrainQuestion } from '../shared/brain-challenges.js';
import { gradeBrainAnswer } from '../shared/brain-challenges.js';
import type { RaceAudio } from './race-audio.js';
import './brain-practice-feedback.css';

export interface BrainAnswerResult {
  firstTryCorrect: boolean;
  usedHint: boolean;
}

export function BrainPractice({ question, index, total, audio, nextLabel, onResult, onNext }: {
  question: BrainQuestion;
  index: number;
  total: number;
  audio: RaceAudio;
  nextLabel?: string;
  onResult?: (result: BrainAnswerResult) => void;
  onNext: () => void;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  const [number, setNumber] = useState('');
  const [order, setOrder] = useState<number[]>([]);
  const [hintLevel, setHintLevel] = useState(0);
  const [phase, setPhase] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');
  const [hasMissed, setHasMissed] = useState(false);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const answerArea = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (index > 0) questionHeading.current?.focus();
  }, [index]);

  useEffect(() => {
    if (phase !== 'answering') feedbackHeading.current?.focus();
    else if (hasMissed) answerArea.current?.querySelector<HTMLElement>('input, button:not(:disabled)')?.focus();
  }, [phase, hasMissed]);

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

  const finish = (solved: boolean) => {
    setPhase(solved ? 'solved' : 'revealed');
    onResult?.({ firstTryCorrect: solved && !hasMissed, usedHint: hintLevel > 0 });
  };

  const submit = () => {
    if (!ready || phase !== 'answering') return;
    const correct = gradeBrainAnswer(question, answer);
    audio.play(correct ? 'correct' : 'wrong');
    if (correct) finish(true);
    else {
      setHasMissed(true);
      setPhase('retry');
    }
  };

  const firstWrongStep = question.kind === 'order'
    ? order.findIndex((item, step) => item !== question.solution[step])
    : -1;

  const retry = () => {
    setChoice(null);
    setNumber('');
    if (firstWrongStep >= 0) setOrder(order.slice(0, firstWrongStep));
    setPhase('answering');
  };

  return <section className="brain-practice" aria-labelledby="brain-question-title">
    <div className="brain-practice-top">
      <span>随堂挑战 {index + 1} / {total}</span>
      <div className="brain-progress-dots" aria-label={`第 ${index + 1} 题，共 ${total} 题`}>
        {Array.from({ length: total }, (_, dot) => <i key={dot} className={dot <= index ? 'active' : ''} />)}
      </div>
    </div>
    <h2 id="brain-question-title" ref={questionHeading} tabIndex={-1}>{question.prompt}</h2>
    {question.visual && <div className="brain-visual">{question.visual}</div>}

    {phase === 'answering' ? <div ref={answerArea}>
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
            disabled={order.includes(optionIndex)}
            onClick={() => setOrder(current => [...current, optionIndex])}
          >
            {option}
          </button>)}
        </div>
        <button type="button" className="brain-link-button" disabled={!order.length} onClick={() => setOrder([])}>
          重新排列
        </button>
      </div>}

      <div className="brain-question-actions">
        <button type="button" className="brain-secondary" disabled={hintLevel >= question.hints.length}
          onClick={() => setHintLevel(level => level + 1)}>
          {hintLevel === 0 ? '给我一点提示' : hintLevel < question.hints.length ? '再给一点提示' : '提示已全部打开'}
        </button>
        <button type="button" className="brain-primary" disabled={!ready} onClick={submit}>检查答案</button>
      </div>
      {hintLevel > 0 && <div className="brain-hint" role="status">
        <strong>小提示 {hintLevel}</strong>
        {question.hints.slice(0, hintLevel).map((hint, hintIndex) => <p key={hint}>{hintIndex + 1}. {hint}</p>)}
      </div>}
    </div> : phase === 'retry' ? <div className="brain-feedback brain-retry">
      <span className="brain-feedback-mark" aria-hidden="true">↻</span>
      <div>
        <h3 ref={feedbackHeading} tabIndex={-1}>再想一想</h3>
        {question.kind === 'choice' && choice !== null && <p>你选了“{question.options[choice]}”。再读一遍题目，找找还有哪个选项符合条件。</p>}
        {question.kind === 'number' && <p>你填了 {number}{question.suffix}。再算一遍，也可以打开小提示。</p>}
        {question.kind === 'order' && <p>{firstWrongStep > 0
          ? `前 ${firstWrongStep} 步排对了。保留它们，从第 ${firstWrongStep + 1} 步接着试。`
          : '第一步还要调整。想一想，接下来的步骤都要从哪一步开始？'}</p>}
        <div className="brain-retry-actions">
          <button type="button" className="brain-primary" onClick={retry}>再试一次</button>
          <button type="button" className="brain-secondary" onClick={() => finish(false)}>看解析</button>
        </div>
      </div>
    </div> : <div className={`brain-feedback ${phase === 'solved' ? 'correct' : 'wrong'}`}>
      <span className="brain-feedback-mark" aria-hidden="true">{phase === 'solved' ? '✓' : '↗'}</span>
      <div>
        <h3 ref={feedbackHeading} tabIndex={-1}>{phase === 'revealed' ? '一起看解题过程' : hasMissed ? '调整成功，这次想对了！' : '想对了，思路很清楚！'}</h3>
        <p>{question.explanation}</p>
        <button type="button" className="brain-primary" onClick={onNext}>
          {nextLabel ?? (index + 1 === total ? '完成本课' : '下一题')}
        </button>
      </div>
    </div>}
  </section>;
}
