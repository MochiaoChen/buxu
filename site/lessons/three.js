// Preserve each row at the instant the algorithm visits it. Several traces use
// in-place updates, so the player must not retain mutable array references.
const seq = (n, start = 0) => Array.from({ length: n }, (_, i) => start + i)
const idx = (a, pred) => seq(a.length).filter((i) => pred(a[i], i))
const span = (a, b) => seq(Math.max(0, b - a + 1), a)
const list = (a) => '[' + a.join(', ') + ']'
const blank = (n) => Array(n).fill('·')
const row = (label, cells, hot = [], done = [], marks = {}) => ({
  label,
  cells: cells.length ? [...cells] : ['∅'],
  hot: [...hot],
  done: [...done],
  marks: { ...marks },
})
const result = (cells, label = '答案') => row(label, cells, [], seq(cells.length))
const frame = (title, text, rows, line) => ({ title, text, rows, line })
const lesson = (frames, idea, cost, trap, answer) => ({ idea, cost, trap, answer, frames })
const pins = (...pairs) => {
  const marks = {}
  for (const [i, name] of pairs) marks[i] = marks[i] ? marks[i] + '·' + name : name
  return marks
}
const grid = (a, hot = [], done = [], name = '行') =>
  a.map((cells, i) => {
    const cols = (points) => points.filter(([r]) => r === i).map(([, c]) => c)
    return row(name + i, cells, cols(hot), cols(done))
  })

function rob(v = 0) {
  const a = v ? [1, 2, 3, 1] : [2, 7, 9, 3, 1]
  const dp = blank(a.length)
  const path = [[], []]
  let far = 0,
    near = 0
  const frames = [
    frame(
      '最后一间拿不拿？',
      '相邻两间只能拿一间。先把空街道的最高收益记为 0，接着让街道一次多出一间房。',
      [row('现金', a), row('最优', dp), row('前两项', [0, 0])],
      2,
    ),
  ]
  a.forEach((x, i) => {
    const take = far + x
    const choose = take > near
    dp[i] = Math.max(take, near)
    path.push(choose ? [...path[i], i] : path[i + 1])
    const marks = { [i]: '当前' }
    if (i > 0) marks[i - 1] = '相邻'
    frames.push(
      frame(
        choose ? '把这间加入方案' : '保留上一笔收益',
        '拿 ' +
          x +
          ' 时跳过相邻房，得 ' +
          far +
          ' + ' +
          x +
          ' = ' +
          take +
          '。跳过这间可保留 ' +
          near +
          '。选较大值 ' +
          dp[i] +
          '，再把两格记录向前滚动。',
        [
          row('现金', a, [i], [], marks),
          row('最优', dp, [i], seq(i)),
          row('两种选法', [near, take], [Number(choose)], [], { 0: '跳过', 1: '拿取' }),
        ],
        4,
      ),
    )
    ;[far, near] = [near, dp[i]]
  })
  const chosen = path.at(-1)
  frames.push(
    frame(
      '沿街最高收益为 ' + near,
      '回看一种最优方案，' +
        chosen.map((i) => a[i]).join(' + ') +
        ' = ' +
        near +
        '，任意两间都不相邻。实际求金额只需保留最近两项。',
      [row('所选房', a, [], chosen), result([near])],
      5,
    ),
  )
  return lesson(
    frames,
    '把问题缩小到街道前 i 间。若选最后一间，前一间必须空着，剩余部分可直接用前 i−2 间的最优值。若跳过它，前 i−1 间的最优方案仍然有效。这两种情况覆盖全部合法方案。',
    'n 间房，时间 O(n)，额外空间 O(1)。演示中的历史记录用于回看。',
    '更新 prev1 后再拿它覆盖 prev2 会丢失旧值。用 Python 同时赋值，让两个新值都从旧状态计算。',
    '拿 9 时可以和第一间的 2 相加，得到 11。相邻的 7 不能选，单独保留 7 也不如 11。',
  )
}

function distances(v = 0) {
  const a = v
    ? [
        [1, 2, 3],
        [4, 5],
        [-2, 1],
      ]
    : [
        [4, 5],
        [1, 9],
      ]
  let lo = a[0][0],
    hi = a[0].at(-1),
    best = 0,
    pair = []
  const rows = (i) => [
    ...a.map((x, j) => row('组' + (j + 1), x, i === j ? [0, x.length - 1] : [], j < i ? seq(x.length) : [])),
    row('历史极值', [lo, hi], [], [], { 0: '小', 1: '大' }),
  ]
  const frames = [
    frame('先存第一组的两端', '每组已升序。对比新组前，历史最小值和最大值都只来自之前的数组。', rows(0), 4),
  ]
  for (let i = 1; i < a.length; ++i) {
    const first = a[i][0],
      last = a[i].at(-1)
    const d1 = Math.abs(last - lo),
      d2 = Math.abs(hi - first)
    if (Math.max(d1, d2) > best) {
      pair = d1 >= d2 ? [lo, last] : [first, hi]
      best = Math.max(d1, d2)
    }
    frames.push(
      frame(
        '先跨组计算距离',
        '新组最大值 ' +
          last +
          ' 到历史最小值 ' +
          lo +
          ' 相距 ' +
          d1 +
          '。新组最小值 ' +
          first +
          ' 到历史最大值 ' +
          hi +
          ' 相距 ' +
          d2 +
          '。目前最远为 ' +
          best +
          '。',
        [...rows(i), row('距离', [d1, d2], [d1 >= d2 ? 0 : 1])],
        7,
      ),
    )
    lo = Math.min(lo, first)
    hi = Math.max(hi, last)
    frames.push(
      frame(
        '再吸收新极值',
        '新组参与过两次比较，现在可以把它并入历史。接下来的数组将与 ' + lo + ' 和 ' + hi + ' 比较。',
        rows(i + 1),
        11,
      ),
    )
  }
  frames.push(
    frame(
      '最大距离为 ' + best,
      '两个端点 ' + pair.join(' 和 ') + ' 来自不同组，满足取数限制。',
      [row('取数', pair), result([best])],
      12,
    ),
  )
  return lesson(
    frames,
    '固定一个新数组，另一端只能在已处理的数组中选。把两端尽量拉开，只需尝试新大配旧小、新小配旧大。每对数组都在较晚的一组到达时得到考虑。',
    'm 个有序数组，时间 O(m)，额外空间 O(1)。每组只访问首尾。',
    '若先把新数组并入历史，两端可能来自同一组。完成两次距离比较后再更新历史极值。',
    '会误选同属第二组的 1 和 9，得到 8。合法最大值为 5，来自第一组的 4 和第二组的 9。',
  )
}

function binaryWords(v = 0) {
  const s = v ? '00110110' : '0110'
  const k = 2
  const keys = seq(1 << k).map((x) => x.toString(2).padStart(k, '0'))
  const seen = new Set()
  const frames = [
    frame(
      '列出四种两位串',
      '每个位置可放 0 或 1，两位共有 2² = 4 种。窗口每次只走一格，保留所有重叠片段。',
      [row('字符串', s), row('清单', keys)],
      2,
    ),
  ]
  for (let i = 0; i <= s.length - k; i++) {
    const w = s.slice(i, i + k)
    const repeat = seen.has(w)
    seen.add(w)
    frames.push(
      frame(
        (repeat ? '再次经过 ' : '点亮 ') + w,
        '窗口覆盖下标 ' +
          i +
          ' 到 ' +
          (i + 1) +
          '。' +
          (repeat ? '集合中已经有它，数量保持不变。' : '集合新增一个不同的串。') +
          '当前覆盖 ' +
          seen.size +
          '/4。',
        [
          row('字符串', s, [i, i + 1], seq(i), { [i]: 'L', [i + 1]: 'R' }),
          row(
            '清单',
            keys,
            [keys.indexOf(w)],
            idx(keys, (x) => x !== w && seen.has(x)),
          ),
        ],
        5,
      ),
    )
    if (seen.size === keys.length) break
  }
  const pass = seen.size === keys.length
  frames.push(
    frame(
      pass ? '全部点亮，返回 True' : '有空缺，返回 False',
      pass
        ? '已经见过四种串，即便继续滑动也不会改变答案。'
        : '已滑到末尾，缺少 ' + keys.filter((w) => !seen.has(w)).join('、') + '。',
      [
        row(
          '清单',
          keys,
          idx(keys, (x) => !seen.has(x)),
          idx(keys, (x) => seen.has(x)),
        ),
        result([pass ? 'True' : 'False']),
      ],
      pass ? 7 : 8,
    ),
  )
  return lesson(
    frames,
    '每个合法窗口都贡献一个 k 位串。集合会合并重复值，所以看集合大小是否达到 2ᵏ 就能判断是否覆盖全部可能。图中清单仅为展示，代码无需提前生成所有串。',
    '串长 n，窗口长 k，窗口数 w = max(0, n−k+1)。切片和哈希平均时间 O(wk)，集合空间 O(k·min(w, 2ᵏ))。',
    '窗口总数足够也可能全是重复值。按步长 1 滑动，用集合记不同内容，保留前导零。',
    '缺 00。三个窗口依次是 01、11、10，没有任意一对相邻的零。',
  )
}

