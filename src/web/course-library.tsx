import { useEffect, useState } from 'react';
import { GRADE_NAMES, SUBJECT_NAMES } from '../shared/study.js';
import type { StudyCard, StudyCourse, StudyShelf } from '../shared/study.js';
import { StudyCardContent } from './study-picker.js';

export type CourseCollection = 'brain' | 'studio' | 'study';
type BrainSummary = { id: string; title: string; skill: string; summary: string; minutes: number };
declare const __BRAIN_DIRECTORY__: BrainSummary[];
declare const __BRAIN_QUESTION_COUNT__: number;

interface Animation {
  id: string; title: string; unit: string; grade: number; term: number;
  subject: string; edition: string; duration: number;
}

interface Lesson {
  id: string; title: string; subtitle: string; summary?: string; url?: string; card?: StudyCard;
}

const titles = { brain: '智力挑战', studio: '沪上动画课堂', study: '上海课程书架' };
const subjectName = (id: string) => SUBJECT_NAMES[id as keyof typeof SUBJECT_NAMES] ?? id;

function useDirectory<T>(url: string | null) {
  const [result, setResult] = useState<{ url: string; data?: T; failed?: boolean }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!url) return;
    const abort = new AbortController();
    void fetch(url, { signal: abort.signal }).then(async response => {
      if (!response.ok) throw Error();
      const data: T = await response.json();
      if (!abort.signal.aborted) setResult({ url, data });
    }).catch(() => {
      if (!abort.signal.aborted) setResult({ url, failed: true });
    });
    return () => abort.abort();
  }, [url, attempt]);
  return {
    ...(result?.url === url ? result : undefined),
    retry: () => { setResult(undefined); setAttempt(value => value + 1); },
  };
}

