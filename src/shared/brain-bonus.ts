import type { BrainQuestion } from './brain-challenges.js';

/** A round changes the quantities or clues while keeping the lesson's reasoning method. */
export function brainBonusQuestion(lessonId: string, round: number): BrainQuestion | undefined {
  const n = 2 + round % 6;
  const id = `bonus-${lessonId}-${round}`;
  const number = (prompt: string, solution: number, suffix: string, hints: [string, string], explanation: string): BrainQuestion =>
    ({ id, kind: 'number', prompt, solution, suffix, hints, explanation });

  switch (lessonId) {
    case 'interval': {
      const gaps = n + 3;
      return number(`沿直路每隔 2 米插一面旗。小禾从第一面旗走到第 ${gaps + 1} 面旗，一共走了几米？`,
        2 * gaps, '米', ['画一排点，让每个点代表一面旗。', '先数相邻两面旗之间有几段路，再把每段的 2 米加起来。'],
        `${gaps + 1} 面旗之间有 ${gaps} 段路，每段 2 米，共 ${gaps * 2} 米。`);
    }
    case 'queue':
      return number(`合唱队有 9 人，舞蹈队有 8 人，有 ${n} 人两个队都参加。两队一起合影，一共来了多少人？`,
        17 - n, '人', ['把两队人数加起来时，谁会出现两次？', `把重复出现的 ${n} 人各减去一次。`],
        `只参加合唱的有 9－${n}＝${9 - n} 人，再加上舞蹈队的 8 人，共 ${17 - n} 人。`);
    case 'reverse':
      return number(`小兔先送出 5 根胡萝卜，又收到了 ${n} 根。现在篮子里有 12 根，起初有几根？`,
        17 - n, '根', ['从最后的 12 根开始，先回到收到胡萝卜之前。', '倒着走时，把收到的拿走，把送出的放回。'],
        `收到之前有 12－${n}＝${12 - n} 根，再放回送出的 5 根，起初有 ${17 - n} 根。`);
    case 'grouping':
      return number(`把彩笔分给几个同学。每人 2 支会剩 ${n} 支，每人 3 支就少 1 支。一共有几个同学？`,
        n + 1, '个', ['从每人 2 支换成每人 3 支，每人要多拿几支？', '剩下的都分完，还得再找 1 支才够。'],
        `每人多拿 1 支，一共要多拿 ${n}＋1＝${n + 1} 支，所以有 ${n + 1} 个同学。`);
    case 'pattern':
      return number(`跳格子时每次向前跳同样多格。小鹿依次落在第 1、${1 + n}、${1 + 2 * n} 格，下一站是第几格？`,
        1 + 3 * n, '格', ['从第一站到第二站，格子编号增加了多少？', '用同样的步长，从第三站再跳一次。'],
        `每次增加 ${n}，下一站是第 ${1 + 2 * n}＋${n}＝${1 + 3 * n} 格。`);
    case 'age':
      return number(`姐姐今年 ${n + 8} 岁，妹妹 7 岁。等妹妹长到姐姐今年的年龄时，姐姐几岁？`,
        2 * n + 9, '岁', ['先算妹妹还要过几年才到那个年龄。', '过了这些年，姐姐也长大了同样多岁。'],
        `妹妹还要过 ${n + 8}－7＝${n + 1} 年，姐姐到时是 ${n + 8}＋${n + 1}＝${2 * n + 9} 岁。`);
    case 'logic': {
      const animals = ['小兔', '小熊', '小鹿'];
      const left = round % 3;
      const middle = (left + (Math.floor(round / 3) % 2 === 0 ? 1 : 2)) % 3;
      const right = 3 - left - middle;
      return { id, kind: 'choice', options: animals, solution: right,
        prompt: `三只动物各站一个领奖台。${animals[middle]}站在中间，${animals[left]}站在它左边。谁站在最右边？`,
        hints: ['画三个空格，先填中间那一格。', '把左边的动物填上，看看还剩下谁。'],
        explanation: `从左往右依次是${animals[left]}、${animals[middle]}、${animals[right]}，所以最右边是${animals[right]}。` };
    }
    case 'schedule':
      return number(`洗衣机洗衣要 ${n + 5} 分钟。机器启动后，小禾用 3 分钟准备衣架。洗完再用 2 分钟晾衣服，从启动到晾好最少几分钟？`,
        n + 7, '分钟', ['准备衣架能和哪件事同时进行？', '衣服要等机器洗完才能晾。'],
        `洗衣的 ${n + 5} 分钟内就能备好衣架，再用 2 分钟晾衣，共 ${n + 7} 分钟。`);
    case 'cycle': {
      const shapes = ['圆形', '三角形', '正方形'];
      const position = 8 + n;
      const index = (position - 1) % shapes.length;
      return { id, kind: 'choice', options: shapes, solution: index,
        prompt: `印章按圆形、三角形、正方形循环盖在纸上，第 ${position} 个印章是什么形状？`,
        visual: '○ △ □　○ △ □　…',
        hints: ['圈出重复的一组。', '数完整组。刚好数完整组时，最后一个是正方形。'],
        explanation: `前 ${position - index - 1} 个可以分成整组，再数 ${index + 1} 个，就落在${shapes[index]}。` };
    }
    case 'space':
      return number(`把一张长纸条沿中线对折一次。在折好的纸条上打 ${n} 个分开的圆孔，每个都穿过两层纸，孔都离开折痕。展开后有几个孔？`,
        2 * n, '个', ['想象折好后只打一个孔，展开会看到几个？', '每个孔在折痕两边各有一个位置。'],
        `纸条有两层，每打一次就穿过两层。展开后有 ${n}＋${n}＝${2 * n} 个孔。`);
    case 'pairings':
      return number(`小禾有 ${n} 种颜色的信纸和两种颜色的信封。各选一种来写信，可以有几种搭配？`,
        n * 2, '种', ['先拿出一种信纸，给它配上每一种信封。', '其余每种信纸也能配两种信封。'],
        `每一种信纸都有 2 种选法，${n} 种信纸共有 ${n}×2＝${2 * n} 种搭配。`);
    case 'balance':
      return number(`每只玩具小鸭和 2 颗弹珠一样重。在天平左盘放 ${n} 只这样的玩具小鸭和 1 颗弹珠，右盘要放几颗相同的弹珠才能平衡？`,
        n * 2 + 1, '颗', ['先把所有小鸭都换成弹珠。', '左盘原来的那一颗也要算进去。'],
        `${n} 只小鸭能换 ${2 * n} 颗弹珠，再加 1 颗。右盘要放 ${2 * n + 1} 颗。`);
    case 'picture-graphs':
      return { ...number('投票选班级吉祥物，每颗星代表 2 票。小鸟比小鱼多得几票？', n * 2, '票',
        ['把两行星星一颗对一颗地配起来。', '每多一颗星，就是多得 2 票。'],
        `小鸟多出 ${n + 2}－2＝${n} 颗星，每颗代表 2 票，所以多得 ${2 * n} 票。`),
        visual: `图例：★ 表示 2 票\n小鸟　${'★'.repeat(n + 2)}\n小鱼　★★` };
  }
}
