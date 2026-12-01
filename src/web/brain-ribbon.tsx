import { useState } from 'react';
import './brain-ribbon.css';

const goals = [4, 2, 5, 3];
const seams = [1, 2, 3, 4];

export function BrainRibbon() {
  const [round, setRound] = useState(0);
  const [cuts, setCuts] = useState<number[]>([]);
  const target = goals[round];
  const pieces = cuts.length + 1;

  function toggleCut(position: number) {
    setCuts(current => current.includes(position)
      ? current.filter(cut => cut !== position)
      : [...current, position]);
  }

  return <section className="brain-ribbon" aria-labelledby="ribbon-title">
    <span className="brain-section-label">动手玩 · 彩带工坊</span>
    <h2 id="ribbon-title">把一条彩带剪成 {target} 段</h2>
    <p>点虚线剪开，再点一次可以接回去。</p>
    <div className="ribbon-bench">
      <div className="ribbon-length" aria-hidden="true">
        {[0, ...seams].map(position =>
          <i key={position} className={cuts.includes(position) ? 'ribbon-break' : ''} />)}
      </div>
      <div className="ribbon-seams">
        {seams.map(position => <button type="button" key={position}
          aria-pressed={cuts.includes(position)}
          aria-label={`第 ${position} 处剪口`}
          onClick={() => toggleCut(position)}>
          <span aria-hidden="true">{cuts.includes(position) ? '↶' : '✂'}</span>
        </button>)}
      </div>
    </div>
    <div className="ribbon-result">
      <p role="status">{pieces === target ? '刚好！' : ''}剪开 {cuts.length} 处，得到 <b>{pieces} 段</b>。</p>
      {pieces === target && <button type="button" className="brain-secondary" onClick={() => {
        setRound(value => (value + 1) % goals.length);
        setCuts([]);
      }}>换个目标</button>}
    </div>
  </section>;
}
