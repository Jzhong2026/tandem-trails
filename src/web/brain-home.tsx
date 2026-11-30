import type { BrainProgress } from '../shared/brain-challenges.js';
import { BRAIN_LESSONS, BRAIN_QUESTION_COUNT } from '../shared/brain-challenges.js';

export function BrainHome({ progress, onSelect }: {
  progress: BrainProgress;
  onSelect: (lessonId: string) => void;
}) {
  const completed = BRAIN_LESSONS.filter(lesson => progress.lessons[lesson.id]?.completed).length;
  const stars = Object.values(progress.lessons).reduce((sum, lesson) => sum + lesson.stars, 0);
  const nextLesson = BRAIN_LESSONS.find(lesson => !progress.lessons[lesson.id]?.completed) ?? BRAIN_LESSONS[0];

  return <section className="brain-home">
    <header className="brain-hero">
      <div className="brain-hero-copy">
        <span className="brain-eyebrow">二年级 · 数学思维拓展</span>
        <h1>把数学<br /><em>玩成一场探险</em></h1>
        <p>给早餐配饮品，用天平称玩具，读懂班级投票图。选一个生活里的数学问题，跟着图解学一招，再自己试一试。</p>
        <div className="brain-hero-actions">
          <button type="button" className="brain-primary" onClick={() => onSelect(nextLesson.id)}>
            {completed ? '继续学习' : '从第一课开始'}
          </button>
          <span>无需联机 · 进度自动保存</span>
        </div>
        <dl className="brain-hero-stats">
          <div><dt>{BRAIN_LESSONS.length}</dt><dd>思维主题</dd></div>
          <div><dt>{BRAIN_QUESTION_COUNT}</dt><dd>互动挑战</dd></div>
          <div><dt>{stars}</dt><dd>已获星星</dd></div>
        </dl>
      </div>
      <div className="brain-hero-art">
        <img src="/art/brain-trail-hero.webp" alt="孩子拿着放大镜，在森林小路上探索间隔、时钟和图形等数学谜题" />
        <div className="brain-hero-note"><b>今天的小目标</b><span>想清楚，比算得快更重要</span></div>
      </div>
    </header>

    <div className="brain-map-heading">
      <div>
        <span className="brain-eyebrow">课程地图</span>
        <h2>选择今天的思维挑战</h2>
      </div>
      <p>已完成 <strong>{completed} / {BRAIN_LESSONS.length}</strong> 课</p>
    </div>

    <div className="brain-lesson-grid">
      {BRAIN_LESSONS.map((lesson, index) => {
        const saved = progress.lessons[lesson.id];
        return <button
          type="button"
          className="brain-lesson-card"
          key={lesson.id}
          onClick={() => onSelect(lesson.id)}
        >
          <span className="brain-lesson-number">{String(index + 1).padStart(2, '0')}</span>
          <span className="brain-lesson-icon" aria-hidden="true">{lesson.icon}</span>
          <span className="brain-lesson-card-copy">
            <small>{lesson.skill}</small>
            <strong>{lesson.title}</strong>
            <span>{lesson.summary}</span>
          </span>
          <span className="brain-lesson-card-foot">
            <span>{lesson.minutes} 分钟 · 2 道挑战</span>
            <span className="brain-stars" aria-label={`${saved?.stars ?? 0} 颗星`}>
              {[1, 2, 3].map(star => <i key={star} className={star <= (saved?.stars ?? 0) ? 'earned' : ''}>★</i>)}
            </span>
          </span>
        </button>;
      })}
    </div>

    <details className="brain-parent-guide">
      <summary>给家长：怎样陪孩子练更有效？</summary>
      <div>
        <p><strong>先让孩子说，再让孩子算。</strong>问“你是怎么想的”“能画出来吗”，比直接告诉答案更有帮助。</p>
        <p><strong>一次只练一类。</strong>刚学间隔时，先把“点”和“段”说清楚，不要同时加入逆向条件。</p>
        <p><strong>提示可以慢慢用。</strong>先给方向，再给步骤；孩子完成后，鼓励他用自己的话讲一遍。</p>
      </div>
    </details>
  </section>;
}
