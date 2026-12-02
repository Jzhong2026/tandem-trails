import type { MouseEvent } from 'react';
import type { BrainProgress } from '../shared/brain-challenges.js';
import { BRAIN_LESSONS, BRAIN_QUESTION_COUNT } from '../shared/brain-challenges.js';
import './brain-map.css';

// Chapters follow the same sequence as “学习下一课” inside a lesson.
const CHAPTERS = [
  { id: 'count', title: '数量小径', firstLesson: 'interval' },
  { id: 'reason', title: '观察与推理', firstLesson: 'pattern' },
  { id: 'lab', title: '生活实验室', firstLesson: 'pairings' },
];

const EXPLORATION_IDS = new Set(['interval', 'pairings', 'balance', 'picture-graphs']);

function jumpToChapter(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  window.location.replace(event.currentTarget.href);
}

export function BrainHome({ progress, onSelect }: {
  progress: BrainProgress;
  onSelect: (lessonId: string) => void;
}) {
  const completed = BRAIN_LESSONS.filter(lesson => progress.lessons[lesson.id]?.completed).length;
  const stars = Object.values(progress.lessons).reduce((sum, lesson) => sum + lesson.stars, 0);
  const unfinished = BRAIN_LESSONS.find(lesson => !progress.lessons[lesson.id]?.completed);
  const nextLesson = unfinished ?? BRAIN_LESSONS.find(lesson => progress.lessons[lesson.id].stars < 3) ?? BRAIN_LESSONS[0];

  return <section className="brain-home brain-atlas">
    <header className="brain-hero">
      <div className="brain-hero-art">
        <img src="/art/brain-trail-hero.webp" alt="孩子拿着放大镜，在森林小路上探索积木和时钟里的数学谜题" />
      </div>
      <div className="brain-hero-copy">
        <span className="brain-eyebrow">二年级 · 数学思维</span>
        <h1>把数学<br /><em>玩成一场探险</em></h1>
        <p>沿着小路数间隔，到实验室摆天平。每次花几分钟，解开一个生活里的数学谜题。</p>
        <div className="brain-hero-actions">
          <button type="button" className="brain-primary" onClick={() => onSelect(nextLesson.id)}>
            {completed === 0 ? '从第一课开始' : unfinished ? '继续学习' : '再练一课'} <span aria-hidden="true">→</span>
          </button>
          <a className="atlas-lab-link" href="#brain-chapter-lab" onClick={jumpToChapter}>去生活实验室 <span aria-hidden="true">↘</span></a>
        </div>
        <div className="atlas-next-lesson">第 {BRAIN_LESSONS.indexOf(nextLesson) + 1} 课 · {nextLesson.title} · 约 {nextLesson.minutes} 分钟</div>
      </div>
    </header>

    <section className="atlas-map" aria-labelledby="brain-map-title">
      <div className="brain-map-heading">
        <div>
          <h2 id="brain-map-title">探索路线图</h2>
          <p>{BRAIN_LESSONS.length} 节课 · {BRAIN_QUESTION_COUNT} 道挑战 · 任意一课都能开始</p>
        </div>
        <div className="atlas-progress">
          <div><span>已完成 <strong>{completed} / {BRAIN_LESSONS.length}</strong> 课</span><span><b aria-hidden="true">★</b> {stars} 颗星</span></div>
          <progress value={completed} max={BRAIN_LESSONS.length} aria-label="已完成课程" />
        </div>
      </div>

      {CHAPTERS.map((chapter, index) => {
        const first = BRAIN_LESSONS.findIndex(lesson => lesson.id === chapter.firstLesson);
        const next = CHAPTERS[index + 1];
        const end = next ? BRAIN_LESSONS.findIndex(lesson => lesson.id === next.firstLesson) : BRAIN_LESSONS.length;
        const lessons = BRAIN_LESSONS.slice(first, end);
        const finished = lessons.filter(lesson => progress.lessons[lesson.id]?.completed).length;
        return <section key={chapter.id} className={`atlas-chapter atlas-${chapter.id}`} aria-labelledby={`brain-chapter-${chapter.id}`}>
          <header className="atlas-chapter-head">
            <span className="atlas-route-dot" aria-hidden="true" />
            <h3 id={`brain-chapter-${chapter.id}`} tabIndex={-1}>{chapter.title}</h3>
            <span>{finished} / {lessons.length} 课</span>
          </header>
          <div className="brain-lesson-grid">
            {lessons.map((lesson, offset) => {
              const saved = progress.lessons[lesson.id];
              return <button type="button" className="brain-lesson-card" id={`brain-card-${lesson.id}`} key={lesson.id} onClick={() => onSelect(lesson.id)}>
                <span className="atlas-card-top">
                  <span>第 {first + offset + 1} 课</span>
                  {EXPLORATION_IDS.has(lesson.id) && <span className="atlas-hands-on">动手玩</span>}
                </span>
                <span className="brain-lesson-card-copy">
                  <strong>{lesson.title}</strong>
                  <span>{lesson.shortTitle}</span>
                </span>
                <span className="brain-lesson-card-foot">
                  <span>{lesson.minutes} 分钟</span>
                  {saved?.completed && <span className="atlas-done">已完成</span>}
                  <span className="brain-stars" aria-label={`获得 ${saved?.stars ?? 0} 颗星`} role="img">
                    {[1, 2, 3].map(star => <i key={star} aria-hidden="true" className={star <= (saved?.stars ?? 0) ? 'earned' : ''}>★</i>)}
                  </span>
                </span>
              </button>;
            })}
          </div>
        </section>;
      })}
    </section>

    <details className="brain-parent-guide">
      <summary>给家长：怎样陪孩子练更有效？</summary>
      <div>
        <p><strong>先让孩子说，再让孩子算。</strong>可以问“你是怎么想的？”“能画出来吗？”</p>
        <p><strong>一次只练一类。</strong>学间隔时，可以请孩子指一指桌上的每支笔，再找一找两支笔之间的空隙。</p>
        <p><strong>提示可以慢慢用。</strong>先给方向，再给步骤。完成后，鼓励孩子用自己的话讲一遍。</p>
      </div>
    </details>
  </section>;
}