function prefixScore(v = 0) {
  const raw = v ? [2, -1, 0, 1, -3, 3, -3] : [-4, 3, -5, 1]
  const a = [...raw].sort((x, y) => y - x)
  const sums = blank(a.length)
  const frames = [
    frame(
      '优先放大数',
      '对任意长度，前面放最大的几个数都能拿到最大的前缀和。先降序，再逐项累计。',
      [row('原数组', raw), row('降序', a)],
      2,
    ),
  ]
  let sum = 0,
    score = 0
  for (let i = 0; i < a.length; i++) {
    sum += a[i]
    sums[i] = sum
    if (sum > 0) score++
    frames.push(
      frame(
        sum > 0 ? '前缀为正，得一分' : '前缀到达零线或以下',
        '加入 ' +
          a[i] +
          ' 后前缀和为 ' +
          sum +
          '。' +
          (sum > 0 ? '累计得分为 ' + score + '。' : '后面的数都不大于当前数，和无法重新变正。'),
        [
          row('降序', a, [i], seq(i)),
          row('前缀和', sums, [i], seq(i)),
          row(
            '得分',
            sums.map((x) => (x === '·' ? x : x > 0 ? '+1' : '0')),
            [i],
            seq(i),
          ),
        ],
        sum > 0 ? 8 : 10,
      ),
    )
    if (sum <= 0) break
  }
  frames.push(
    frame(
      '最高分为 ' + score,
      '前 ' + score + ' 项的前缀和都严格大于 0。后续长度即使取最大的前缀和也无法得分。',
      [row('前缀和', sums, [], seq(score)), result([score])],
      11,
    ),
  )
  return lesson(
    frames,
    '要在某个长度上得分，先问这个长度的最大前缀和能否为正。降序排列同时把每一种长度的前缀和推到最大，因此能拿齐所有可能的分数。',
    'n 个数，排序耗时 O(n log n)，扫描耗时 O(n)，排序副本占 O(n) 空间。',
    '零不计分。只有已经按降序排好时，第一次遇到非正前缀和才可提前停止。',
    '3 + 1 − 4 = 0，不能得分。剩下的 −5 只会把和拉得更低，最终得 2 分。',
  )
}

function shortWindow(v = 0) {
  const a = v ? [1, 2, 1, 2] : [2, 3, 1, 2, 4, 3]
  const target = 7
  let l = 0,
    sum = 0,
    best = Infinity,
    winner = []
  const watch = (r) => [
    row('正整数', a, span(l, r), seq(l), r < l ? {} : pins([l, 'L'], [r, 'R'])),
    row('窗口', [sum, target, Number.isFinite(best) ? best : '∞'], [], [], { 0: '和', 1: '目标', 2: '最短' }),
  ]
  const frames = [
    frame(
      '目标和至少为 7',
      '先从空窗口出发。窗口内都是正数，向右扩张必增大总和，移出左端必减小总和。',
      watch(-1),
      4,
    ),
  ]
  for (let r = 0; r < a.length; r++) {
    sum += a[r]
    frames.push(
      frame(
        '右端纳入 ' + a[r],
        '窗口和变成 ' +
          sum +
          (sum >= target ? '，已经达标，接下来试着缩短。' : '，还没达标。此时缩短窗口只会让和更小。'),
        watch(r),
        6,
      ),
    )
    while (sum >= target) {
      const len = r - l + 1
      const improved = len < best
      if (improved) {
        best = len
        winner = span(l, r)
      }
      frames.push(
        frame(
          improved ? '更新最短长度为 ' + len : '仍然达标，继续缩',
          '当前长度 ' + len + '。先记下它，再移走左端的 ' + a[l] + '，窗口和将变成 ' + (sum - a[l]) + '。',
          watch(r),
          8,
        ),
      )
      sum -= a[l++]
      frames.push(
        frame(
          '左端前进一格',
          sum >= target ? '和仍然足够，右端不动，继续检查更短的窗口。' : '和降到目标以下。本轮收缩到此为止。',
          watch(r),
          10,
        ),
      )
    }
  }
  const answer = winner.length
  frames.push(
    frame(
      '最短长度为 ' + answer,
      answer
        ? '留下 ' + list(winner.map((i) => a[i])) + '，和达到目标。两端都只向右走，不会漏过更短的合法窗口。'
        : '整段相加仍未达到目标。最短值一直没有更新，按题意返回 0。',
      [row('最短窗口', a, [], winner), result([answer])],
      11,
    ),
  )
  return lesson(
    frames,
    '固定右端，只要和达标就尽量把左端往右推。被移出的起点已经找到过可行终点，以后用同一个起点只会更长。正数保证收缩时和严格变小，所以首次不达标就可以停。',
    'n 个正整数，时间 O(n)，额外空间 O(1)。两根指针各自最多走 n 步。',
    '用 if 只缩一次会漏掉同一右端对应的更短解。用 while 反复收缩，每次先更新长度，再减去左端值。',
    '可连续去掉 1 和 2 两个数，窗口和从 10 变成 9，再变成 7。再去掉 4 就不达标了。',
  )
}

function hamming(v = 0) {
  const a = v ? [1, 3, 2, 4, 6] : [4, 14, 2]
  const bits = Math.max(...a).toString(2).length
  const m = a.map((x) => x.toString(2).padStart(bits, '0'))
  const cols = blank(bits)
  const frames = [
    frame(
      '把数字右对齐',
      '只看同一列。某一对数字在这一列不同，就给总距离贡献 1。',
      m.map((s, i) => row(String(a[i]), s)),
      5,
    ),
  ]
  let total = 0
  for (let i = bits - 1; i >= 0; --i) {
    const ones = m.filter((s) => s[i] === '1').length
    const zeros = a.length - ones
    cols[i] = ones * zeros
    total += cols[i]
    frames.push(
      frame(
        '第 ' + (bits - i) + ' 个低位贡献 ' + cols[i],
        '本列有 ' +
          ones +
          ' 个 1 和 ' +
          zeros +
          ' 个 0。每个 1 都与每个 0 配对，新增 ' +
          ones +
          ' × ' +
          zeros +
          ' = ' +
          cols[i] +
          '，累计 ' +
          total +
          '。',
        [
          ...m.map((s, j) => row(String(a[j]), s, [i], span(i + 1, bits - 1), { [i]: s[i] + '组' })),
          row('列贡献', cols, [i], span(i + 1, bits - 1)),
        ],
        11,
      ),
    )
  }
  frames.push(
    frame(
      '总距离为 ' + total,
      cols.join(' + ') + ' = ' + total + '。每一列都只从 1 这一侧发起配对，每对恰好计算一次。',
      [row('列贡献', cols), result([total])],
      12,
    ),
  )
  return lesson(
    frames,
    '先枚举数字对再数不同位，需要反复查看相同的列。把求和顺序调换，逐列数有多少对不同。差异必定由一个 1 和一个 0 组成，两组人数相乘就是贡献。',
    'n 个数，最大位数 b，按固定位宽运算计，时间 O(n·max(1,b))，额外空间 O(1)。',
    '从 1 组挑一个再从 0 组挑一个，每对只出现一次，无需乘二或除二。对齐时低位靠右。',
    '这一列贡献 2 × 3 = 6。每个 1 能搭配三个不同的 0。',
  )
}

function frequency(v, top) {
  const a = top
    ? v
      ? [9, 2, 9, 4, 4, 9]
      : [1, 1, 1, 2, 2, 9]
    : v
      ? [1, 2, 3, 1, 2, 3]
      : [1, 1, 1, 3, 3, 2, 2, 2]
  const k = v ? 1 : 2
  const limit = Math.floor(a.length / 3)
  const cnt = new Map()
  const frames = [
    frame(
      top ? '找出现最多的 ' + k + ' 个数' : '哪些数占比超过三分之一？',
      '先看每种数字出现几次。上排依次读入，下方的数字与次数按列对应。',
      [row('输入', a)],
      2,
    ),
  ]
  const table = (keys, hot, done) => [
    row('数字', keys, hot, done),
    row(
      '频次',
      keys.map((x) => cnt.get(x)),
      hot,
      done,
    ),
  ]
  a.forEach((x, i) => {
    const old = cnt.get(x) || 0
    cnt.set(x, old + 1)
    const keys = [...cnt.keys()]
    frames.push(
      frame(
        '登记数字 ' + x,
        '数字 ' +
          x +
          ' 的次数从 ' +
          old +
          ' 升到 ' +
          (old + 1) +
          '。' +
          (!old ? '第一次出现，新增一列。' : '它已经有一列，直接更新原计数。'),
        [row('输入', a, [i], seq(i)), ...table(keys, [keys.indexOf(x)], [])],
        4,
      ),
    )
  })
  const keys = [...cnt.keys()]
  const out = []
  if (top) {
    keys.sort((x, y) => cnt.get(y) - cnt.get(x))
    out.push(...keys.slice(0, k))
    frames.push(
      frame(
        '按频次给数字重新排队',
        '同时移动上下两行，确保每个数字仍跟着自己的次数。最左边 ' + k + ' 列的数字入选。',
        table(keys, seq(k), []),
        5,
      ),
    )
  } else {
    keys.forEach((x, i) => {
      const yes = cnt.get(x) > limit
      if (yes) out.push(x)
      frames.push(
        frame(
          yes ? '计数越过阈值' : '计数没有越线',
          '长度 ' +
            a.length +
            ' 整除 3 得 ' +
            limit +
            '。数字 ' +
            x +
            ' 出现 ' +
            cnt.get(x) +
            ' 次，' +
            (yes ? '保留。' : '未严格超过阈值，略过。'),
          [
            ...table(
              keys,
              [i],
              idx(keys, (y) => out.includes(y) && y !== x),
            ),
            row(
              '阈值',
              keys.map(() => limit),
              [i],
            ),
          ],
          yes ? 9 : 8,
        ),
      )
    })
  }
  frames.push(
    frame(
      '返回 ' + list(out),
      top
        ? '取排名靠前的数字，计数只用于排序。'
        : out.length
          ? '只留下越过阈值的数字，返回顺序不限。'
          : '没有一种数字严格超过阈值，返回空列表。',
      [
        ...table(
          keys,
          [],
          idx(keys, (x) => out.includes(x)),
        ),
        result(out),
      ],
      top ? 6 : 10,
    ),
  )
  return top
    ? lesson(
        frames,
        '把每个不同的数当作字典的键，出现次数作为值。按值从高到低排列键，前 k 个自然是出现最频繁的数字。题目保证第 k 名和下一名没有并列。',
        'n 个数，u 个不同值，哈希计数和排序平均耗时 O(n + u log u)，空间 O(u)。',
        '直接对字典排序默认比较键的大小。把排序依据写成 cnt[x]，再按降序取前 k 个键。',
        '9 虽然数值最大，却只出现 1 次。1 出现 3 次，2 出现 2 次，所以前两名为 1 和 2。',
      )
    : lesson(
        frames,
        '需要超过固定比例时，先把比例转为次数阈值。对每种数字独立计数，次数严格大于 n 整除 3 才入选。三个数字若都超过三分之一，总次数会超过 n，因此答案最多两个。',
        'n 个数，u 个不同值，平均时间 O(n)，空间 O(u)。',
        '严格大于不能写成大于等于。若 n 是 3 的倍数，恰好占三分之一也要排除。',
        '不能。8 整除 3 得 2，次数必须严格大于 2，至少出现 3 次。',
      )
}

