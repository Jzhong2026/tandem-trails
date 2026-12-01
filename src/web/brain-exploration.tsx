import { useState, type ReactNode } from 'react';
import { BrainRibbon } from './brain-ribbon.js';
import './brain-exploration.css';

function Lab({ title, mission, children }: { title: string; mission: string; children: ReactNode }) {
  return <section className="brain-lab" aria-label={title}>
    <header>
      <div className="brain-section-label">动手试一试</div>
      <h2>{title}</h2>
      <p>{mission}</p>
    </header>
    {children}
  </section>;
}

const foods = [{ name: '面包', icon: '🍞' }, { name: '饭团', icon: '🍙' }];
const drinks = [{ name: '牛奶', icon: '🥛' }, { name: '豆浆', icon: '🫘' }, { name: '果汁', icon: '🧃' }];

function BreakfastLab() {
  const [food, setFood] = useState(0);
  const [orders, setOrders] = useState<number[]>([]);
  const [note, setNote] = useState('先选主食，再点饮品，把搭配收进菜单。');
  const capacity = foods.length * drinks.length;

  function addDrink(drink: number) {
    const key = food * drinks.length + drink;
    const name = foods[food].name + '配' + drinks[drink].name;
    if (orders.includes(key)) {
      setNote(orders.length === capacity
        ? '六种早餐全都上过桌了。点“重新配餐”可以再试一次。'
        : name + '已经在菜单里了。再看看哪一格还空着？');
      return;
    }
    const next = [...orders, key];
    setOrders(next);
    setNote(next.length === capacity
      ? '菜单集齐了！两种主食各配三种饮品，3＋3＝6 种。'
      : name + '上桌了！菜单里有 ' + next.length + ' 种不同的早餐。');
  }

  return <Lab title="开一间早餐铺" mission="用两种主食和三种饮品做菜单，把所有不同的套餐都收齐。">
    <div className="brain-lab-board">
      <div className="brain-lab-menu-heading"><strong>早餐菜单</strong><span>已收集 {orders.length} / {capacity}</span></div>
      <table className="brain-lab-menu" aria-label="早餐搭配收集表">
        <thead><tr><th scope="col">主食</th>{drinks.map(item => <th key={item.name} scope="col">{item.name}</th>)}</tr></thead>
        <tbody>{foods.map((item, row) => <tr key={item.name}>
          <th scope="row">{item.name}</th>
          {drinks.map((drink, col) => {
            const served = orders.includes(row * drinks.length + col);
            return <td key={drink.name} data-served={served} aria-label={served ? '已收集' : '待收集'}>
              <span aria-hidden="true">{served ? '✓' : '·'}</span>
            </td>;
          })}
        </tr>)}</tbody>
      </table>
    </div>
    <div className="brain-lab-controls">
      <fieldset><legend>选主食</legend><div className="brain-lab-tools">{foods.map((item, index) =>
        <button key={item.name} type="button" aria-pressed={food === index} onClick={() => setFood(index)}>
          <span aria-hidden="true">{item.icon}</span>{item.name}
        </button>)}</div></fieldset>
      <fieldset><legend>配饮品</legend><div className="brain-lab-tools">{drinks.map((item, index) =>
        <button key={item.name} type="button" onClick={() => addDrink(index)}>
          <span aria-hidden="true">{item.icon}</span>{item.name}
        </button>)}</div></fieldset>
    </div>
    <p className="brain-lab-feedback" role="status">{note}</p>
    <button className="brain-link-button" type="button" disabled={!orders.length} onClick={() => {
      setFood(0); setOrders([]); setNote('菜单清空了。试试先配齐同一种主食的三种饮品。');
    }}>重新配餐</button>
  </Lab>;
}

const toys = [{ name: '小熊', icon: '🧸', weight: 3 }, { name: '小象', icon: '🐘', weight: 6 }];

