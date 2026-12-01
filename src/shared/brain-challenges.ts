export type BrainAnswer = number | string | number[];

interface BrainQuestionBase {
  id: string;
  prompt: string;
  visual?: string;
  hints: [string, string];
  explanation: string;
}

export interface BrainChoiceQuestion extends BrainQuestionBase {
  kind: 'choice';
  options: string[];
  solution: number;
}

export interface BrainNumberQuestion extends BrainQuestionBase {
  kind: 'number';
  solution: number;
  suffix?: string;
}

export interface BrainOrderQuestion extends BrainQuestionBase {
  kind: 'order';
  options: string[];
  solution: number[];
}

export type BrainQuestion = BrainChoiceQuestion | BrainNumberQuestion | BrainOrderQuestion;

export interface BrainLesson {
  id: string;
  title: string;
  shortTitle: string;
  icon: string;
  summary: string;
  skill: string;
  minutes: number;
  methodTitle: string;
  methodIntro: string;
  methodSteps: string[];
  example: {
    prompt: string;
    visual: string;
    answer: string;
    explanation: string;
  };
  questions: [BrainQuestion, BrainQuestion];
}

export const BRAIN_PROGRESS_KEY = 'tandem-trails.brain-progress';

export interface BrainLessonProgress {
  stars: number;
  bestFirstTry: number;
  completed: boolean;
}

export interface BrainProgress {
  version: 1;
  lessons: Record<string, BrainLessonProgress>;
}

export interface BrainLessonResult {
  completed: boolean;
  firstTryCorrect: number;
  hintsUsed: number;
}