function rising(v, contrast) {
  const a = contrast ? (v ? [7, 7, 7] : [1, 2, 3, 0]) : v ? [3, 1, 2, 6, 4] : [2, 5, 3, 7]
  const dp = a.map(() => 1),
    paths = a.map((_, i) => [i])
  const frames = [
    frame(
      '每个数先单独成段',
      '每格表示必须以这里的数结尾时，最长能有几项。单独选一个数，长度就已经是 1。',
      [row('数值', a), row('末尾长度', dp)],
      4,
    ),
  ]
  for (let i = 1; i < a.length; ++i) {
    for (let j = 0; j < i; ++j) {
      const ok = a[j] < a[i]
      const old = dp[i]
      const candidate = dp[j] + 1
      if (ok && candidate > old) {
        dp[i] = candidate
        paths[i] = [...paths[j], i]
      }
      const title = ok
        ? candidate > old
          ? '接上更长的前缀'
          : '保留现有长度'
        : a[j] === a[i]
          ? '相等，不能相接'
          : '下降，划去连线'
      const why = ok
        ? a[j] +
          ' < ' +
          a[i] +
          '，可由下标 ' +
          j +
          ' 接到 ' +
          i +
          '。候选长度 ' +
          dp[j] +
          ' + 1 = ' +
          candidate +
          '，与原来的 ' +
          old +
          ' 取较大者。'
        : a[j] + ' ≥ ' + a[i] + '，无法严格递增。跳过它，当前长度仍是 ' + dp[i] + '。'
      frames.push(
        frame(
          title,
          why,
          [
            row('数值', a, [j, i], [], { [j]: '前驱', [i]: '结尾' }),
            row('末尾长度', dp, [i], seq(i)),
            row(
              '当前序列',
              paths[i].map((k) => a[k]),
            ),
          ],
          ok ? 8 : 7,
        ),
      )
    }
  }
  const best = Math.max(...dp),
    end = dp.indexOf(best)
  frames.push(
    frame(
      '最长长度为 ' + best,
      '整行最大值出现在下标 ' +
        end +
        '，一条可行序列为 ' +
        list(paths[end].map((i) => a[i])) +
        '。' +
        (dp.at(-1) < best ? '只取最后一格会错过它。' : '最终返回长度即可。'),
      [row('数值', a, [], paths[end]), row('末尾长度', dp, [end]), result([best])],
      9,
    ),
  )
  return lesson(
    frames,
    contrast
      ? '把终点固定在 i，再找所有更靠左、值更小的前驱。候选长度为对应前驱的最优长度加一。每个终点都可能产生全局最优，所以最后要比较整行。'
      : '递增子序列可以跳过数字，但不能改变先后顺序。固定终点 i 后，倒数第二项一定在左边且比它小。依次尝试每个合法前驱，最长的那条接上当前值就是本格最优解。',
    'n 个数，共比较 n(n−1)/2 对，时间 O(n²)，长度表占 O(n) 空间。',
    contrast
      ? '空列表先返回 0，避免对空表求最大值。相同数不能延长严格递增序列，最后一个数也未必是最佳终点。'
      : '从较短的合法前驱也能连过来，直接覆盖可能把长度变小。每次都和已有 dp[i] 比较，保留更大值。',
    contrast
      ? '最后的 0 左侧没有更小的数，末格长度为 1。全局最优是 [1,2,3]，长度为 3。'
      : '只能保留 2 → 3。5 比 3 大，不能接入。跳过 5 仍保持了 2 和 3 的原有顺序。',
  )
}

function uniqueDigits(v = 0) {
  const n = v ? 2 : 3
  const digits = seq(10),
    example = [4, 7, 2],
    counts = [10]
  let prod = 9,
    total = 10
  const frames = [
    frame(
      '先数 0 到 9',
      '上界为 ' + 10 ** n + '，不含上界。先把一位数全部计入，共 10 个，包含 0。',
      [result(digits, '一位数'), row('累计', [total])],
      4,
    ),
    frame(
      '多位数的第一位',
      '开头放 0 会与短一位的数重复。先从 1 到 9 中选一张卡，以选到 4 为例。',
      [row('数字卡', digits, [4], [], { 0: '禁用', 4: '首位' }), row('可选数', [9])],
      5,
    ),
  ]
  for (let d = 2; d <= n; d++) {
    const avail = 11 - d
    const used = example.slice(0, d - 1)
    const before = prod
    prod *= avail
    counts.push(prod)
    total += prod
    frames.push(
      frame(
        '扩展成 ' + d + ' 位数',
        '前面已用 ' +
          used.join('、') +
          '，剩下 ' +
          avail +
          ' 种选择，0 也能用。每个合法前缀都一样多，本层新增 ' +
          before +
          ' × ' +
          avail +
          ' = ' +
          prod +
          '。',
        [
          row(
            '数字卡',
            digits,
            idx(digits, (x) => !used.includes(x)),
            used,
          ),
          row('示例前缀', [...used, '?']),
          row(
            '分层计数',
            counts,
            [d - 1],
            seq(d - 1),
            Object.fromEntries(counts.map((_, i) => [i, i + 1 + '位'])),
          ),
        ],
        10,
      ),
    )
  }
  frames.push(
    frame(
      '合计 ' + total + ' 个数',
      counts.join(' + ') + ' = ' + total + '。不同位数的数互不重叠，可以直接相加。',
      [row('分层计数', counts), result([total])],
      13,
    ),
  )
  return lesson(
    frames,
    '按位数分组后，同一长度的每个前缀都占用了相同张数的数字卡。首位有 9 种选法，第二位放开 0 但少了一张已用卡，仍有 9 种，随后依次减少。超过 10 位不可能全都不同。',
    '最多处理 n 位与 10 位中较小者，时间 O(min(n, 10))，额外空间 O(1)。',
    '不要让多位数以 0 开头，也别丢掉数字 0 本身。n 为 0 时，范围内只有 0，答案为 1。',
    '还剩 8 种。0 可以放在个位，只有 4 和 7 两张卡已被占用。',
  )
}

function paths(v = 0) {
  const m = v ? 2 : 3,
    n = v ? 3 : 4
  const a = seq(m).map((_, i) => (i ? [1, ...blank(n - 1)] : Array(n).fill(1)))
  const dp = [...a[0]]
  const frames = [
    frame(
      '边缘各有一条路',
      '从左上角出发，只能向右或向下。第一行只能一直向右，第一列只能一直向下。下方一维数组先存第一行。',
      [...grid(a), row('滚动行', dp)],
      2,
    ),
  ]
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      const up = dp[c],
        left = dp[c - 1]
      frames.push(
        frame(
          '读取上方和左方',
          '滚动行下标 ' + c + ' 尚未覆盖，存着上方的 ' + up + '。左侧已更新，存着本行的 ' + left + '。',
          [
            ...grid(a, [
              [r - 1, c],
              [r, c - 1],
            ]),
            row('滚动行', dp, [c - 1, c], [], { [c - 1]: '左', [c]: '上' }),
          ],
          5,
        ),
      )
      dp[c] += left
      a[r][c] = dp[c]
      frames.push(
        frame(
          '合并到格 (' + r + ',' + c + ')',
          '最后一步向下有 ' + up + ' 种，向右有 ' + left + ' 种。两组路线不会重叠，合计 ' + dp[c] + ' 种。',
          [
            ...grid(
              a,
              [[r, c]],
              [
                [r - 1, c],
                [r, c - 1],
              ],
            ),
            row('滚动行', dp, [c], seq(c)),
          ],
          5,
        ),
      )
    }
  }
  frames.push(
    frame(
      '一共 ' + dp.at(-1) + ' 条路径',
      '最右下角已经算完，读取滚动行的最后一项。',
      [...grid(a, [], [[m - 1, n - 1]]), result([dp.at(-1)])],
      6,
    ),
  )
  return lesson(
    frames,
    '每条路径到达终点前必在上方或左方，两类由最后一步唯一确定。把两个来源的路径数相加即可。按行从左向右计算，上一行的数据用过后就能被本行覆盖。',
    'm 行 n 列，时间 O(mn)，额外空间 O(n)。网格仅帮助观察历史值。',
    '若从右向左更新，左边仍是上一行的数据。按从左到右的顺序更新，保留首列的 1。',
    '从上方来 4 条，从左方来 6 条。最后一步的方向不同，两组可直接相加得到 10。',
  )
}