export default function CourseLibrary({ collection, course, change, onBack, onBrain }: {
  collection: CourseCollection; course: StudyCourse; change: (course: StudyCourse) => void;
  onBack: () => void; onBrain: (lessonId?: string) => void;
}) {
  const brain = collection === 'brain';
  const studio = collection === 'studio';
  const [subject, setSubject] = useState('chinese');
  const [format, setFormat] = useState<'cards' | 'official'>('cards');
  const [query, setQuery] = useState('');
  const [selectedId, select] = useState<string | null>(null);
  const grade = studio && course.grade > 6 ? 2 : course.grade;
  const animations = useDirectory<Animation[]>(studio ? '/courses/api/catalog' : null);
  const shelf = useDirectory<StudyShelf>(collection === 'study'
    ? `/api/study/${grade}/${course.term}/${encodeURIComponent(subject)}` : null);
  const remote = studio ? animations : shelf;
  const edition = shelf.data?.edition || '上海空中课堂';
  const lessons: Lesson[] = brain ? __BRAIN_DIRECTORY__.map(lesson => ({
    ...lesson, subtitle: `${lesson.skill} · ${lesson.minutes} 分钟`,
  })) : studio ? (animations.data ?? [])
    .filter(lesson => lesson.grade === grade && lesson.term === course.term && lesson.subject === subject)
    .map(lesson => ({
      ...lesson, subtitle: [lesson.edition, lesson.unit].filter(Boolean).join(' · '),
      summary: `分镜动画 · 同步旁白 · 随堂练习 · 约 ${Math.max(1, Math.ceil(lesson.duration / 60))} 分钟`,
      url: '/courses/#lesson/' + encodeURIComponent(lesson.id),
    })) : format === 'cards' ? (shelf.data?.cards ?? []).map(card => ({
      id: card.id, title: card.title, subtitle: card.unit, card,
    })) : (shelf.data?.lessons ?? []).map(lesson => ({
      ...lesson, id: lesson.url, subtitle: edition,
    }));
  const needle = query.trim().toLowerCase();
  const matches = lessons.filter(row => (row.title + ' ' + row.subtitle).toLowerCase().includes(needle));
  const selected = matches.find(row => row.id === selectedId)
    ?? (brain && !selectedId && !needle ? undefined : matches[0]);
  const pending = !brain && !remote.data && !remote.failed;
  const title = titles[collection];
  const subjects = shelf.data?.subjects ?? Array.from(new Set([...Object.keys(SUBJECT_NAMES), subject]));
  return <div className="catalog library-courses">
    <nav className="catalog-master" aria-label={title + '课时目录'}>
      <button type="button" className="library-back" onClick={onBack}>← 全部游戏与课程</button>
      <h1>{title}</h1>
      {!brain && <div className="library-filters">
        <label>年级<select value={grade} onChange={event => {
          setSubject('chinese'); select(null); change({ ...course, grade: Number(event.target.value) });
        }}>{GRADE_NAMES.slice(2, studio ? 7 : undefined).map((name, i) =>
          <option key={name} value={i + 2}>{name}年级</option>)}</select></label>
        <label>学期<select value={course.term} onChange={event => {
          setSubject('chinese'); select(null); change({ ...course, grade, term: Number(event.target.value) });
        }}><option value={1}>上学期</option><option value={2}>下学期</option></select></label>
        <label>学科<select value={subject} onChange={event => { select(null); setSubject(event.target.value); }}>
          {subjects.map(id => <option key={id} value={id}>{subjectName(id)}</option>)}</select></label>
      </div>}
      {collection === 'study' && <div className="library-switch" aria-label="课时类型">
        <button aria-pressed={format === 'cards'} onClick={() => { setFormat('cards'); select(null); }}>图文微课</button>
        <button aria-pressed={format === 'official'} onClick={() => { setFormat('official'); select(null); }}>公开课</button>
      </div>}
      <input type="search" className="library-search" aria-label="搜索课时" placeholder="搜索课名或单元"
        value={query} onChange={event => setQuery(event.target.value)} />
      <div className="catalog-list">
        {brain && !needle && <button className="library-overview" onClick={() => select(null)}
          aria-pressed={!selected}>课程概览</button>}
        {!pending && !remote.failed && <h2 className="library-group">课时 <small>{matches.length}</small></h2>}
        {matches.map(row => <button key={row.id} className="catalog-card" aria-pressed={row.id === selected?.id}
          onClick={() => select(row.id)}><span className="catalog-card-copy">
            <strong>{row.title}</strong><small>{row.subtitle}</small>
          </span></button>)}
      </div>
    </nav>
    <section className="catalog-detail library-lesson" aria-label="课程详情">
      {pending ? <p role="status">正在读取课程…</p>
        : remote.failed ? <div role="alert">课程目录读取失败。 <button className="secondary" onClick={remote.retry}>重新加载</button></div>
        : !matches.length ? <p role="status">没有匹配的课时。可更换学科或搜索词。</p>
        : <>
          <div className="catalog-detail-copy">
            <p className="catalog-kicker">{brain ? '二年级 · 数学思维' : `${GRADE_NAMES[grade]}年级 · ${course.term === 1 ? '上' : '下'}学期 · ${subjectName(subject)}`}</p>
            <h2 className="library-title">{selected?.title ?? title}</h2>
            <p className="catalog-lede">{selected?.subtitle ?? '从数间隔、找规律，到搭配早餐和摆天平，试着用数学解决身边的问题。'}</p>
            {selected?.summary && <p className="catalog-more">{selected.summary}</p>}
            {brain && !selected && <div className="catalog-chips">
              <span className="catalog-chip">{lessons.length} 个思维主题</span>
              <span className="catalog-chip">{__BRAIN_QUESTION_COUNT__} 道互动挑战</span>
            </div>}
            <div className="catalog-actions">
              {brain && <button className="primary" onClick={() => onBrain(selected?.id)}>{selected ? '开始这一课' : '进入智力挑战'}</button>}
              {selected?.url && <a className="primary library-launch" href={selected.url}
                target={studio ? undefined : '_blank'} rel={studio ? undefined : 'noreferrer'}>
                {studio ? '播放动画课' : '观看官方课程 ↗'}</a>}
              {studio && <a className="library-link" href="/courses/#history">学习记录</a>}
            </div>
          </div>
          {brain && <img className="catalog-illustration" src="/art/brain-trail-hero.webp" alt="森林小径里的数学探险" />}
          {studio && <img className="catalog-illustration" src="/courses/shanghai.svg" alt="上海城市剪影" />}
          {selected?.card && <div className="race library-reader"><StudyCardContent key={selected.card.id} card={selected.card} /></div>}
        </>}
    </section>
  </div>;
}