function BalanceLab() {
  const [toy, setToy] = useState(toys[0]);
  const [blocks, setBlocks] = useState(0);
  const tilt = Math.sign(blocks - toy.weight) * 8;
  const feedback = blocks === toy.weight
    ? '天平平了！一只' + toy.name + '和 ' + blocks + ' 块积木一样重。'
    : (blocks < toy.weight ? '左盘低，玩具重。再往右盘加积木试试。' : '右盘低，积木重。试着从右盘拿走一块。');

  return <Lab title="把天平调平" mission="选一只玩具放在左盘，试试右盘要放几块积木，两边才一样重。">
    <div className="brain-lab-board brain-lab-scale-board" role="img" aria-label={'左盘一只' + toy.name + '，右盘 ' + blocks + ' 块积木。' + feedback}>
      <div className="brain-lab-scale" aria-hidden="true">
        <div className="brain-lab-beam" style={{ transform: 'rotate(' + tilt + 'deg)' }}>
          <div className="brain-lab-pan left" style={{ rotate: -tilt + 'deg' }}>
            <span className="brain-lab-toy">{toy.icon}</span>
          </div>
          <div className="brain-lab-pan right" style={{ rotate: -tilt + 'deg' }}>
            <div className="brain-lab-blocks">{Array.from({ length: blocks }, (_, index) => <i key={index} />)}</div>
          </div>
        </div>
      </div>
      <div className="brain-lab-scale-labels"><span>一只{toy.name}</span><span>{blocks} 块积木</span></div>
    </div>
    <div className="brain-lab-controls">
      <fieldset><legend>左盘玩具</legend><div className="brain-lab-tools">{toys.map(item =>
        <button key={item.name} type="button" aria-pressed={toy === item} onClick={() => setToy(item)}>{item.name}</button>)}</div></fieldset>
      <fieldset><legend>右盘积木</legend><div className="brain-lab-tools">
        <button type="button" disabled={!blocks} onClick={() => setBlocks(n => n - 1)}>拿走一块</button>
        <button type="button" disabled={blocks >= 8} onClick={() => setBlocks(n => n + 1)}>放上一块</button>
      </div></fieldset>
    </div>
    <p className="brain-lab-feedback" role="status">{blocks !== toy.weight && '右盘有 ' + blocks + ' 块积木。'}{feedback}</p>
  </Lab>;
}

const activities = ['野餐', '划船'];
function VotingLab() {
  const [stars, setStars] = useState([0, 0]);
  const remaining = 6 - stars[0] - stars[1];
  const difference = 2 * (stars[0] - stars[1]);
  const comparison = difference === 0 ? '两项票数一样多。'
    : activities[difference > 0 ? 0 : 1] + '多 ' + Math.abs(difference) + ' 票。';
  const note = remaining > 0 ? '还剩 ' + remaining + ' 颗星。' + comparison
    : difference === 4 ? '贴对了！野餐 8 票，划船 4 票，野餐刚好多出 4 票。'
      : comparison + '可以取下一颗星，换一行再贴。';

  function move(index: number, change: number) {
    setStars(current => current.map((count, row) => row === index ? count + change : count));
  }

  return <Lab title="给班级投票贴星星" mission="把 6 颗星全部贴到投票板上，让野餐比划船多 4 票。">
    <div className="brain-lab-board">
      <div className="brain-lab-menu-heading"><strong>活动投票板</strong><span>★ 代表 2 票</span></div>
      {activities.map((name, index) => <div className="brain-lab-vote-row" key={name}>
        <strong>{name}</strong>
        <div className="brain-lab-votes" aria-label={stars[index] + ' 颗星'}>{Array.from({ length: 6 }, (_, i) =>
          <span key={i} data-filled={i < stars[index]} aria-hidden="true">{i < stars[index] ? '★' : '☆'}</span>)}</div>
        <b>{stars[index] * 2} 票</b>
      </div>)}
    </div>
    <div className="brain-lab-controls">{activities.map((name, index) =>
      <fieldset key={name}><legend>{name}</legend><div className="brain-lab-tools">
        <button type="button" aria-label={'给' + name + '贴一颗星'} disabled={!remaining} onClick={() => move(index, 1)}>贴一颗</button>
        <button type="button" aria-label={'从' + name + '取下一颗星'} disabled={!stars[index]} onClick={() => move(index, -1)}>取一颗</button>
      </div></fieldset>)}</div>
    <p className="brain-lab-feedback" role="status">{note}</p>
  </Lab>;
}

export function BrainExploration({ lessonId }: { lessonId: string }) {
  switch (lessonId) {
    case 'interval': return <BrainRibbon />;
    case 'pairings': return <BreakfastLab />;
    case 'balance': return <BalanceLab />;
    case 'picture-graphs': return <VotingLab />;
    default: return null;
  }
}