function nextGreater(v = 0) {
  const nums = v ? [1, 3, 4, 2] : [5, 3, 1, 4]
  const query = v ? [4, 1, 2] : [3, 5, 1]
  const nxt = blank(nums.length),
    stack = []
  const rows = (i, popped = []) => [
    row('原序列', nums, [i], popped, { [i]: '新数' }),
    row(
      '下个更大',
      nxt,
      popped,
      idx(nxt, (x, j) => x !== '·' && !popped.includes(j)),
    ),
    row('递减栈', stack, [], [], stack.length ? { [stack.length - 1]: '顶' } : {}),
  ]
  const frames = [
    frame(
      '每个数都在等右边第一个更大值',
      '先扫完整个原序列，把尚未找到答案的数放进栈，最后按查询顺序取结果。',
      [row('原序列', nums), row('查询', query)],
      3,
    ),
  ]
  nums.forEach((x, i) => {
    while (stack.length && stack.at(-1) < x) {
      const prev = stack.pop()
      const pos = nums.indexOf(prev)
      nxt[pos] = x
      frames.push(
        frame(
          '弹出 ' + prev + '，登记 ' + x,
          prev +
            ' 先前一直留在栈中，说明中途没遇见更大值。现在遇到 ' +
            x +
            '，它的答案就确定了。继续检查新栈顶。',
          rows(i, [pos]),
          6,
        ),
      )
    }
    const why = stack.length ? '栈顶 ' + stack.at(-1) + ' 比 ' + x + ' 大，更深处的数也都更大。' : '栈已空。'
    stack.push(x)
    frames.push(frame('把 ' + x + ' 放到栈顶', why + '让 ' + x + ' 入栈等待自己的答案。', rows(i), 7))
  })
  const out = query.map((x) => (nxt[nums.indexOf(x)] === '·' ? -1 : nxt[nums.indexOf(x)]))
  frames.push(
    frame(
      '按查询顺序返回 ' + list(out),
      '留在栈中的 ' + stack.join('、') + ' 都没等到更大的数，查不到时填 −1。',
      [
        row('原序列', nums),
        row(
          '下个更大',
          nxt.map((x) => (x === '·' ? -1 : x)),
        ),
        row('查询', query),
        result(out),
      ],
      8,
    ),
  )
  return lesson(
    frames,
    '一个新数可能同时解决多个旧数。把未找到答案的数从栈底到栈顶按递减顺序排好，当前数大于栈顶就弹出并登记。第一个无法弹出的数比当前数大，下面所有数也一样，可以停下。',
    '原序列 n 项，查询 m 项，平均时间 O(n+m)，额外空间 O(n)。每个数最多入栈、出栈各一次。',
    '只弹一次会漏掉更深处的元素。连续弹出所有更小值，再把当前数压栈。只有题中元素不重复时才可直接以数值为键。',
    '1 先出栈，3 随后出栈，它们的答案都是 4。5 继续等待，4 再入栈。',
  )
}

function closest(v = 0) {
  const raw = v ? [6, 0, 2, 4, -1] : [-1, 2, 1, -4]
  const a = [...raw].sort((x, y) => x - y)
  const goal = v ? 7 : 1
  let best = a[0] + a[1] + a[2],
    exact = false
  const frames = [
    frame(
      '先给答案一个真实起点',
      '目标为 ' + goal + '。先将数组排序，用前三个数的和 ' + best + ' 作为当前最佳答案。',
      [row('原数组', raw), row('升序', a, [0, 1, 2]), row('目标', [goal])],
      4,
    ),
  ]
  outer: for (let i = 0; i < a.length - 2; ++i) {
    let l = i + 1,
      r = a.length - 1
    while (l < r) {
      const cur = a[i] + a[l] + a[r]
      const gap = Math.abs(cur - goal)
      const improved = gap < Math.abs(best - goal)
      if (improved) best = cur
      frames.push(
        frame(
          improved ? '更新最近的和' : '保留原来的和',
          list([a[i], a[l], a[r]]) +
            ' 的和为 ' +
            cur +
            '，与目标 ' +
            goal +
            ' 相差 ' +
            gap +
            '。' +
            (cur === goal
              ? '已经精确命中。'
              : cur < goal
                ? '和偏小，左指针向右移。'
                : '和偏大，右指针向左移。'),
          [
            row('升序', a, [i, l, r], seq(i), { [i]: '定', [l]: 'L', [r]: 'R' }),
            row('试算', [cur, goal, gap], [], [], { 0: '和', 1: '目标', 2: '差距' }),
            row('最优', [best, Math.abs(best - goal)], [], [], { 0: '和', 1: '差距' }),
          ],
          improved ? 11 : cur < goal ? 15 : cur > goal ? 17 : 13,
        ),
      )
      if (cur === goal) {
        exact = true
        break outer
      }
      if (cur < goal) l++
      else r--
    }
  }
  frames.push(
    frame(
      '返回最接近的和 ' + best,
      exact
        ? '差距为零，可以提前结束。'
        : '各个首数都试过，最小差距是 ' + Math.abs(best - goal) + '，题目要返回对应的和。',
      [row('目标', [goal]), result([best])],
      exact ? 13 : 18,
    ),
  )
  return lesson(
    frames,
    '固定首数，在有序后缀里从两端开始。和偏小时，即使把右端放到最大也偏小，继续缩右端只会更远，可以放弃当前左端。和偏大时对称处理。每次移动前都记下更接近目标的和。',
    'n 个数，排序后对每个首数线性扫描，时间 O(n²)，排序副本占 O(n) 空间。',
    '比较优劣时用绝对差，决定移动方向时要看和偏大还是偏小。用真正的三数和初始化，避免返回一个凑不出的数。',
    '移动左指针，从 −1 移到 1。此时和偏小，把右端的 2 换成更小的数只会离目标更远。',
  )
}

function zigzag(v = 0) {
  const n = v ? 4 : 3
  const a = seq(n).map((i) => seq(n, n * i + 1))
  const seen = [],
    out = []
  const output = () => [row('已读', out.slice(0, 8)), ...(out.length > 8 ? [row('续', out.slice(8))] : [])]
  const frames = [
    frame(
      '先找一条对角线',
      '左上角下标为 (0,0)。沿斜线走，每次一维加一、另一维减一，行列下标之和 s 不变。',
      grid(a, [[0, 0]]),
      4,
    ),
  ]
  for (let s = 0; s < 2 * n - 1; s++) {
    const down = s % 2 === 1
    const high = Math.min(s, n - 1)
    const points = span(s - high, high).map((r) => [r, s - r])
    if (!down) points.reverse()
    const segment = points.map(([r, c]) => a[r][c])
    out.push(...segment)
    frames.push(
      frame(
        's = ' + s + (down ? '，往左下读 ↙' : '，往右上读 ↗'),
        '从 (' +
          points[0].join(',') +
          ') 出发，按顺序读出 ' +
          segment.join(' → ') +
          '。' +
          (s < 2 * n - 2 ? '下一条斜线换方向。' : '已到达右下角。'),
        [...grid(a, points, seen), ...output()],
        down ? 9 : 16,
      ),
    )
    seen.push(...points)
  }
  frames.push(
    frame(
      '共读出 ' + out.length + ' 个数',
      '每格只属于一条斜线，读完全部 ' + (2 * n - 1) + ' 条后得到 ' + list(out) + '。',
      output(),
      19,
    ),
  )
  return lesson(
    frames,
    '按行列下标之和 s 给每格分组，所有组从 0 到 2n−2。偶数和从允许的最大行号出发，奇数和从允许的最大列号出发。到达边界便切换到下一组，方向交替。',
    '边长 n，时间 O(n²)，额外空间 O(1)，输出列表占 O(n²)。',
    '题面斜线编号从 1 开始，代码的下标和从 0 开始。s 为偶数对应奇数编号。过中线后用 n−1 限制起始行或列。',
    '从 (2,0) 出发，接着访问 (1,1) 和 (0,2)。三格的行列下标之和始终是 2。',
  )
}

function spiral(v, fill) {
  const m = fill ? (v ? 3 : 4) : v ? 2 : 3
  const n = fill ? m : v ? 4 : 3
  const a = seq(m).map((i) => (fill ? blank(n) : seq(n, i * n + 1)))
  const seen = [],
    out = []
  let t = 0,
    b = m - 1,
    l = 0,
    r = n - 1
  const bounds = () => row('边界', [t, b, l, r], [], [], { 0: '上', 1: '下', 2: '左', 3: '右' })
  const frames = [
    frame(
      fill ? '从左上角写入 1' : '从左上角开始读',
      '四条边界圈住未处理区域。先沿上边向右走，每走完一条边就使它向内缩一格。',
      [...grid(a), bounds()],
      fill ? 5 : 6,
    ),
  ]
  function edge(points, title, reason, line) {
    if (!points.length) return
    const strip = []
    points.forEach(([i, j]) => {
      if (fill) a[i][j] = out.length + 1
      strip.push(a[i][j])
      out.push(a[i][j])
    })
    frames.push(
      frame(
        title,
        (fill ? '写入 ' : '读出 ') +
          strip.join(' → ') +
          '。' +
          reason +
          (t > b || l > r ? '边界已交错，没有剩余格子。' : ''),
        [
          ...grid(a, points, seen),
          bounds(),
          fill ? row('本段', strip) : row('已读', out, span(out.length - strip.length, out.length - 1)),
        ],
        line,
      ),
    )
    seen.push(...points)
  }
  while (t <= b && l <= r) {
    const top = t++
    edge(
      span(l, r).map((j) => [top, j]),
      '向右 → 处理上边',
      '上边界下移，右上角不会重复。',
      fill ? 8 : 9,
    )
    const right = r--
    edge(
      span(t, b).map((i) => [i, right]),
      '向下 ↓ 处理右边',
      '右边界左移，右下角已经处理。',
      12,
    )
    if (t <= b) {
      const bot = b--
      edge(
        span(l, r)
          .reverse()
          .map((j) => [bot, j]),
        '向左 ← 处理下边',
        '下边界上移，左下角已经处理。',
        fill ? 17 : 16,
      )
    }
    if (l <= r) {
      const left = l++
      edge(
        span(t, b)
          .reverse()
          .map((i) => [i, left]),
        '向上 ↑ 处理左边',
        '左边界右移。接下来重新检查能否进入内圈。',
        fill ? 22 : 20,
      )
    }
  }
  frames.push(
    frame(
      fill ? '填满 ' + out.length + ' 个格子' : '顺时针读完矩阵',
      fill
        ? '最后一个数是 ' + n * n + '，结果按行读作 ' + a.map(list).join('，') + '。'
        : '最终结果为 ' + list(out) + '。每个位置只读一次。',
      fill ? grid(a, [], seen) : [result(out)],
      fill ? 25 : 22,
    ),
  )
  return fill
    ? lesson(
        frames,
        '数字顺序已经给定，只需确定下一格。四条边界围成尚未填过的矩形。每写完一条边就删去它，按上、右、下、左循环，下一轮自然进入内圈。',
        '边长 n，时间 O(n²)，输出矩阵占 O(n²)，其余空间 O(1)。',
        '新增一行时要创建独立列表，避免所有行共用一块数据。写完一格才给计数器加一，写完一边才移动边界。',
        '外圈有 4 + 3 + 3 + 2 = 12 格，下一笔写 13，位置在内圈左上角，即零起点的 (1,1)。',
      )
    : lesson(
        frames,
        '已读完的外圈不会再参与后续读取。用上、下、左、右四个下标围住剩余区域，按顺时针顺序消去四条边，直到行或列范围消失。',
        'm 行 n 列，时间 O(mn)，额外空间 O(1)，输出列表占 O(mn)。',
        '处理下边和左边前再次检查边界。最后只剩一行或一列时，两条相对的边会重合，直接沿反方向读就会重复。',
        '不用。读完唯一一行，上边界已超过下边界，反向走会重复读取同一行。',
      )
}

