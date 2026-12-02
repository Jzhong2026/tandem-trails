import { lazy, Suspense, useState } from 'react';
import {
  EGG_LEVEL_TITLE, EGG_SUMMARY, EGG_TITLE, EGG2_LEVEL_TITLE, EGG2_SUMMARY,
  isEggLevel, isMineLevel, isSubLevel, MINE_LEVEL_TITLE, MINE_SUMMARY, MINE_TITLE, MINE2_LEVEL_TITLE, MINE2_SUMMARY,
  SUB_LEVEL_TITLE, SUB_SUMMARY, SUB_TITLE,
} from '../shared/game-levels.js';
import type { GameLevel } from '../shared/game-levels.js';
import { createEgg } from '../shared/egg.js';
import { createMine } from '../shared/mine.js';
import { createSub } from '../shared/sub.js';
import { RIVER_COURSES } from '../shared/river-levels.js';
import { normalizeRoomCode, ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH, validRoomCode } from '../shared/protocol.js';
import { isLearningMode, TOURNAMENTS } from '../shared/learning.js';
import type { TournamentMode } from '../shared/learning.js';
import type { StudyCourse } from '../shared/study.js';
import type { useRoom } from './use-room.js';
import { EggCanvas } from './egg-canvas.js';
import { MineCanvas } from './mine-canvas.js';
import { RiverCanvas } from './river-canvas.js';
import { SubCanvas } from './sub-canvas.js';
import { QuestPreview } from './quest-preview.js';
import { StudyPicker } from './study-picker.js';
import './race.css';
import './rally.css';
import './home.css';

// Vite supplies the counts so the lesson content can load with the tutorial.
declare const __BRAIN_LESSON_COUNT__: number;
declare const __BRAIN_QUESTION_COUNT__: number;

const RacePreview = lazy(() => import('./race-preview.js'));

type Game = ReturnType<typeof useRoom>;
type CatalogId = 'river' | 'quest' | 'race' | 'rally' | 'brain' | TournamentMode;

export function courseInfo(level: GameLevel) {
  if (level === 'mine') return { title: MINE_TITLE, summary: MINE_SUMMARY, chapter: MINE_LEVEL_TITLE };
  if (level === 'mine2') return { title: MINE_TITLE, summary: MINE2_SUMMARY, chapter: MINE2_LEVEL_TITLE };
  if (level === 'egg') return { title: EGG_TITLE, summary: EGG_SUMMARY, chapter: EGG_LEVEL_TITLE };
  if (level === 'egg2') return { title: EGG_TITLE, summary: EGG2_SUMMARY, chapter: EGG2_LEVEL_TITLE };
  if (level === 'sub') return { title: SUB_TITLE, summary: SUB_SUMMARY, chapter: SUB_LEVEL_TITLE };
  return { ...RIVER_COURSES[level], chapter: '双桨救援队' };
}

export function CourseCard({ level }: { level: GameLevel }) {
  const course = courseInfo(level);
  return <figure className="river-card">
    {isMineLevel(level) ? <MineCanvas seat="left" run={createMine(level)} />
      : isEggLevel(level) ? <EggCanvas seat="left" run={createEgg(level)} />
        : isSubLevel(level) ? <SubCanvas seat="left" run={createSub(level)} />
          : <RiverCanvas level={level} />}
    <figcaption>
      <div><span className="chapter">{course.chapter}</span><strong>{course.title}</strong></div>
      <span className="player-count">2 人合作</span>
    </figcaption>
  </figure>;
}

interface CatalogEntry {
  id: CatalogId;
  name: string;
  icon: string;
  accent: string;
  category: string;
  players: string;
  lede: string;
  more: string;
  chips: string[];
}

const LEARNING_MORE = '每人独立完成同一组 8 道题：3 道热身、4 道挑战、1 道决胜。普通题答对得 1 分，决胜题答对得 2 分，同分并列。需要帮助时，打开线索全桌都能看见。';
const WORKSHOP_MORE = '四站探索共用一块棋盘：队友看到同一个布置，可以一起修改方案。每站成功时参与者各获一颗贡献星，完成检验的选手再获一星。刷新页面可以回到当时的布置。';