export const BRAIN_LESSONS: BrainLesson[] = [
  {
    id: 'interval',
    title: '间隔问题',
    shortTitle: '数一数，有几段',
    icon: '段',
    summary: '从剪绳子到种树，分清“点”和“段”，不再差一。',
    skill: '对应关系 · 端点意识',
    minutes: 6,
    methodTitle: '先数点，再数段',
    methodIntro: '两个点之间只有一段。每多一个点，就会多一段；点总比段数多 1。',
    methodSteps: ['把题目中的“点”画出来', '在相邻两点之间画一段', '用点数减 1 得到段数，再回到题目检查'],
    example: {
      prompt: '一根绳子剪成 4 段，需要剪几次？',
      visual: '起点 ── 剪 ── 剪 ── 剪 ── 终点',
      answer: '3 次',
      explanation: '剪一次会多一段。4 段之间只有 3 个空隙，所以要剪 3 次。',
    },
    questions: [
      {
        id: 'interval-1', kind: 'choice',
        prompt: '路边种了 6 棵树，第一棵到最后一棵之间有几个间隔？',
        visual: '树 ── 树 ── 树 ── 树 ── 树 ── 树',
        options: ['4 个', '5 个', '6 个', '7 个'], solution: 1,
        hints: ['先用手把相邻两棵树连起来。', '6 棵树之间只有 5 个空隙。'],
        explanation: '6 个点之间有 5 段，所以第一棵到最后一棵之间有 5 个间隔。',
      },
      {
        id: 'interval-2', kind: 'number',
        prompt: '一根彩带剪了 5 次，最后剪成了几段？',
        visual: '剪 1 次 → 2 段　剪 2 次 → 3 段',
        solution: 6, suffix: '段',
        hints: ['每剪一次，段数就增加 1。', '从 1 段开始，连续增加 5 次。'],
        explanation: '每剪一次多一段，剪 5 次后是 5＋1＝6 段。',
      },
    ],
  },
  {
    id: 'queue',
    title: '排队与重叠',
    shortTitle: '不重不漏地数',
    icon: '队',
    summary: '排队数人数、两组算总数，最容易重复或漏掉。',
    skill: '有序计数 · 重叠意识',
    minutes: 6,
    methodTitle: '先找“被数了两次”的人',
    methodIntro: '从两个方向数同一个人，他会重复出现；两组里都参加的人，也要只算一次。',
    methodSteps: ['画出两队或一条排队线', '把重复的人用同一个标记圈出来', '先相加，再减去重复部分'],
    example: {
      prompt: '小明从前面数第 4，从后面数第 6，这一队有多少人？',
      visual: '队首 → ○ ○ ○ [小明] ○ ○ ○ ○ ○ ← 队尾',
      answer: '9 人',
      explanation: '4＋6＝10，小明被前后各数了一次，要减去 1，所以是 9 人。',
    },
    questions: [
      {
        id: 'queue-1', kind: 'choice',
        prompt: '小红排队，从前面数第 5，从后面数第 7。这一队共有多少人？',
        visual: '前面数到小红用 5 人，后面数到小红用 7 人',
        options: ['10 人', '11 人', '12 人', '13 人'], solution: 1,
        hints: ['先把 5 和 7 加起来。', '小红自己重复了一次，要减 1。'],
        explanation: '5＋7－1＝11（人），减去的小红就是重复计算的那 1 人。',
      },
      {
        id: 'queue-2', kind: 'number',
        prompt: '两个兴趣小组都有 8 人，其中 3 人两个组都参加。一共多少人？',
        visual: 'A 组 8 人 ＋ B 组 8 人 － 重复 3 人',
        solution: 13, suffix: '人',
        hints: ['先把两组人数相加。', '重复参加的 3 人被算了两次。'],
        explanation: '8＋8－3＝13（人），减去重复的 3 人，才是真正的人数。',
      },
    ],
  },
  {
    id: 'reverse',
    title: '逆向还原',
    shortTitle: '倒着走回起点',
    icon: '退',
    summary: '从现在的数量出发，把变化一步一步倒回去。',
    skill: '逆向思考 · 变化追踪',
    minutes: 6,
    methodTitle: '倒过来，运算也反过来',
    methodIntro: '原来增加，倒推就减少；原来减少，倒推就增加。每倒推一步，都把当前数写下来。',
    methodSteps: ['圈出最后的数量', '从最后一步变化开始倒推', '加变减、减变加，一直回到开始'],
    example: {
      prompt: '盒子里有一些糖，吃掉 6 颗，又放进 5 颗，现在有 13 颗。原来有几颗？',
      visual: '原来 ？ → 吃掉 6 → 放进 5 → 现在 13',
      answer: '14 颗',
      explanation: '往回想，放进 5 颗之前有 13－5＝8 颗。再把吃掉的 6 颗补回来，原来有 8＋6＝14 颗。',
    },
    questions: [
      {
        id: 'reverse-1', kind: 'number',
        prompt: '小盒里原来有一些贴纸，送出 7 张，又收到 4 张，现在有 12 张。原来有几张？',
        visual: '原来 ？ → 送出 7 → 收到 4 → 现在 12',
        solution: 15, suffix: '张',
        hints: ['先倒推最后一步：把收到的 4 张去掉。', '12－4＝8，再把送出的 7 张加回来。'],
        explanation: '12－4＋7＝15（张），所以原来有 15 张。',
      },
      {
        id: 'reverse-2', kind: 'choice',
        prompt: '一个数减去 4，再加上 7，结果是 15。这个数是多少？',
        visual: '？ → －4 → ＋7 → 15',
        options: ['8', '10', '12', '14'], solution: 2,
        hints: ['先把“加 7”倒过来，变成减 7。', '15－7＝8，再把减去的 4 加回来。'],
        explanation: '15－7＋4＝12，所以这个数是 12。',
      },
    ],
  },
  {
    id: 'grouping',
    title: '盈亏与分组',
    shortTitle: '分一分，找一样多',
    icon: '分',
    summary: '同样的人或盒子，用不同分法，就能发现隐藏的数量。',
    skill: '有序枚举 · 不变量',
    minutes: 7,
    methodTitle: '从一种分法开始试',
    methodIntro: '二年级不用方程。先选一个可能的人数，再检查另一种分法能不能刚好符合题意。',
    methodSteps: ['猜一个合理的人数', '按第一种分法算出总数', '用第二种分法检查，不对就调整'],
    example: {
      prompt: '铅笔每人分 5 支少 2 支，每人分 4 支多 3 支。可能有几人？',
      visual: '试 4 人：按 4 支分是 19 支，按 5 支分却应是 18 支，不一样\n试 5 人：按 4 支分是 23 支，按 5 支分也应是 23 支，正好一样',
      answer: '5 人',
      explanation: '试 5 人：每人 5 支需要 25 支，少 2 支说明有 23 支；每人 4 支需要 20 支，正好多 3 支。',
    },
    questions: [
      {
        id: 'grouping-1', kind: 'choice',
        prompt: '一盒铅笔每人分 5 支少 2 支，每人分 4 支多 3 支。可能有几人？',
        visual: '分 5 支：少 2　分 4 支：多 3',
        options: ['4 人', '5 人', '6 人', '7 人'], solution: 1,
        hints: ['试试 5 人，先算每人 5 支需要多少支。', '5 人需要 25 支，少 2 支就是 23 支；再检查 23 支每人 4 支是否多 3 支。'],
        explanation: '5 人时，5×5＝25，25－2＝23；23－5×4＝3，两种分法都符合，所以是 5 人。',
      },
      {
        id: 'grouping-2', kind: 'number',
        prompt: '一堆糖果每人分 4 颗多 3 颗，每人分 5 颗少 2 颗。可能有几人？',
        visual: '4×人数＋3＝5×人数－2',
        solution: 5, suffix: '人',
        hints: ['两种分法相差的糖果数是 3＋2＝5 颗。', '每人多分 1 颗，5 颗正好对应 5 人。'],
        explanation: '多 3 颗变成少 2 颗，相差 5 颗；每人多分 1 颗，所以有 5 人。',
      },
    ],
  },
  {
    id: 'pattern',
    title: '找规律',
    shortTitle: '看见重复与变化',
    icon: '律',
    summary: '比一比相邻数量，用规律预测下一个，并回头验证。',
    skill: '观察比较 · 预测验证',
    minutes: 6,
    methodTitle: '先看变了多少，再看是否重复',
    methodIntro: '规律可能藏在“每次增加多少”，也可能藏在“几个一组循环出现”。',
    methodSteps: ['圈出前面已经知道的数', '比较相邻两个数的变化', '用同一个变化写出下一项，再检查'],
    example: {
      prompt: '2、5、8、11，下一个数是多少？',
      visual: '2 → ＋3 → 5 → ＋3 → 8 → ＋3 → 11 → ？',
      answer: '14',
      explanation: '每次都比前一个数多 3，所以 11 后面是 14。',
    },
    questions: [
      {
        id: 'pattern-1', kind: 'choice',
        prompt: '3、6、9、12，下一个数是多少？',
        visual: '3 → 6 → 9 → 12 → ？',
        options: ['13', '14', '15', '16'], solution: 2,
        hints: ['算一算 6 比 3 多多少。', '每个数都比前一个多 3。'],
        explanation: '这组数每次增加 3，12＋3＝15。',
      },
      {
        id: 'pattern-2', kind: 'order',
        prompt: '把找规律的正确步骤排好顺序。',
        options: ['写出下一项', '比较相邻项的变化', '用同一规律检查'], solution: [1, 0, 2],
        hints: ['第一步要先观察，不要急着写答案。', '先比较变化，再预测，最后检查。'],
        explanation: '先观察变化，再按规律写出下一项，最后回头检查，规律才可靠。',
      },
    ],
  },
  {
    id: 'age',
    title: '年龄问题',
    shortTitle: '抓住不变的距离',
    icon: '龄',
    summary: '时间会让两人一起长大，但年龄差始终不变。',
    skill: '不变量 · 排除干扰',
    minutes: 5,
    methodTitle: '年龄差不会变',
    methodIntro: '两个人过的年数一样多。今年相差几岁，过几年还是相差几岁。',
    methodSteps: ['找出题目问的是年龄差还是年龄和', '过几年就让两人各加同样的数', '计算年龄差时，用减法直接看结果'],
    example: {
      prompt: '今年爸爸比小明大 30 岁，5 年后爸爸比小明大几岁？',
      visual: '爸爸＋5 岁　小明＋5 岁　差距不变',
      answer: '30 岁',
      explanation: '爸爸和小明都长大 5 岁，增加的数量相同，所以年龄差仍是 30 岁。',
    },
    questions: [
      {
        id: 'age-1', kind: 'choice',
        prompt: '今年妈妈比小乐大 26 岁，3 年后妈妈比小乐大几岁？',
        visual: '妈妈和小乐都＋3 岁',
        options: ['23 岁', '26 岁', '29 岁', '30 岁'], solution: 1,
        hints: ['妈妈和小乐都长了 3 岁。', '两人增加得一样多，差距不变。'],
        explanation: '年龄差不变，3 年后妈妈仍比小乐大 26 岁。',
      },
      {
        id: 'age-2', kind: 'number',
        prompt: '今年妈妈 34 岁，小美 6 岁。4 年后妈妈比小美大几岁？',
        visual: '妈妈 34＋4　小美 6＋4',
        solution: 28, suffix: '岁',
        hints: ['先想年龄差会不会随时间改变。', '直接用 34－6 就能得到年龄差。'],
        explanation: '34－6＝28（岁），4 年后两人都加 4，年龄差仍是 28 岁。',
      },
    ],
  },
  {
    id: 'logic',
    title: '简单逻辑推理',
    shortTitle: '用线索排除答案',
    icon: '逻',
    summary: '把文字线索变成表格，一个一个排除不可能。',
    skill: '条件整理 · 排除法',
    minutes: 7,
    methodTitle: '每用一条线索，就排除一项',
    methodIntro: '不要凭感觉猜。先列出所有可能，再把确定的信息填进表格。',
    methodSteps: ['列出每个人可能拿的物品', '选一条最明确的线索做排除', '把确定答案代回其他线索检查'],
    example: {
      prompt: '甲、乙、丙分别拿苹果、香蕉、橘子。乙拿香蕉，甲不拿苹果。丙拿什么？',
      visual: '甲：苹果 ×，橘子 ✓　　乙：香蕉 ✓　　丙：苹果 ✓',
      answer: '苹果',
      explanation: '乙拿香蕉，甲不拿苹果，所以甲只能拿橘子，剩下的苹果归丙。',
    },
    questions: [
      {
        id: 'logic-1', kind: 'choice',
        prompt: '甲、乙、丙分别拿苹果、香蕉、橘子。甲不拿苹果，乙拿香蕉。丙拿什么？',
        visual: '水果不重复，每人一个',
        options: ['苹果', '香蕉', '橘子', '无法确定'], solution: 0,
        hints: ['乙已经确定拿香蕉。', '甲不拿苹果，只能拿橘子，丙就拿剩下的苹果。'],
        explanation: '乙拿香蕉，甲不拿苹果所以甲拿橘子，丙只能拿苹果。',
      },
      {
        id: 'logic-2', kind: 'order',
        prompt: '把用排除法推理的正确顺序排好。',
        options: ['检查是否每个人都符合', '列出所有可能', '根据线索划掉不可能'], solution: [1, 2, 0],
        hints: ['推理前要先知道有哪些可能。', '先列可能，再排除，最后检查。'],
        explanation: '先列出全部可能，再用线索排除，最后把答案代回检查。',
      },
    ],
  },
  {
    id: 'schedule',
    title: '时间与安排',
    shortTitle: '有些事情可以同时做',
    icon: '时',
    summary: '烧水的时候洗杯子，学会把等待时间利用起来。',
    skill: '统筹意识 · 同时进行',
    minutes: 6,
    methodTitle: '先找必须等待的事',
    methodIntro: '有些事情不用人一直守着。等待的时候，如果能安全地做另一件事，就能节省时间。',
    methodSteps: ['找出哪件事花的时间最长', '看看其他事能不能在等待时完成', '把不能同时做的事用时相加'],
    example: {
      prompt: '接水 1 分钟，洗杯子 2 分钟，烧水 8 分钟。怎样安排最快？',
      visual: '接水 1 分钟 → 烧水 8 分钟（同时洗杯子 2 分钟）',
      answer: '9 分钟',
      explanation: '洗杯子可以在烧水时完成，所以总时间是 1＋8＝9 分钟。',
    },
    questions: [
      {
        id: 'schedule-1', kind: 'choice',
        prompt: '接水 1 分钟，洗杯子 2 分钟，烧水 8 分钟。最少需要几分钟？',
        visual: '烧水时可以洗杯子',
        options: ['8 分钟', '9 分钟', '10 分钟', '11 分钟'], solution: 1,
        hints: ['洗杯子不必等烧完水再做。', '接水 1 分钟后开始烧水，烧水的 8 分钟里洗完杯子。'],
        explanation: '1＋8＝9（分钟），洗杯子的 2 分钟藏在烧水时间里。',
      },
      {
        id: 'schedule-2', kind: 'number',
        prompt: '烧水要 10 分钟，找茶叶 1 分钟，洗杯子 2 分钟。后两件事都能在烧水时完成，最少要几分钟？',
        visual: '开始烧水 → 同时找茶叶、洗杯子 → 水开',
        solution: 10, suffix: '分钟',
        hints: ['找茶叶和洗杯子都不额外增加总时间。', '总时间就是烧水需要的时间。'],
        explanation: '其他事都在烧水的 10 分钟里完成，所以最少需要 10 分钟。',
      },
    ],
  },
  {
    id: 'cycle',
    title: '周期问题',
    shortTitle: '几个一组，循环出现',
    icon: '环',
    summary: '找到一组重复的规律，就能很快数到很后面的位置。',
    skill: '分组计数 · 余数应用',
    minutes: 6,
    methodTitle: '先找一组，再数剩下的',
    methodIntro: '把重复出现的物品几个分成一组。整组数完后，只需看剩下几个。',
    methodSteps: ['找出重复的一组有几个', '用总数除以每组的个数', '看余数落在这一组的第几个'],
    example: {
      prompt: '彩灯按红、黄、蓝循环，第 8 盏是什么颜色？',
      visual: '（红 黄 蓝）（红 黄 蓝）红 黄',
      answer: '黄色',
      explanation: '3 盏一组，8＝3＋3＋2，余下 2 盏，所以第 8 盏是第二盏黄色。',
    },
    questions: [
      {
        id: 'cycle-1', kind: 'choice',
        prompt: '彩灯按红、黄、蓝循环排列，第 20 盏是什么颜色？',
        visual: '红 黄 蓝｜红 黄 蓝｜红 黄 蓝｜……',
        options: ['红色', '黄色', '蓝色', '无法确定'], solution: 1,
        hints: ['每 3 盏是一组。', '20 里去掉 6 组还剩 2，落在第二盏。'],
        explanation: '20÷3＝6（组）……2（盏），余下 2 盏是黄灯，所以第 20 盏是黄色。',
      },
      {
        id: 'cycle-2', kind: 'number',
        prompt: '按红、黄、蓝循环排列，第 19 盏是什么颜色？用 1 表示红、2 表示黄、3 表示蓝。',
        visual: '每 3 盏一组，19÷3＝6……1',
        solution: 1, suffix: '号颜色',
        hints: ['19 里面最多有 6 个完整的三色组。', '还剩 1 盏，就是新一组的第一盏红色。'],
        explanation: '19÷3＝6（组）……1（盏），余 1 对应红色，所以填 1。',
      },
    ],
  },
  {
    id: 'space',
    title: '空间与图形',
    shortTitle: '动手折一折、想一想',
    icon: '形',
    summary: '用折纸和拼摆建立空间感，不靠死记图形名称。',
    skill: '空间观念 · 动手验证',
    minutes: 6,
    methodTitle: '先动手，再想象',
    methodIntro: '空间题可以真的折一折、摆一摆。每次对折，都要观察原来的形状怎样变化。',
    methodSteps: ['准备一张纸或几个方块', '按题目操作一次', '数一数发生了怎样的变化'],
    example: {
      prompt: '一张正方形纸对折一次，打开后有几份一样的长方形？',
      visual: '正方形 → 对折 → 打开',
      answer: '2 份',
      explanation: '对折一次会把正方形分成 2 个一样的长方形。',
    },
    questions: [
      {
        id: 'space-1', kind: 'choice',
        prompt: '一张正方形纸先对折一次，再对折一次，打开后一共分成几份？',
        visual: '第 1 次：2 份　第 2 次：？份',
        options: ['2 份', '3 份', '4 份', '6 份'], solution: 2,
        hints: ['第一次对折已经得到 2 份。', '第二次对折会把每一份再分成 2 份。'],
        explanation: '2×2＝4，所以打开后一共分成 4 份。',
      },
      {
        id: 'space-2', kind: 'choice',
        prompt: '一个正方形剪去一个角，最多可能剩下几个角？',
        visual: '沿不经过原顶点的直线剪去一个角',
        options: ['3 个', '4 个', '5 个', '6 个'], solution: 2,
        hints: ['剪掉一个原来的角，会少 1 个角。', '但剪刀经过两条边，又会多出 2 个新角。'],
        explanation: '4－1＋2＝5，所以最多剩下 5 个角。',
      },
    ],
  },
  {
    id: 'pairings',
    title: '早餐搭配',
    shortTitle: '把搭配画成树',
    icon: '搭',
    summary: '面包配牛奶，饭团配豆浆。怎样把早餐菜单列全？',
    skill: '分类计数 · 有序搭配',
    minutes: 6,
    methodTitle: '先选一种主食，给它配齐饮品',
    methodIntro: '每份早餐选一种主食和一种饮品。把同一种主食的搭配写在一行，就能看清哪些已经数过了。',
    methodSteps: ['每行写一种主食', '在每种主食后面依次写出可以选的饮品', '数出每行的搭配，再把各行加起来'],
    example: {
      prompt: '主食有面包和饭团，饮品有牛奶、豆浆和果汁。各选一种，可以搭出几种早餐？',
      visual: '面包 → 牛奶、豆浆、果汁\n饭团 → 牛奶、豆浆、果汁',
      answer: '6 种',
      explanation: '面包有 3 种搭配，换成饭团又有 3 种。每一行的主食不同，合起来是 3＋3＝6 种。',
    },
    questions: [
      {
        id: 'pairings-1', kind: 'number',
        prompt: '运动会有红、黄、蓝三种帽子，白、绿两种围巾。各选一件，有几种搭配？',
        visual: '帽子：红、黄、蓝\n围巾：白、绿',
        solution: 6, suffix: '种',
        hints: ['先单看红帽子，它能配哪几条围巾？', '黄帽子和蓝帽子也各有 2 种搭配，把三行加起来。'],
        explanation: '每种帽子都能配白围巾或绿围巾，一共有 2＋2＋2＝6 种。',
      },
      {
        id: 'pairings-2', kind: 'choice',
        prompt: '烤饼可以选芝麻、花生或红豆馅，包子只剩红豆馅。选一个点心和它的馅，一共有几种选法？',
        visual: '烤饼 → 芝麻、花生、红豆\n包子 → 红豆',
        options: ['2 种', '3 种', '4 种', '6 种'], solution: 2,
        hints: ['先数烤饼这一行，再数包子这一行。', '红豆烤饼和红豆包子是两种不同的点心。'],
        explanation: '烤饼有 3 种，包子有 1 种，合起来是 3＋1＝4 种。',
      },
    ],
  },
  {
    id: 'balance',
    title: '天平换一换',
    shortTitle: '换个摆法，一样重',
    icon: '秤',
    summary: '从两盘一样重开始，算出一只玩具小象能换几块积木。',
    skill: '等量代换 · 比较轻重',
    minutes: 7,
    methodTitle: '把两边都换成同一种东西',
    methodIntro: '天平放平时，左右两盘一样重。把一件玩具换成和它一样重的积木，天平还会平衡。题里同一种物品每个都一样重。',
    methodSteps: ['找出一件物品能换几个另一种物品', '把要称的物品逐个换掉', '等两边都是同一种物品，再数一数'],
    example: {
      prompt: '一只玩具小象和两只玩具小熊一样重，一只小熊和三块积木一样重。小象和几块积木一样重？',
      visual: '小象 ＝ 小熊 ＋ 小熊\n小熊 ＝ 积木 ＋ 积木 ＋ 积木',
      answer: '6 块',
      explanation: '把小象换成两只小熊，再把每只小熊换成 3 块积木。两份 3 块合起来是 6 块。',
    },
    questions: [
      {
        id: 'balance-1', kind: 'number',
        prompt: '天平左盘有一个铁环和一颗弹珠，右盘刚好用弹珠配平。一个铁环和四颗弹珠一样重，右盘有几颗弹珠？',
        visual: '左盘：铁环 ＋ 弹珠\n右盘：？颗弹珠',
        solution: 5, suffix: '颗',
        hints: ['把左盘的铁环想成一排弹珠。', '换出的 4 颗旁边，还有原来放着的那一颗。'],
        explanation: '铁环换成 4 颗弹珠，加上原有的 1 颗。左右一样重，右盘就是 5 颗。',
      },
      {
        id: 'balance-2', kind: 'choice',
        prompt: '一辆玩具车和三块积木一样重。天平左盘放两辆车，右盘放五块积木。哪边重？',
        visual: '左盘：车 ＋ 车\n右盘：五块积木',
        options: ['左盘重', '右盘重', '一样重'], solution: 0,
        hints: ['左右两边先都用积木来数。', '左盘可以换成两组积木，每组 3 块。'],
        explanation: '两辆车相当于 3＋3＝6 块积木。6 块比 5 块重，所以左盘重。',
      },
    ],
  },
  {
    id: 'picture-graphs',
    title: '读懂图画统计表',
    shortTitle: '一张贴纸代表几票',
    icon: '票',
    summary: '班里投票选活动。看懂星星贴纸，就能读出票数、比较相差几票。',
    skill: '读图统计 · 单位意识',
    minutes: 6,
    methodTitle: '先看一颗星代表几票',
    methodIntro: '为了省地方，可以用一颗星记好几票。读图时先看图例，再用它把每行星星换成票数。',
    methodSteps: ['读图例，记住一颗星代表几票', '找到要看的那一行，数出星星', '按每颗星代表的票数来计算'],
    example: {
      prompt: '每颗星代表 2 票。想去野餐的同学比想去划船的多几票？',
      visual: '图例：★ 表示 2 票\n野餐　★★★★\n划船　★★',
      answer: '4 票',
      explanation: '把两行的星星一颗对一颗地配起来，野餐多出 2 颗星。每颗代表 2 票，多出的就是 4 票。',
    },
    questions: [
      {
        id: 'picture-graphs-1', kind: 'number',
        prompt: '图书角用一颗星记录 3 本书。根据图里的两行记录，故事书和科学书一共有多少本？',
        visual: '图例：★ 表示 3 本\n故事书　★★★\n科学书　★★',
        solution: 15, suffix: '本',
        hints: ['把两行星星合在一起数。', '一共有 5 颗星，从 3 开始，每次再数 3 本。'],
        explanation: '两行合起来有 5 颗星，每颗代表 3 本，合计 3＋3＋3＋3＋3＝15 本。',
      },
      {
        id: 'picture-graphs-2', kind: 'choice',
        prompt: '每颗星代表 2 票。跳绳已经有 4 票，又收到 2 票。更新后，跳绳这一行应该贴成什么样？',
        visual: '图例：★ 表示 2 票\n更新前：跳绳　★★',
        options: ['2 颗星', '3 颗星', '4 颗星', '6 颗星'], solution: 1,
        hints: ['新收到的 2 票要用几颗星记录？', '保留原来的两颗星，再贴上新票对应的星星。'],
        explanation: '新收到的 2 票刚好用 1 颗星表示，原来的 2 颗加上新贴的 1 颗，共 3 颗星。',
      },
    ],
  },
];

