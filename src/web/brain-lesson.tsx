import { useEffect, useRef, useState } from 'react';
import type { BrainLesson, BrainLessonResult } from '../shared/brain-challenges.js';
import { brainLessonStars } from '../shared/brain-challenges.js';
import { brainBonusQuestion } from '../shared/brain-bonus.js';
import type { RaceAudio } from './race-audio.js';
import { BrainPractice } from './brain-practice.js';
import { BrainExploration } from './brain-exploration.js';

export function BrainLessonView({ lesson, hasNext, onExit, onNextLesson, onComplete, audio }: {
  lesson: BrainLesson;
  hasNext: boolean;
  onExit: () => void;
  onNextLesson: () => void;
  onComplete: (lessonId: string, result: BrainLessonResult) => void;
  audio: RaceAudio;
}) {
  const [phase, setPhase] = useState<'learn' | 'practice' | 'complete' | 'bonus'>('learn');
  const [bonusRound, setBonusRound] = useState(() => Math.floor(Math.random() * 6));
  const bonus = phase === 'bonus' || phase === 'complete' ? brainBonusQuestion(lesson.id, bonusRound) : undefined;
  const [questionIndex, setQuestionIndex] = useState(0);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [hinted, setHinted] = useState<Set<number>>(() => new Set());
  const [earnedStars, setEarnedStars] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
  }, [phase]);

  const finish = () => {
    const result = { completed: true, firstTryCorrect, hintsUsed: hinted.size };
    const stars = brainLessonStars(result);
    setEarnedStars(stars);
    onComplete(lesson.id, result);
    audio.play('finish');
    setPhase('complete');
  };

  const next = () => {
    if (questionIndex + 1 === lesson.questions.length) finish();
    else setQuestionIndex(index => index + 1);
  };

  return <section className="brain-lesson">
    <div className="brain-lesson-head">
      <button type="button" className="brain-link-button" onClick={onExit}>← 返回课程地图</button>
    </div>

    {phase === 'learn' && <article className="brain-learn-card">
      <header className="brain-lesson-title">
        <span className="brain-lesson-icon" aria-hidden="true">{lesson.icon}</span>
        <div>
          <span className="brain-eyebrow">{lesson.skill} · 约 {lesson.minutes} 分钟</span>
          <h1 ref={headingRef} tabIndex={-1}>{lesson.title}</h1>
          <p>{lesson.summary}</p>
        </div>
      </header>

      <BrainExploration lessonId={lesson.id} />

      <div className="brain-lesson-notes">
        <section className="brain-method" aria-labelledby="brain-method-title">
          <div className="brain-section-label">先学一招</div>
          <h2 id="brain-method-title">{lesson.methodTitle}</h2>
          <p>{lesson.methodIntro}</p>
          <ol>
            {lesson.methodSteps.map((step, index) => <li key={step}><span>{index + 1}</span>{step}</li>)}
          </ol>
        </section>

        <section className="brain-example" aria-labelledby="brain-example-title">
          <div className="brain-section-label">看一个例子</div>
          <h2 id="brain-example-title">{lesson.example.prompt}</h2>
          <div className="brain-visual">{lesson.example.visual}</div>
          <details className="brain-example-solution">
            <summary>看看解法</summary>
            <strong>{lesson.example.answer}</strong>
            <p>{lesson.example.explanation}</p>
          </details>
        </section>
      </div>

      <div className="brain-learn-footer">
        <p>准备好了吗？下面有 2 道小题，可以随时打开提示。</p>
        <button type="button" className="brain-primary" onClick={() => { audio.unlock(); setPhase('practice'); }}>
          开始挑战
        </button>
      </div>
    </article>}

    {phase === 'practice' && <article className="brain-practice-card">
      <div className="brain-practice-heading">
        <span className="brain-eyebrow">{lesson.title}</span>
        <h1 ref={headingRef} tabIndex={-1}>轮到你来试一试</h1>
      </div>
      <BrainPractice
        key={lesson.questions[questionIndex].id}
        question={lesson.questions[questionIndex]}
        index={questionIndex}
        total={lesson.questions.length}
        onResult={result => {
          if (result.correct) setFirstTryCorrect(value => value + 1);
          if (result.usedHint) setHinted(current => new Set(current).add(questionIndex));
          audio.play(result.solved ? 'correct' : 'wrong');
        }}
        onNext={next}
      />
    </article>}

    {phase === 'complete' && <article className="brain-complete-card">
      <div className="brain-complete-badge" aria-hidden="true">{lesson.icon}</div>
      <span className="brain-eyebrow">本课完成</span>
      <h1 ref={headingRef} tabIndex={-1}>{lesson.title} · 挑战成功</h1>
      <div className="brain-stars large" aria-label={`获得 ${earnedStars} 颗星`}>
        {[1, 2, 3].map(star => <span key={star} className={star <= earnedStars ? 'earned' : ''}>★</span>)}
      </div>
      <p>这一课用到的方法是「{lesson.methodTitle}」。换个情境，还能用上这一招吗？</p>
      <div className="brain-complete-stats">
        <span><b>{firstTryCorrect} / 2</b>首次答对</span>
        <span><b>{hinted.size}</b>题使用提示</span>
      </div>
      <div className="brain-complete-actions">
        {bonus && <button type="button" className="brain-secondary" onClick={() => {
          setBonusRound(value => value + 1);
          setPhase('bonus');
        }}>换题再挑战</button>}
        {hasNext
          ? <button type="button" className="brain-primary" onClick={onNextLesson}>学习下一课</button>
          : <button type="button" className="brain-primary" onClick={onExit}>查看全部课程</button>}
      </div>
    </article>}

    {phase === 'bonus' && bonus && <article className="brain-practice-card">
      <div className="brain-practice-heading">
        <span className="brain-eyebrow">{lesson.title} · 加练</span>
        <h1 ref={headingRef} tabIndex={-1}>换个情境再试试</h1>
        <p>本课星级已结算，可以放心尝试。</p>
      </div>
      <BrainPractice key={bonus.id} question={bonus} index={0} total={1}
        onResult={result => audio.play(result.solved ? 'correct' : 'wrong')}
        nextLabel="回到本课成绩" onNext={() => setPhase('complete')} />
    </article>}
  </section>;
}