const TOURNAMENT_META: Record<TournamentMode, { icon: string; accent: string; art: string; position: string; size: string }> = {
  lantern: { icon: '灯', accent: '#ff8f6b', art: '/art/festival.webp', position: 'left center', size: '300% auto' },
  orbit: { icon: 'Σ', accent: '#7cc4ff', art: '/art/festival.webp', position: 'center', size: '300% auto' },
  parcel: { icon: 'Aa', accent: '#6fe3d2', art: '/art/festival.webp', position: 'right center', size: '300% auto' },
  optics: { icon: '镜', accent: '#8be9fd', art: '/art/optics.webp', position: 'center', size: 'cover' },
  atlas: { icon: '盘', accent: '#e5c07b', art: '/art/atlas.webp', position: 'center', size: 'cover' },
  chronicle: { icon: '史', accent: '#c792ea', art: '/art/chronicle.webp', position: 'center', size: 'cover' },
};

const ENTRIES: CatalogEntry[] = [
  {
    id: 'river', name: '双桨救援队', icon: '桨', accent: '#b3dfcb',
    category: '亲子协作', players: '2 人联机',
    lede: '和家人各用一台设备，各掌一支桨：单桨调整方向，双桨一起前进。先练桨、再绕浮木，最后循着队友的线索穿过迷雾，把小鸭送回家。',
    more: '四大章节一条委托线：双桨救援队、萤火虫矿洞、摇摇晃晃送龙蛋、泡泡潜艇。每章都藏着信息差——你看到的旗形、水路、风向正是队友需要的答案，开口商量才能通关。房主选关，通关后在同一房间进入下一关。',
    chips: ['2 人联机', '4 大章节', '信息差协作', '键盘 / 触屏'],
  },
  {
    id: 'quest', name: '星芽大冒险', icon: '芽', accent: '#9fd67a',
    category: '横版闯关', players: '1–2 人同屏',
    lede: '12 个手绘主题关卡：跑、跳、踩扁栗栗、顶问号砖、踩弹簧飞上天。可以一个人闯关，也可以两个人分工——前锋冲刺开路，后卫举盾断后。',
    more: '难度刻意轻松：掉坑不扣心，直接回到最近的存档旗。双人时敌人更慢、守护罩内无敌、靠近还有金币双倍。进度、星星与最佳记录自动存在本机，无需联机。',
    chips: ['12 关 · 4 个世界', '掉坑不扣心', '双人更容易通关', '键盘 / 触屏'],
  },
  {
    id: 'race', name: '知识赛车', icon: '卡', accent: '#ffc233',
    category: '知识竞速', players: '1–4 人联机',
    lede: '选一辆喜欢的重卡，穿过数字门，在服务区答题加油。和同学各开一台设备，一起跑完四站。',
    more: 'Scania、Volvo、MAN 与中国重汽汕德卡可选，三条主题赛道。算出路牌上的数、穿对车道补油；进站答四道语数英混合题，答对加油、油尽淘汰。赛后重答错题，全桌复习完才能再来一局。',
    chips: ['最多 4 人联机', '3 条主题赛道', '上海二至九年级 · 语数英', '错题再挑战'],
  },
  {
    id: 'rally', name: '知识赛车 · 单人闯关', icon: '拉', accent: '#f5b779',
    category: '知识竞速', players: '单人',
    lede: '更真实的 3D 拉力赛道，5 款可选车辆——包含 Scania、Volvo、MAN 重卡。答对积攒氮气，答错解析重试，用错题复盘解锁下一站。',
    more: '6 条成长赛道一路开向远方。无需联机，进度自动保存；闯关卡赚改装点，升级引擎、轮胎与氮气，把知识开向远方。',
    chips: ['单人 · 无需联机', '6 条成长赛道', '5 款重卡', '进度自动保存'],
  },
  {
    id: 'brain', name: '智力挑战', icon: '思', accent: '#b8e6cf',
    category: '数学思维', players: '单人自学',
    lede: '在生活里练二年级数学思维。从数间隔、找规律，到搭配早餐、比较轻重和看图数票，每课解决一个小问题。',
    more: '可以亲手剪彩带、搭配早餐、摆天平和贴选票。每课都有两道随堂题，遇到难题可以用提示再试一次。完成后还能换一道题，把同一个方法用在新情境里。',
    chips: [`${__BRAIN_LESSON_COUNT__} 个思维主题`, `${__BRAIN_QUESTION_COUNT__} 道互动挑战`, '分层提示与解析', '进度自动保存'],
  },
  ...(Object.keys(TOURNAMENTS) as TournamentMode[]).map(id => ({
    id,
    name: TOURNAMENTS[id].name,
    icon: TOURNAMENT_META[id].icon,
    accent: TOURNAMENT_META[id].accent,
    category: isLearningMode(id) ? '多人学习赛' : '上海探索社',
    players: '1–4 人联机',
    lede: TOURNAMENTS[id].rule,
    more: isLearningMode(id) ? LEARNING_MORE : WORKSHOP_MORE,
    chips: [
      TOURNAMENTS[id].subject,
      '1–4 人联机',
      isLearningMode(id) ? '8 题 · 决胜 2 分' : '4 站共享棋盘',
      '线索全桌共享',
    ],
  })),
];

