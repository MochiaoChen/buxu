// The first two cases of each problem are also the two examples in its lesson.
const cases701 = [
  {
    args: [
      [
        [4, 1],
        [8, 4],
        [10, 8],
        [16, 3],
        [13, 6],
      ],
    ],
    expected: 3,
  },
  {
    args: [
      [
        [2, 7],
        [5, 2.5],
        [11, 5.6],
        [17, 8],
        [19, 9.5],
        [9, 8],
      ],
    ],
    expected: 1,
  },
  { args: [[]], expected: 0 },
  {
    args: [
      [
        [0, 0],
        [10, 5],
        [20, 10],
      ],
    ],
    expected: 0,
  },
  {
    args: [
      [
        [20, 0],
        [0, 10],
      ],
    ],
    expected: 1,
  },
  {
    args: [
      [
        [1, 0.4],
        [3, 1.2],
        [19, 9.4],
      ],
    ],
    expected: 3,
  },
  {
    args: [
      [
        [8, 3.99],
        [8, 4],
        [8, 4.01],
      ],
    ],
    expected: 1,
  },
  {
    args: [
      [
        [6, 2],
        [6, 2],
        [6, 4],
        [6, 2],
      ],
    ],
    expected: 3,
  },
  {
    args: [
      [
        [3.5, 1.74],
        [3.5, 1.75],
        [3.5, 1.76],
        [0, 0.1],
      ],
    ],
    expected: 1,
  },
]

const cases702 = [
  {
    args: [
      [
        [5, 5],
        [13, 3],
        [8, 9],
        [14, 8],
        [9, 1],
      ],
    ],
    expected: 80,
  },
  {
    args: [
      [
        [1, 1],
        [3, 8],
        [10, 7],
        [12, 2],
        [9, 4],
        [17, 9],
        [18, 4],
        [8, 1],
      ],
    ],
    expected: 75,
  },
  { args: [[[5, 5]]], expected: 200 },
  {
    args: [
      [
        [0, 0],
        [20, 0],
        [20, 10],
        [0, 10],
        [15, 5],
      ],
    ],
    expected: 0,
  },
  {
    args: [
      [
        [0, 5],
        [5, 10],
        [10, 5],
        [5, 0],
      ],
    ],
    expected: 200,
  },
  {
    args: [
      [
        [0.1, 5],
        [10.01, 5],
        [10, 5.01],
        [5, 0.01],
      ],
    ],
    expected: 100,
  },
  {
    args: [
      [
        [3, 2],
        [3, 2],
        [13, 2],
      ],
    ],
    expected: 400 / 3,
  },
  {
    args: [
      [
        [5, 1],
        [11, 5],
        [13, 9],
      ],
    ],
    expected: 200 / 3,
  },
  {
    args: [
      [
        [8, 9],
        [8.1, 9],
        [2, 1],
        [1.9, 1],
        [15, 5],
        [7, 2],
      ],
    ],
    expected: 100,
  },
]

const p701 = {
  id: 'hwc701',
  title: '对角线下方有几个点？',
  params: ['points'],
  desc: '一个矩形宽 20、高 10。左下角是原点，向右是 x 轴，向上是 y 轴。从左下角连到右上角，就是一条对角线。\n\n列表 `points` 里每一项都是矩形内或边上的一个点 `[x, y]`。在横坐标 x 处，对角线的高度是 `x / 2`。\n\n返回**严格在对角线下方**的点数。线上的点不算。相同的点出现几次就检查几次。空列表返回 0。\n\n**示例**\n```\npoints = [[4, 1], [8, 4], [10, 8], [16, 3], [13, 6]]\n```\n返回 `3`。符合条件的是 [4, 1]、[16, 3] 和 [13, 6]。[8, 4] 正好在线上。',
  hints: [
    '先只看 [4, 1]。在 x = 4 的地方，线高 2。这个点的高度是 1，所以它在线下。',
    '写 for x, y in points，每轮就能拿到一个点的两个坐标。',
    '从 0 开始计数。只有 y < x / 2 时才加 1。看完所有点再返回计数。',
  ],
  ref: 'def solve(points):\n    hit = 0\n    for x, y in points:\n        if y < x / 2:\n            hit += 1\n    return hit',
  stage: 1,
  level: '入门',
  tags: ['循环', '条件计数', '坐标'],
  topics: ['循环与条件', '数学', '模拟'],
  difficulty: 1,
  curated: false,
  exam: false,
  lc: null,
  new: true,
  cmp: 'exact',
  starter: 'def solve(points):\n    ',
  n: 701,
  method: '逐点比较高度',
  visual: '固定每个点的横坐标，比较点和对角线的高度，数出线下的点。',
  question: '在 x = 8 的地方，点 (8, 4) 要算进去吗？',
  caseCount: cases701.length,
  caseJSON: JSON.stringify(cases701),
}