function nice(v = 0) {
  const a = v ? [1, 1, 2, 1, 1] : [2, 1, 2, 1],
    k = v ? 3 : 2
  const pref = [0],
    counts = new Map([[0, 1]])
  const added = [],
    starts = new Map([[0, [0]]])
  let ans = 0
  const table = () => [row('奇数个数', [...counts.keys()]), row('出现次数', [...counts.values()])]
  const frames = [
    frame(
      '寻找恰好 ' + k + ' 个奇数',
      '每个奇数贡献 1，偶数贡献 0。在数组开头放一个空前缀，奇数个数为 0，出现次数为 1。',
      [row('数字', ['空', ...a]), row('前缀', pref), ...table()],
      2,
    ),
  ]
  a.forEach((x, i) => {
    const odd = pref.at(-1) + (x & 1)
    pref.push(odd)
    const need = odd - k,
      hits = starts.get(need) || []
    const gain = counts.get(need) || 0
    ans += gain
    added.push(gain)
    const marks = Object.fromEntries(hits.map((j) => [j, '起']))
    marks[i + 1] = '终'
    frames.push(
      frame(
        '查找前缀值 ' + need,
        '当前累计 ' +
          odd +
          ' 个奇数，向前查找 ' +
          odd +
          ' − ' +
          k +
          ' = ' +
          need +
          '。' +
          (gain ? '匹配前缀的长度为 ' + hits.join('、') + '，可从对应下标开始。' : '还没有匹配的旧前缀。') +
          '新增 ' +
          gain +
          ' 段。',
        [row('数字', ['空', ...a], [i + 1]), row('前缀', pref, [i + 1], hits, marks), ...table()],
        7,
      ),
    )
    counts.set(odd, (counts.get(odd) || 0) + 1)
    starts.set(odd, [...(starts.get(odd) || []), i + 1])
    frames.push(
      frame(
        '登记当前前缀',
        '把前缀值 ' +
          odd +
          ' 的次数更新为 ' +
          counts.get(odd) +
          '。之后的终点也能用它，当前累计 ' +
          ans +
          ' 个子数组。',
        [row('前缀', pref, [i + 1]), ...table(), row('累计', [ans])],
        8,
      ),
    )
  })
  frames.push(
    frame(
      '共有 ' + ans + ' 个子数组',
      '依次统计以每个位置结尾的合法子数组，' + added.join(' + ') + ' = ' + ans + '。',
      [row('数字', a), row('新增', added), result([ans])],
      9,
    ),
  )
  return lesson(
    frames,
    '把每个数换成它对奇数个数的贡献。两个前缀的差正好是中间那段的奇数个数。固定右端后，左端前面的前缀必须等于当前值减 k。相同前缀可能出现多次，每次都对应一个不同起点。',
    'n 个数，哈希表平均时间 O(n)，最坏占用 O(n) 空间。',
    '起初要登记一个值为 0 的空前缀，否则从下标 0 开始的合法子数组会漏掉。频次表要存次数，不能只记出现与否。',
    '有两个起点，下标 0 和 1。空前缀和只包含第一个 2 的前缀都含零个奇数，分别得到 [2,1,2,1] 和 [1,2,1]。',
  )
}

function insert(v = 0) {
  const s = v ? '-73' : '73',
    digit = '6'
  const neg = s[0] === '-'
  let i = neg ? 1 : 0
  const frames = [
    frame(
      '把 6 插进 ' + s,
      neg
        ? '负号固定。绝对值越小，原数越大，所以优先压低靠前的数字。'
        : '位数固定后，越靠前的数字越重要。尽量使第一次不同的位置更大。',
      [row('原数', s), row('待插入', [digit])],
      3,
    ),
  ]
  while (i < s.length) {
    const pass = neg ? s[i] <= digit : s[i] >= digit
    const trial = s.slice(0, i) + digit + s.slice(i)
    frames.push(
      frame(
        pass ? '保留原来的 ' + s[i] : '就在这里插入',
        '试放在 ' +
          s[i] +
          ' 前会得到 ' +
          trial +
          '。' +
          (pass ? '这一位保留原数字更有利，继续向右找。' : '当前位改放 6 更有利，后面的低位无法抵消这个优势。'),
        [row('原数', s, [i], seq(i), { [i]: '比较' }), row('试放', trial, [i], [], { [i]: '新' })],
        neg ? 5 : 9,
      ),
    )
    if (!pass) break
    ++i
  }
  const out = s.slice(0, i) + digit + s.slice(i)
  frames.push(
    frame(
      '最大值为 ' + out,
      '在下标 ' + i + ' 前插入 6，原有的各位仍按原顺序排列。',
      [row('原数', s), row('答案', out, [i], [], { [i]: '插入' })],
      neg ? 7 : 11,
    ),
  )
  return lesson(
    frames,
    '插入后所有候选数位数相同，第一处不同就能分出大小。正数从左找第一个小于 x 的数字，负数从左找第一个大于 x 的数字。在它前面插入，若找不到则放到末尾。',
    '原数字串长 n，时间 O(n)，切片和拼接占 O(n) 空间。',
    '负数要从负号后开始，并反转比较方向。数字相同时可以越过它，让后面的数字决定插入点。',
    '73 在 7 和 3 之间插入，得到 763。−73 在负号之后、7 之前插入，得到 −673，比 −763 大。',
  )
}

function ugly(v = 0) {
  const n = v ? 7 : 10
  const a = [1],
    p = [0, 0, 0],
    factors = [2, 3, 5]
  const frames = [
    frame(
      '从第一个丑数 1 出发',
      '要找第 ' + n + ' 个丑数。将已知丑数分别乘 2、3、5，得到三个递增序列，指针各自指向最小的未使用项。',
      [row('已知', [1]), row('乘数', factors), row('取值下标', p)],
      3,
    ),
  ]
  while (a.length < n) {
    const roots = p.map((i) => a[i])
    const candidates = factors.map((x, i) => roots[i] * x)
    const next = Math.min(...candidates),
      matched = idx(candidates, (x) => x === next)
    const to = p.map((j, i) => j + Number(matched.includes(i)))
    a.push(next)
    frames.push(
      frame(
        '写入第 ' + a.length + ' 项 ' + next,
        matched.map((i) => roots[i] + ' × ' + factors[i]).join(' 和 ') +
          ' 得到本轮最小值 ' +
          next +
          '。' +
          (matched.length > 1
            ? '同一个值只写一次，命中的指针全部前进。'
            : '对应指针前进，另外两列留到下一轮。'),
        [
          row('已知', a, [a.length - 1], seq(a.length - 1)),
          row('乘数', factors, matched),
          row('乘之前', roots, matched),
          row('候选', candidates, matched),
          row(
            '下标',
            p.map((x, i) => x + '→' + to[i]),
            matched,
          ),
        ],
        9,
      ),
    )
    p.splice(0, p.length, ...to)
  }
  frames.push(
    frame(
      '第 ' + n + ' 个丑数为 ' + a.at(-1),
      '每次只输出比上一个数大的最小候选，最终得到 ' + list(a) + '。',
      [row('丑数', a, [n - 1], seq(n - 1)), result([a.at(-1)])],
      16,
    ),
  )
  return lesson(
    frames,
    '每个大于 1 的丑数都能除去一个 2、3 或 5，剩余部分还是更小的丑数。于是所有新数都来自三列已知数的倍数。合并这三个有序序列，每轮取最小的未使用项，就不会漏数。',
    '第 n 项，按常数时间乘法计，时间 O(n)，保存已生成序列占 O(n) 空间。',
    '遇到并列最小值时要用三个独立的 if。若用 elif，某一列会留下刚输出的值，导致重复。',
    '另一列仍指向 6，下一轮会再次选中 6。两个指针都要前进，下一个新数才是 8。',
  )
}