export const BRAIN_QUESTION_COUNT = BRAIN_LESSONS.reduce((total, lesson) => total + lesson.questions.length, 0);

export function gradeBrainAnswer(question: BrainQuestion, answer: BrainAnswer): boolean {
  if (question.kind === 'number') {
    if (typeof answer === 'string' && answer.trim() === '') return false;
    return typeof answer !== 'object' && Number(answer) === question.solution;
  }
  if (question.kind === 'choice') return answer === question.solution;
  return Array.isArray(answer)
    && answer.length === question.solution.length
    && answer.every((value, index) => value === question.solution[index]);
}

export function brainLessonStars(result: BrainLessonResult): number {
  if (!result.completed) return 0;
  if (result.firstTryCorrect === 2 && result.hintsUsed === 0) return 3;
  if (result.firstTryCorrect >= 1 && (result.firstTryCorrect === 2 || result.hintsUsed <= 1)) return 2;
  return 1;
}

export function createBrainProgress(): BrainProgress {
  return { version: 1, lessons: {} };
}

export function recordBrainLesson(progress: BrainProgress, lessonId: string, result: BrainLessonResult): BrainProgress {
  if (!BRAIN_LESSONS.some(lesson => lesson.id === lessonId)) return progress;
  const stars = brainLessonStars(result);
  const previous = progress.lessons[lessonId];
  return {
    ...progress,
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        stars: Math.max(previous?.stars ?? 0, stars),
        bestFirstTry: Math.max(previous?.bestFirstTry ?? 0, result.firstTryCorrect),
        completed: Boolean(previous?.completed || result.completed),
      },
    },
  };
}