export function GameCatalog({ game, course, change, initialCode, onQuest, onRace, onRally, onBrain }: {
  game: Game;
  course: StudyCourse;
  change: (course: StudyCourse) => void;
  initialCode: string;
  onQuest: (mode: 'solo' | 'coop') => void;
  onRace: (action: 'create' | 'join' | TournamentMode) => void;
  onRally: () => void;
  onBrain: () => void;
}) {
  const [selected, setSelected] = useState<CatalogId>('river');
  const [code, setCode] = useState(initialCode);
  const [racePlaying, setRacePlaying] = useState(false);
  const entry = ENTRIES.find(item => item.id === selected)!;
  const id = entry.id;
  const online = game.connection === 'online';
  const invalidLetters = [...new Set([...code].filter(letter => !ROOM_CODE_ALPHABET.includes(letter)))];
  const codeHint = !code || validRoomCode(code) ? ''
    : invalidLetters.length > 0
      ? `房间码不含 ${invalidLetters.map(letter => letter === ' ' ? '空格' : letter).join('、')}，请核对后重新输入。`
      : '房间码需要 6 位，请补全后再加入。';

  const actions = id === 'river'
    ? <div className="catalog-river-actions">
      <button className="primary create-button" disabled={!online || game.busy} onClick={game.create}>创建房间</button>
      <form className="join-form" onSubmit={event => {
        event.preventDefault();
        if (validRoomCode(code)) void game.join(code);
      }}>
        <label htmlFor="room-code">房间码</label>
        <div className="join-row">
          <input id="room-code" name="room-code" value={code} placeholder="6 位字母或数字"
            autoComplete="off" autoCapitalize="characters" spellCheck={false}
            aria-invalid={codeHint !== ''} aria-describedby={codeHint ? 'room-code-hint' : undefined}
            maxLength={ROOM_CODE_LENGTH} onChange={event => setCode(normalizeRoomCode(event.target.value))} />
          <button type="submit" className="secondary" disabled={!online || game.busy || !validRoomCode(code)}>加入房间</button>
        </div>
        {codeHint && <p className="assist" id="room-code-hint">{codeHint}</p>}
      </form>
    </div>
    : id === 'quest'
      ? <>
        <button className="primary" onClick={() => onQuest('solo')}>单人闯关</button>
        <button className="secondary" onClick={() => onQuest('coop')}>双人同乐</button>
      </>
      : id === 'race'
        ? <>
          <button className="primary" onClick={() => onRace('create')}>单人 / 创建比赛</button>
          <button className="secondary" onClick={() => onRace('join')}>加入比赛</button>
        </>
        : id === 'rally'
          ? <>
            <button className="primary" onClick={onRally}>直接开始</button>
            <span className="catalog-note">无需联机 · 进度自动保存</span>
          </>
          : id === 'brain'
            ? <>
              <button className="primary" onClick={onBrain}>进入智力挑战</button>
              <span className="catalog-note">二年级 · 无需联机 · 自动保存</span>
            </>
            : <>
            <button className="primary" onClick={() => onRace(id)}>创建房间</button>
            <button className="secondary" onClick={() => onRace('join')}>加入房间</button>
          </>;

  const art = id === 'river'
    ? <CourseCard level="bend" />
    : id === 'quest'
      ? <div className="quest"><QuestPreview coop={false} /></div>
      : id === 'race'
        ? <figure className="race race-home-preview">
          {racePlaying
            ? <Suspense fallback={<div className="race-preview-cover" />}><RacePreview /></Suspense>
            : <button className="race-preview-cover" aria-label="播放三维赛道预览" onClick={() => setRacePlaying(true)}>
              <span>▶ 预览赛道</span>
            </button>}
          <figcaption><strong>阳光校园线</strong><span>答对加油 · 油尽淘汰 · 先到终点获胜</span></figcaption>
        </figure>
        : id === 'rally'
          ? <figure className="rally-entry catalog-rally">
            <div className="rally-entry-art" aria-hidden="true"><span>单人</span><strong>6</strong><small>成长赛道</small></div>
          </figure>
          : id === 'brain'
            ? <figure className="brain-catalog-art">
              <img src="/art/brain-trail-hero.webp" alt="孩子沿着森林小路探索数学思维谜题" />
              <figcaption><strong>{__BRAIN_LESSON_COUNT__}</strong><span>个思维主题<br />{__BRAIN_QUESTION_COUNT__} 道互动挑战</span></figcaption>
            </figure>
            : <div className="catalog-art-banner" style={{
            backgroundImage: `url(${TOURNAMENT_META[id].art})`,
            backgroundSize: TOURNAMENT_META[id].size,
            backgroundPosition: TOURNAMENT_META[id].position,
          }}>
            <span className="catalog-art-glyph" aria-hidden="true" style={{ color: TOURNAMENT_META[id].accent }}>
              {TOURNAMENT_META[id].icon}
            </span>
          </div>;

  return <>
    <div className="catalog">
      <nav className="catalog-master" aria-label="游戏列表">
        <div className="catalog-master-head">
          <span className="catalog-master-kicker">游戏库</span>
          <h2 className="catalog-total"><strong>{ENTRIES.length}</strong> 款游戏</h2>
        </div>
        <div className="catalog-list">
          {ENTRIES.map(item => (
            <button key={item.id} type="button" className="catalog-card" aria-label={item.name}
              aria-pressed={item.id === selected} onClick={() => setSelected(item.id)}>
              <span className="catalog-icon" aria-hidden="true"
                style={{ color: item.accent, background: `${item.accent}1f`, borderColor: `${item.accent}59` }}>
                {item.icon}
              </span>
              <span className="catalog-card-copy">
                <strong>{item.name}</strong>
                <small>{item.category} · {item.players}</small>
              </span>
            </button>
          ))}
        </div>
      </nav>
      <section className="catalog-detail" aria-label={`${entry.name} 详情`}>
        <div className="catalog-detail-copy">
          <span className="catalog-kicker">{entry.category} · {entry.players}</span>
          <h1>{entry.name}</h1>
          <p className="catalog-lede">{entry.lede}</p>
          <div className="catalog-chips">
            {entry.chips.map(chip => <span key={chip} className="catalog-chip">{chip}</span>)}
          </div>
          <div className="catalog-actions">{actions}</div>
          <p className="catalog-more">{entry.more}</p>
        </div>
        <div className="catalog-detail-art">{art}</div>
      </section>
    </div>
    <div className="race race-panel home-study">
      <StudyPicker course={course} disabled={false} change={change} />
    </div>
  </>;
}