function compress(v = 0) {
  const s = v ? 'aabb' : 'aaabbbaaaa'
  let first = 0
  const groups = []
  const frames = [
    frame(
      '从第一个字符开始计数',
      '先把开头的 ' + s[0] + ' 记作一次。接着比较相邻字符，只有连续出现的相同字符才属于同一段。',
      [row('原串', s, [0]), row('段长度', [1])],
      5,
    ),
  ]
  for (let i = 1; i < s.length; i++) {
    const same = s[i] === s[i - 1]
    const old = first
    if (!same) {
      groups.push(s[first] + (i - first))
      first = i
    }
    frames.push(
      frame(
        same ? '仍是 ' + s[i] + '，计数加一' : '写出 ' + groups.at(-1) + '，开启新段',
        same
          ? '相邻字符相同，当前段的长度从 ' + (i - old) + ' 增加到 ' + (i - old + 1) + '。'
          : '读到 ' + s[i] + '，上一段到此结束。新段已经有一个字符，计数回到 1。',
        [row('原串', s, span(first, i), seq(first)), row('段长度', [i - first + 1]), row('已写出', groups)],
        same ? 8 : 10,
      ),
    )
  }
  groups.push(s[first] + (s.length - first))
  const out = groups.join(''),
    shorter = out.length < s.length
  const final = shorter ? out : s
  frames.push(
    frame(
      '别落下最后一段',
      '末尾没有新字符来触发换段，主动写出 ' + groups.at(-1) + '。',
      [row('原串', s, span(first, s.length - 1), seq(first)), row('已写出', groups, [groups.length - 1])],
      12,
    ),
  )
  frames.push(
    frame(
      '返回 ' + final,
      '压缩串长 ' +
        out.length +
        '，原串长 ' +
        s.length +
        '。' +
        (shorter ? '压缩后严格变短，采用压缩串。' : '长度没有减少，保留原串。'),
      [row('原串', s), row('压缩串', out), result(final)],
      14,
    ),
  )
  return lesson(
    frames,
    '一段连续字符只需要记字符和次数。读到不同字符就知道上一段的准确长度，把它保存起来，最后一次拼接。是否采用压缩串取决于实际拼出的总长度。',
    '原串长 n，单次扫描和最终拼接共 O(n) 时间，暂存分段占 O(n) 空间。',
    '分开的同一字符要分段编码。留意最后一段没有后继字符，需要在循环结束后单独写出。空串直接返回。',
    '返回原串 aabb。a2b2 与原串长度同为 4，题目仅在压缩后更短时才替换。',
  )
}

function words(v = 0) {
  const n = v ? 327 : 120
  const h = Math.floor(n / 100),
    rem = n % 100,
    ones = rem % 10
  const head = v ? 'three' : 'one'
  const frames = [
    frame(
      '把 ' + n + ' 拆成两块',
      '先用 100 做整除和取余。百位系数 ' + h + ' 交给更小的一次调用，剩余 ' + rem + ' 稍后处理。',
      [row('输入', [n]), row('子问题', [h, rem], [0], [], { 0: '百位', 1: '余数' })],
      18,
    ),
    frame(
      '百位调用返回 ' + head,
      h + ' 小于 20，查表即可。回到上一层，在 ' + head + ' 后补上 hundred。',
      [row('调用栈', [n, h], [1]), row('已返回', [head, 'hundred'])],
      19,
    ),
    frame(
      '递归处理剩下的 ' + rem,
      rem + ' 已经小于 100。用 10 分解为 2 个十和 ' + ones + ' 个一，整十部分查 20 对应的单词。',
      [
        row('调用栈', [n, rem], [1]),
        row('分解', [20, ones], [], [], { 0: '整十', 1: '个位' }),
        row('整十', ['twenty']),
      ],
      14,
    ),
    frame(
      ones ? '递归读取个位' : '个位为零，结束这一层',
      ones
        ? '7 小于 20，直接查到 seven。向上一层返回 twenty seven。'
        : '20 可以直接读成 twenty。若继续调用 solve(0)，反而会多出一个 zero。',
      [row('调用栈', ones ? [n, rem, ones] : [n, rem]), row('返回', ones ? ['twenty', 'seven'] : ['twenty'])],
      ones ? 17 : 16,
    ),
  ]
  const out = [head, 'hundred', 'twenty', ...(ones ? ['seven'] : [])]
  frames.push(
    frame('合并各层返回值', '用一个空格连接各部分，得到 “' + out.join(' ') + '”。', [result(out)], 22),
  )
  return lesson(
    frames,
    '百位读法由一个小数的读法加 hundred 构成，余数再交给同一个函数。两位数拆出整十和个位，小于 20 时直接查表。每次递归都缩小数字，因此一定能回到查表这一步。',
    '输入限定为 0 到 999，最多三层调用，时间和额外空间均为 O(1)。',
    '单独输入 0 应读 zero。拆分后的零余数应直接跳过。拼接非空片段时才加空格，以免多出尾随空格。',
    '20 的个位为 0，整十单词 twenty 已完整表达它。120 因而读作 one hundred twenty。',
  )
}

function xorPair(v = 0) {
  const a = v ? [6, 2, 6, 4] : [1, 2, 1, 3, 2, 5]
  const binary = (x) => x.toString(2).padStart(3, '0')
  let xor = 0
  const frames = [
    frame(
      '成对出现的数会抵消',
      '相同的一位做异或得 0，不同得 1。先把全部数字异或，出现两次的数字就会消失。',
      [row('输入', a), row('累计值', binary(0))],
      2,
    ),
  ]
  const running = []
  for (const x of a) {
    xor ^= x
    running.push(binary(xor))
  }
  const mask = xor & -xor
  const bit = 2 - Math.log2(mask)
  frames.push(
    frame(
      '总异或值为 ' + binary(xor),
      '逐项异或的结果列在下方。最后保留下来的正好是两个单独数字的异或值。',
      [row('输入', a), row('逐次异或', running, [running.length - 1])],
      4,
    ),
  )
  frames.push(
    frame(
      '选出最右侧的 1',
      '总异或值与它的相反数做按位与，得到 ' + binary(mask) + '。这一位在两个单独数字中必然不同，正好用来分组。',
      [row('总异或', binary(xor), [bit]), row('分组掩码', binary(mask), [bit])],
      5,
    ),
  )
  const one = [],
    zero = []
  let x = 0,
    y = 0
  a.forEach((val, i) => {
    const selected = Boolean(val & mask)
    if (selected) {
      one.push(val)
      x ^= val
    } else {
      zero.push(val)
      y ^= val
    }
    frames.push(
      frame(
        val + ' 进入 ' + Number(selected) + ' 组',
        val +
          ' 写成二进制为 ' +
          binary(val) +
          '，高亮位是 ' +
          Number(selected) +
          '。对这一组继续异或，当前结果为 ' +
          (selected ? x : y) +
          '。',
        [
          row('输入', a, [i], seq(i)),
          row('当前位', binary(val), [bit]),
          row('1 组', one),
          row('0 组', zero),
          row('组内异或', [x, y], [selected ? 0 : 1], [], { 0: '1 组', 1: '0 组' }),
        ],
        selected ? 10 : 12,
      ),
    )
  })
  frames.push(
    frame(
      '两个单独数字为 ' + x + ' 和 ' + y,
      '成对相同的数会进入同一组并互相抵消，每组只留下一个单独数字。',
      [row('1 组', one), row('0 组', zero), result([x, y])],
      13,
    ),
  )
  return lesson(
    frames,
    '设两个单独数字为 a 和 b。所有数异或得到 a 与 b 的异或值，其中每个 1 都代表二者在那一位不同。任选这样一位分组，相同数必然同组，a 和 b 必然分开。组内再异或就能分别得到它们。',
    'n 个数，按固定位宽计，扫描两遍耗时 O(n)，额外空间 O(1)。',
    '用总异或值选出其中一位来分组，不能直接用总异或值做掩码。两个数可能各自在不同位置有 1，导致两次检测都为真。',
    '选从右往左第二位，掩码为二进制 010。3 是 011，该位为 1。5 是 101，该位为 0。',
  )
}

function rotate(v = 0) {
  const a = v
    ? [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ]
    : [
        [23, 17, 54, 66],
        [22, 77, 34, 79],
      ]
  const m = a.length,
    n = a[0].length,
    b = seq(n).map(() => blank(m))
  const before = [],
    after = []
  const frames = [
    frame(
      '把 ' + m + '×' + n + ' 变成 ' + n + '×' + m,
      '顺时针旋转后，原来最上面一行成为最右一列。先分配交换了行列数的新矩阵。',
      [...grid(a, [], [], '原'), ...grid(b, [], [], '新')],
      4,
    ),
  ]
  a.forEach((cells, r) =>
    cells.forEach((x, c) => {
      const dest = m - 1 - r
      b[c][dest] = x
      frames.push(
        frame(
          '移动 ' + x + ' 到 (' + c + ',' + dest + ')',
          '原坐标 (' +
            r +
            ',' +
            c +
            ') 的列号 ' +
            c +
            ' 成为新行号。新列号为 ' +
            m +
            ' − 1 − ' +
            r +
            ' = ' +
            dest +
            '。',
          [...grid(a, [[r, c]], before, '原'), ...grid(b, [[c, dest]], after, '新')],
          7,
        ),
      )
      before.push([r, c])
      after.push([c, dest])
    }),
  )
  frames.push(
    frame(
      '顺时针旋转完成',
      '逐行得到 ' + b.map(list).join('，') + '。原矩阵左上角的 ' + a[0][0] + ' 已到达新矩阵的右上角。',
      grid(b, [], after, '新'),
      8,
    ),
  )
  return lesson(
    frames,
    '先观察一整行旋转后的位置。第 0 行变成最右列，第 1 行变成倒数第二列，所以原行号 r 映射为 m−1−r。原来的列号 c 则从左到右依次变成新行号。',
    'm 行 n 列，时间 O(mn)，新矩阵占 O(mn)，其余空间 O(1)。',
    '新列号用原行数计算。只交换行列坐标得到转置，顺时针旋转还要反转原行号。在非方阵上最容易看出区别。',
    '落在 (3,1)。原列号 3 变成新行号，原行数为 2，新列号为 2−1−0 = 1。',
  )
}