export interface BrainStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function saveBrainProgress(storage: BrainStorage, progress: BrainProgress, key = BRAIN_PROGRESS_KEY): boolean {
  try {
    storage.setItem(key, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

function safeStars(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) ? Math.max(0, Math.min(3, value)) : 0;
}

function safeFirstTry(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) ? Math.max(0, Math.min(2, value)) : 0;
}

export function loadBrainProgress(storage: BrainStorage, key = BRAIN_PROGRESS_KEY): BrainProgress {
  const fallback = createBrainProgress();
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return fallback;
    const data = value as Record<string, unknown>;
    if (data.version !== 1 || !data.lessons || typeof data.lessons !== 'object') return fallback;
    const saved = data.lessons as Record<string, unknown>;
    const lessons: Record<string, BrainLessonProgress> = {};
    for (const lesson of BRAIN_LESSONS) {
      const item = saved[lesson.id];
      if (!item || typeof item !== 'object') continue;
      const entry = item as Record<string, unknown>;
      const stars = safeStars(entry.stars);
      const bestFirstTry = safeFirstTry(entry.bestFirstTry);
      const completed = entry.completed === true;
      if (stars || bestFirstTry || completed) lessons[lesson.id] = { stars, bestFirstTry, completed };
    }
    return { version: 1, lessons };
  } catch {
    return fallback;
  }
}