const p702 = {
  id: 'hwc702',
  title: '用散点估算圆面积',
  params: ['points'],
  desc: '在宽 20 cm、高 10 cm 的矩形里画一个圆。以左下角为原点，圆心是 `(5, 5)`，半径是 5 cm。\n\n我们已经在**整个矩形**里均匀随机撒了一批点。非空列表 `points` 里每一项都是一个点 `[x, y]`。\n\n1. 数一数落在圆内或圆周上的点。满足 `(x - 5) ** 2 + (y - 5) ** 2 <= 25` 就计入。\n2. 用这个数除以全部点数，再乘矩形面积 200。返回由这批点估出的面积，单位是 cm²。\n\n请直接用给定的点，不用另取随机数，也不用圆面积公式。结果与这批点的估计值相差小于 0.00001 即可。\n\n**示例**\n```\npoints = [[5, 5], [13, 3], [8, 9], [14, 8], [9, 1]]\n```\n[5, 5] 在圆心，[8, 9] 在圆周上。5 个点里有 2 个算在内，返回 `2 / 5 * 200`，也就是 `80`。',
  hints: [
    '点到圆心的水平距离和竖直距离是直角三角形的两条直角边。用勾股定理，把两条边的平方相加，就得到点到圆心的距离平方。',
    '半径是 5，所以距离平方不超过 25 的点都计入。Python 里用 ** 2 求平方。',
    '如果 10 个点里有 4 个在圆内或圆周上，估计这个圆占了矩形的 4 / 10。用这个比例乘 200。',
  ],
  ref: 'def solve(points):\n    hit = 0\n    for x, y in points:\n        dx = x - 5\n        dy = y - 5\n        if dx ** 2 + dy ** 2 <= 25:\n            hit += 1\n    return hit / len(points) * 200',
  stage: 1,
  level: '基础',
  tags: ['蒙特卡洛', '面积估算', '坐标'],
  topics: ['模拟', '数学', '循环与条件'],
  difficulty: 2,
  curated: false,
  exam: false,
  lc: null,
  new: true,
  cmp: 'close:0.00001',
  starter: 'def solve(points):\n    ',
  n: 702,
  method: '蒙特卡洛面积估计',
  visual: '逐点比较到圆心的距离，按圆内点数占全部点数的比例估算面积。',
  question: '如果 10 个点里有 4 个在圆内或圆周上，面积估计是多少？',
  caseCount: cases702.length,
  caseJSON: JSON.stringify(cases702),
}

export const extras = [p701, p702]
export const extraGoals = {
  701: '数一数有几个点在对角线下方，线上的不算。',
  702: '数数圆内和圆周上的点，用它们所占的比例估算圆面积。',
}

const row = (label, cells, hot = [], done = []) => ({ label, cells, hot, done })
const cost = 'n 是点数。每个点只看一次，时间 O(n)，额外空间 O(1)。'

// Snapshot the hit indices so scrubbing backward never reveals a later result.
function record(points) {
  const frames = [],
    hits = []
  function show(current, title, text, line, rows) {
    frames.push({ title, text, rows, line, points, current, hits: [...hits] })
  }
  return { frames, hits, show }
}