function triples(v = 0) {
  const raw = v ? [-1, 0, 1, 2, -1, -4] : [0, 2, -2, 2, 0]
  const a = [...raw].sort((x, y) => x - y)
  const out = []
  const found = () => out.map((t, i) => result(t, '解 ' + (i + 1)))
  const frames = [
    frame(
      '排好序，固定第一个数',
      '先按从小到大排列。固定一项后，在右侧寻找两个数，让三数之和恰为 0。',
      [row('原数组', raw), row('升序', a)],
      2,
    ),
  ]
  for (let i = 0; i < a.length - 2; i++) {
    if (i && a[i] === a[i - 1]) {
      frames.push(
        frame(
          '略过重复的首数 ' + a[i],
          '上一个首数相同，而且它右侧的可选范围更大。再试一遍只会产生已经见过的解。',
          [row('升序', a, [i], [i - 1], { [i]: '跳过' }), ...found()],
          7,
        ),
      )
      continue
    }
    let l = i + 1,
      r = a.length - 1
    while (l < r) {
      const pick = [a[i], a[l], a[r]]
      const total = pick[0] + pick[1] + pick[2]
      if (!total) out.push(pick)
      frames.push(
        frame(
          total === 0 ? '记录 ' + list(pick) : total < 0 ? '和太小，左端右移' : '和太大，右端左移',
          '三数之和为 ' +
            total +
            '。' +
            (total === 0
              ? '先记入结果，再让左右指针各向内移动一格。'
              : total < 0
                ? '最右边已经最大，当前左端无法凑出 0。'
                : '最左边已经最小，当前右端无法凑出 0。'),
          [row('升序', a, [i, l, r], seq(i), { [i]: '定', [l]: 'L', [r]: 'R' }), row('当前', pick), ...found()],
          total === 0 ? 16 : total < 0 ? 12 : 14,
        ),
      )
      if (total < 0) l++
      else if (total > 0) r--
      else {
        l++
        r--
        while (l < r && a[l] === a[l - 1]) {
          frames.push(
            frame(
              '跳过重复的左值 ' + a[l],
              '左指针和刚用过的值相同。首数固定，第三个值也由前两个值唯一决定，所以这组只能重复。',
              [row('升序', a, [l], [l - 1], { [i]: '定', [l]: 'L', [r]: 'R' }), ...found()],
              20,
            ),
          )
          l++
        }
        while (l < r && a[r] === a[r + 1]) {
          frames.push(
            frame(
              '跳过重复的右值 ' + a[r],
              '首数与右值不变，左值也已确定。继续向内寻找不同的值。',
              [row('升序', a, [r], [r + 1], { [i]: '定', [l]: 'L', [r]: 'R' }), ...found()],
              22,
            ),
          )
          r--
        }
      }
    }
  }
  frames.push(
    frame(
      '找到 ' + out.length + ' 个不同三元组',
      '按字典序返回 ' + out.map(list).join('，') + '。首数和左端都按升序扫描，结果自然有序。',
      found(),
      23,
    ),
  )
  return lesson(
    frames,
    '排序后固定第一个数，剩下的是有序数组上的两数求和。每次根据和的符号排除一端。命中后，相同的首数与左值只能配出相同的右值，成段跳过重复值不会丢掉新答案。',
    'n 个数，时间 O(n²)，排序副本占 O(n) 空间，另有输出空间 O(解的数量)。',
    '可用相同的值，但必须来自不同下标。不要先用集合去重原数组，否则会删去 [−1,−1,2] 之类的合法答案。',
    '两端仍分别指向 0 和 2，会再次得到 [−2,0,2]。继续跳过和刚使用的数字相同的项，直到换值或指针相遇。',
  )
}

function jump(v = 0) {
  const a = v ? [2, 3, 1, 1, 4] : [3, 2, 1, 0, 4]
  let far = 0,
    pass = true
  const view = (i) => [
    row('下标', seq(a.length), [], seq(Math.min(far + 1, a.length)), { [Math.min(far, a.length - 1)]: '界' }),
    row('跳力', a, [i], [], { [i]: '当前' }),
    row('最远', [far]),
  ]
  const frames = [
    frame(
      '起初只能站在下标 0',
      '从左往右扫描。下标行标出已经可达的区域，只有在区域内的格子才可以用来起跳。',
      view(0),
      2,
    ),
  ]
  for (let i = 0; i < a.length; i++) {
    if (i > far) {
      frames.push(
        frame(
          '被卡在下标 ' + far,
          '眼前的下标 ' + i + ' 超出可达范围，之前所有起点都无法到这里，不能使用这里的跳力。',
          view(i),
          4,
        ),
      )
      pass = false
      break
    }
    const old = far
    far = Math.max(far, i + a[i])
    frames.push(
      frame(
        old < far ? '延伸最远位置到 ' + far : '保留最远位置 ' + far,
        '从下标 ' +
          i +
          ' 出发，最远到 ' +
          i +
          ' + ' +
          a[i] +
          ' = ' +
          (i + a[i]) +
          '。与旧边界 ' +
          old +
          ' 取较大值。' +
          (far >= a.length ? '终点已经在范围内。' : ''),
        view(i),
        6,
      ),
    )
  }
  frames.push(
    frame(
      pass ? '可以到达，返回 True' : '无法到达，返回 False',
      pass
        ? '例如依次经过下标 0、1、4，第一跳可以比允许的最大步数短。'
        : '最后下标为 ' + (a.length - 1) + '，之前最多走到 ' + far + '。',
      [row('下标', seq(a.length), [], seq(Math.min(far + 1, a.length))), result([pass ? 'True' : 'False'])],
      pass ? 7 : 5,
    ),
  )
  return lesson(
    frames,
    '每次可以跳 0 到给定上限内的任意步数，因此所有可达位置构成从 0 开始的连续区间。只需维护最右边界。若下一个下标已超过边界，后面没有可以起跳的落脚点。',
    'n 个位置，时间 O(n)，额外空间 O(1)。',
    '先确认当前位置可达，再用它延长边界。遇到 0 也不用立刻判失败，早先的位置可能早就能跳过它。',
    '前四格最远都只能到下标 3，最后的 4 在下标 4。到不了这个格子，就用不上它的跳力。',
  )
}

function goldbach(v = 0) {
  const n = v ? 20 : 10,
    pairs = []
  const divisor = (x) => {
    if (x % 2 === 0) return x === 2 ? 0 : 2
    for (let d = 3; d * d <= x; d += 2) if (x % d === 0) return d
    return 0
  }
  const frames = [
    frame(
      '向中点枚举',
      '目标和为 ' + n + '。先从最小素数 2 开始，左边每加 1，右边就减 1，直到两边相遇。',
      [
        row('左边', span(2, n / 2)),
        row(
          '右边',
          span(2, n / 2).map((x) => n - x),
        ),
      ],
      14,
    ),
  ]
  for (let a = 2; a <= n / 2; a++) {
    const b = n - a,
      x = divisor(a),
      y = x ? null : divisor(b)
    const ok = !x && !y
    if (ok) pairs.push([a, b])
    const reason = ok
      ? '两个数都通过了素数检查，保存这对。'
      : x
        ? a + ' 能被 ' + x + ' 整除，无需继续检查右边。'
        : b + ' 能被 ' + y + ' 整除，这对不符合条件。'
    frames.push(
      frame(
        '检查 ' + a + ' + ' + b,
        reason,
        [
          row('候选', [a, b], [0, 1]),
          row('试除', [x ? '÷' + x : '素数', x ? '略过' : y ? '÷' + y : '素数']),
          row(
            '已找到',
            pairs.map((p) => p.join('+')),
          ),
        ],
        ok ? 17 : 16,
      ),
    )
  }
  frames.push(
    frame(
      '找到 ' + pairs.length + ' 对素数',
      '按第一个数递增返回 ' + pairs.map((p) => '(' + p.join(', ') + ')').join('，') + '。',
      pairs.map((p, i) => result(p, '第' + (i + 1) + '对')),
      18,
    ),
  )
  return lesson(
    frames,
    '固定第一个数 a，第二个数只能是 n−a。为避免交换后重复，限制 a 不超过 n 的一半。检查素数时，若一个数可以分解，至少有一个因子不超过它的平方根。',
    '偶数 n，约 n/2 个候选对，每次试除最多 O(√n)，时间上界 O(n√n)，除答案外空间 O(1)。',
    '2 是唯一的偶素数。中点也要检查，两个素数允许相同，Python 的 range 终点要多加 1。',
    '5 已到中点。若 a 再增大，另一项就会小于 a，得到的每一对都能交换回已经检查过的范围。',
  )
}

function perfect(v = 0) {
  const n = v ? 36 : 6,
    found = []
  const frames = [
    frame(
      '先放好真因子 1',
      '逐个检查 2 到 ' + n + '。每个候选数都能被 1 整除，配对的数是它自身，不能加入。',
      [row('起始和', [1]), row('从这里试除', [2])],
      4,
    ),
  ]
  const summaries = []
  for (let x = 2; x <= n; ++x) {
    const factors = [1]
    let sum = 1
    const focus = x === n || x === 6 || x === 28 || x === 4
    for (let d = 2; d * d <= x; d++) {
      if (x % d !== 0) continue
      const q = x / d,
        start = factors.length
      factors.push(d)
      sum += d
      if (q !== d) {
        factors.push(q)
        sum += q
      }
      if (focus)
        frames.push(
          frame(
            '检查 ' + x + '，发现 ' + d + ' × ' + q,
            (q === d ? '因子重合，只加一次 ' + d + '。' : '因子成对加入，增加 ' + d + ' + ' + q + '。') +
              '目前总和是 ' +
              sum +
              '。',
            [
              row('真因子', factors, span(start, factors.length - 1), seq(start)),
              row('因子和', [sum]),
              row('候选', [x]),
            ],
            q === d ? 10 : 11,
          ),
        )
    }
    if (sum === x) found.push(x)
    summaries.push([x, sum])
    if (focus || summaries.length === 8) {
      const match = idx(summaries, ([a, b]) => a === b)
      frames.push(
        frame(
          sum === x ? x + ' 是完全数' : '核对到 ' + x,
          '每列将候选数与真因子之和对比。' +
            (sum === x
              ? factors.join(' + ') + ' = ' + x + '，把它加入结果。'
              : x + ' 的真因子和为 ' + sum + '，不相等，跳过。'),
          [
            row(
              '候选',
              summaries.map((a) => a[0]),
              [],
              match,
            ),
            row(
              '因子和',
              summaries.map((a) => a[1]),
              [],
              match,
            ),
            row('已找到', found),
          ],
          sum === x ? 14 : 13,
        ),
      )
      summaries.length = 0
    }
  }
  frames.push(
    frame('返回 ' + list(found), '已检查到上限 ' + n + '，满足条件的数按从小到大排列。', [result(found)], 15),
  )
  return lesson(
    frames,
    '一个真因子 d 出现时，i 除以 d 的商也是它的因子。只试到平方根，就能成对找出除 1 和自身以外的因子。最后用因子和与原数比较。',
    '上限 N，每个候选数最多试到 √N，时间 O(N√N)，除返回列表外的空间 O(1)。',
    '从 2 开始检查，和先放入 1，避免把自身算进去。完全平方数在平方根处的两个因子相同，只加一次。',
    '只贡献 6。因为 36 ÷ 6 还是 6，同一个真因子只计一次。',
  )
}

