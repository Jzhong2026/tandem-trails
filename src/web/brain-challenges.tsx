import { useEffect, useRef, useState } from 'react';
import {
  BRAIN_LESSONS,
  loadBrainProgress,
  recordBrainLesson,
  saveBrainProgress,
} from '../shared/brain-challenges.js';
import type { BrainLessonResult, BrainProgress, BrainStorage } from '../shared/brain-challenges.js';
import { RaceAudio } from './race-audio.js';
import { BrainHome } from './brain-home.js';
import { BrainLessonView } from './brain-lesson.js';
import './brain-challenges.css';

function safeBrainStorage(): BrainStorage {
  try {
    return localStorage;
  } catch {
    return {
      getItem: () => null,
      setItem: () => { throw new DOMException('Storage unavailable', 'SecurityError'); },
    };
  }
}

export function BrainChallenges({ onExit }: { onExit: () => void }) {
  const [storage] = useState(safeBrainStorage);
  const [progress, setProgress] = useState<BrainProgress>(() => loadBrainProgress(storage));
  const [activeLessonId, setActiveLessonId] = useState<string | null>(() => {
    const requested = new URLSearchParams(window.location.search).get('brain');
    return BRAIN_LESSONS.find(lesson => lesson.id === requested)?.id ?? null;
  });
  const returnToLesson = useRef<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const audioRef = useRef<RaceAudio | null>(null);
  if (!audioRef.current) audioRef.current = new RaceAudio();
  const audio = audioRef.current;

  useEffect(() => () => audio.dispose(), [audio]);
  useEffect(() => {
    if (!activeLessonId && returnToLesson.current) {
      const card = document.getElementById(`brain-card-${returnToLesson.current}`);
      card?.focus({ preventScroll: true });
      card?.scrollIntoView({ block: 'nearest' });
      returnToLesson.current = null;
      return;
    }
    const hash = window.location.hash;
    if (!activeLessonId && hash.startsWith('#brain-chapter-')) {
      const heading = document.getElementById(hash.slice(1));
      if (heading) {
        heading.focus({ preventScroll: true });
        heading.scrollIntoView();
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeLessonId]);

  const toggleMute = () => {
    audio.unlock();
    setMuted(current => {
      audio.setMuted(!current);
      return !current;
    });
  };

  const completeLesson = (lessonId: string, result: BrainLessonResult) => {
    const next = recordBrainLesson(progress, lessonId, result);
    setProgress(next);
    setStorageWarning(!saveBrainProgress(storage, next));
  };

  const activeLesson = BRAIN_LESSONS.find(lesson => lesson.id === activeLessonId);
  const activeIndex = activeLesson ? BRAIN_LESSONS.findIndex(lesson => lesson.id === activeLesson.id) : -1;

  return <div className="brain-app">
    <div className="brain-topbar">
      <button type="button" className="brain-brand" onClick={onExit}>
        <span aria-hidden="true">T</span>Tandem Trails
      </button>
      <span className="brain-topbar-label">智力挑战 · 数学思维</span>
      <button type="button" className="brain-sound-button" aria-pressed={muted} onClick={toggleMute}>
        {muted ? '声音已关' : '声音已开'}
      </button>
    </div>

    {storageWarning && <p className="brain-storage-warning" role="status">
      本次进度未能保存，关闭页面后可能丢失。可检查浏览器的网站存储设置。
    </p>}

    {activeLesson
      ? <BrainLessonView
        key={activeLesson.id}
        lesson={activeLesson}
        hasNext={activeIndex >= 0 && activeIndex + 1 < BRAIN_LESSONS.length}
        onExit={() => {
          returnToLesson.current = activeLesson.id;
          setActiveLessonId(null);
        }}
        onNextLesson={() => setActiveLessonId(BRAIN_LESSONS[activeIndex + 1]?.id ?? null)}
        onComplete={completeLesson}
        audio={audio}
      />
      : <BrainHome progress={progress} onSelect={setActiveLessonId} />}
  </div>;
}
