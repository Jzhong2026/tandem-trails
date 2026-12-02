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
import { isLearningMode, isTournamentMode, TOURNAMENTS } from '../shared/learning.js';
import type { TournamentMode } from '../shared/learning.js';
import type { StudyCourse } from '../shared/study.js';
import type { useRoom } from './use-room.js';
import { EggCanvas } from './egg-canvas.js';
import { MineCanvas } from './mine-canvas.js';
import { RiverCanvas } from './river-canvas.js';
import { SubCanvas } from './sub-canvas.js';
import { QuestPreview } from './quest-preview.js';
import type { CourseCollection } from './course-library.js';
import { StudyPicker } from './study-picker.js';
import './race.css';
import './rally.css';
import './home.css';

const CourseLibrary = lazy(() => import('./course-library.js'));
const RacePreview = lazy(() => import('./race-preview.js'));

type Game = ReturnType<typeof useRoom>;
type CatalogId = 'river' | 'quest' | 'race' | 'rally' | 'detective' | 'mine' | 'egg' | 'sub' | TournamentMode;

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
  startLevel?: GameLevel;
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
    id: 'river', startLevel: 'practice', name: '双桨救援队', icon: '桨', accent: '#b3dfcb',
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
    id: 'detective', name: '知识侦探社', icon: '探', accent: '#ebba82',
    category: '合作推理', players: '1–2 人',
    lede: '调查校园广播、罗盘和展览时间线三个案件。翻开线索，交换证据，再说出你的推理。',
    more: '单人可以切换调查员与分析员。双人联机时，每人掌握不同线索，需要一起完成证据板。',
    chips: ['3 个案件', '阅读与推理', '共享证据板'],
  },
  ...([
    { id: 'mine', name: MINE_TITLE, icon: '矿', lede: MINE_SUMMARY, levels: [MINE_LEVEL_TITLE, MINE2_LEVEL_TITLE] },
    { id: 'egg', name: EGG_TITLE, icon: '蛋', lede: EGG_SUMMARY, levels: [EGG_LEVEL_TITLE, EGG2_LEVEL_TITLE] },
    { id: 'sub', name: SUB_TITLE, icon: '潜', lede: SUB_SUMMARY, levels: [SUB_LEVEL_TITLE] },
  ] as const).map(item => ({
    ...item, startLevel: item.id, accent: '#b3dfcb', category: '亲子协作', players: '2 人联机',
    more: '两台设备各控制一位队员，创建房间后可邀请搭档一起出发。',
    chips: [...item.levels],
  })),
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

const COLLECTIONS = [
  { id: 'brain', name: '智力挑战', icon: '思', category: '二年级 · 数学思维',
    description: '从早餐搭配到天平称重，动手解决 13 个主题里的数学问题。', image: '/art/brain-trail-hero.webp' },
  { id: 'studio', name: '沪上动画课堂', icon: '映', category: '二至六年级 · 动画与旁白',
    description: '选择语文、数学或英语课时，跟着动画和旁白学习，再做随堂练习。', image: '/courses/shanghai.svg' },
  { id: 'study', name: '上海课程书架', icon: '课', category: '二至九年级 · 微课与公开课',
    description: '按年级、学期和学科查找图文微课，练习之后还可以观看对应的官方课程。', image: '/courses/shanghai.svg' },
] as const;
type LibraryId = CatalogId | CourseCollection;

function initialItem(): LibraryId {
  const item = window.history.state?.catalogItem ?? new URLSearchParams(location.search).get('item');
  return [...ENTRIES, ...COLLECTIONS].find(entry => entry.id === item)?.id ?? 'river';
}