function flood(v = 0) {
  const a = v
    ? [
        [2, 0, 2],
        [2, 2, 0],
        [0, 2, 2],
      ]
    : [
        [1, 1, 1],
        [1, 1, 0],
        [1, 0, 1],
      ]
  const sr = 1,
    sc = 1,
    old = a[sr][sc],
    color = v ? 3 : 2,
    stack = [],
    painted = []
  const frames = [
    frame(
      '从 (1,1) 开始换色',
      '旧色为 ' + old + '，新色为 ' + color + '。先检查两色是否相同，再搜索上下左右连通的旧色像素。',
      grid(a, [[sr, sc]]),
      3,
    ),
  ]
  let showedBarrier = false
  const dfs = (r, c) => {
    if (r < 0 || c < 0 || r >= a.length || c >= a[0].length) return
    if (a[r][c] !== old) {
      if (!showedBarrier && a[r][c] !== color) {
        frames.push(
          frame(
            '异色像素挡住去路',
            '(' + r + ',' + c + ') 的颜色为 ' + a[r][c] + '，不属于起点的旧色区域，退回上一格再尝试其他方向。',
            [...grid(a, [[r, c]], painted), row('递归栈', stack)],
            8,
          ),
        )
        showedBarrier = true
      }
      return
    }
    stack.push(r + ',' + c)
    a[r][c] = color
    frames.push(
      frame(
        '染色 (' + r + ',' + c + ')',
        '访问后立即把 ' +
          old +
          ' 改成 ' +
          color +
          '，邻居再走回来时就能识别它已经处理过。接着依次向下、上、右、左探索。',
        [...grid(a, [[r, c]], painted), row('递归栈', stack, [stack.length - 1])],
        9,
      ),
    )
    painted.push([r, c])
    dfs(r + 1, c)
    dfs(r - 1, c)
    dfs(r, c + 1)
    dfs(r, c - 1)
    stack.pop()
    if (stack.length)
      frames.push(
        frame(
          '从 (' + r + ',' + c + ') 返回',
          '这个格子的四个方向都已检查完，回到 (' + stack.at(-1) + ') 继续剩余方向。',
          [...grid(a, [], painted), row('递归栈', stack, [stack.length - 1])],
          10,
        ),
      )
  }
  dfs(sr, sc)
  frames.push(
    frame(
      '共染色 ' + painted.length + ' 格',
      (v ? '右上角' : '右下角') +
        ' 的旧色像素仅对角相邻，不在连通区域中。结果为 ' +
        a.map(list).join('，') +
        '。',
      grid(a, [], painted),
      12,
    ),
  )
  return lesson(
    frames,
    '从一个格子出发，所有符合条件的邻居都可以成为新起点。先把当前格染色作为访问标记，再递归探索四个方向。越界、颜色不同或已经染过就返回，这样恰好覆盖相连的旧色区域。',
    'm 行 n 列，最坏时间 O(mn)，递归栈最深 O(mn)。大图可改用显式栈。',
    '若新旧颜色相同，换色无法标记访问过的格子，应在搜索前直接返回。仅共用角点的两个像素不算连通。',
    '一个格子进入另一个格子后，对方又能回到第一个格子。颜色始终没变，两个格子会来回递归直到超出深度限制。',
  )
}

function equalize(v = 0) {
  const origin = v ? [-1, 2, 0] : [1, 2, 3]
  const low = Math.min(...origin)
  const real = [...origin],
    relative = [...origin]
  const gaps = () => relative.map((x) => x - low)
  const total = gaps().reduce((a, b) => a + b, 0)
  const frames = [
    frame(
      '只看数字间的差距',
      '从每个数减去最低值 ' +
        low +
        '，得到各自多出来的部分。其余数加一后，再让所有数同时减一，相当于只给选中的数减一。',
      [row('原数组', origin), row('多出', gaps())],
      2,
    ),
  ]
  for (let step = 1; step <= total; step++) {
    const i = relative.indexOf(Math.max(...relative))
    relative[i]--
    real.forEach((_, j) => {
      if (j !== i) real[j]++
    })
    frames.push(
      frame(
        '第 ' + step + ' 步，选下标 ' + i,
        '上排保持选中项不动，其余项各加一。下排只把选中项减一。现在每列上下相差 ' +
          step +
          '，两排内部的相对差距仍一致。',
        [
          row('题中操作', real, [i], [], { [i]: '不动' }),
          row('等价操作', relative, [i], [], { [i]: '减一' }),
          row(
            '剩余差',
            gaps(),
            [],
            idx(gaps(), (x) => x === 0),
          ),
        ],
        2,
      ),
    )
  }
  frames.push(
    frame(
      '最少操作 ' + total + ' 次',
      '每步只能消掉一份高度差。原来相差 ' +
        origin.map((x) => x - low).join(' + ') +
        ' = ' +
        total +
        '，恰好在这些步后全部相等。',
      [row('题中结果', real), row('等价结果', relative), result([total])],
      2,
    ),
  )
  return lesson(
    frames,
    '所有数字一起平移不改变它们是否相等。把每轮的全体加一抵消后，题目等价于每次选一个数减一。只能下降，最高的共同目标就是原最小值。把每项与它的差相加，得到 sum(nums) − n × min(nums)。',
    'n 个数，求总和与最小值只需 O(n) 时间，额外空间 O(1)。逐步模拟仅用于解释。',
    '别在提交代码中真的一轮轮操作，差距很大时会很慢。只需一次计算所有差距之和。',
    '三个差距分别是 0、1、2，一共需要 3 步。真实操作得到 [4,4,4]，等价操作得到 [1,1,1]。',
  )
}

function colors(v = 0) {
  const a = v ? [2, 0, 2, 1, 1, 0] : [2, 1, 0]
  let lo = 0,
    mid = 0,
    hi = a.length - 1
  const view = () => {
    const markers = [
      [lo, 'L'],
      [mid, 'M'],
      [hi, 'R'],
    ].filter(([i]) => i >= 0 && i < a.length)
    const bands = a.map((_, i) => (i < lo ? '红' : i < mid ? '白' : i <= hi ? '待查' : '蓝'))
    return [
      row(
        '颜色',
        a,
        mid <= hi ? [mid] : [],
        idx(bands, (x) => x !== '待查'),
        pins(...markers),
      ),
      row(
        '分区',
        bands,
        [],
        idx(bands, (x) => x !== '待查'),
      ),
    ]
  }
  const frames = [
    frame(
      '从整段待查开始',
      '0 是红色，1 是白色，2 是蓝色。L 标出红区下一格，M 是当前检查位置，R 是待查区最右端。',
      view(),
      5,
    ),
  ]
  while (mid <= hi) {
    const x = a[mid]
    let title, text, line
    if (x === 2) {
      title = '蓝色送往右边'
      text = '交换下标 ' + mid + ' 和 ' + hi + '，右界左移。换回来的数还没有检查，所以 M 保持不动。'
      ;[a[mid], a[hi]] = [a[hi], a[mid]]
      hi--
      line = 14
    } else if (x === 0) {
      title = '红色归到左边'
      text =
        '交换下标 ' +
        lo +
        ' 和 ' +
        mid +
        '。' +
        (lo === mid ? '两个指针重合，无需改变数值。' : '从白区开头换回的数一定是 1。') +
        'L 和 M 一起前进。'
      ;[a[lo], a[mid]] = [a[mid], a[lo]]
      lo++
      mid++
      line = 9
    } else {
      title = '白色留在中间'
      text = '当前的 1 已经处在白区的下一格，无需交换。只把 M 向右推进。'
      mid++
      line = 11
    }
    frames.push(frame(title, text, view(), line))
  }
  frames.push(
    frame(
      '颜色排序完成',
      'M 已越过 R，待查区为空。原数组变成 ' + list(a) + '，依次是红、白、蓝。',
      [
        row(
          '分区',
          a.map((x) => ['红', '白', '蓝'][x]),
        ),
        result(a),
      ],
      15,
    ),
  )
  return lesson(
    frames,
    '把数组分成已确定的红色、白色、待检查、已确定的蓝色四段。每轮检查待查区最左端 M，把一个数归入确定区域，使待查区恰好缩短一格。待查区消失时，整个数组已经有序。',
    'n 个数，时间 O(n)，额外空间 O(1)。所有交换都在原列表中完成。',
    '蓝色与右边交换时别急着移动 M，换回的数仍待检查。循环条件包含相等，因为 M 和 R 重合时还有最后一格。',
    '交换后下标 0 上是从右端换来的 0，它还没被检查。即便眼前看起来已经有序，也要将它正式归入红区才能移动 M。',
  )
}

export default {
  301: rob,
  302: distances,
  303: binaryWords,
  304: prefixScore,
  305: shortWindow,
  306: hamming,
  307: (variant = 0) => frequency(variant, true),
  308: (variant = 0) => rising(variant, false),
  309: uniqueDigits,
  310: paths,
  311: nextGreater,
  312: closest,
  313: zigzag,
  314: (variant = 0) => frequency(variant, false),
  315: (variant = 0) => spiral(variant, false),
  316: nice,
  317: insert,
  318: ugly,
  319: compress,
  320: words,
  321: xorPair,
  322: rotate,
  323: triples,
  324: (variant = 0) => rising(variant, true),
  325: jump,
  326: goldbach,
  327: perfect,
  328: (variant = 0) => spiral(variant, true),
  329: flood,
  330: equalize,
  332: colors,
}
