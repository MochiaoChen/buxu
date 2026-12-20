// The stored frames are snapshots, including when the next step mutates a list in place.
const range = (n, from = 0) => Array.from({ length: n }, (_, i) => from + i)
const blanks = (n) => Array(n).fill('·')
const fmt = (a) => '[' + a.join(', ') + ']'
function row(label, values, hot = [], done = [], marks = {}) {
  const cells = Array.from(values)
  if (!cells.length) cells.push('∅')
  const inside = (i) => i >= 0 && i < values.length
  const focus = [...new Set(Array.isArray(hot) ? hot : [hot])].filter(inside)
  return {
    label,
    cells,
    hot: focus,
    done: done.filter((i) => inside(i) && !focus.includes(i)),
    marks: Object.fromEntries(Object.entries(marks).filter(([i]) => inside(+i))),
  }
}
const scan = (a, i, label = '输入') => row(label, a, i, range(i), { [i]: '读' })
const frame = (title, text, rows, line) => ({ title, text, rows, line })
const result = (value, text, rows, line) => frame('答案 ' + value, text, rows, line)
const lesson = (idea, cost, trap, answer, frames) => ({ idea, cost, trap, answer, frames })

export default {
  201(variant = 0) {
    const a = variant ? [3, 3] : [2, 5, 8, 4],
      target = variant ? 6 : 9
    const seen = new Map()
    const table = () => [row('已见值', [...seen.keys()]), row('对应下标', [...seen.values()])]
    const f = [
      frame(
        '把配对改成查找',
        `目标和为 ${target}。先看当前位置，再去左边已见过的数里找补数。`,
        [row('下标', range(a.length)), row('输入', a)],
        2,
      ),
    ]
    for (const [i, x] of a.entries()) {
      const need = target - x,
        j = seen.get(need)
      const focus = [scan(a, i), row('补数', [target, '−', x, '=', need], 4)]
      f.push(
        frame(
          `查找 ${need}`,
          j === undefined
            ? `还没有登记 ${need}，不能在这里凑成 ${target}。`
            : `表内找到 ${need}，它在下标 ${j}。`,
          [...focus, ...table()],
          5,
        ),
      )
      if (j !== undefined) {
        f.push(
          result(
            fmt([j, i]),
            `${a[j]} + ${x} = ${target}。返回两个不同的位置，即使数值相同也没有重复使用元素。`,
            [row('下标', range(a.length), [j, i]), row('配对', a, [j, i])],
            6,
          ),
        )
        break
      }
      seen.set(x, i)
      f.push(
        frame(
          '存下当前位置',
          `将 ${x} 对应到下标 ${i}，它从下一轮起才有资格参与配对。`,
          [scan(a, i), ...table()],
          7,
        ),
      )
    }
    return lesson(
      '固定右边的数 x，左边能与它配对的值只能是 target − x。把已经走过的值映射到下标，第二个数一出现就能找齐这一对。',
      'n 个数，哈希表平均时间 O(n)，额外空间 O(n)。',
      '先查再存，否则当目标恰为当前数的两倍时，同一个位置会被用两次。',
      '会选到 [0, 0]。应先让第一个 3 入表，读到第二个 3 时才返回 [0, 1]。',
      f,
    )
  },
  202(variant = 0) {
    const a = variant ? [0, 0, 0] : [0, 1, 0, 3],
      b = []
    const f = [
      frame(
        '先确定输出长度',
        `零只换位置，总长度仍为 ${a.length}。另开一行收集非零元素。`,
        [row('原列表', a), row('新列表', blanks(a.length))],
        2,
      ),
    ]
    a.forEach((x, i) => {
      if (x) b.push(x)
      f.push(
        frame(
          x ? '复制到下一格' : '跳过零',
          x ? `把 ${x} 接在已保留元素之后，顺序不变。` : '零不占用前面的位置，等筛选结束再统一补回。',
          [
            scan(a, i),
            row('新列表', b.concat(blanks(a.length - b.length)), x ? b.length - 1 : [], range(b.length)),
          ],
          2,
        ),
      )
    })
    const count = a.length - b.length,
      out = b.concat(Array(count).fill(0))
    f.push(
      result(
        fmt(out),
        `原长 ${a.length} 减去已保留的 ${b.length} 项，末尾补 ${count} 个零。`,
        [row('原列表', a), row('新列表', out, range(count, b.length), range(b.length))],
        4,
      ),
    )
    return lesson(
      '保持相对顺序意味着非零数按遇见的顺序进入新列表即可。原长减去非零数个数，正好是跳过的零的个数。',
      'n 为列表长度，时间 O(n)，新列表和补零临时列表占 O(n) 空间。',
      '用尾部元素直接覆盖零可能打乱顺序。每次只向新列表末尾追加。',
      '还差 2 个零。已保留 [1, 3]，原长 4 减去 2 得 2。',
      f,
    )
  },
  203(variant = 0) {
    const a = variant ? [2, 2, 2, 2] : [1, 1, 2, 2, 3]
    let k = 1
    const f = [
      frame(
        '第一项一定保留',
        '数组已排序。第一个数直接进入有效区，慢指针指向下一个可写的下标 1。',
        [row('原地', a, 1, [0], { 1: '写' })],
        4,
      ),
    ]
    for (let i = 1; i < a.length; i++) {
      const x = a[i],
        prev = a[i - 1],
        write = k
      f.push(
        frame(
          '比较相邻值',
          `${prev} ${prev === x ? '=' : '≠'} ${x}，${prev === x ? '仍在同一组，慢指针不动。' : '新的一组开始，保留这个数。'}`,
          [row('原地', a, [i - 1, i], range(k), { [i - 1]: '前', [i]: '读' }), row('待写下标', [k], 0)],
          6,
        ),
      )
      if (prev !== x) {
        a[k++] = x
        f.push(
          frame(
            '把新值写进有效区',
            `把 ${x} 放到下标 ${write}。有效长度变成 ${k}，后面尚未读取的元素不会被覆盖。`,
            [row('原地', a, write, range(k), { [write]: '写入', [k]: '下个' })],
            8,
          ),
        )
      }
    }
    f.push(
      result(
        k,
        `只认开头的 ${k} 项 ${fmt(a.slice(0, k))}。其余格子的旧值不用清除。`,
        [row('原地', a, [], range(k)), row('有效区', a.slice(0, k), range(k))],
        9,
      ),
    )
    return lesson(
      '有序数组中相等的值必然相邻。快指针只挑每组第一个数，慢指针之前始终存着去重后的前缀。慢指针从不超过快指针，原地写入是安全的。',
      'n 为元素数，时间 O(n)，额外空间 O(1)。',
      '返回的是有效长度，判题还会检查原列表的前 k 项。空列表应先返回 0。',
      '覆盖下标 1。下标 0 已保留第一个 1，第二个 1 留出的位置正好给 2。',
      f,
    )
  },
  204(variant = 0) {
    const s = variant ? 'abXab' : 'zababab',
      w = 'ab'
    let k = 0,
      piece = w
    const f = [
      frame(
        '从一个单词开始',
        '每次都查找完整候选串。中间有空隙的两个匹配不能接在一起。',
        [row('原串', s), row('单词', w)],
        3,
      ),
    ]
    while (true) {
      const j = s.indexOf(piece)
      f.push(
        frame(
          `试 ${k + 1} 次连写`,
          j >= 0
            ? `下标 ${j} 开始正好覆盖 ${piece.length} 个字符。可以再拼一个 ab。`
            : `找不到连续的 ${piece}，更长的候选也不可能出现。`,
          [
            row('原串', s, j < 0 ? [] : range(piece.length, j)),
            row(
              '候选',
              blanks(Math.max(0, j)).concat([...piece]),
              range(w.length, Math.max(j, 0) + piece.length - w.length),
            ),
          ],
          4,
        ),
      )
      if (j < 0) break
      k++
      piece += w
    }
    f.push(
      result(
        k,
        `最后一个完整匹配是 ${w.repeat(k)}，共 ${k} 个连续的 ab。`,
        [row('原串', s, range(k * w.length, s.indexOf(w.repeat(k)))), row('重复数', [k], 0)],
        7,
      ),
    )
    return lesson(
      '若连续重复 k 次能匹配，它的任意较短整词前缀也能匹配。按长度递增构造候选，第一次失败就可以停。',
      '原串长 n、词长 m、答案 k。共 k+1 次子串查找，按线性查找计时间 O((k+1)(n+m))，候选串占 O((k+1)m)。',
      'count 可能数到分散的匹配。还应防止空单词导致循环不结束。',
      '最大值是 1。两个 ab 之间有 X，原串中没有 abab。',
      f,
    )
  },
  205(variant = 0) {
    const a = variant ? [3, 3] : [3, 2, 2, 3],
      b = []
    const f = [frame('目标值为 3', '从左到右依次作决定。需要保留同值的非目标元素。', [row('输入', a)], 2)]
    a.forEach((x, i) => {
      if (x !== 3) b.push(x)
      f.push(
        frame(
          x === 3 ? '删去目标值' : '保留当前值',
          `${x === 3 ? '本项被过滤。' : '即使前面已有相同值，这个数仍然保留。'}当前长度为 ${b.length}。`,
          [scan(a, i), row('保留', b, x === 3 ? [] : b.length - 1)],
          2,
        ),
      )
    })
    f.push(
      result(
        `(${b.length}, ${fmt(b)})`,
        '按要求把长度放在前面，保留下来的新列表放在后面。',
        [row('长度', [b.length], 0), row('列表', b, range(b.length))],
        3,
      ),
    )
    return lesson(
      '每个位置是否保留只取决于它是否等于 val。按原顺序收集全部合格项，直接读取新列表的长度即可。',
      '输入长 n，时间 O(n)，输出列表最多占 O(n) 空间。',
      '不要一边遍历一边删除，连续出现的目标值可能被跳过。即使全部删除也要返回两个值。',
      '返回 (2, [2, 2])。两个 2 都不等于 3，所以都保留。',
      f,
    )
  },
  206(variant = 0) {
    const a = variant ? [1, 2, 3, 1] : [1, 0, 1, 1],
      k = variant ? 2 : 1,
      last = new Map()
    const f = [
      frame(
        '给重复值加上距离限制',
        `相同的数必须相距不超过 ${k} 个下标，表中只记最近的位置。`,
        [row('下标', range(a.length)), row('输入', a)],
        2,
      ),
    ]
    for (const [i, x] of a.entries()) {
      const j = last.get(x)
      if (j !== undefined) {
        const d = i - j,
          ok = d <= k
        const pair = [
          row('下标', range(a.length), [j, i], [], { [j]: '前', [i]: '今' }),
          row('输入', a, [j, i], range(d - 1, j + 1)),
          row('距离', [i, '−', j, '=', d], 4),
        ]
        if (ok) {
          f.push(result('True', `两端都是 ${x}，距离 ${d} ≤ ${k}，找到一对就可以停止。`, pair, 5))
          break
        }
        f.push(frame('值相同，距离太远', `${d} > ${k}。此位置与所有更早的 ${x} 距离更大。`, pair, 4))
      }
      last.set(x, i)
      f.push(
        frame(
          j === undefined ? '第一次遇见' : '更新最近下标',
          `把 ${x} 的最近位置记为 ${i}，供后续元素查询。`,
          [
            scan(a, i),
            row('值', [...last.keys()]),
            row('最近下标', [...last.values()], [...last.keys()].indexOf(x)),
          ],
          6,
        ),
      )
      if (i === a.length - 1)
        f.push(
          result(
            'False',
            '没有相同值能满足距离限制。',
            [row('输入', a, [], range(a.length)), row('距离上限', [k])],
            7,
          ),
        )
    }
    return lesson(
      '固定当前下标，同值的最近一次出现离它最近。若这个距离还超限，更早的下标也无法成功，因此每个值只用存一个位置。',
      'n 为数组长度，平均时间 O(n)，额外空间 O(n)。',
      '超限后也要更新位置，否则会错过后面紧挨着的重复值。距离等于 k 也算成功。',
      '与下标 2 比。最后一个 1 在下标 3，间距为 1，正好满足条件。',
      f,
    )
  },
  207(variant = 0) {
    const a = variant ? [3, 1, 1] : [4, 2, 3, 1]
    const f = [
      frame('分成已排区和待排区', '复制输入。每轮只确定最左边还没有排好的那个位置。', [row('副本', a)], 2),
    ]
    for (let i = 0; i < a.length; i++) {
      let m = i
      for (let j = i + 1; j < a.length; j++) {
        const before = m
        if (a[j] < a[m]) m = j
        f.push(
          frame(
            `第 ${i + 1} 轮找最小值`,
            `${a[j]} ${m === j ? '<' : '≥'} ${a[before]}，${m === j ? '更新最小值下标' : '保留原来的最小值'}，暂不交换。`,
            [row('副本', a, [m, j], range(i), { [i]: '首', [j]: '读', [m]: '最小' })],
            m === j ? 8 : 7,
          ),
        )
      }
      const x = a[m]
      ;[a[i], a[m]] = [a[m], a[i]]
      f.push(
        frame(
          m === i ? '这一格已到位' : '本轮唯一的交换',
          `最小值 ${x} 放在下标 ${i}。前 ${i + 1} 项已经是最终顺序。`,
          [row('副本', a, [i, m], range(i), { [i]: '就位' })],
          9,
        ),
      )
    }
    f.push(result(fmt(a), '待排区为空，返回有序副本。', [row('有序', a, [], range(a.length))], 10))
    return lesson(
      '每轮把未排序部分最小的元素放到最前，后面再也没有更小的值。不断扩大有序前缀，直到所有位置都固定。',
      'n 个元素，时间 O(n²)，副本占 O(n)，排序只另用 O(1) 空间。',
      '扫描中只更新候选下标。等整轮结束再交换，避免反复改写数组。',
      '4 和 1 换位，得到 [1, 2, 3, 4]。扫描到 2 时先记下它的位置即可。',
      f,
    )
  },
  208(variant = 0) {
    const a = variant ? [1, 2, 3, 4] : [2, 3, 4, 7, 11],
      k = variant ? 2 : 5
    let pos = k
    const axis = () =>
      row(
        '数轴',
        range(10, 1),
        pos - 1,
        a.map((x) => x - 1),
        { [pos - 1]: '候选' },
      )
    const f = [
      frame(
        '暂时当作全都缺失',
        `第 ${k} 个空位先放在 ${k}。数轴上已标出被数组占用的位置，将依次校正。`,
        [row('已占', a), axis()],
        2,
      ),
    ]
    for (const [i, x] of a.entries()) {
      const old = pos
      if (x <= pos) pos++
      f.push(
        frame(
          x <= old ? '空位少了一个' : '后面都不会影响答案',
          x <= old
            ? `${x} ≤ ${old}，占用了前 ${old} 个位置之一。把候选推到 ${pos}。`
            : `${x} 已超过 ${old}，后续还会更大，停止校正。`,
          [scan(a, i, '已占'), axis()],
          x <= old ? 4 : 6,
        ),
      )
      if (x > old) break
    }
    const holes = range(pos, 1).filter((n) => !a.includes(n))
    f.push(result(pos, `核对空位序列，第 ${k} 个数是 ${pos}。`, [axis(), row('空位', holes, k - 1)], 7))
    return lesson(
      '从 k 起步，已处理的每个占位数都让第 k 个空位右移一格。遇到比候选还大的数时，严格递增保证其余占位也都在答案右边。',
      'n 为数组长度，时间 O(n)，额外空间 O(1)。',
      '判断条件要含等号。候选本身若被占也必须右移，数组结束后候选还可以在末项之外。',
      '变成 9。候选先因 2、3、4 从 5 移到 8，再因 7 移到 9。',
      f,
    )
  },
  209(variant = 0) {
    // The original problem has no arguments. The second view groups ascent/descent legs.
    const f = [
      frame(
        variant ? '按两次落地之间分段' : '从 100 米开始落下',
        variant
          ? '首段只下降，之后每两次落地之间包含等高的上升和下降。'
          : '每次落地都记下走过的路程，再把下一次反弹高度减半。',
        [row('高度', [100, '↓', 0]), row('路程', [0])],
        2,
      ),
    ]
    let sum = 0,
      h = 100
    const show = (n) => +n.toFixed(4)
    for (let i = 1; i <= 10; i++) {
      const up = i === 1 ? 0 : h
      sum += up + h
      const now = h
      h /= 2
      if (variant || [1, 2, 3, 9, 10].includes(i)) {
        const rows = variant
          ? [row('本段', [show(up), '↑', show(now), '↓']), row('累计', [show(sum)], 0)]
          : [
              row('落地次数', [i]),
              row('刚落下', [show(now)], 0),
              row('下次反弹', [show(h)]),
              row('已走路程', [show(sum)]),
            ]
        f.push(
          frame(
            `第 ${i} 次落地`,
            `${i === 1 ? '初次下落只计 100 米。' : `先上升再下降，共走了 ${up + now} 米。`}${i === 10 ? '到此停表。' : '下一次反弹高 ' + h + ' 米。'}`,
            rows,
            6,
          ),
        )
      }
    }
    f.push(
      result(
        `[${sum}, ${h}]`,
        '路程算到第十次接触地面为止。另一个返回值是下一段上升将达到的高度，图中数字仅作近似显示。',
        [row('落地次数', [9, 10], 1), row('反弹高度', [show(h * 2), show(h)], 1)],
        9,
      ),
    )
    return lesson(
      '先画出事件顺序。前九轮各有一次下落和一次反弹，第十轮只把下落加入路程，再单独计算反弹高度。',
      '固定 10 次为 O(1) 时间和空间。推广到 n 次落地，时间 O(n)。',
      '不要把最后一次反弹算进路程，也不要提前四舍五入。',
      '不用。题目在第十次落地时停止计程，第十次反弹的高度只作为第二个返回值。',
      f,
    )
  },
  210(variant = 0) {
    const s = variant ? 'aaaa' : 'hello',
      w = variant ? 'aa' : 'll',
      hit = s.indexOf(w)
    const f = [
      frame(
        '对齐文本和子串',
        '从 0 开始标号。下面用对齐演示 find 的返回规则，不依赖库内部怎样搜索。',
        [row('下标', range(s.length)), row('文本', s), row('子串', w)],
        2,
      ),
    ]
    for (let j = 0; j <= hit; j++) {
      const ids = range(w.length, j)
      f.push(
        frame(
          `从下标 ${j} 开始看`,
          j === hit
            ? '每个字符都相同，第一次完整命中。'
            : `这段是 ${s.slice(j, j + w.length)}，与 ${w} 不同。`,
          [row('文本', s, ids, [], { [j]: '起点' }), row('子串', blanks(j).concat([...w]), ids)],
          2,
        ),
      )
    }
    f.push(
      result(
        hit,
        '返回第一次匹配的起始下标，后面的重叠匹配不会改变它。',
        [row('下标', range(s.length), hit), row('文本', s, range(w.length, hit))],
        2,
      ),
    )
    return lesson(
      '目标是最靠左的完整匹配，Python 字符串的 find 方法直接给出这个起点。空串可放在开头，找不到时返回 −1。',
      '主串长 n、子串长 m。逐位对齐法最坏时间 O(nm)、额外空间 O(1)。find 内部优化依实现而定。',
      '下标 0 是合法命中。不能用 if 直接判断 find 的返回值，应显式检查是否为 −1。',
      '返回 0。下标 0、1、2 都能匹配，最先的是 0。',
      f,
    )
  },
  211(variant = 0) {
    const g = variant
      ? [
          [3, 2],
          [1, 0],
        ]
      : [
          [3, 1, 0, -1],
          [2, 0, -1, -1],
          [-1, -2, -2, -3],
        ]
    let total = 0
    const board = (r) =>
      g.map((a, j) =>
        row(
          `行 ${j}`,
          a,
          range(a.length).filter((i) => j === r && a[i] < 0),
          range(a.length).filter((i) => j < r && a[i] < 0),
        ),
      )
    const f = [frame('只检查符号', '按行逐格读取，小于零时贡献 1，其余贡献 0。', [...board(-1)], 2)]
    g.forEach((a, i) => {
      const n = a.filter((x) => x < 0).length
      total += n
      f.push(
        frame(
          `检查第 ${i + 1} 行`,
          `本行有 ${n} 个负数，累计 ${total} 个。零本身不贡献计数。`,
          [...board(i), row('累计', [total], 0)],
          2,
        ),
      )
    })
    f.push(result(total, '所有格子各看一次，每个负数只被计入一次。', board(g.length), 2))
    return lesson(
      '把计数写成对每个负数贡献的 1 求和。逐行扫描即使不使用行列有序这一条件也能得到正确的基准解。',
      'r 行 c 列，时间 O(rc)，生成器随看随加，额外空间 O(1)。',
      '条件要写成严格小于 0。遇到 0 不能停止，这一行右边仍可能有负数。',
      '增加 2。两个 −1 都贡献 1，2 和 0 均不计入。',
      f,
    )
  },
  212(variant = 0) {
    const s = variant ? 'Aa' : 'aaabbb',
      keys = [...new Set(s)],
      counts = keys.map((x) => [...s].filter((c) => c === x).length)
    let left = [],
      center = ''
    const mirror = () => left.concat([center || '·'], left.slice().reverse())
    const f = [
      frame(
        '每个字母能凑成几对',
        '左右相对的两格必须相同。先按字符分类计数，区分大小写。',
        [row('字符', s), row('种类', keys), row('频次', counts)],
        5,
      ),
    ]
    keys.forEach((x, i) => {
      const n = counts[i],
        pairs = Math.floor(n / 2),
        used = !!center
      left.push(...Array(pairs).fill(x))
      if (n % 2 && !center) center = x
      f.push(
        frame(
          `安排字母 ${x}`,
          `共 ${n} 个，可摆 ${pairs} 对。${n % 2 ? (used ? '中心已占用，再剩一个也不能多放。' : '余下一个可放在中心。') : '恰好用完。'}`,
          [
            row('字母', keys, i),
            row('数量', counts, i),
            row(
              '摆法',
              mirror(),
              range(mirror().length).filter((j) => mirror()[j] === x),
            ),
          ],
          8,
        ),
      )
    })
    const chars = mirror().filter((x) => x !== '·')
    f.push(
      result(
        chars.length,
        `两侧各 ${left.length} 个，中心 ${center ? 1 : 0} 个。图中只是可行摆法之一，返回长度即可。`,
        [row('示例', chars, center ? left.length : [])],
        9,
      ),
    )
    return lesson(
      '任一回文除中心外都成对。某字符出现 c 次，最多提供 2⌊c/2⌋ 个对称位置。所有字符的配对都能同时使用，再任选一个剩余字符放到中心就达到上界。',
      '字符串长 n，不同字符数 u，平均时间 O(n)，频次表占 O(u)。',
      '奇数频次可以贡献许多对，但所有奇数频次合起来最多额外贡献 1。',
      '最多用 5 个。a、b 各出一对，任选一个剩余字符放在中心，比如 abbba。',
      f,
    )
  },
  213(variant = 0) {
    const [x, y] = variant ? [10, 7] : [1, 4],
      len = Math.max(x, y).toString(2).length
    const bits = (n) => n.toString(2).padStart(len, '0')
    const a = bits(x),
      b = bits(y),
      c = bits(x ^ y),
      diff = range(len).filter((i) => c[i] === '1')
    const f = [
      frame(
        '先将最低位对齐',
        '两数右端对齐，左侧不足的位置用 0 补齐，不会产生额外差异。',
        [row(String(x), a), row(String(y), b)],
        2,
      ),
    ]
    for (let i = 0; i < len; i++) {
      f.push(
        frame(
          `比较第 ${i + 1} 列`,
          `${a[i]} 和 ${b[i]} ${c[i] === '1' ? '相异，异或得 1，距离加一。' : '相同，异或得 0，不计入距离。'}`,
          [
            row(String(x), a, i),
            row(String(y), b, i),
            row(
              '异或',
              [...c.slice(0, i + 1), ...blanks(len - i - 1)],
              i,
              diff.filter((j) => j < i),
            ),
          ],
          2,
        ),
      )
    }
    f.push(
      result(
        diff.length,
        `异或结果 ${c} 中有 ${diff.length} 个 1，正好对应所有不同位。`,
        [row(String(x), a, diff), row(String(y), b, diff), row('异或', c, diff)],
        2,
      ),
    )
    return lesson(
      '逐位比较时，只关心这两个位是否相异。异或在相异时恰好产生 1，因此数出异或结果中 1 的个数就得到了距离。',
      '非负整数最多 b 位，时间 O(b)，bin 生成的字符串占 O(b)。',
      '比较前右对齐。直接相减会发生借位，改变其他位，无法代表逐位差异。',
      '最左列和最右列亮起。001 异或 100 得 101，有两个 1。',
      f,
    )
  },
  214(variant = 0) {
    const n = variant ? 4 : 5,
      g = [[1]]
    const grid = (i = -1, j = -1) =>
      g.map((a, k) =>
        row(
          `第 ${k + 1} 行`,
          a,
          k === i ? j : k === i - 1 ? [j - 1, j] : [],
          k < i - 1 ? range(a.length) : [],
        ),
      )
    const f = [frame('先画顶点', `目标是前 ${n} 行。第一行的起点和终点重合，只放一个 1。`, grid(), 4)]
    for (let i = 1; i < n; i++) {
      const prev = g[i - 1],
        a = [1]
      g.push(a)
      for (let j = 1; j < i; j++) {
        a.push(prev[j - 1] + prev[j])
        f.push(
          frame(
            `第 ${i + 1} 行的第 ${j + 1} 项`,
            `沿上一行取相邻两数，${prev[j - 1]} + ${prev[j]} = ${a[j]}。写在新行，上一行保持不动。`,
            grid(i, j),
            8,
          ),
        )
      }
      a.push(1)
      f.push(
        frame(
          '封上右边界',
          `第 ${i + 1} 行有 ${i + 1} 个数，首尾都是 1。`,
          g.map((r, k) =>
            row('第 ' + (k + 1) + ' 行', r, k === i ? [0, i] : [], k < i ? range(r.length) : []),
          ),
          9,
        ),
      )
    }
    f.push(
      result(`前 ${n} 行`, `完整结果如图。最后一行为 ${fmt(g.at(-1))}，应返回整个二维列表。`, grid(), 11),
    )
    return lesson(
      '每行只依赖上一行。先写首项 1，中间位置 j 取上一行的 j−1 和 j 相加，末尾补 1。由正确的第一行即可逐行推出全部结果。',
      '共 n 行，时间和输出空间均为 O(n²)。除输出外只需 O(1) 个索引或引用。',
      '第一行只有一个 1。每一轮都要创建新行，不能直接改写作为依据的上一行。',
      '由上一行中间两个 3 相加，得到 6，整行为 [1, 4, 6, 4, 1]。',
      f,
    )
  },
  215(variant = 0) {
    const a = variant ? [7, 6, 4, 3, 1] : [7, 1, 5, 3, 6, 4]
    let low = Infinity,
      l = -1,
      best = 0,
      buy = -1,
      sell = -1
    const f = [
      frame(
        '只允许从过去买入',
        '每天只看已经出现的价格。先把最大利润记作 0，代表还没有交易。',
        [row('天数', range(a.length, 1)), row('价格', a)],
        3,
      ),
    ]
    for (const [i, x] of a.entries()) {
      const cheaper = x < low,
        better = !cheaper && x - low > best
      if (cheaper) {
        low = x
        l = i
      }
      if (better) {
        best = x - low
        buy = l
        sell = i
      }
      f.push(
        frame(
          `第 ${i + 1} 天 · ${cheaper ? '下调最低价' : better ? '刷新利润' : '保留历史最佳'}`,
          cheaper
            ? `${x} 是至今最低价，从今天起它可以作为未来的买入价。`
            : `今天卖出可得 ${x} − ${low} = ${x - low}，${better ? '超过此前纪录。' : '没有超过已有的最大利润。'}`,
          [
            row('价格', a, [l, i], range(i), { [l]: '低', [i]: cheaper ? '新低' : '今' }),
            row('最低价', [low]),
            row('最佳利润', [best], 0),
          ],
          cheaper ? 6 : better ? 8 : 7,
        ),
      )
    }
    f.push(
      result(
        best,
        best
          ? `第 ${buy + 1} 天买入，第 ${sell + 1} 天卖出，利润 ${a[sell]} − ${a[buy]} = ${best}。`
          : '价格一路下降，不交易即可得到最大利润 0。',
        [row('价格', a, [buy, sell], [], { [buy]: '买', [sell]: '卖' })],
        9,
      ),
    )
    return lesson(
      '先固定卖出日，最赚钱的买入日只能是此前价格最低的那一天。逐日维护最低价和截至当天的最大利润，便考察了每个卖出日的最优交易。',
      '共 n 天，时间 O(n)，额外空间 O(1)。',
      '全局最高价可能早于最低价。只能用已经走过的最低价，且遇到新低时不能清空利润纪录。',
      '价格 7 出现在第 1 天，1 出现在第 2 天，先买后卖的顺序不允许这笔交易。可在第 5 天以 6 卖出，赚 5。',
      f,
    )
  },
  216(variant = 0) {
    const a = variant ? [8, 1, 4] : [11, 3, 15],
      b = variant ? [4, 2] : [19, 8]
    const f = [
      frame(
        '先给两行各自排序',
        '只需要差值，不用保留下标。排序后可以凭大小一次排除多对组合。',
        [row('A', a), row('B', b)],
        2,
      ),
    ]
    a.sort((a, b) => a - b)
    b.sort((a, b) => a - b)
    let i = 0,
      j = 0,
      best = Infinity,
      pair
    while (i < a.length && j < b.length) {
      const x = a[i],
        y = b[j],
        diff = Math.abs(x - y)
      if (diff < best) {
        best = diff
        pair = [i, j]
      }
      f.push(
        frame(
          `当前差 ${diff}，最小差 ${best}`,
          `${x} ${x < y ? '<' : x > y ? '>' : '='} ${y}，${x < y ? 'B 后面只会更大，推进 A。' : x > y ? 'A 后面只会更大，推进 B。' : '差为零已最优，参考实现继续推进 B。'}`,
          [
            row('A', a, i, range(i), { [i]: 'i' }),
            row('B', b, j, range(j), { [j]: 'j' }),
            row('最小差', [best], 0),
          ],
          x < y ? 8 : 10,
        ),
      )
      if (x < y) i++
      else j++
    }
    f.push(
      result(
        best,
        `一行已经耗尽。最佳配对为 ${a[pair[0]]} 和 ${b[pair[1]]}，差的绝对值为 ${best}。`,
        [row('A', a, pair[0]), row('B', b, pair[1])],
        11,
      ),
    )
    return lesson(
      '两行升序时，较小值与另一行后续任何数的差都不会缩小。记下当前差后可以安全放弃较小值，再考察下一对。',
      '两行长 m、n，排序用时 O(m log m + n log n)，扫描 O(m+n)，副本占 O(m+n)。',
      '比较的是绝对差。只移动一侧，若两边一起移动就可能跳过最佳配对。',
      '另一行从 8 往后都不小于 8，和 3 的差至少为 5。保留 8，尝试更接近它的较大值。',
      f,
    )
  },
  217(variant = 0) {
    const original = variant ? 54321 : 100,
      a = [String(original).length]
    const f = [
      frame(
        '先记录总位数',
        `${original} 有 ${a[0]} 位。第一格只放位数，接下来从个位开始拆。`,
        [row('原数', String(original)), row('结果', a, 0)],
        2,
      ),
    ]
    let n = original
    while (n) {
      const x = n % 10,
        q = Math.floor(n / 10)
      a.push(x)
      f.push(
        frame(
          '取出最右一位',
          `${n} 除以 10，余数 ${x} 进入结果，商 ${q} 留作下一轮。`,
          [
            row('拆分', String(n), String(n).length - 1),
            row('商', [q]),
            row('结果', a, a.length - 1, [], { 0: '位数' }),
          ],
          5,
        ),
      )
      n = q
    }
    f.push(
      result(
        fmt(a),
        '商已经为零，无剩余数字。位数之后依次是个位、十位等。',
        [row('结果', a, 0, range(a.length), { 0: '位数' })],
        7,
      ),
    )
    return lesson(
      '十进制整数除以 10 的余数正是个位，整除后原来的十位成为新的个位。重复取余就天然得到逆序。',
      '有 d 位数，按本题范围计时间 O(d)，结果及字符串占 O(d)。',
      '余数为零也要追加。判断何时停止要看剩下的商，不能看刚取出的余数。',
      '要保留。100 的个位和十位都为 0，应返回 [3, 0, 0, 1]。',
      f,
    )
  },
  218(variant = 0) {
    const s = variant ? '([)]' : '{[()]}',
      open = { ')': '(', ']': '[', '}': '{' },
      stack = []
    const f = [
      frame(
        '从空栈开始',
        '右侧是栈顶。每读到一个左括号，就多了一项必须优先处理的配对。',
        [row('括号', s), row('栈', stack)],
        3,
      ),
    ]
    let ok = true
    for (const [i, c] of [...s].entries()) {
      const need = open[c],
        top = stack.at(-1)
      if (need) {
        ok = need === top
        const decision = ok ? '正好匹配，可以消去一对。' : '无法匹配，嵌套顺序已被破坏。'
        f.push(
          frame(
            '只检查栈顶',
            '右括号 ' + c + ' 需要 ' + need + '，栈顶是 ' + top + '。' + decision,
            [scan(s, i, '括号'), row('栈', stack, stack.length - 1, [], { [stack.length - 1]: '栈顶' })],
            6,
          ),
        )
        if (!ok) break
        stack.pop()
      } else stack.push(c)
      f.push(
        frame(
          need ? '配对出栈' : '左括号入栈',
          stack.length ? `下一次闭合必须先处理 ${stack.at(-1)}。` : '此前所有括号均已配对。',
          [scan(s, i, '括号'), row('栈', stack, stack.length - 1, [], { [stack.length - 1]: '栈顶' })],
          need ? 8 : 10,
        ),
      )
    }
    f.push(
      result(
        ok && !stack.length ? 'True' : 'False',
        ok ? '输入耗尽且栈为空，所有括号按正确次序闭合。' : '即使左右括号数量相等，交叉闭合也无效。',
        [row('括号', s), row('剩余栈', stack, stack.length - 1)],
        ok ? 11 : 7,
      ),
    )
    return lesson(
      '嵌套里最后打开的括号要最先闭合。栈恰好按这个次序保存尚未配对的左括号，右括号只能消去匹配的栈顶。',
      '长度 n，时间 O(n)，最深嵌套时栈占 O(n)。',
      '遇到右括号先检查栈是否为空。读完所有字符后还要检查有没有未闭合的左括号。',
      '栈顶是 [，右圆括号要求栈顶为 (。不能跳过 [ 去找更早的 (，所以无效。',
      f,
    )
  },
  219(variant = 0) {
    const a = variant ? [-4, -2, -7] : [-2, 1, -3, 4, -1, 2, 1, -5]
    let cur = a[0],
      best = cur,
      l = 0,
      start = 0,
      end = 0
    const f = [
      frame(
        '从第一个数起步',
        '子数组不能为空。用首项初始化以此处结尾的最大和，以及全局最大和。',
        [row('输入', a, 0), row('当前和', [cur]), row('最大和', [best])],
        2,
      ),
    ]
    for (let i = 1; i < a.length; i++) {
      const x = a[i],
        extended = x + cur,
        restart = x > extended
      cur = Math.max(extended, x)
      if (restart) l = i
      if (cur > best) {
        best = cur
        start = l
        end = i
      }
      f.push(
        frame(
          restart ? '从这一格重新开始' : '接在前段之后',
          `接上前段得 ${extended}，只取当前数得 ${x}。以此处结尾的最佳和为 ${cur}，历史最佳为 ${best}。`,
          [
            row('当前段', a, range(i - l + 1, l), [], { [i]: '尾' }),
            row('两种和', [extended, x], restart ? 1 : 0, [], { 0: '续', 1: '新' }),
            row('最佳段', a, range(end - start + 1, start)),
          ],
          4,
        ),
      )
    }
    f.push(
      result(
        best,
        `取连续片段 ${fmt(a.slice(start, end + 1))}。最大和不一定出现在最后一格。`,
        [row('最佳段', a, range(end - start + 1, start)), row('最大和', [best], 0)],
        6,
      ),
    )
    return lesson(
      '以当前数结尾的连续段，要么只有它自己，要么接在前一格结尾的某段后面。后一种只需保留前一格的最大和，两种取大，再更新历史纪录。',
      'n 个数，时间 O(n)，只用常数个状态，额外空间 O(1)。',
      '当前最佳必须以本格结尾，全局最佳可以更早结束。全是负数时也必须选一个数。',
      '舍弃紧邻 4 的旧段 [1, −3]。它的和为 −2，接上只得 2，从 4 重开得到 4。',
      f,
    )
  },
  220(variant = 0) {
    const a = variant ? [1, 3, 5, 4, 7] : [1, 3, 3, 4]
    let cur = 1,
      best = 1,
      end = 0
    const f = [
      frame('一个数也能成段', '非空时先选首项，当前长度和历史最长长度都为 1。', [row('输入', a, 0)], 4),
    ]
    for (let i = 1; i < a.length; i++) {
      const inc = a[i] > a[i - 1]
      cur = inc ? cur + 1 : 1
      if (cur > best) {
        best = cur
        end = i
      }
      f.push(
        frame(
          inc ? '相邻递增，延长' : '不再严格递增',
          `${a[i - 1]} ${inc ? '<' : '≥'} ${a[i]}，${inc ? '可延长当前段。' : '从当前元素重新计为 1。'}`,
          [row('当前段', a, range(cur, i - cur + 1)), row('当前长度', [cur]), row('历史最长', [best])],
          inc ? 7 : 11,
        ),
      )
    }
    f.push(
      result(
        best,
        '标出的元素彼此相邻，且后一项严格大于前一项。',
        [row('最长段', a, range(best, end - best + 1))],
        12,
      ),
    )
    return lesson(
      '连续性要求每一步都通过相邻比较。一旦出现相等或下降，跨过这个位置的任何连续段都不合法，只能从当前项重新计数。',
      '长度 n，时间 O(n)，额外空间 O(1)。',
      '不能跳过中间项拼成子序列。空数组的长度是 0，非空时断点本身算 1 个元素。',
      '变为 1。第二个 3 和前一个相等，新的递增段从第二个 3 开始。',
      f,
    )
  },
  221(variant = 0) {
    const a = variant ? ['中', 'A', '9', ' ', '!'] : ['a', ' ', '7', '⇥', '?'],
      cats = ['字母', '空格', '数字', '其他'],
      counts = [0, 0, 0, 0]
    const f = [
      frame(
        '四个计数器都归零',
        '图中 ␠ 表示一个普通空格，⇥ 表示制表符。每个字符只会落入一栏。',
        [row('类别', cats), row('数量', counts)],
        2,
      ),
    ]
    const visible = a.map((x) => (x === ' ' ? '␠' : x))
    a.forEach((x, i) => {
      const k = /\p{L}/u.test(x) ? 0 : x === ' ' ? 1 : /[0-9]/.test(x) ? 2 : 3
      counts[k]++
      f.push(
        frame(
          `归入“${cats[k]}”`,
          [
            'isalpha 识别字母，也能识别汉字。',
            '仅普通空格匹配这一项。',
            'isdigit 在这里检测到数字。',
            '前三个条件都没命中，归到其他。',
          ][k],
          [scan(visible, i), row('类别', cats, k), row('数量', counts, k)],
          5 + 2 * k,
        ),
      )
    })
    f.push(
      result(
        fmt(counts),
        '按字母、空格、数字、其他的顺序返回。四个计数之和应该等于输入长度。',
        [row('类别', cats), row('数量', counts, range(4))],
        12,
      ),
    )
    return lesson(
      '四种情况互斥且覆盖所有字符。沿着 if 和 elif 逐个分类，每次只让一个计数器加一。',
      'n 个字符，时间 O(n)，四个计数器占 O(1) 空间。',
      '题目只数普通空格。isspace 还会把制表符和换行算进去，范围过宽。',
      '制表符进入“其他”。它与普通空格不是同一个字符。',
      f,
    )
  },
  222(variant = 0) {
    const a = variant ? [5, 5, 5] : [5, 20, 35, 50, 65],
      lo = Math.min(...a),
      hi = Math.max(...a),
      span = hi - lo
    const out = []
    const f = [
      frame(
        '找原始区间',
        '把最小值作为新原点，最大值和最小值之差作为单位长度。',
        [
          row(
            '数据',
            a,
            range(a.length).filter((i) => a[i] === lo || a[i] === hi),
          ),
        ],
        2,
      ),
      frame(
        '先检查区间宽度',
        `${hi} − ${lo} = ${span}。${span ? '可以安全地按比例缩放。' : '分母为零，按约定全部输出 0。'}`,
        [row('两端', [lo, hi], [], [], { 0: '最小', 1: '最大' }), row('宽度', [span], 0)],
        3,
      ),
    ]
    if (!span) out.push(...a.map(() => 0))
    else
      a.forEach((x, i) => {
        const y = (x - lo) / span
        out.push(y)
        f.push(
          frame(
            '先平移，再缩放',
            `${x} 距离原点 ${x - lo}，除以 ${span} 得 ${y}。`,
            [scan(a, i), row('新坐标', out.concat(blanks(a.length - out.length)), i, range(i))],
            5,
          ),
        )
      })
    f.push(
      result(
        fmt(out),
        '保持各项的原始次序，按题意将结果舍入到小数点后两位。',
        [row('原数据', a), row('归一化', out, range(out.length))],
        span ? 5 : 4,
      ),
    )
    return lesson(
      '用一个数到最小值的距离，除以整个区间的宽度。宽度非零时，最小值被映到 0，最大值被映到 1，中间的位置比例保持不变。',
      '数据量 n，时间 O(n)，输出空间 O(n)，额外空间 O(1)。',
      '最大值和最小值只需求一次。若两者相等，先返回同长度全零列表，不做除法。',
      '最大值减最小值是 0。套公式会得到 0 除以 0，应直接返回 [0.0, 0.0, 0.0]。',
      f,
    )
  },
  223(variant = 0) {
    let [a, b] = variant ? [121, 55] : [24, 18]
    const f = [
      frame(
        '用一条长度去量另一条',
        '如果同一单位能整除两条长度，就一定也能整除减去若干整段后剩余的长度。',
        [row('两数', [a, b], [], [], { 0: 'a', 1: 'b' })],
        2,
      ),
    ]
    while (b) {
      const q = Math.floor(a / b),
        r = a % b
      f.push(
        frame(
          '只留下余数',
          r === 0 ? `${a} = ${q} × ${b} + 0。余数为 0，最大公约数是 ${b}。` : `${a} = ${q} × ${b} + ${r}。下一轮用 ${r} 去量 ${b}。`,
          [
            row('分段', Array(q).fill(b).concat(r), q, range(q), { [q]: '余' }),
            row('下一轮', [b, r], 1, [], { 0: 'a', 1: 'b' }),
          ],
          3,
        ),
      )
      a = b
      b = r
    }
    f.push(result(a, '余数已经为 0，最后一个非零除数就是最大公约数。', [row('两数', [a, b], 0)], 4))
    return lesson(
      '若 a = qb + r，能整除 a 和 b 的数也整除 r。反过来，能整除 b 和 r 的数也整除 a。替换成 (b, r) 保留全部公约数且余数严格缩小。',
      '正整数 a、b，时间 O(log(min(a,b)+1))，额外空间 O(1)。',
      '同时更新两数。先把 a 覆盖成 b 再求余会错误地算成 b 除以自身。',
      '接下来比较 18 和 6。因为 24 = 1 × 18 + 6。',
      f,
    )
  },
  224(variant = 0) {
    const n = variant ? 0 : 5,
      a = range(n, 1)
    let p = 1
    const f = [
      frame('先检查输入', `n 为 ${n}，没有进入负数返回 −1 的分支。`, [row('输入', [n], 0)], 2),
      frame(
        '累乘从 1 开始',
        n ? '1 乘任何数都不改变它，适合作为初始积。' : '从 1 到 0 没有任何因子，循环体不会执行。',
        [row('因子', a), row('积', [p])],
        4,
      ),
    ]
    a.forEach((x, i) => {
      const old = p
      p *= x
      f.push(
        frame(
          `乘入 ${x}`,
          `${old} × ${x} = ${p}。现在积等于前 ${x} 个正整数的乘积。`,
          [scan(a, i, '因子'), row('积', [p], 0)],
          6,
        ),
      )
    })
    f.push(
      result(
        p,
        `${n}! = ${p}。${n ? '最后一个被乘入的数正好是 n。' : '没有因子的乘积约定为 1。'}`,
        [row('结果', [p], 0)],
        7,
      ),
    )
    return lesson(
      '每次多乘一个正整数，就从上一个阶乘得到下一个。把乘积初值设成 1，空循环也能直接处理 0!。',
      'n 非负时做 O(n) 次乘法，使用 O(1) 个变量。大整数的位数随结果增长。',
      'range 的右端不包含在内，要写到 n + 1。负数按题目约定提前返回 −1。',
      '循环执行 0 次。乘积初始化为 1，从未被修改，恰好得到 0! = 1。',
      f,
    )
  },
  225(variant = 0) {
    const a = variant ? [4, 0, 2, 0, 1] : [0, 1, 0, 3]
    let slow = 0
    const f = [
      frame(
        '让慢指针守住写入位置',
        '慢指针左边放好所有已读到的非零数。快指针逐格寻找下一个非零数。',
        [row('原地', a, 0, [], { 0: '读写' })],
        2,
      ),
    ]
    for (let fast = 0; fast < a.length; fast++) {
      const x = a[fast]
      f.push(
        frame(
          x ? '发现非零元素' : '读到零',
          x
            ? `把 ${x} 送到下标 ${slow}。${slow === fast ? '读写位置重合，交换后数值不变。' : '这里的零恰好可以换到后面。'}`
            : '当前写入位置留给下一个非零元素，慢指针不动。',
          [
            row('原地', a, [slow, fast], range(slow), {
              [slow]: '写',
              [fast]: slow === fast ? '读写' : '读',
            }),
          ],
          4,
        ),
      )
      if (x) {
        ;[a[slow], a[fast]] = [a[fast], a[slow]]
        slow++
        f.push(
          frame(
            '扩大非零前缀',
            `已经按原顺序放好 ${slow} 个非零数，下一格接着写。`,
            [row('原地', a, slow - 1, range(slow), { [slow - 1]: '就位', [slow]: '写' })],
            6,
          ),
        )
      }
    }
    f.push(
      result(
        fmt(a),
        '读指针走完，所有非零元素都在前缀，后面只剩零。原列表已经就地改好。',
        [row('原地', a, range(a.length - slow, slow), range(slow))],
        7,
      ),
    )
    return lesson(
      '已扫描部分始终由非零前缀和紧随其后的零组成。遇到下一个非零数，就把它与第一个零交换，既保持顺序，又不需要新建列表。',
      '长度 n，时间 O(n)，额外空间 O(1)。',
      '只有遇到非零数才移动写指针。若从右端随意换一个非零数过来，可能破坏相对顺序。',
      '和下标 1 交换。第一个非零数 1 已移到下标 0，所以 3 应紧跟在它后面。',
      f,
    )
  },
  226(variant = 0) {
    const n = variant ? 5 : 10,
      candidates = range(n - 1, 2),
      ids = []
    let total = 0
    const f = [
      frame('从 2 开始逐个判断', `上界 ${n} 也要检查。先把总和设为 0。`, [row('候选', candidates)], 11),
    ]
    candidates.forEach((x, index) => {
      let i = 2
      while (i * i <= x && x % i !== 0) i++
      const prime = i * i > x
      if (prime) {
        ids.push(index)
        total += x
      }
      const bound = Math.floor(Math.sqrt(x))
      f.push(
        frame(
          prime ? `${x} 加入总和` : `排除 ${x}`,
          prime
            ? `${bound < 2 ? '没有需要尝试的除数' : `从 2 到 ${bound} 都不能整除 ${x}`}，累计和为 ${total}。`
            : `${x} = ${i} × ${x / i}，已经发现因子，可以立即停止试除。`,
          [
            row('候选', candidates, index, ids),
            row('已试除数', range(Math.max(0, Math.min(bound, i) - 1), 2), prime ? [] : i - 2),
            row('累计和', [total]),
          ],
          prime ? 10 : 8,
        ),
      )
    })
    f.push(
      result(
        total,
        `质数有 ${ids.map((i) => candidates[i]).join('、')}，把它们各加一次。`,
        [row('候选', candidates, ids)],
        11,
      ),
    )
    return lesson(
      '一个合数分解成两个大于 1 的因子，至少有一个不超过它的平方根。只要试完这个范围还不能整除，它就是质数，可以加入总和。',
      '上界为 n，时间上界 O(n√n)，生成器逐个求和，额外空间 O(1)。',
      '必须允许 i² 等于候选值。小于 2 时没有候选，和为 0。',
      '会漏掉因子 7，把 49 = 7 × 7 误当成质数加入总和。',
      f,
    )
  },
  227(variant = 0) {
    const x = variant
        ? [
            [1, -2],
            [3, 0],
          ]
        : [
            [1, 2, 3],
            [4, 5, 6],
          ],
      y = variant
        ? [
            [-1, 1],
            [0, 5],
          ]
        : [
            [6, 5, 4],
            [3, 2, 1],
          ]
    const out = x.map((a) => blanks(a.length))
    const grid = (i = -1, j = -1) => [
      ...x.map((a, k) => row('X' + k, a, k === i ? j : [])),
      ...y.map((a, k) => row('Y' + k, a, k === i ? j : [])),
      ...out.map((a, k) =>
        row(
          '和' + k,
          a,
          k === i ? j : [],
          range(a.length).filter((p) => a[p] !== '·'),
        ),
      ),
    ]
    const f = [
      frame('新建同形状的矩阵', '行号和列号在两个输入里完全对应。下面的空行用于接收结果。', grid(), 2),
    ]
    x.forEach((a, i) =>
      a.forEach((v, j) => {
        out[i][j] = v + y[i][j]
        f.push(
          frame(
            `坐标 (${i}, ${j})`,
            `${v} + (${y[i][j]}) = ${out[i][j]}。${j === a.length - 1 ? '这一行已完成，整行加入新矩阵。' : '保持行号，继续下一列。'}`,
            grid(i, j),
            6,
          ),
        )
      }),
    )
    f.push(
      result(
        '得到新矩阵',
        out.map(fmt).join(' 和 ') + ' 是结果的各行。两个原矩阵保持不变。',
        out.map((a, k) => row('行' + k, a, [], range(a.length))),
        8,
      ),
    )
    return lesson(
      '结果的每个坐标只依赖两个输入在同一坐标的值。外层逐行，内层逐列，每次新建一行就能避免不同行引用同一列表。',
      'r 行 c 列，时间 O(rc)，输出空间 O(rc)，其他额外空间 O(1)。',
      '列数取当前行长度。只用行数控制两层循环，碰到非方阵就会少算或越界。',
      '每行写 3 个数，一共 2 行 6 个数。',
      f,
    )
  },
  228(variant = 0) {
    const n = variant ? -2147483648 : -120,
      s = String(Math.abs(n)),
      t = [...s].reverse().join(''),
      v = Math.sign(n) * Number(t)
    const overflow = v < -(2 ** 31) || v > 2 ** 31 - 1
    const f = [
      frame(
        '把符号单独存放',
        `输入 ${n}，只反转它的绝对值，负号保留。`,
        [row('符号', ['−']), row('数字', s)],
        2,
      ),
      frame(
        '翻转数字字符',
        '原串末尾的数字移到第一格。此刻仍是字符串，前导零会暂时保留。',
        [row('原字符', s, s.length - 1), row('翻转后', t, 0)],
        3,
      ),
      frame(
        '转成整数，再恢复符号',
        `整数转换去掉前导零，恢复负号后得到 ${v}。`,
        [row('字符', t), row('绝对值', String(Math.abs(v)))],
        3,
      ),
      result(
        overflow ? 0 : v,
        overflow ? `${v} 小于下界 −2147483648，按题意返回 0。` : '结果落在有符号 32 位整数范围内，直接返回。',
        [row('边界检查', [overflow ? '越界' : '通过'], 0)],
        overflow ? 5 : 6,
      ),
    ]
    return lesson(
      '先分开符号与数字，就可以把数位顺序当作字符顺序反转。转回整数会自然丢弃前导零，最后按有符号整数的边界检查。',
      'd 为数字位数，时间 O(d)，字符串空间 O(d)。32 位范围内 d 至多 10。',
      '不能把负号一起翻转。上下界分别是 −2147483648 和 2147483647，要在恢复符号后检查。',
      '翻转先得到字符串 021，调用 int 转成整数时变为 21，再恢复负号得到 −21。',
      f,
    )
  },
  229(variant = 0) {
    const a = variant ? [1, 4] : [1, 2, 4],
      b = variant ? [1, 2] : [1, 3, 4, 5],
      res = []
    let i = 0,
      j = 0
    const board = () => [
      row('A', a, i, range(i), { [i]: 'i' }),
      row('B', b, j, range(j), { [j]: 'j' }),
      row('合并', res, res.length - 1, range(res.length)),
    ]
    const f = [frame('只比较两行的开头', '未取元素中的最小值只可能位于两行当前指针之一。', board(), 3)]
    while (i < a.length && j < b.length) {
      const x = a[i],
        y = b[j],
        first = x <= y
      f.push(
        frame(
          `下一项来自 ${first ? 'A' : 'B'}`,
          `${x} ${first ? '≤' : '>'} ${y}，取出 ${first ? x : y}，只移动 ${first ? 'i' : 'j'}。${x === y ? '相等时也要保留两个值。' : ''}`,
          board(),
          5,
        ),
      )
      res.push(first ? a[i++] : b[j++])
    }
    f.push(
      frame(
        '一行已经耗尽',
        '余下的一段本身有序，且都不小于已输出的末项，直接接上。',
        board(),
        i < a.length ? 9 : 10,
      ),
    )
    res.push(...a.slice(i), ...b.slice(j))
    f.push(
      result(fmt(res), '两行中的每一项都正好进入结果一次。', [row('合并', res, [], range(res.length))], 11),
    )
    return lesson(
      '两个有序列表各自的首项是各行最小值。先拿走两者中较小的一项，余下仍是两个有序列表，重复这个选择就能合并。',
      '长度 m 和 n，时间 O(m+n)，新列表和剩余切片占 O(m+n) 空间。',
      '相等时只前进一边。循环后别忘了接上另一边，某一行最初就为空也一样。',
      '先移动第一行的 i，因为判断是小于等于。第二行的 1 留给下一轮。',
      f,
    )
  },
  230(variant = 0) {
    const a = variant ? [1, 3, 3, 1] : [1, 2, 1, 3, 5, 4, 7],
      res = []
    const f = [
      frame(
        '只让内部元素当候选',
        '首尾缺少一侧邻居，按题意跳过。用相邻三格检查中间项。',
        [row('输入', a, [0, a.length - 1], [], { 0: '跳过', [a.length - 1]: '跳过' })],
        3,
      ),
    ]
    for (let i = 1; i < a.length - 1; i++) {
      const ok = a[i] > a[i - 1] && a[i] > a[i + 1]
      if (ok) res.push(i)
      f.push(
        frame(
          ok ? '记录峰值下标' : '未通过双侧比较',
          `${a[i]} ${ok ? '严格大于' : '未能同时严格大于'}左右两数 ${a[i - 1]} 和 ${a[i + 1]}。`,
          [
            row('数值', a, [i - 1, i, i + 1], [], { [i]: '中' }),
            row('下标', range(a.length), i, res),
            row('已选', res),
          ],
          ok ? 5 : 4,
        ),
      )
    }
    f.push(
      result(
        fmt(res),
        '从左向右依次检查，收集到的下标自然升序。',
        [row('数值', a, res), row('下标', range(a.length), res)],
        6,
      ),
    )
    return lesson(
      '峰值由左右两个局部比较完全决定。让每个内部元素恰好当一次三格窗口的中心，不会重复或漏掉合法峰值。',
      'n 个数，时间 O(n)，输出 k 个下标占 O(k)，额外空间 O(1)。',
      '相等的邻居不能形成严格峰值。结果里要放下标，不能把峰顶的数值放进去。',
      '0 个。两个 3 都有一个与自己相等的邻居。',
      f,
    )
  },
  231(variant = 0) {
    const a = range(34, 1)
    let k = 0,
      turn = 0
    const f = [
      frame(
        variant ? '重点观察绕回起点' : '把圆环从报 1 的人展开',
        '从 1 号开始，数到 3 的人离开。下一位重新从 1 数起。',
        [row('原编号', a.slice(0, 8), 0, [], { 0: '起点' }), row('人数', [34])],
        2,
      ),
    ]
    while (a.length > 1) {
      const n = a.length,
        start = k % n
      const window = range(Math.min(8, n)).map((i) => a[(start + i) % n])
      const people = range(3).map((i) => a[(start + i) % n])
      k = (start + 2) % n
      const removed = a[k],
        wraps = start + 2 >= n
      a.splice(k, 1)
      turn++
      if (n <= 6 || (variant ? wraps || turn === 1 : turn <= 3)) {
        f.push(
          frame(
            `第 ${turn} 轮 · ${removed} 号退出`,
            `${wraps ? '绕过末尾后接着从头数。' : ''}从 ${people[0]} 号开始，往前数两步到 ${removed} 号。移除后${a.length > 1 ? `由 ${a[k % a.length]} 号接着报 1。` : '只剩最后一人。'}`,
            [
              row('当前圈', window, 2 % n),
              row('报数人', people, 2, [], { 0: '报1', 1: '报2', 2: '报3' }),
              row('剩余人数', [a.length]),
            ],
            6,
          ),
        )
      }
    }
    f.push(result(a[0], '共删除 33 人。列表只剩一个原始编号，返回它。', [row('原编号', a, 0)], 7))
    return lesson(
      '用列表保存仍在圈内的原编号。从报 1 的位置向前数两步就是报 3 的人，用当前人数取余实现绕圈。删除后，下一人自动移到被删位置。',
      '固定 34 人时规模恒定。推广到 n 人，列表中间删除使总时间 O(n²)，空间 O(n)。',
      '别用旧人数取余。删除后也不要额外前进一步，否则会错过应报 1 的人。',
      '4 号接着报 1，5 号报 2，6 号报 3，因此下一位出局的是 6 号。',
      f,
    )
  },
  232(variant = 0) {
    const s = variant ? 'A@B.CO' : 'a@b..com',
      [local, domain] = s.split('@'),
      at = domain.indexOf('..')
    const f = [
      frame(
        '检查整体格式',
        '只允许一个 @，不能有空格。先检查再分割，避免无法拆成两段。',
        [row('地址', s, s.indexOf('@'))],
        2,
      ),
      frame(
        '分开检查两侧',
        '本地部分和域名部分都有内容。接下来仅在域名内检查分隔点。',
        [row('本地', local), row('域名', domain)],
        5,
      ),
    ]
    if (at !== -1)
      f.push(
        result(
          'False',
          '域名中出现连续的两个点，中间没有内容。已经违反规则，无需继续。',
          [row('域名', domain, [at, at + 1])],
          8,
        ),
      )
    else {
      const t = domain.split('.').at(-1)
      f.push(
        frame(
          '取最后一段',
          `最后一个点后是 ${t}，长度为 ${t.length}，在允许的 2 至 5 之间。`,
          [row('域名', domain, range(t.length, domain.length - t.length))],
          10,
        ),
        result(
          'True',
          '末段的每个字符都是英文字母，题目列出的所有条件均通过。',
          [row('末段', t, [], range(t.length))],
          15,
        ),
      )
    }
    return lesson(
      '把要求拆成整体、域名、末段三层。按依赖顺序检查，任何一条失败就能确定整个地址不合格，通过全部检查才返回真。',
      '地址长 n，时间 O(n)，分割出的子串占 O(n) 空间。',
      '域名的连续点规则只检查 @ 右侧。按题目明列的规则判断，别给本地部分增加额外限制。',
      '域名 b..com 含连续点。校验在检查末段之前就会返回 False。',
      f,
    )
  },
  233(variant = 0) {
    const profit = variant ? 120 : 12,
      widths = [10, 10, 20, 20, 40, Infinity],
      rates = [1000, 750, 500, 300, 150, 100],
      amounts = [],
      bonuses = []
    let rest = profit,
      total = 0
    const f = [
      frame(
        '先分清各档宽度',
        `利润为 ${profit} 万元。前两档各能容纳 10 万元，最后一档没有上限。`,
        [
          row('宽度/万', [10, 10, 20, 20, 40, '不限']),
          row(
            '比例/%',
            rates.map((x) => x / 100),
          ),
        ],
        2,
      ),
    ]
    for (let i = 0; rest > 0; i++) {
      const x = Math.min(rest, widths[i]),
        bonus = x * rates[i]
      amounts.push(x)
      bonuses.push(bonus)
      rest -= x
      total += bonus
      f.push(
        frame(
          `分配第 ${i + 1} 档`,
          `${x} 万元按 ${rates[i] / 100}% 计提 ${bonus} 元。还剩 ${rest} 万元，累计奖金 ${total} 元。`,
          [
            row(
              '比例/%',
              rates.map((x) => x / 100),
              i,
            ),
            row('金额/万', amounts, i, range(i)),
            row('奖金/元', bonuses, i, range(i)),
          ],
          10,
        ),
      )
    }
    f.push(
      result(
        `${total} 元`,
        '所有档位的奖金相加。参考解以万分之一元为计算单位累加，最后再换回元。',
        [row('奖金/元', bonuses, range(bonuses.length))],
        12,
      ),
    )
    return lesson(
      '每一档只处理落在该范围内的利润。从剩余利润中取出不超过档宽的一段，计算本档提成并扣去这段金额。各段恰好覆盖原利润。',
      '固定六档，时间和空间均为 O(1)。若有 b 档，扫描时间 O(b)。',
      '档宽等于上下限之差。利润刚跨入新档时，前面各档已经算过的提成不变。',
      '只有 2 万元，即 20000 元。前 10 万元仍按 10% 计算，总奖金为 11500 元。',
      f,
    )
  },
  234(variant = 0) {
    const words = variant ? ['zaaaz', 'abc', 'ddee'] : ['a', 'bb', 'abb', 'ccc'],
      queries = variant ? ['cbd', 'dcce'] : ['dcce', 'c']
    const min = (s) => [...s].reduce((a, b) => (a < b ? a : b)),
      freq = (s) => {
        const first = min(s)
        return [...s].filter((x) => x === first).length
      }
    const nums = words.map(freq),
      res = []
    const f = [
      frame(
        '每个词先压缩成一个数',
        '先找字典序最小的字母，再统计这个字母出现几次。词表只做一次预处理。',
        [row('词表', words), row('最小字母', words.map(min)), row('频次', nums)],
        4,
      ),
    ]
    for (const q of queries) {
      const v = freq(q),
        ids = range(words.length).filter((i) => nums[i] > v)
      res.push(ids.length)
      f.push(
        frame(
          `查询 ${q}`,
          `最小字母 ${min(q)} 出现 ${v} 次。词表中严格超过 ${v} 次的有 ${ids.length} 项。`,
          [
            row(
              '查询',
              q,
              range(q.length).filter((i) => q[i] === min(q)),
            ),
            row('词表', words, ids),
            row('频次', nums, ids),
          ],
          8,
        ),
      )
    }
    f.push(
      result(
        fmt(res),
        '按查询原顺序填入各次命中的单词数量。',
        [row('查询', queries), row('命中数', res, range(res.length))],
        9,
      ),
    )
    return lesson(
      '比较只依赖每个词的最小字母频次。先给词表计算好这些值，每次查询就只需要和一组整数做比较。',
      '总字符数 L，词表 m 项、查询 q 项，时间 O(L+mq)，额外空间 O(m)，输出占 O(q)。',
      '找的是字典序最小的字母，再求该字母的次数。严格大于才入选。',
      '不计入。dcce 中最小字母 c 出现 2 次，词表中频次也为 2 只能算相等。',
      f,
    )
  },
  235(variant = 0) {
    const s = variant ? 'A!!a b' : 'Hi2HI',
      visible = s.replaceAll(' ', '␠')
    let buf = ''
    const d = new Map(),
      table = () => [row('单词', [...d.keys()]), row('次数', [...d.values()])]
    const f = [
      frame(
        '先准备临时字母串',
        '连续英文字母组成一词，数字、空白和标点都是边界。␠ 表示普通空格。',
        [row('文本', visible), row('暂存', [])],
        3,
      ),
    ]
    for (let i = 0; i <= s.length; i++) {
      const ch = s[i],
        end = i === s.length,
        letter = !end && /[A-Za-z]/.test(ch),
        word = buf
      if (letter) buf += ch.toLowerCase()
      else if (word) {
        d.set(word, (d.get(word) || 0) + 1)
        buf = ''
      }
      f.push(
        frame(
          end ? '检查末尾暂存' : letter ? '追加小写字母' : '碰到分隔符',
          letter
            ? `暂存串变为 ${buf}，还不能确定单词是否结束。`
            : word
              ? `把 ${word} 的次数加一，再清空暂存。`
              : '暂存为空，不产生空单词。',
          [scan(visible, i, '文本'), row('暂存', buf), ...table()],
          letter ? 6 : end ? 13 : word ? 10 : 7,
        ),
      )
    }
    f.push(
      result(
        [...d].map(([w, n]) => `${w} × ${n}`).join('，'),
        '返回以小写单词为键的字典。同一个词无论大小写都合并计数。',
        table(),
        14,
      ),
    )
    return lesson(
      '边读边积累连续的英文字母。只有到达分隔符或文本末尾，才知道一个词已经读全。此时统一计数并清空暂存串。',
      '文本长 n，平均时间 O(n)，字典与暂存串合计最多占 O(n) 空间。',
      '数字和标点都是分隔符，不能简单删除后把两侧单词连起来。最后若无分隔符也要结算。',
      '少算 1 次。数字 2 结束第一个 Hi，末尾还要把 HI 归到同一个 hi，最终共 2 次。',
      f,
    )
  },
  236(variant = 0) {
    const n = variant ? 4 : 3,
      stack = [],
      products = [],
      f = []
    for (let k = n; k >= 2; k--) {
      stack.push(k)
      const fact = range(k, 1).reverse()
      f.push(
        frame(
          `先求 ${k}!`,
          `求和函数暂时停在 ${k}。阶乘逐层拆到 1，每层先记住自己的乘数。`,
          [row('求和栈', stack, stack.length - 1), row('阶乘栈', fact, k - 1, range(k - 1))],
          5,
        ),
      )
      let p = 1
      for (let j = 2; j <= k; j++) {
        const old = p
        p *= j
        f.push(
          frame(
            `阶乘返回到 ${j}`,
            `${j} × ${old} = ${p}。${j === 2 && k < n ? '这个 2! 之前算过，当前实现没有缓存。' : '当前结果作为上一层的乘数。'}`,
            [
              row('求和栈', stack),
              row('阶乘栈', fact, k - j, range(j - 1, k - j + 1)),
              row('阶乘值', [p], 0),
            ],
            5,
          ),
        )
      }
      products.push(p)
      f.push(
        frame(
          '保存阶乘，继续求和',
          `${k}! = ${p}，还要加上从 1! 到 ${k - 1}! 的和。`,
          [row('求和栈', stack, stack.length - 1), row('待加项', products, products.length - 1)],
          8,
        ),
      )
    }
    let sum = 1
    f.push(
      frame(
        '求和的终点',
        '当 n 等于 1，直接返回 1，开始逐层做加法。',
        [row('待加项', products), row('部分和', [1], 0)],
        7,
      ),
    )
    while (stack.length) {
      const k = stack.pop(),
        p = products.pop(),
        old = sum
      sum += p
      f.push(
        frame(
          `求和返回到 ${k}`,
          `${k}! + 前 ${k - 1} 项之和 = ${p} + ${old} = ${sum}。`,
          [row('待加项', products), row('部分和', [sum], 0)],
          8,
        ),
      )
    }
    f.push(result(sum, `从 1! 到 ${n}! 的每一项都已经加入结果。`, [row('总和', [sum], 0)], 8))
    return lesson(
      '用两个函数分别描述乘法和加法。fact(k) 递归算 k!，solve(k) 把它加到前 k−1 项的和上。两者都在 1 结束。',
      '按每次算术为常数计，重复计算阶乘使时间 O(n²)，递归栈深 O(n)。',
      '返回时分清阶乘层做乘法，求和层做加法。若要减少重复计算，可同时返回当前阶乘与累计和。',
      '调用两次。求 3! 时内部会求一次 2!，随后求前两项之和又会求一次 2!。',
      f,
    )
  },
  237(variant = 0) {
    const n = variant ? 3 : 5,
      pending = [],
      f = []
    for (let i = n; i > 1; i--) {
      pending.push(i)
      f.push(
        frame(
          `保留 ${i}，递归到 ${i - 1}`,
          `先等 1 到 ${i - 1} 的和算好，再把 ${i} 加进去。栈右侧是最近一层。`,
          [row('等待相加', pending, pending.length - 1), row('下一层', [i - 1])],
          4,
        ),
      )
    }
    let sum = 1
    f.push(
      frame(
        '最小问题直接返回',
        '1 到 1 的和就是 1，递归不再向下展开。',
        [row('等待相加', pending), row('返回值', [1], 0)],
        3,
      ),
    )
    while (pending.length) {
      const k = pending.pop(),
        old = sum
      sum += k
      f.push(
        frame(
          `返回到第 ${k} 项`,
          `把先前等待的 ${k} 加回来，${k} + ${old} = ${sum}。`,
          [row('等待相加', pending), row('相加', [k, '+', old, '=', sum], 4)],
          4,
        ),
      )
    }
    f.push(
      result(
        sum,
        `所有等待中的加法已经完成，得到 1 到 ${n} 的和。`,
        [row('各项', range(n, 1), [], range(n)), row('总和', [sum], 0)],
        4,
      ),
    )
    return lesson(
      '把最后一项单独拿出，剩下恰好是规模小一的同类问题。每次递归少一项，在 1 处返回，逐层把拆走的项加回去。',
      'n 项各调用一次，时间 O(n)，调用栈占 O(n)。',
      '只调用下一层却没有 return，结果将无法传回上一层。递归参数必须逐步接近 1。',
      '返回 4 + 6 = 10。内层已经算出 1 到 3 的和，当前层只加 4。',
      f,
    )
  },
  238(variant = 0) {
    const s = variant ? 'hello' : 'abc',
      held = [],
      f = []
    for (let i = 0; i < s.length - 1; i++) {
      held.push(s[i])
      f.push(
        frame(
          `暂存首字符 ${s[i]}`,
          `先递归反转剩余的 ${s.slice(i + 1)}。当前首字符要等到这一层返回时才追加。`,
          [row('原串', s, i, range(i)), row('待追加', held, i), row('下一层', s.slice(i + 1))],
          4,
        ),
      )
    }
    let out = s.at(-1)
    f.push(
      frame(
        '只剩一个字符',
        `${out} 自己就是反转结果。从最内层开始返回。`,
        [row('待追加', held), row('返回值', out, 0)],
        3,
      ),
    )
    while (held.length) {
      const ch = held.pop(),
        old = out
      out += ch
      f.push(
        frame(
          `把 ${ch} 放到末尾`,
          `${old} + ${ch} 得到 ${out}。右端最后暂存的字母最先取出。`,
          [row('待追加', held), row('返回值', out, out.length - 1, range(out.length - 1))],
          4,
        ),
      )
    }
    f.push(
      result(
        out,
        '每个字符都随对应的一层返回，首字符最后才追加。',
        [row('原串', s, 0), row('反转后', out, out.length - 1)],
        4,
      ),
    )
    return lesson(
      '首字符反转后应当在最右端。把剩下的后缀交给递归，得到反转后的后缀再接上首字符。长度不超过 1 时可以原样返回。',
      '长度 n。Python 每层复制切片和拼接字符串，时间 O(n²)，同时保留的切片共占 O(n²)，栈深 O(n)。',
      '拼接顺序决定是否真的反转。首字符应接在子问题答案右边，空串也必须命中终止条件。',
      'a 放在 cb 的右端，得到 cba。',
      f,
    )
  },
  239(variant = 0) {
    const a = [1, 3, 5, 7, 9],
      target = variant ? 8 : 7
    let l = 0,
      r = a.length - 1
    const f = [
      frame(
        '保留左右两个端点',
        `在升序数组里寻找 ${target}，开始时下标 0 到 ${r} 都有可能。`,
        [row('下标', range(a.length)), row('有序值', a, [l, r], [], { [l]: 'L', [r]: 'R' })],
        2,
      ),
    ]
    while (l <= r) {
      const m = Math.floor((l + r) / 2),
        x = a[m],
        discarded = range(a.length).filter((i) => i < l || i > r)
      const marks = { [l]: 'L', [r]: 'R', [m]: l === r ? '单点' : l === m ? 'L/M' : 'M' }
      const board = [row('下标', range(a.length), m, discarded, marks), row('有序值', a, m, discarded)]
      f.push(
        frame(
          `检查下标 ${m}`,
          `(${l} + ${r}) 除以 2 向下取整为 ${m}。中点值为 ${x}，目标为 ${target}。`,
          board,
          4,
        ),
      )
      if (x === target) {
        f.push(result(m, `中点值与目标 ${target} 相等，返回它的下标 ${m}。`, board, 6))
        break
      }
      const right = x < target
      if (right) l = m + 1
      else r = m - 1
      f.push(
        frame(
          right ? '去掉左半边' : '去掉右半边',
          `${x} ${right ? '<' : '>'} ${target}，${right ? '左侧也都偏小' : '右侧也都偏大'}，中点一并排除。新边界 L = ${l}，R = ${r}。`,
          [
            row(
              '剩余区间',
              a,
              range(Math.max(0, r - l + 1), l),
              range(a.length).filter((i) => i < l || i > r),
            ),
          ],
          right ? 8 : 10,
        ),
      )
    }
    if (l > r)
      f.push(
        result(-1, '左端越过右端，候选区间为空，目标不存在。', [row('有序值', a, [], range(a.length))], 11),
      )
    return lesson(
      '在升序数组中，如果中点小于目标，那么中点及左侧全都太小。另一种情况对称。每一步排除约一半元素，尚未排除的闭区间始终容纳所有可能答案。',
      'n 个元素，时间 O(log(n+1))，额外空间 O(1)。',
      '闭区间在 L 等于 R 时还有一个候选，必须再查一次。移动边界要越过已经比过的中点。',
      '左边界移到下标 3。中点下标 2 的值是 5，小于 7，所以下标 0 到 2 全部排除。',
      f,
    )
  },
  240(variant = 0) {
    const focus = variant ? 8 : 4,
      wanted = variant ? 11 : 18,
      answers = []
    const f = [
      frame(
        '只枚举公鸡与母鸡',
        '100 文最多买 20 只公鸡或 33 只母鸡。两者确定后，小鸡数由总数 100 唯一决定。',
        [row('类别', ['公鸡', '母鸡', '小鸡']), row('单价', ['5', '3', '1/3']), row('上限', [20, 33, 100])],
        4,
      ),
    ]
    const hens = range(7, wanted - 3),
      chicks = hens.map((h) => 100 - focus - h),
      ids = range(hens.length).filter((i) => chicks[i] % 3 === 0),
      costs = chicks.map((x, i) => (x % 3 ? '×' : focus * 5 + hens[i] * 3 + x / 3))
    f.push(
      frame(
        `固定 ${focus} 只公鸡`,
        '截取这一行的七个候选。每多一只母鸡就少一只小鸡，只有小鸡能整分为三只一组时才算费用。',
        [row('母鸡', hens, ids), row('小鸡', chicks, ids)],
        5,
      ),
      frame(
        '再验总价',
        '跳过无法整组购买的列，其余按公鸡每只 5 文、母鸡每只 3 文、小鸡每组 1 文计算。',
        [row('母鸡', hens, 3), row('小鸡', chicks, 3), row('总价', costs, 3)],
        6,
      ),
    )
    for (let c = 0; c <= 20; c++)
      for (let h = 0; h <= 33; h++) {
        const x = 100 - c - h
        if (x >= 0 && x % 3 === 0 && 5 * c + 3 * h + x / 3 === 100) answers.push([c, h, x])
      }
    const table = () =>
      ['公鸡', '母鸡', '小鸡'].map((label, i) =>
        row(
          label,
          answers.map((a) => a[i]),
          answers.findIndex((a) => a[0] === focus),
        ),
      )
    f.push(
      frame(
        '留下可行组合',
        `公鸡、母鸡、小鸡共 ${focus} + ${wanted} + ${chicks[3]} = 100 只，合计 ${5 * focus} + ${3 * wanted} + ${chicks[3] / 3} = 100 文。`,
        [
          row('鸡种', ['公鸡', '母鸡', '小鸡']),
          row('只数', [focus, wanted, chicks[3]]),
          row('花费', [5 * focus, 3 * wanted, chicks[3] / 3], 2),
        ],
        7,
      ),
      result(
        '共 4 组解',
        '每列是一组，按公鸡数递增列出。' + answers.map((a) => '(' + a.join(', ') + ')').join('、') + '。',
        table(),
        8,
      ),
    )
    return lesson(
      '用鸡的总数消去第三重循环。枚举公鸡和母鸡后先判断小鸡能否成组，再检查总价。所有合法解都在预算给出的范围内。',
      '题目规模固定。若预算和鸡数均为 n，双层枚举时间 O(n²)，不计结果的额外空间 O(1)。',
      '枚举从 0 开始，允许某种鸡一只也不买。先验证小鸡数是 3 的倍数，才能整除计价。',
      '还有 100 − 4 − 18 = 78 只小鸡，共 26 组，正好花 26 文。',
      f,
    )
  },
  241(variant = 0) {
    const [h, feet] = variant ? [10, 25] : [35, 94],
      extra = feet - 2 * h,
      rabbits = extra / 2
    const f = [
      frame(
        '先按全部是鸡计算',
        `每个头配两只脚。${h} 个头先用去 ${2 * h} 只脚。`,
        [row('总头数', [h]), row('基准脚数', [h, '×', 2, '=', 2 * h], 4)],
        2,
      ),
      frame(
        '两只额外的脚换一只兔',
        `实际脚数减去基准得 ${extra}。每把一只鸡换成一只兔，头数不变，脚数增加 2。`,
        [
          row('多出的脚', [feet, '−', 2 * h, '=', extra], 4),
          row('除以 2', [Math.floor(rabbits), '余', extra % 2], 2),
        ],
        2,
      ),
    ]
    if (extra % 2)
      f.push(
        result(
          '(0, 0)',
          '额外脚数为奇数，无法全部分成两只脚一组，无整数解。',
          [row('剩余', [extra % 2], 0)],
          3,
        ),
      )
    else
      f.push(
        frame(
          '核对数量非负',
          `兔数 ${extra} ÷ 2 = ${rabbits}，鸡数 ${h} − ${rabbits} = ${h - rabbits}，两者都非负。`,
          [row('动物', ['鸡', '兔']), row('只数', [h - rabbits, rabbits])],
          6,
        ),
        result(
          `(${h - rabbits}, ${rabbits})`,
          `两项合计 ${h} 个头，脚数 ${2 * (h - rabbits)} + ${4 * rabbits} = ${feet}。先返回鸡数，再返回兔数。`,
          [
            row('动物', ['鸡', '兔']),
            row('只数', [h - rabbits, rabbits]),
            row('脚数', [2 * (h - rabbits), 4 * rabbits]),
          ],
          8,
        ),
      )
    return lesson(
      '从脚数中减去两倍头数，鸡的贡献恰好抵消，只留下每只兔多出的两只脚。由这个差唯一确定兔数，鸡数再由总头数确定。',
      '只做固定次数的整数运算，时间与额外空间 O(1)。',
      '整除之前先验奇偶。即便除得尽，若任一数量为负也应当返回 (0, 0)。',
      '25 − 2 × 10 = 5，奇数不能被 2 整除，在检查余数时即可判定无解。',
      f,
    )
  },
  242(variant = 0) {
    const n = variant ? 30 : 100,
      nums = range(Math.floor(Math.sqrt(n)), 1).map((x) => x * x),
      ids = []
    const f = [
      frame(
        '只枚举可能的平方数',
        `从 1² 开始，直到下一项将超过 ${n}。跳过所有非平方数。`,
        [row('根', range(nums.length, 1)), row('平方', nums)],
        4,
      ),
    ]
    nums.forEach((x, i) => {
      let v = x,
        s = 0
      const digits = []
      while (v) {
        digits.push(v % 10)
        s += v % 10
        v = Math.floor(v / 10)
      }
      if (s % 2 === 0) ids.push(i)
      f.push(
        frame(
          `${i + 1}² = ${x}`,
          `从个位起相加，${digits.join(' + ')} = ${s}，为${s % 2 ? '奇数，跳过' : '偶数，保留'}。`,
          [row('平方', nums, i, ids), row('拆位', digits), row('数位和', [s], 0)],
          s % 2 ? 11 : 12,
        ),
      )
    })
    f.push(
      result(
        fmt(ids.map((i) => nums[i])),
        '每个候选都满足平方数条件，标出的项还满足数位和为偶数。',
        [row('平方', nums, ids)],
        14,
      ),
    )
    return lesson(
      '所有正平方数都能由递增的正整数平方生成。只遍历这些候选，再用除以 10 的商和余数逐位累加，检查总和的奇偶性。',
      '上界 n，最多 √n 个候选。时间 O(√n log(n+1))，不计结果，额外空间 O(1)。',
      '拆位要用平方数的副本，否则循环结束时只剩 0。检测数位和的奇偶性，不要检测原数。',
      '16 的数位和为 7，是奇数。64 的数位和为 10，是偶数，所以只留 64。',
      f,
    )
  },
  243(variant = 0) {
    let n = variant ? 26 : 701
    const chars = [],
      f = [
        frame(
          '把 A 到 Z 映射到 0 到 25',
          `列号 ${n} 从 1 开始计数。要用余数选字母，先把每一轮的起点从 1 调到 0。`,
          [
            row('列号', [1, 2, '…', 25, 26]),
            row('减一', [0, 1, '…', 24, 25]),
            row('字母', ['A', 'B', '…', 'Y', 'Z']),
          ],
          2,
        ),
      ]
    while (n > 0) {
      const d = n - 1,
        r = d % 26,
        q = Math.floor(d / 26),
        c = String.fromCharCode(65 + r)
      f.push(
        frame(
          '先减一，再除以 26',
          `${n} − 1 = ${d}。整除得 ${q}，余 ${r}，对应字母 ${c}。`,
          [row('除法', [d, '=', q, '×', 26, '+', r], 6), row('字母', [c], 0)],
          6,
        ),
      )
      chars.push(c)
      n = q
      f.push(
        frame(
          '先得到低位字母',
          `已取到 ${chars.length} 位。${q ? '商为 ' + q + '，下一轮继续减一。' : '商为 0，所有位都已取出。'}`,
          [row('读取顺序', chars, chars.length - 1), row('剩余列号', [q])],
          7,
        ),
      )
    }
    const name = chars.slice().reverse().join('')
    f.push(
      result(
        name,
        '最先取出的余数属于最右边的字母，反转读取顺序后拼接。',
        [row('读取顺序', chars, 0), row('列名', name, name.length - 1)],
        8,
      ),
    )
    return lesson(
      '列号可以写成 26 × 前缀列号 + 末位值，其中末位值在 1 到 26 之间。先减 1 让末位落在 0 到 25，取余选字母，取商得到前缀。',
      '列号 n，所需字母数 d 约为 log₂₆(n+1)。时间与空间均为 O(d)。',
      '每次迭代都要减一。刚好是 26 的倍数时直接取余会得到 0，把 Z 错写成 A。',
      '得到 Z。26 减 1 得 25，取余后对应从 A 起数的第 26 个字母。',
      f,
    )
  },
  244(variant = 0) {
    const s = variant ? 'Abc321!@' : 'Abc123!@',
      flags = [false, false, false, false],
      names = ['大写', '小写', '数字', '特殊']
    const f = [
      frame(
        '先核对长度',
        `共有 ${s.length} 个字符，达到题目要求的 8 个。接下来确认四类字符是否齐全。`,
        [row('输入', s)],
        2,
      ),
    ]
    const first = []
    for (const [i, c] of [...s].entries()) {
      const k = [/[A-Z]/, /[a-z]/, /[0-9]/, /[!@#$%^&*]/].findIndex((re) => re.test(c))
      if (k >= 0 && !flags[k]) {
        flags[k] = true
        first.push(i)
        f.push(
          frame(
            `发现${names[k]}字符`,
            `${c} 使“${names[k]}”条件成立。后续的同类字符不用重复计数。`,
            [
              row('输入', s, i, first),
              row('类别', names, k),
              row(
                '已满足',
                flags.map((v) => (v ? '是' : '·')),
                k,
              ),
            ],
            7 + k * 2,
          ),
        )
      }
    }
    let bad = -1
    for (let i = 0; i < s.length - 2; i++) {
      const w = s.slice(i, i + 3),
        homogeneous = /^([a-zA-Z]{3}|[0-9]{3})$/.test(w),
        nums = [...w].map((x) => x.charCodeAt(0))
      const inc = homogeneous && nums[1] - nums[0] === 1 && nums[2] - nums[1] === 1
      f.push(
        frame(
          `检查 ${w}`,
          homogeneous
            ? inc
              ? '两个编码差都是 1，发现禁止的连续升序。'
              : `相邻编码差为 ${nums[1] - nums[0]} 和 ${nums[2] - nums[1]}，未同时满足加 1。`
            : '这三格不是全字母或全数字，继续右移。',
          [row('输入', s, range(3, i)), row('编码', nums, inc ? range(3) : [])],
          homogeneous ? 19 : 18,
        ),
      )
      if (inc) {
        bad = i
        break
      }
    }
    f.push(
      result(
        bad < 0 ? 'True' : 'False',
        bad < 0
          ? '长度和字符类别合格，所有三字符窗口都通过了本题检查。'
          : `即使类别齐全，${s.slice(bad, bad + 3)} 仍违反了题目的升序限制。`,
        [row('输入', s, bad < 0 ? [] : range(3, bad))],
        bad < 0 ? 21 : 20,
      ),
    )
    return lesson(
      '分开处理整体条件和局部禁例。第一遍记录出现过的字符类别，第二遍用长度为 3 的窗口检查每段是否全是字母或全是数字且编码逐次加一。',
      '输入长 n，两次线性扫描，时间 O(n)，四个标记和定长窗口占 O(1) 空间。',
      '不要先转小写，这会误判 Abc。降序数字也不属于题目禁止的升序。这里只演示题设规则。',
      '连续的 123。它们都是数字，编码每次加 1，所以返回 False。',
      f,
    )
  },
  245(variant = 0) {
    const words = variant ? ['Hi!', 'hi', 'Hi+'] : ['jkl+', '?jkl!', 'go', 'go?'],
      d = new Map()
    const f = [
      frame(
        '按空白拆词',
        '输入中的标点只出现在词的边缘。先拆出每个词，再处理其首尾。',
        [row('原词', words)],
        3,
      ),
    ]
    const table = () => [row('键', [...d.keys()]), row('频次', [...d.values()])]
    words.forEach((w, i) => {
      const clean = w.replace(/^[@+;:?!.,]+|[@+;:?!.,]+$/g, ''),
        l = w.indexOf(clean),
        before = d.get(clean) || 0
      const removed = range(w.length).filter((k) => k < l || k >= l + clean.length)
      f.push(
        frame(
          '清理首尾标点',
          removed.length ? `从 ${w} 两端去掉指定标点，得到 ${clean}。` : '这个词两端没有指定标点，保持原样。',
          [scan(words, i, '原词'), row('字符', w, removed), row('清理后', clean)],
          4,
        ),
      )
      d.set(clean, before + 1)
      f.push(
        frame(
          before ? '命中已有单词' : '新建词条',
          `${clean} 原有 ${before} 次，现在加到 ${before + 1} 次。`,
          table(),
          7,
        ),
      )
    })
    f.push(
      result(
        [...d].map(([w, n]) => `${w} × ${n}`).join('，'),
        '返回字典。大小写按原文本保留，指定的首尾标点不进入键。',
        table(),
        8,
      ),
    )
    return lesson(
      '先让同一个词的不同标点形式得到相同的键，再更新字典。对新键默认从 0 开始，每读到一次就加一。',
      '总字符数 n，平均时间 O(n)，分词与字典合计空间 O(n)。',
      'strip 只去除首尾的指定字符。本题没有要求转小写，与 hwc235 的规则不同。',
      '只有一个键 jkl，计数为 2。两个词清洗后都变成 jkl。',
      f,
    )
  },
  246(variant = 0) {
    const a = variant ? [1, 3, 1] : [3, 0, 6, 1, 5],
      ranks = range(a.length, 1)
    const f = [
      frame(
        '按被引次数从高到低排序',
        '要判断有无 h 篇论文至少被引 h 次，只需看排序后第 h 篇能不能达标。',
        [row('原始引用', a)],
        2,
      ),
    ]
    a.sort((a, b) => b - a)
    let h = 0
    for (const [i, c] of a.entries()) {
      const ok = c >= i + 1
      f.push(
        frame(
          `尝试 h = ${i + 1}`,
          ok
            ? `第 ${i + 1} 篇有 ${c} 次引用，前面每篇也都达标。`
            : `第 ${i + 1} 篇只有 ${c} 次引用。后面引用更少或相等，门槛却更高，可以停止。`,
          [row('排名', ranks, i, range(i)), row('引用', a, i, range(i))],
          ok ? 6 : 8,
        ),
      )
      if (!ok) break
      h = i + 1
    }
    f.push(
      result(
        h,
        `至少有 ${h} 篇论文被引用了 ${h} 次或更多，无法再提高门槛。`,
        [row('排名', ranks, range(h)), row('引用', a, range(h))],
        9,
      ),
    )
    return lesson(
      '降序排列后，前 h 篇中引用最少的是第 h 篇。它达到 h 就足够，一旦它未达到，任何更靠后的排名只会更难满足。',
      '有 n 篇论文，排序耗时 O(n log n)，扫描 O(n)，有序副本占 O(n)。',
      '排名从 1 开始，下标从 0 开始。比较的是引用数与 i + 1，相等也符合要求。',
      '第 4 篇只有 1 次引用，只有前两篇至少被引 4 次。第 3 篇恰好达标，H 指数为 3。',
      f,
    )
  },
  247(variant = 0) {
    const n = variant ? 6 : 5
    let s = '1'
    const f = [
      frame(
        '第一项只有一个 1',
        `要得到第 ${n} 项，需要从第一项开始做 ${n - 1} 轮描述。每段先写个数，再写数字。`,
        [row('第 1 项', s, 0)],
        2,
      ),
    ]
    for (let k = 2; k <= n; k++) {
      let next = ''
      for (let i = 0, j; i < s.length; i = j) {
        j = i + 1
        while (j < s.length && s[j] === s[i]) j++
        next += String(j - i) + s[i]
        f.push(
          frame(
            `生成第 ${k} 项`,
            `下标 ${i} 到 ${j - 1} 连续出现 ${j - i} 个 ${s[i]}，追加 ${j - i}${s[i]}。${j === s.length ? '本轮已读完。' : '下一段从不同数字开始。'}`,
            [
              row('上一项', s, range(j - i, i), range(i), { [i]: '起', [j]: '下段' }),
              row('新一项', next, [next.length - 2, next.length - 1], range(next.length - 2)),
            ],
            11,
          ),
        )
      }
      s = next
    }
    f.push(
      result(
        s,
        `完成 ${n - 1} 次整行转换，得到第 ${n} 项。数字保留为字符串。`,
        [row(`第 ${n} 项`, s, [], range(s.length))],
        14,
      ),
    )
    return lesson(
      '把上一项从左到右分成连续同值段。左端 i 固定，右端 j 走到第一个不同字符，段长为 j−i。写下段长和字符，再令 i 移到 j。',
      '前 n 项总字符数为 S，最长一项长 L，时间 O(S)，额外空间 O(L)。',
      '同一数字隔开后要分开描述。生成下一项时另开缓冲区，避免把刚写出的数字又读一遍。',
      '中间的 2 把它们隔开了。1211 要读作一个 1、一个 2、两个 1，拼出 111221。',
      f,
    )
  },
}