export function GameCatalog({ game, course, change, initialCode, onQuest, onRace, onRally, onBrain }: {
  game: Game;
  course: StudyCourse;
  change: (course: StudyCourse) => void;
  initialCode: string;
  onQuest: (mode: 'solo' | 'coop') => void;
  onRace: (action: 'create' | 'join' | TournamentMode) => void;
  onRally: () => void;
  onBrain: (lessonId?: string) => void;
}) {
  const [selected, setSelected] = useState<LibraryId>(initialItem);
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'全部' | '游戏' | '课程'>('全部');
  function select(item: LibraryId) {
    const url = new URL(window.location.href);
    if (item === 'river') url.searchParams.delete('item');
    else url.searchParams.set('item', item);
    window.history.replaceState({ ...window.history.state, catalogItem: item }, '', url);
    setSelected(item);
  }
  const [code, setCode] = useState(initialCode);
  const [racePlaying, setRacePlaying] = useState(false);
  if (selected === 'brain' || selected === 'studio' || selected === 'study') {
    return <Suspense fallback={<p role="status">正在打开课程目录…</p>}>
      <CourseLibrary key={selected} collection={selected} course={course} change={change}
        onBack={() => { setGroupFilter('全部'); setQuery(''); select('river'); }} onBrain={onBrain} />
    </Suspense>;
  }
  const matches = (item: { name: string; category: string }) =>
    (item.name + item.category).toLowerCase().includes(query.trim().toLowerCase());
  const games = groupFilter === '课程' ? [] : ENTRIES.filter(matches);
  const collections = groupFilter === '游戏' ? [] : COLLECTIONS.filter(matches);
  const entry = games.find(item => item.id === selected) ?? games[0];
  const collection = collections[0];
  const master = <nav className="catalog-master" aria-label="游戏与课程目录">
    <h1>游戏与课程</h1>
    <div className="library-switch" aria-label="目录分类">
      {(['全部', '游戏', '课程'] as const).map(label => <button key={label} type="button"
        aria-pressed={groupFilter === label} onClick={() => setGroupFilter(label)}>{label}</button>)}
    </div>
    <input type="search" className="library-search" aria-label="筛选游戏或课程系列" placeholder="筛选游戏或课程系列"
      value={query} onChange={event => setQuery(event.target.value)} />
    <div className="catalog-list">
      {(['游戏', '课程'] as const).map(group => {
        const items = group === '游戏' ? games : collections;
        return items.length > 0 && <section key={group}>
          <h2 className="library-group">{group} <small>{items.length}</small></h2>
          {items.map(item => <button key={item.id} type="button" className="catalog-card" aria-label={item.name}
            aria-pressed={(entry?.id ?? collection?.id) === item.id} onClick={() => select(item.id)}>
            <span className="catalog-icon" aria-hidden="true">{item.icon}</span>
            <span className="catalog-card-copy"><strong>{item.name}</strong><small>{item.category}{'players' in item && ' · ' + item.players}</small></span>
          </button>)}
        </section>;
      })}
    </div>
    {!games.length && !collections.length && <p role="status">没有匹配的项目。</p>}
  </nav>;
  if (!entry) return <div className="catalog">{master}{collection
    ? <section className="catalog-detail" aria-label={collection.name + ' 详情'}>
      <div className="catalog-detail-copy">
        <span className="catalog-kicker">{collection.category}</span>
        <h2 className="library-title">{collection.name}</h2>
        <p className="catalog-lede">{collection.description}</p>
        <div className="catalog-actions"><button className="primary" onClick={() => select(collection.id)}>浏览课时</button></div>
      </div>
      <img className="catalog-illustration" src={collection.image} alt="" />
    </section>
    : <p className="catalog-empty">请换一个名称搜索。</p>}</div>;
  const id = entry.id;
  const online = game.connection === 'online';
  const invalidLetters = [...new Set([...code].filter(letter => !ROOM_CODE_ALPHABET.includes(letter)))];
  const codeHint = !code || validRoomCode(code) ? ''
    : invalidLetters.length > 0
      ? `房间码不含 ${invalidLetters.map(letter => letter === ' ' ? '空格' : letter).join('、')}，请核对后重新输入。`
      : '房间码需要 6 位，请补全后再加入。';

  const coopLevel = entry.startLevel;
  const tournament = isTournamentMode(id) ? TOURNAMENT_META[id] : undefined;
  const actions = coopLevel
    ? <div className="catalog-river-actions">
      <button className="primary create-button" disabled={!online || game.busy} onClick={() => void game.create(coopLevel)}>创建房间</button>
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
          : id === 'detective'
            ? <a className="primary library-launch" href="/detective/">进入侦探社</a>
            : isTournamentMode(id) ? <>
            <button className="primary" onClick={() => onRace(id)}>创建房间</button>
            <button className="secondary" onClick={() => onRace('join')}>加入房间</button>
          </> : null;

  const art = coopLevel
    ? <CourseCard level={coopLevel} />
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
          : id === 'detective'
            ? <img className="catalog-illustration" src="/detective/images/detective-hero.png" alt="两位小侦探在调查室核对线索" />
            : tournament && <div className="catalog-art-banner" style={{
            backgroundImage: `url(${tournament.art})`,
            backgroundSize: tournament.size,
            backgroundPosition: tournament.position,
          }}>
            <span className="catalog-art-glyph" aria-hidden="true" style={{ color: tournament.accent }}>
              {tournament.icon}
            </span>
          </div>;

  return <div className="catalog">
      {master}
      <section className="catalog-detail" aria-label={`${entry.name} 详情`}>
        <div className="catalog-detail-copy">
          <span className="catalog-kicker">{entry.category} · {entry.players}</span>
          <h2 className="library-title">{entry.name}</h2>
          <p className="catalog-lede">{entry.lede}</p>
          <div className="catalog-chips">
            {entry.chips.map(chip => <span key={chip} className="catalog-chip">{chip}</span>)}
          </div>
          <div className="catalog-actions">{actions}</div>
          <p className="catalog-more">{entry.more}</p>
        </div>
        <div className="catalog-detail-art">{art}</div>
        {(id === 'race' || id === 'rally' || tournament) && <div className="race home-study">
          <StudyPicker course={course} disabled={false} change={change} />
        </div>}
      </section>
    </div>;
}