export const extraLessons = {
  701(v = 0) {
    const points = cases701[v].args[0]
    const { frames, hits, show } = record(points)
    show(
      -1,
      '先看这条斜线',
      '向右走 20 格，线就升高 10 格。所以走到 x 时，线高是 x 的一半。先把计数设为 0。',
      2,
      [row('矩形宽高', [20, 10]), row('线下点数', [0])],
    )
    points.forEach(([x, y], i) => {
      const height = x / 2
      const below = y < height
      if (below) hits.push(i)
      const why = below
        ? `${y} < ${height}，算一个。`
        : y === height
          ? `${y} = ${height}，点正好在线上，跳过。`
          : `${y} > ${height}，点在线上方，跳过。`
      show(i, `看点 (${x}, ${y})`, `在 x = ${x} 处，线高 ${height}。${why}`, below ? 5 : 4, [
        row('点的高度', [y], [0]),
        row('线的高度', [height]),
        row('线下点数', [hits.length], below ? [0] : []),
      ])
    })
    show(
      points.length - 1,
      `线下有 ${hits.length} 个点`,
      `看完了 ${points.length} 个点，返回 ${hits.length}。下一题换成判断点有没有落进圆里。`,
      6,
      [
        row(
          '第几个点',
          points.map((_, i) => i + 1),
          [],
          [...hits],
        ),
        row('线下点数', [hits.length], [0]),
      ],
    )
    return {
      idea: '从点竖直往上或往下看，找到同一个 x 上的对角线。点的高度是 y，线的高度是 x / 2。只要前者更小，就把计数加 1。',
      cost,
      trap: '别把 / 写成 //。比如 x = 13 时，线高 6.5，点 (13, 6) 在下方。写成 13 // 2 就会漏掉它。',
      answer: '不算。8 除以 2 正好是 4，这个点就在对角线上。',
      frames,
    }
  },
  702(v = 0) {
    const points = cases702[v].args[0]
    const { frames, hits, show } = record(points)
    show(
      -1,
      '在哪儿撒点？',
      `这 ${points.length} 个点撒在整个矩形里。矩形面积是 20 × 10 = 200 cm²。先数有几个点落在圆内或圆周上。`,
      2,
      [row('矩形面积', [200]), row('圆的半径', [5]), row('已计入', [0])],
    )
    points.forEach(([x, y], i) => {
      const dx = Math.abs(x - 5),
        dy = Math.abs(y - 5)
      const d2 = dx ** 2 + dy ** 2
      const include = d2 <= 25
      if (include) hits.push(i)
      const where =
        d2 === 0
          ? '在圆心，计入。'
          : d2 < 25
            ? '在圆内，计入。'
            : d2 === 25
              ? '在圆周上，也计入。'
              : '在圆外，跳过。'
      const compare = d2 < 25 ? ' < 25' : d2 === 25 ? '' : ' > 25'
      show(
        i,
        `看点 (${x}, ${y})`,
        `离圆心水平 ${dx} 格，竖直 ${dy} 格。${dx}² + ${dy}² = ${d2}${compare}，${where}`,
        include ? 7 : 6,
        [row('距离平方', [d2], [0]), row('半径平方', [25]), row('计入 / 已看', [hits.length, '/', i + 1])],
      )
    })
    const n = points.length,
      count = hits.length
    const area = (count / n) * 200
    show(
      n - 1,
      '圆占了多少？',
      `${n} 个点里有 ${count} 个算在圆里。估计圆占整个矩形的 ${count}/${n}，也就是 ${(count / n) * 100}%。`,
      8,
      [
        row(
          '第几个点',
          points.map((_, i) => i + 1),
          [],
          [...hits],
        ),
        row('所占比例', [count, '/', n]),
      ],
    )
    show(
      n - 1,
      `估计面积为 ${area} cm²`,
      `${count} ÷ ${n} × 200 = ${area}。换一批点，估计值可能会变。试试另一组样本。`,
      8,
      [row('估算', [count, '÷', n, '×', 200]), row('面积', [area], [0])],
    )
    return {
      idea: '均匀撒点时，两块面积相同的地方接到点的机会一样大。因此，点落在圆里的概率等于圆面积除以矩形面积。用实际落进圆里的比例估计这个概率，再乘 200，就能估出圆面积。这就是蒙特卡洛方法。',
      cost,
      trap: '右半边的点也要算进总点数。即使这批点一个也没落进圆里，也要按样本返回 0。点很少时，估计值可能离真实面积很远。',
      answer: '4 个点占全部 10 个点的 40%。矩形面积是 200 cm²，估计圆面积就是 4 ÷ 10 × 200 = 80 cm²。',
      frames,
    }
  },
}
