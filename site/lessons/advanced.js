// Each row snapshots its cells when the algorithm visits a decision point.
// Displays are deliberately small so both traces can be stepped in either direction.
const seq = (n, from = 0) => Array.from({ length: n }, (_, i) => i + from)
const sum = (xs) => xs.reduce((a, b) => a + b, 0)
const row = (label, values, hot = [], done = [], marks = {}) => ({
  label,
  cells: values.length ? [...values] : ['∅'],
  hot: [...hot],
  done: [...done],
  marks: { ...marks },
})
const grid = (a, focus = [], used = []) =>
  a.map((line, i) =>
    row(
      `第${i + 1}行`,
      line,
      focus.filter(([r]) => r === i).map(([, c]) => c),
      used.filter(([r]) => r === i).map(([, c]) => c),
    ),
  )
const groups = (label, cells, n = 5) =>
  seq(Math.max(1, Math.ceil(cells.length / n))).map((i) =>
    row(i ? '续' : label, cells.slice(i * n, (i + 1) * n)),
  )
const freq = (s) => {
  const f = {}
  for (const c of s) f[c] = (f[c] || 0) + 1
  return f
}
const cross = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]
function story(idea, cost, trap, answer) {
  const frames = []
  return {
    add(title, text, rows, line) {
      frames.push({ title, text, rows, line })
    },
    finish(title, text, rows, line) {
      frames.push({ title, text, rows, line })
      return { idea, cost, trap, answer, frames }
    },
  }
}

export default {
  401(variant = 0) {
    const t = story(
      '升序数组中，两端都入选时，中间的数不会比两端都远，答案可以取连续 k 项。相邻窗口只差两个端点，随着窗口右移，左端到目标的有向差减小、右端的增大，所以可以二分第一次不必右移的位置。',
      'n 项中二分 O(log(n−k+1))，复制答案 O(k)，额外空间 O(1)。',
      '窗口起点最大是 n−k。比较的是 mid 和 mid+k，两者不会同时出现在同一个 k 项窗口里。',
      '中间 k−1 项完全一样。两端等距时题目优先小数，左端较小，保留左窗。',
    )
    const a = [1, 2, 3, 4, 5, 6, 7],
      k = 4,
      x = variant ? 6 : 3,
      starts = seq(a.length - k + 1)
    let l = 0,
      h = a.length - k
    t.add(
      '先数窗口',
      `目标 ${x}，取 ${k} 项。二分的对象是下方的起点下标。`,
      [row('有序数组', a), row('候选起点', starts)],
      2,
    )
    while (l < h) {
      const m = (l + h) >> 1,
        shift = x - a[m] > a[m + k] - x
      const windows = [
        row('两窗并集', a, [m, m + k], seq(k - 1, m + 1), { [m]: '移出', [m + k]: '移入' }),
        row('左窗', a.slice(m, m + k), [0]),
        row('右窗', a.slice(m + 1, m + k + 1), [k - 1]),
      ]
      if (shift) l = m + 1
      else h = m
      t.add(
        shift ? '右移更近' : '保留左窗',
        `${x} − ${a[m]} ${shift ? '>' : '≤'} ${a[m + k]} − ${x}，候选起点缩到 [${l}, ${h}]。`,
        windows,
        shift ? 6 : 8,
      )
    }
    return t.finish(
      `答案 [${a.slice(l, l + k)}]`,
      `起点只剩 ${l}，连续取出 ${k} 个数即可。`,
      [row('有序数组', a, seq(k, l))],
      9,
    )
  },
  402(variant = 0) {
    const t = story(
      '把每位与左邻位做异或。计数加一时，一段低位会一起翻转。这一段内部相邻两位的异或值不变，只有最左边与外部的交界会变。',
      'n 位，共 2ⁿ 项。按整字运算，时间 O(2ⁿ)，输出空间 O(2ⁿ)。',
      '先把 i 右移一位，再与原数异或。右移后的高位补零。',
      '3 对应 011 异或 001 得 010。4 对应 100 异或 010 得 110，只有最高位变了。',
    )
    const n = variant ? 2 : 3,
      bits = (i) => i.toString(2).padStart(n, '0'),
      out = []
    for (let i = 0; i < 2 ** n; i++) {
      const x = i ^ (i >> 1),
        b = bits(x),
        diff = seq(n).filter((j) => i && bits(out.at(-1))[j] !== b[j])
      t.add(
        `第 ${i} 项`,
        `${i} 与右移一位的 ${i >> 1} 异或，得到 ${x}。${i ? '比上一项只翻转了高亮位。' : '从全零出发。'}`,
        [
          row('原数', bits(i)),
          row('右移', bits(i >> 1)),
          row('异或', b, diff),
          ...(i ? [row('上一项', bits(out.at(-1)), diff)] : []),
        ],
        4,
      )
      out.push(x)
    }
    return t.finish(
      '格雷码序列',
      `答案为 [${out}]。末项 ${bits(out.at(-1))} 回到全零时，也只翻转最高位。`,
      [row('十进制', out), row('二进制', out.map(bits), [0, out.length - 1])],
      5,
    )
  },
  403(variant = 0) {
    const t = story(
      '先排序，每次从上一次选中的位置继续，保证路径非递减。每种组合恰有一种这样的写法。正数只会让余量下降，遇到第一个过大的候选就可以结束这一层。',
      'm 个候选，深度上限 D = 目标 ÷ 最小值向下取整。访问 V 个节点，输出 L 个数字。时间 O(m log m + V + L)，辅助空间 O(m+D)。',
      '递归传当前下标 i，传 i+1 会漏掉重复选同一个数的方案。收集答案要复制路径。',
      '再次选 3 表示增加一个 3。回头选 2 会重复已经从 2 开始的组合。',
    )
    const a = variant ? [2, 3, 5] : [2, 3, 6, 7],
      target = variant ? 5 : 7,
      path = [],
      out = []
    const view = (i, r) => [row('候选', a, [i], seq(i)), row('已选', path), row('余量', [r])]
    t.add(`目标 ${target}`, '候选已排序，可以重复选同一项。', [row('候选', a)], 2)
    function visit(start, r) {
      if (!r) {
        out.push(path.join('+'))
        t.add('余量归零', '保存当前路径的副本，再退回上一个选择点。', view(start, r), 7)
        return
      }
      for (let i = start; i < a.length; i++) {
        if (a[i] > r) {
          t.add('剪去本层后续', `${a[i]} 已大于 ${r}，后面的数更大。`, view(i, r), 11)
          break
        }
        path.push(a[i])
        t.add(
          `选入 ${a[i]}`,
          `${r} − ${a[i]} = ${r - a[i]}。下一层仍可从 ${a[i]} 开始。`,
          view(i, r - a[i]),
          13,
        )
        visit(i, r - a[i])
        path.pop()
        t.add('撤销选择', `移走末尾的 ${a[i]}，余量恢复到 ${r}，改试下一项。`, view(i, r), 14)
      }
    }
    visit(0, target)
    return t.finish(`找到 ${out.length} 组`, `每一格都是和为 ${target} 的完整组合。`, [row('答案', out)], 16)
  },
  404(variant = 0) {
    const t = story(
      '从左到右构造，打开的括号不能超过 n，闭合次数不能超过已打开次数。这两个限制保证任何前缀都合法，长度达到 2n 时两边恰好用完。',
      '令 V 为合法前缀数。Python 拼接字符串时间 O(nV)，递归链保存前缀最多 O(n²)，另计输出。',
      '只检查最终数量相等会放过 )( 这样的前缀。每次添加右括号前都要检查还有没有待匹配的左括号。',
      '不能。此时左右各用了一个，没有未闭合的左括号。接下来只能再开一个。',
    )
    const n = variant ? 2 : 3,
      out = []
    function visit(o, c, s) {
      const choices = [...(o < n ? ['('] : []), ...(c < o ? [')'] : [])]
      const rows = [row('当前串', s), row('未闭合', [o - c]), row('可接', choices)]
      if (!choices.length) {
        out.push(s)
        t.add('完成一条路径', `${s} 的 ${n} 对括号都已匹配。返回上一处岔路。`, rows, 5)
        return
      }
      t.add(
        `已开 ${o}，已闭 ${c}`,
        o === c
          ? '没有待闭合的括号，只能向左括号分支走。'
          : o === n
            ? '左括号用完，剩下的只能依次闭合。'
            : '还有待闭合的括号，也有未用的左括号。先探索打开，再回到这里探索闭合。',
        rows,
        o < n ? 7 : 9,
      )
      if (o < n) visit(o + 1, c, s + '(')
      if (c < o) visit(o, c + 1, s + ')')
    }
    visit(0, 0, '')
    return t.finish(
      `${n} 对括号，共 ${out.length} 种`,
      '每一条从根到叶的路径恰好对应一个合法字符串。',
      [row('答案', out)],
      12,
    )
  },
  405(variant = 0) {
    const t = story(
      '内层方括号先展开。进入一层前把外面的前缀和倍数打包压栈，出来时最近的一份记录正好属于当前右括号。这样每层只维护自己的片段。',
      '输入长 n，输出长 L，C 为各次字符串构造的总字符数。时间 O(n+C)，空间 O(n+L)。',
      '读到数字要用旧值乘 10 再加新位。左括号后重置片段和倍数，避免嵌套时串层。',
      '当前串为 acc。弹出前缀 a 和倍数 2，再接上两份 c。最外层的 3 还在栈里。',
    )
    const s = variant ? '2[b]3[a]' : '3[a2[c]]',
      stack = []
    let num = 0,
      cur = ''
    ;[...s].forEach((c, i) => {
      let msg, line
      if (c === '[') {
        stack.push([cur, num])
        cur = ''
        num = 0
        msg = '外层前缀和倍数入栈，新的一层从空串开始。'
        line = 9
      } else if (c === ']') {
        const [p, k] = stack.pop()
        msg = `恢复前缀 ${p || '∅'}，接上 ${k} 份 ${cur}。`
        cur = p + cur.repeat(k)
        line = 14
      } else if (/\d/.test(c)) {
        num = 10 * num + Number(c)
        msg = `累积倍数到 ${num}，等左括号到来。`
        line = 7
      } else {
        cur += c
        msg = '把这个字母接到当前层末尾。'
        line = 16
      }
      t.add(
        `读到 ${c}`,
        msg,
        [
          row('编码', s, [i], seq(i)),
          row(
            '栈底→顶',
            stack.map(([p, k]) => `${p || '∅'} ×${k}`),
          ),
          row('当前串', cur),
        ],
        line,
      )
    })
    return t.finish(`解码为 ${cur}`, '读完所有字符，栈已经清空。', [row('结果', cur)], 17)
  },
  406(variant = 0) {
    const t = story(
      '相邻房屋不能同时选，首尾至少放弃一间。分别去尾、去首，就得到两条普通街道。走到每间房时，比较沿用上一步和隔一间再加上当前金额。',
      'n 间房，时间 O(n)。滚动状态 O(1)，参考解的两次切片还需 O(n) 空间。',
      '只有一间房时，去首和去尾都会留下空数组，要提前返回这一间的金额。',
      '不会。去首和去尾的两个子问题都允许跳过另一端，首尾都没选的方案在两边都能取到。',
    )
    const a = variant ? [2, 3, 2] : [1, 2, 3, 1],
      n = a.length,
      bests = []
    t.add(
      '把圆环拆成两条街道',
      '首尾相邻，不能同时收入。下方分别拿掉一端。',
      [row('原环', a, [0, n - 1]), row('去尾', a.slice(0, -1)), row('去首', a.slice(1))],
      12,
    )
    for (const start of [0, 1]) {
      const dp = [0, 0]
      for (let i = start; i < start + n - 1; i++) {
        const skip = dp.at(-1),
          take = dp.at(-2) + a[i]
        dp.push(Math.max(skip, take))
        t.add(
          `${start ? '去首' : '去尾'} · 第 ${i + 1} 间`,
          `跳过可保留 ${skip}，选这间得 ${dp.at(-3)} + ${a[i]} = ${take}。记录较大值 ${dp.at(-1)}。`,
          [
            row('原环', a, [i], [start ? 0 : n - 1], { [start ? 0 : n - 1]: '禁用' }),
            row('沿街金额', a.slice(start, start + n - 1), [i - start]),
            row('累计最优', dp.slice(2), [i - start]),
          ],
          10,
        )
      }
      bests.push(dp.at(-1))
    }
    return t.finish(
      `最多 ${Math.max(...bests)}`,
      '两个方案可以重叠，只取两边最佳结果中的较大值。',
      [row('去尾 / 首', bests, [bests.indexOf(Math.max(...bests))])],
      12,
    )
  },
  407(variant = 0) {
    const t = story(
      '固定右端点，左端越靠左越长。维护一个无重复窗口和一个装有窗口字符的集合。新字符重复时只移走足够多的左端字符，得到以当前位置结尾的最长合法子串。',
      'n 个字符，每个最多进出窗口各一次，平均时间 O(n)，空间 O(min(n, 字符种数上限))。',
      '收缩要用 while。移走一次左端不一定能移到重复的字符。更新答案时右边界已包含在内，长度为 R−L+1。',
      '移走 p 后窗口还含有第一个 w。必须再移走这个 w，第二个 w 才能入窗。',
    )
    const s = variant ? 'abba' : 'pwwkew',
      seen = new Set()
    let l = 0,
      best = ''
    function view(r) {
      return [
        row('字符', s, [r], seq(l), l === r ? { [r]: 'L=R' } : { [l]: 'L', [r]: 'R' }),
        row('集合', [...seen]),
        row('最长', best),
      ]
    }
    ;[...s].forEach((x, r) => {
      while (seen.has(x)) {
        const old = s[l++]
        seen.delete(old)
        t.add(
          `重复 ${x}，移走 ${old}`,
          seen.has(x) ? `集合里仍有 ${x}，左端还得右移。` : `旧的 ${x} 已移走，可以接纳新的 ${x}。`,
          view(r),
          8,
        )
      }
      seen.add(x)
      const win = s.slice(l, r + 1)
      if (win.length > best.length) best = win
      t.add(
        `加入 ${x}`,
        `子串 ${win} 无重复，长度 ${r} − ${l} + 1 = ${win.length}。历史最长 ${best.length}。`,
        view(r),
        10,
      )
    })
    return t.finish(
      `最长长度 ${best.length}`,
      `${best} 是一个符合条件的最长连续子串。`,
      [row('原串', s, seq(best.length, s.indexOf(best)))],
      11,
    )
  },
  408(variant = 0) {
    const t = story(
      '把两串沿行列排开。每格表示恰好在这对字符结尾的连续匹配长度。相等时只能从左上角延长，失配则长度归零。按第一串从左到右扫描，只在严格变长时换答案。',
      '两串长度 m、n，时间 O(mn)，滚动两行占 O(n)。',
      '若把左方或上方最大值带过来，就可能跨过失配位置，破坏连续性。',
      'abc 和 xyz 同长。扫描时先遇到 abc，后来的 xyz 没有严格变长，所以保留更靠左的 abc。',
    )
    const [a, b] = variant ? ['abcxyz', 'xyzabc'] : ['ABABC', 'BABCA']
    let prev = Array(b.length + 1).fill(0),
      best = ''
    ;[...a].forEach((c, i) => {
      const next = prev.map(() => 0),
        hits = []
      ;[...b].forEach((x, j) => {
        if (x !== c) return
        next[j + 1] = 1 + prev[j]
        hits.push(j)
        if (next[j + 1] > best.length) best = a.slice(i + 1 - next[j + 1], i + 1)
      })
      t.add(
        `对齐 ${c}`,
        `相同列取左上角加一，其余归零。当前保留 ${best || '空串'}。`,
        [
          row('第一串', a, [i]),
          row(
            '第二串',
            ['∅', ...b],
            hits.map((j) => j + 1),
          ),
          row('上一行', prev, hits),
          row(
            '本行',
            next,
            hits.map((j) => j + 1),
          ),
        ],
        8,
      )
      prev = next
    })
    return t.finish(
      `最长公共子串 ${best}`,
      '高亮区在两串中都连续，长度相同的答案取第一串中最靠左的。',
      [
        row('第一串', a, seq(best.length, a.indexOf(best))),
        row('第二串', b, seq(best.length, b.indexOf(best))),
      ],
      12,
    )
  },
  409(variant = 0) {
    const t = story(
      '字典序由第一处差异决定。更小的数可以替换已选末尾的大数，只要弹出后连同剩余元素仍能凑满 k 个。每次这样替换都让前缀更优且保留可行性。',
      'n 个数各入栈、出栈至多一次，时间 O(n)，栈空间 O(k)。',
      '剩余元素要算上正在考虑的数。栈长加剩余数恰好等于 k 时，已经没有删除余地。',
      '不能。弹出后最多只剩 1 + 2 = 3 项，无法选满 4 项。',
    )
    const [a, k] = variant ? [[2, 4, 3, 3, 5, 4, 9, 6], 4] : [[3, 5, 2, 6], 2],
      stack = []
    const view = (i) => [row('原序列', a, [i], seq(i)), row('已选', stack), row('还需', [k - stack.length])]
    a.forEach((x, i) => {
      while (stack.at(-1) > x && stack.length + a.length - i > k) {
        const y = stack.pop()
        t.add(
          `用 ${x} 挑战 ${y}`,
          `丢弃 ${y} 后最多还可凑出 ${stack.length + a.length - i} 项，足够选 ${k} 项。`,
          view(i),
          6,
        )
      }
      const keep = stack.length < k,
        tight = stack.length + a.length - i === k
      if (keep) stack.push(x)
      t.add(
        keep ? `选入 ${x}` : `跳过 ${x}`,
        tight
          ? '剩余数刚够，不能再丢弃已有选择。'
          : keep
            ? '还有空位，保持原有顺序把当前数接到末尾。'
            : '栈已满，当前数也没让前缀变小。',
        view(i),
        keep ? 8 : 7,
      )
    })
    return t.finish(`答案 [${stack}]`, `结果保留了原次序，恰好 ${k} 项。`, [row('子序列', stack)], 9)
  },
  410(variant = 0) {
    const t = story(
      '在每个字符之后放一个切点。若前面的某个切点已经能到达，而两点之间恰好是词典里的词，就能再走一步。空前缀是起点，终点可达即拆分成功。',
      '字符串长 n，词典总长 D。Python 切片与哈希计入后最坏时间 O(n³+D)，空间 O(n+D)。',
      '单词在词典里只满足一半条件。切下单词之前的前缀也必须可以完整拆分。',
      'dog 前面是 catsan。它既不能从 cat 接上 san，也不能从 cats 接上 an，因而 dog 的起点不可达。',
    )
    const s = variant ? 'catsanddog' : 'catsandog',
      words = ['cat', 'cats', 'sand', 'and', 'dog'],
      ok = [true]
    for (let i = 1; i <= s.length; i++) {
      const j = ok.findIndex((v, k) => v && words.includes(s.slice(k, i)))
      ok.push(j >= 0)
      t.add(
        `前 ${i} 个字符`,
        j < 0
          ? i === s.length
            ? '末尾有 dog，可前面的 catsan 拼不成。'
            : `试着用词典里的词拼出 ${s.slice(0, i)}。还拼不成，再读一个字母。`
          : j === 0
            ? `${s.slice(0, i)} 就在词典里，可以在这里切开。`
            : `${s.slice(0, j)} 已经拼好了，后面再接一个 ${s.slice(j, i)}。`,
        [
          row('词典', words),
          row('原串', s, j < 0 ? [i - 1] : seq(i - j, j)),
          row(
            '前缀可拆',
            ok.slice(1).map((v) => (v ? '✓' : '×')),
            [i - 1],
          ),
        ],
        j < 0 ? 8 : 9,
      )
    }
    return t.finish(
      ok.at(-1) ? '可以拆分 · True' : '无法拆分 · False',
      ok.at(-1) ? '例如 cats + and + dog。' : '虽有后缀 dog，但它前面的 catsan 无法拆分。',
      [
        row('原串', s),
        row(
          '前缀可拆',
          ok.slice(1).map((v) => (v ? '✓' : '×')),
          [s.length - 1],
        ),
      ],
      11,
    )
  },
  411(variant = 0) {
    const t = story(
      '把组合按升序写成唯一的一条路径。选了 x 后只在比 x 大的数中挑下一项，每走一层就确定一个位置。深度达到 k，保存一份副本。',
      '共访问 V 个前缀，输出 M 组。时间 O(V+kM)，递归和路径占 O(k)。',
      '下一层起点是 x+1，传 x 会允许重复使用同一个数。',
      '只剩一条，选 4，得到 [3,4]。选 1 或 2 会重复更早的分支。',
    )
    const n = 4,
      k = variant ? 3 : 2,
      a = seq(n, 1),
      p = [],
      out = []
    function visit(start) {
      const full = p.length === k
      if (full) out.push(p.join(''))
      t.add(
        full ? '收下这一组' : `还缺 ${k - p.length} 项`,
        full
          ? '保存副本，回退并替换末位。'
          : start > n
            ? '候选用尽，返回上一层。'
            : `接下来只能从 ${start} 到 ${n} 里选。`,
        [
          row(
            '剩余可选',
            a,
            full ? [] : seq(n - start + 1, start - 1),
            p.map((x) => x - 1),
          ),
          row('路径', p),
          row('已收集', out),
        ],
        full ? 6 : 8,
      )
      if (!full)
        for (let i = start; i <= n; i++) {
          p.push(i)
          visit(i + 1)
          p.pop()
        }
    }
    visit(1)
    return t.finish(
      `从 ${n} 选 ${k} 共 ${out.length} 组`,
      '每格是一组，数字按选择顺序排列。',
      [row('答案', out)],
      13,
    )
  },
  412(variant = 0) {
    const t = story(
      '从任意位置出发，第一步只有正下和右下两个选择。先算出两个孩子各自到达底边的最小代价，再取小者加自己。从最后一行向上，就能在处理父节点之前备齐两个答案。',
      'n 行，时间 O(n²)，一行缓存空间 O(n)。',
      '覆盖同一个数组时从左到右算，确保两个孩子仍是下一行旧值。',
      '会改掉右孩子 dp[j+1]。再处理左边的父节点时就会误读成同层的新值。',
    )
    const a = variant ? [[1], [2, -3], [1, 4, 2]] : [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]],
      dp = a.at(-1).slice()
    t.add('底边就是起点', '已经位于底边时，无须再向下走，代价等于格子的数值。', grid(a), 2)
    for (let i = a.length - 2; i >= 0; i--)
      for (let j = 0; j <= i; j++) {
        const x = dp[j],
          y = dp[j + 1],
          v = a[i][j]
        dp[j] = v + Math.min(x, y)
        a[i][j] = dp[j]
        t.add(
          `向上合并到第 ${i + 1} 行`,
          `${v} + min(${x}, ${y}) = ${dp[j]}。高亮格已改为到达底边的累计代价。`,
          grid(
            a,
            [[i, j]],
            [
              [i + 1, j],
              [i + 1, j + 1],
            ],
          ),
          5,
        )
      }
    return t.finish(`最小路径和 ${dp[0]}`, '顶点的值已经包括从顶到底的全部代价。', grid(a, [[0, 0]]), 6)
  },
  413(variant = 0) {
    const t = story(
      '把每站的加油量减去路费。总和为负就无解。否则从当前候选站开始累加，一旦为负，连同中途经过的起点一起跳过。最后选到累计和最低点之后的位置，绕回前段也够油。',
      'n 站，时间 O(n)，空间 O(1)。',
      '局部亏空只说明当前起点不可行。全程油量够时把油箱清零，并从亏空站的下一站继续。',
      '到达任一中间站之前的累计油量都非负。从这里空箱起步只会比原来更少，仍然过不了亏空站。',
    )
    const gas = variant ? [2, 3, 4, 5, 1] : [1, 2, 3, 4, 5],
      cost = variant ? [5, 1, 2, 3, 4] : [3, 4, 5, 1, 2],
      d = gas.map((x, i) => x - cost[i])
    let start = 0,
      tank = 0
    t.add(
      '总量够吗',
      `共加 ${sum(gas)}，共耗 ${sum(cost)}，可以寻找起点。`,
      [row('加油', gas), row('耗油', cost), row('净额', d)],
      2,
    )
    d.forEach((v, i) => {
      const before = tank
      tank += v
      const fail = tank < 0
      t.add(
        `经过 ${i} 号站`,
        `${before} + (${v}) = ${tank}。` +
          (fail ? `排除 ${start} 至 ${i} 号站，从 ${i + 1} 重新开始。` : '油量足够抵达下一站。'),
        [row('净额', d, [i], seq(start), { [start]: '起点' }), row('结余', [tank])],
        fail ? 9 : 7,
      )
      if (fail) {
        start = i + 1
        tank = 0
      }
    })
    let fuel = 0
    const route = seq(d.length).map((i) => (start + i) % d.length)
    return t.finish(
      `从 ${start} 号站出发`,
      '按新顺序绕一整圈验证，途中余额始终非负。',
      [
        row('站号', route),
        row(
          '余额',
          route.map((i) => (fuel += d[i])),
        ),
      ],
      11,
    )
  },
  414(variant = 0) {
    const t = story(
      '每层处理一个字符，字母有小写和大写两个选择，数字只有原样保留一种。走到末尾就确定了所有字母的大小写。',
      '长 n，字母 m 个，输出占 O(n·2ᵐ)，Python 逐层拼接最坏时间 O(n²·2ᵐ)，递归保留前缀占 O(n²)。',
      '输入可能已经是大写，两个分支都从原字母转换。数字不分支，否则会重复。',
      '两处字母各有两种选择，2×2=4 片叶子。加入数字只有一种走法，叶子数不变。',
    )
    const s = variant ? '3Z4' : 'a1b2',
      out = []
    function visit(i, p) {
      if (i === s.length) {
        out.push(p)
        t.add(`得到 ${p}`, '整串已经走完，回到最近的分叉点。', [row('路径', p), row('已收集', out)], 5)
        return
      }
      const c = s[i],
        options = [...new Set([c.toLowerCase(), c.toUpperCase()])]
      t.add(
        `读到 ${c}`,
        options.length === 2 ? '先走小写分支，返回后再走大写分支。' : '数字原样保留，路径数量不变。',
        [row('输入', s, [i], seq(i)), row('前缀', p), row('选择', options)],
        options.length === 2 ? 8 : 12,
      )
      options.forEach((x) => visit(i + 1, p + x))
    }
    visit(0, '')
    return t.finish(
      `共 ${out.length} 种`,
      '数字位置始终相同，字母大小写的所有选择都在这里。',
      [row('答案', out)],
      14,
    )
  },
  415(variant = 0) {
    const t = story(
      '把问题倒过来问，进入当前格的最后一步是从哪里来的？只能来自上方或左方。两条路线都要付当前格的代价，比较到达前一格的累计成本就足够。',
      'm 行 n 列，时间 O(mn)，表格空间 O(mn)。',
      '首行与首列只有一个合法来源。不能把越界位置视为零，否则相当于允许从中途开始。',
      '比较累计成本。邻格的原值只反映最后一格，无法说明之前已经花掉了多少。',
    )
    const a = variant
        ? [
            [1, 9, 1],
            [1, 1, 1],
          ]
        : [
            [1, 3, 1],
            [1, 5, 1],
            [4, 2, 1],
          ],
      d = a.map((r) => r.slice()),
      path = []
    t.add('从左上开始', '逐格把原始费用换成到达这里的最小累计费用。', grid(a), 3)
    d.forEach((r, i) =>
      r.forEach((x, j) => {
        const up = d[i - 1]?.[j] ?? Infinity,
          left = r[j - 1] ?? Infinity
        const v = i + j ? Math.min(up, left) : 0
        r[j] = x + v
        const from = [...(i ? [[i - 1, j]] : []), ...(j ? [[i, j - 1]] : [])]
        t.add(
          i && j ? '比较两个来源' : i + j ? '边缘只有一条路' : '起点费用',
          `${i && j ? '上方 ' + up + '，左方 ' + left + '。' : ''}累计 ${v} + 本格 ${x} = ${r[j]}。`,
          grid(d, [[i, j]], from),
          i && j ? 13 : i ? 11 : j ? 9 : 7,
        )
      }),
    )
    let i = d.length - 1,
      j = d[0].length - 1
    while (true) {
      path.push([i, j])
      if (i + j === 0) break
      if (i && (!j || d[i - 1][j] <= d[i][j - 1])) i--
      else j--
    }
    return t.finish(
      `最小路径和 ${d.at(-1).at(-1)}`,
      '从右下角沿较小的累计费用回到起点，在原图上还原一条最低费用路线。',
      grid(a, path),
      14,
    )
  },
  416(variant = 0) {
    const t = story(
      '互换两个字符时，只会改变这两个字符的频次。移走最后一份才少一种，加入原来没有的字符才多一种。枚举两边的字符种类就覆盖了所有不同结果。',
      '串长 m、n，字符种数 a、b。平均时间 O(m+n+ab)，空间 O(a+b)。',
      '必须恰好换一次。交换相同字符是允许的，两边种数保持不变。',
      'abcc 里有两个 c，换走一个后仍有一个 c，频次没有降到零。',
    )
    const [a, b] = variant ? ['ac', 'b'] : ['abcc', 'aab'],
      x = freq(a),
      y = freq(b),
      letters = [...new Set(a + b)]
    const view = (u, v, hot = []) => [
      row('字符', letters, hot),
      row(
        '甲频次',
        letters.map((c) => u[c] || 0),
      ),
      row(
        '乙频次',
        letters.map((c) => v[c] || 0),
      ),
    ]
    t.add('先数频次', `交换前两串为 ${a} 和 ${b}。观察非零列的数量。`, view(x, y), 9)
    for (const p in x)
      for (const q in y) {
        const u = { ...x },
          v = { ...y }
        u[p]--
        u[q] = (u[q] || 0) + 1
        v[q]--
        v[p] = (v[p] || 0) + 1
        const l = Object.values(u).filter(Boolean).length,
          r = Object.values(v).filter(Boolean).length
        const rows = view(
          u,
          v,
          letters.flatMap((c, i) => (c === p || c === q ? [i] : [])),
        )
        t.add(
          `交换 ${p} 与 ${q}`,
          `本次试换后，甲有 ${l} 种，乙有 ${r} 种。${l === r ? '数量相等。' : '撤销后换一对再试。'}`,
          rows,
          23,
        )
        if (l === r) return t.finish('可以做到 · True', `将甲的 ${p} 与乙的 ${q} 交换即可。`, rows, 24)
      }
    return t.finish('无法做到 · False', '所有字符配对都试过，均不能让两边种数相等。', view(x, y), 25)
  },
  418(variant = 0) {
    const t = story(
      '每个位置都可以放任意一个还没用过的元素。用标记数组同步记录当前路径，用完一个分支后撤销路径和标记，下一兄弟分支就能从完全相同的状态出发。',
      'n 个不同数字，时间 O(n·n!)，递归与标记 O(n)，输出占 O(n·n!)。',
      '保存排列要复制整条路径。撤销时只弹出数字却不清标记，会让它在后续分支中永远不可选。',
      '退两层，先撤销 3 再撤销 2，留下前缀 1。接着选 3 再选 2。',
    )
    const a = variant ? [4, 7] : [1, 2, 3],
      out = [],
      p = []
    const view = () => [
      row(
        '候选',
        a,
        [],
        p.map((x) => a.indexOf(x)),
      ),
      row(
        '占用',
        a.map((x) => (p.includes(x) ? '✓' : '·')),
      ),
      row('路径', p),
      row('已收集', out),
    ]
    function visit() {
      if (a.length === p.length) {
        out.push(p.join(''))
        t.add('收下排列', '复制路径后返回，原路径还要继续修改。', view(), 8)
        return
      }
      for (const x of a)
        if (!p.includes(x)) {
          p.push(x)
          t.add(`选择 ${x}`, `第 ${p.length} 个位置已确定，下一层跳过占用项。`, view(), 14)
          visit()
          p.pop()
          t.add(`释放 ${x}`, '退回上一层，恢复这个数的可选状态。', view(), 17)
        }
    }
    visit()
    return t.finish(
      `共 ${out.length} 个排列`,
      '每列是一条完整路径，每条都把所有数恰好用了一次。',
      [row('答案', out)],
      19,
    )
  },
  419(variant = 0) {
    const t = story(
      '从右到左写竖式。两位的位权相乘，对应结果下标 i+j+1。把已有值也加进来，个位留在原列，十位送到左边，后续乘法会继续处理这一列。',
      '两个字符串长 m、n，时间 O(mn)，空间 O(m+n)。',
      '左边一列可能已收到其他进位，必须累加。最后清除前导零，全零时保留一个 0。',
      '2 个十乘 5 个一，3 个一乘 4 个十。这两个部分都给十位贡献数值，之后还要处理进位。',
    )
    const [a, b] = variant ? ['99', '99'] : ['23', '45'],
      d = Array(a.length + b.length).fill(0)
    for (let i = a.length - 1; i >= 0; i--)
      for (let j = b.length - 1; j >= 0; j--) {
        const pos = i + j + 1,
          old = d[pos],
          v = a[i] * b[j] + old
        d[pos] = v % 10
        d[pos - 1] += Math.floor(v / 10)
        t.add(
          `${a[i]} × ${b[j]}`,
          `加上原列的 ${old} 得 ${v}。本列留 ${v % 10}，向左进 ${Math.floor(v / 10)}。`,
          [
            row('被乘数', a, [i]),
            row('乘数', b, [j]),
            row('结果位', d, [pos], [], { [pos - 1]: '进位', [pos]: '本列' }),
          ],
          13,
        )
      }
    const result = d.join('').replace(/^0+/, '') || '0'
    return t.finish(`乘积 ${result}`, '去掉多余的前导零，按原次序连接所有位。', [row('答案', result)], 15)
  },
  421(variant = 0) {
    const t = story(
      '知道末位 d 后，下一位只能是 d+k 或 d−k。逐位向后接，越界就剪掉这一支，首位只从 1 到 9 中选择。',
      '按整字运算，n 位时上界 O(9·2ⁿ)，递归 O(n)，另计输出。',
      '后续位可以为零。k 为零时两种运算会落到同一数字，只递归一次。',
      '末位加零和减零都还是自己。保留两条边会把完全相同的数重复收集。',
    )
    const [n, k] = variant ? [2, 0] : [3, 7],
      out = []
    for (let i = 1; i <= 9; i++) {
      const next = (d) => [...new Set([d + k, d - k])].filter((v) => v >= 0 && v <= 9)
      const mid = next(i),
        found =
          n === 2 ? mid.map((x) => 10 * i + x) : mid.flatMap((x) => next(x).map((y) => i * 100 + x * 10 + y))
      out.push(...found)
      t.add(
        `首位 ${i}，差 ${k}`,
        mid.length
          ? `第二位可选 ${mid}。${n === 3 ? '再从新末位向两侧尝试一次。' : '加减零合并为一条边。'}`
          : '加减后均超出 0 到 9，整支舍去。',
        [row('首位', seq(9, 1), [i - 1]), row('第二位', mid), row('本支结果', found)],
        8,
      )
    }
    return t.finish(
      `共 ${out.length} 个 ${n} 位数`,
      `每个数的相邻两位之差的绝对值都为 ${k}。`,
      [row('答案', out)],
      14,
    )
  },
  424(variant = 0) {
    const t = story(
      '把每个按键看成一层。固定一个前缀后，只能在下一个按键的映射里挑字母。走到底得到一个组合，每个不同选择序列都会生成不同的字符串。',
      'n 个按键，共 M 种组合，时间 O(nM)，输出 O(nM)。递归保存字符串前缀占 O(n²)。',
      '7 和 9 各有四个字母。空输入直接返回空列表，不能把空字符串收进答案。',
      '23 有 3×3=9 个组合，27 有 3×4=12 个组合，多 3 个。',
    )
    const digits = variant ? '27' : '23',
      map = { 2: 'abc', 3: 'def', 7: 'pqrs' },
      letters = map[digits[1]],
      out = []
    t.add(
      `输入 ${digits}`,
      '从第一个按键的三个字母分别出发。',
      [row('按键', digits, [0]), row('第一层', 'abc'), row('第二层', letters)],
      4,
    )
    for (const c of map[2]) {
      const branch = [...letters].map((x) => c + x)
      out.push(...branch)
      t.add(
        `固定前缀 ${c}`,
        `依次接上 ${letters} 中的每个字母。回到第一层后再换前缀。`,
        [
          row('按键', digits, [1]),
          row('前缀', 'abc', ['abc'.indexOf(c)]),
          row('后缀', letters),
          row('本支结果', branch),
        ],
        11,
      )
    }
    return t.finish(
      `共 ${out.length} 个组合`,
      `三个首字母，每个都长出 ${letters.length} 条分支。`,
      groups('答案', out, letters.length),
      13,
    )
  },
  501(variant = 0) {
    const t = story(
      '在整个 20×10 矩形中均匀取点，落入阴影的概率等于阴影面积占比。用命中频率估计概率，再乘矩形面积。边界可用圆心距离平方和直线不等式判断。',
      'N 个样本，时间 O(N)，仅保存计数器，空间 O(1)。',
      '要从整个矩形采样，并保持每次先取 x 再取 y。示意格只用于理解几何，统计取自固定种子的连续采样。',
      '还必须满足 x 大于 5，这一点的 x 是 1。左下方这小块在阴影之外。',
    )
    const stages = ['只保留对角线下方', '排除 x 不大于 5 的部分', '排除两个圆内部和边界']
    stages.forEach((label, k) => {
      const board = seq(5).map((i) =>
        seq(10).map((j) => {
          const x = j * 2 + 1,
            y = 9 - i * 2
          return y < x / 2 &&
            (!k || x > 5) &&
            (k < 2 || ((x - 5) ** 2 + (y - 5) ** 2 > 25 && (x - 15) ** 2 + (y - 5) ** 2 > 25))
            ? '●'
            : '·'
        }),
      )
      t.add(
        label,
        '每格代表 2×2 区域的中心，实点满足当前条件。原点位于左下角。',
        board.map((r, i) =>
          row(
            `y=${9 - i * 2}`,
            r,
            r.flatMap((x, j) => (x === '●' ? [j] : [])),
          ),
        ),
        k === 2 ? 12 : 10,
      )
    })
    // Recorded with Python random.seed(2026), two random() calls per sample.
    const n = [100, 1000, 10000, 100000, 200000].slice(0, variant ? 5 : 4),
      hits = [11, 94, 1010, 9615, 19275]
    const estimates = n.map((v, i) => (hits[i] * 200) / v)
    n.forEach((v, i) =>
      t.add(
        `累计 ${v} 点`,
        `固定种子 2026，命中 ${hits[i]} 点。面积估计为 ${hits[i]} ÷ ${v} × 200。`,
        [
          row('样本数', n.slice(0, i + 1), [i]),
          row('命中', hits.slice(0, i + 1), [i]),
          row('面积', estimates.slice(0, i + 1), [i]),
        ],
        13,
      ),
    )
    return t.finish(
      `估计 ${estimates.at(-1)} cm²`,
      '样本量变大时估计值会波动，不保证每一批都更接近真实值。',
      [row('总点数', [n.at(-1)]), row('估计值', [estimates.at(-1)])],
      14,
    )
  },
  502(variant = 0) {
    const t = story(
      '按原位置从左到右处理。左侧幸存者中，只有最右的右行者有机会先撞上新来的左行者。把它放在栈顶，一次碰撞后判断是否还会连撞。',
      'n 颗小行星，每颗最多入栈、出栈一次，时间 O(n)，空间 O(n)。',
      '只有正数在左、负数在右才相向。大小相等时两颗都消失，不能把当前这颗再放回栈。',
      '继续比较 10 和 −5。10 更大，−5 消失，最终只剩 10。',
    )
    const a = variant ? [8, -8, 4, -2] : [10, 2, -5],
      s = []
    a.forEach((x, i) => {
      let alive = true
      const view = () => [row('原位置', a, [i], seq(i)), row('幸存栈', s), row('来者', alive ? [x] : [])]
      while (alive && x < 0 && s.at(-1) > 0) {
        const y = s.at(-1)
        if (y <= -x) s.pop()
        if (y >= -x) alive = false
        t.add(
          `${y} 遇到 ${x}`,
          alive
            ? '左行者撞碎栈顶，继续比较新的栈顶。'
            : y === -x
              ? '大小相等，两颗同时消失。'
              : '栈顶更大，来者消失。',
          view(),
          alive ? 7 : y === -x ? 10 : 12,
        )
      }
      if (alive) {
        s.push(x)
        t.add(
          `留下 ${x}`,
          '当前没有相向的邻居，把它放到幸存者最右端。',
          [row('原位置', a, [i]), row('幸存栈', s, [s.length - 1])],
          14,
        )
      }
    })
    return t.finish(`幸存者 [${s}]`, '从栈底向栈顶读，幸存者的左右次序没有改变。', [row('答案', s)], 15)
  },
  503(variant = 0) {
    const t = story(
      '从一块未访问的陆地出发，把自己计为 1，再收集四个方向能新发现的陆地。先把自己标成水，其他路径就不会重复计数。每次完整搜索对应一座岛。',
      'm 行 n 列，时间 O(mn)，最坏递归栈 O(mn)。',
      '只沿上、下、左、右走。参考解会修改原网格，需要保留输入时先复制每一行。',
      '第一块走到第二块，第二块又把第一块当成未访问的陆地，两边会来回调用直到递归溢出。',
    )
    const a = variant
        ? [
            [1, 0, 1],
            [0, 1, 1],
            [1, 0, 0],
          ]
        : [
            [0, 0, 1, 0],
            [0, 1, 1, 0],
            [0, 0, 0, 1],
          ],
      seen = [],
      out = []
    t.add('沿四个方向找岛', '1 表示陆地。访问后改为 0，已访问的格子保留底色。', grid(a), 2)
    function visit(i, j) {
      if (a[i]?.[j] !== 1) return 0
      a[i][j] = 0
      seen.push([i, j])
      t.add(
        '先标记，再深入',
        `第 ${i + 1} 行第 ${j + 1} 列贡献 1，递归查找四周尚未访问的陆地。`,
        grid(a, [[i, j]], seen.slice(0, -1)),
        6,
      )
      const parts = cross.map(([x, y]) => visit(i + x, j + y))
      t.add(
        `这一支共 ${1 + sum(parts)} 格`,
        `自身贡献 1，向下、上、右、左的四个分支分别贡献 ${parts.join('、')}。`,
        grid(a, [[i, j]], seen),
        7,
      )
      return 1 + sum(parts)
    }
    a.forEach((r, i) =>
      r.forEach((x, j) => {
        if (x) out.push(visit(i, j))
      }),
    )
    return t.finish(
      `最大面积 ${Math.max(0, ...out)}`,
      '每个格子只属于一座岛，比较各次搜索结果。',
      [row('各岛面积', out, [out.indexOf(Math.max(...out))])],
      13,
    )
  },
  504(variant = 0) {
    const t = story(
      '固定原数二进制中 1 的个数。向上和向下各逐个试探，一旦遇到数量相同的数字就停止。由于按距离递增搜索，先命中的一定最近。',
      '共试 D 个候选，最多 b 个二进制位。时间 O(Db)，二进制字符串空间 O(b)。',
      '两个方向各求一个结果。原数自己不能是答案，搜索从相邻整数开始。',
      '6 的二进制 110 有两个 1。7 是 111，有三个，8 是 1000，只有一个。直到 9 的 1001 才重新出现两个。',
    )
    const x = variant ? 10 : 6,
      bits = (v) => v.toString(2).padStart(4, '0'),
      ones = (v) => [...bits(v)].flatMap((c, i) => (c === '1' ? [i] : [])),
      out = []
    for (const dir of [1, -1])
      for (let v = x + dir; ; v += dir) {
        const match = ones(v).length === ones(x).length
        t.add(
          `向${dir > 0 ? '上' : '下'}试 ${v}`,
          `有 ${ones(v).length} 个 1，${match ? '数量匹配，锁定这一侧。' : '与原数不同，继续。'}`,
          [row(`原数 ${x}`, bits(x), ones(x)), row(`候选 ${v}`, bits(v), ones(v))],
          dir > 0 ? 4 : 7,
        )
        if (match) {
          out.push(v)
          break
        }
      }
    return t.finish(
      `答案 [${out}]`,
      '按略大、略小的顺序返回。',
      [row('略大', bits(out[0]), ones(out[0])), row('略小', bits(out[1]), ones(out[1]))],
      9,
    )
  },
  505(variant = 0) {
    const t = story(
      '后缀表达式把运算符放在两个子表达式之后。每算完一段就把结果压回栈，遇到运算符时栈顶两个数恰好是最近完成且尚未合并的两个结果。',
      'n 个记号，按基本算术 O(1) 计，时间 O(n)，栈空间 O(n)。',
      '先弹出右操作数，再弹出左操作数。每次运算都要有两个数，结束时栈中恰好一个数。格式非法要抛 ValueError。',
      '2 是除数。先把 3 和 4 合并为 7，再弹出 2 和 7，计算 7 ÷ 2 = 3.5。',
    )
    const a = variant ? [8, 3, '-', 2, '*'] : [3, 4, '+', 2, '/'],
      s = []
    a.forEach((x, i) => {
      const input = row('表达式', a, [i], seq(i))
      if (typeof x === 'number') {
        s.push(x)
        t.add(`压入 ${x}`, '数字等待后面的运算符。', [input, row('栈底→顶', s, [s.length - 1])], 17)
      } else {
        const b = s.pop(),
          a = s.pop(),
          z = x === '+' ? a + b : x === '-' ? a - b : x === '*' ? a * b : a / b
        s.push(z)
        t.add(
          `执行 ${x}`,
          `先弹 ${b}，再弹 ${a}。计算 ${a} ${x} ${b} = ${z} 并压回。`,
          [input, row('左右顺序', [a, x, b]), row('栈底→顶', s, [s.length - 1])],
          { '+': 9, '-': 11, '*': 13, '/': 15 }[x],
        )
      }
    })
    return t.finish(`结果 ${s[0]}`, '所有运算都已完成，唯一剩余的数就是表达式的值。', [row('最终栈', s)], 20)
  },
  506(variant = 0) {
    const t = story(
      '回文总有一个对称中心。奇数长度的中心落在字符上，偶数长度的中心落在缝隙中。枚举两类中心并对称向外扩，直到出界或两端不同。',
      '串长 n，最坏时间 O(n²)，除返回值外空间 O(1)。',
      '失配时左右指针已经走出有效区间，要各退一步。只有严格变长才更新，平局时保留更靠左的答案。',
      '会漏掉 bb。它以两个 b 之间的缝隙为中心，长度为偶数。',
    )
    const a = variant ? 'cbbd' : 'babad'
    let best = ''
    for (let i = 0; i < a.length; i++)
      for (let gap = 0; gap <= 1 && i + gap < a.length; gap++) {
        let l = i,
          r = i + gap
        while (l >= 0 && r < a.length && a[l] === a[r]) {
          l--
          r++
        }
        const part = a.slice(l + 1, r)
        if (part.length > best.length) best = part
        t.add(
          gap ? `检查下标 ${i} 后的缝隙` : `以第 ${i + 1} 个字符为中心`,
          part ? `两边同步扩展，得到 ${part}。当前最长 ${best}。` : '相邻两字符不同，不能形成偶数长度回文。',
          [row('中心', a, seq(gap + 1, i)), row('扩展后', a, seq(part.length, l + 1)), row('最长', best)],
          13,
        )
      }
    return t.finish(
      `答案 ${best}`,
      '所有字符和缝隙都已检查。',
      [row('原串', a, seq(best.length, a.indexOf(best)))],
      16,
    )
  },
  508(variant = 0) {
    const t = story(
      '把问题反过来，从所有零同时出发去找每个格子。队列先处理近处，再处理远处，所以某格第一次被访问时，得到的就是离所有零的最小距离。',
      'm 行 n 列，每格入队一次，时间和空间均 O(mn)。',
      '所有零必须在扩展开始前入队。距离 0 代表起点，要用独立标记表示还未访问。',
      '队列按距离递增，另一路只可能同长或更长。第一次入队就标距离，不必重复。',
    )
    const a = variant
      ? [
          [0, 1, 1, 1],
          [1, 1, 1, 0],
          [1, 1, 1, 1],
        ]
      : [
          [0, 0, 0],
          [0, 1, 0],
          [1, 1, 1],
        ]
    let q = []
    const d = a.map((r, i) =>
      r.map((x, j) => {
        if (!x) q.push([i, j])
        return x ? '·' : 0
      }),
    )
    t.add('所有零同时出发', '实数是确定的距离，小点是尚未访问的格子。', grid(d, q), 10)
    for (let step = 1; q.length; step++) {
      const next = []
      for (const [i, j] of q)
        for (const [x, y] of cross)
          if (d[i + x]?.[j + y] === '·') {
            d[i + x][j + y] = step
            next.push([i + x, j + y])
          }
      if (next.length)
        t.add(
          `扩展到距离 ${step}`,
          `从上一层向四邻走一步。新写入 ${next.length} 格，下一轮由它们继续扩散。`,
          grid(d, next, q),
          16,
        )
      q = next
    }
    return t.finish('最近距离矩阵', '每格已记录走到最近一个零所需的最少步数。', grid(d), 18)
  },
  509(variant = 0) {
    const t = story(
      '把所有初始腐烂的橘子放进同一个队列。每分钟只处理这一轮开始时已经排队的橘子。每层恰好代表最短传播时间，剩余新鲜数能告诉我们有没有孤岛。',
      'm 行 n 列，时间 O(mn)，队列最多 O(mn)。',
      '新腐烂的橘子要在下一分钟传播。入队时立刻改变格子状态，避免两个邻居重复扣减新鲜数。',
      '返回 −1。队列为空说明传播已经停止，剩余的新鲜橘子永远无法被感染。',
    )
    const a = variant
      ? [
          [2, 1, 1],
          [0, 1, 1],
          [1, 0, 1],
        ]
      : [
          [2, 1, 1, 1, 2],
          [1, 0, 1, 0, 1],
          [1, 1, 1, 1, 1],
        ]
    let q = [],
      minutes = 0,
      fresh = 0
    a.forEach((r, i) =>
      r.forEach((v, j) => {
        if (v === 2) q.push([i, j])
        if (v === 1) fresh++
      }),
    )
    const view = () => [
      ...grid(
        a.map((r) => r.map((x) => ['·', '鲜', '腐'][x])),
        q,
      ),
      row('新鲜数', [fresh]),
    ]
    t.add(
      '第 0 分钟',
      variant
        ? '从左上角开始。点一下左下角，空格能挡住传播吗？'
        : '两边同时开始。点一个新鲜橘子，看看一分钟后它会怎样。',
      view(),
      12,
    )
    while (q.length && fresh) {
      const next = []
      for (const [i, j] of q)
        for (const [x, y] of cross)
          if (a[i + x]?.[j + y] === 1) {
            a[i + x][j + y] = 2
            next.push([i + x, j + y])
            fresh--
          }
      minutes++
      q = next
      t.add(
        `第 ${minutes} 分钟`,
        !q.length
          ? '再没有能传到的橘子了。'
          : !variant && minutes === 2
            ? '上面正中的橘子，两边都能传到。它只算一次。'
            : `这分钟又坏了 ${q.length} 个，剩下 ${fresh} 个新鲜橘子。`,
        view(),
        22,
      )
    }
    return t.finish(
      fresh ? '无法全部腐烂 · −1' : `最少 ${minutes} 分钟`,
      fresh ? '空格隔断了通路，队列已空。' : '新鲜数首次归零，无须多走一分钟。',
      view(),
      23,
    )
  },
  510(variant = 0) {
    const t = story(
      '每一层从还没切的首字符开始，试所有可能的右端点。先用双指针从两头向中间验证回文，成功才递归处理余串。恰好用完字符才收下整条路径。',
      '长度 n，时间上界 O(n·2ⁿ)，递归路径空间 O(n)，另计输出。',
      '回文段之间必须保持原顺序。空串只有一种合法切法，也就是不切任何段。',
      '首段 a 后还能切 a 和 b，得到 [a,a,b]。首段 aa 后只剩 b，得到 [aa,b]。',
    )
    const s = variant ? 'aba' : 'aab',
      out = [],
      p = []
    function visit(i) {
      if (i === s.length) {
        out.push(p.join('·'))
        t.add('已走到串尾', '复制这一整条分割路径，再回去试更长的段。', [row('分段', p)], 13)
        return
      }
      for (let j = i; j < s.length; j++) {
        const x = s.slice(i, j + 1),
          ok = x === [...x].reverse().join('')
        t.add(
          `尝试 ${x}`,
          ok ? '左右对称，可以在这里落刀。' : '两端有字符不相等，不能把这段单独切出来。',
          [
            row('原串', s, seq(j - i + 1, i), seq(i)),
            row('已切', p),
            row('两端', x, [...new Set([0, j - i])]),
          ],
          16,
        )
        if (ok) {
          p.push(x)
          visit(j + 1)
          p.pop()
        }
      }
    }
    visit(0)
    return t.finish(`共 ${out.length} 种切法`, '每格是一种方案，圆点标出切口。', [row('答案', out)], 21)
  },
  511(variant = 0) {
    const t = story(
      '删除相同数量后剩余位数固定，越靠前的数字越关键。新数字比栈顶小时删掉栈顶能让高位更小。若扫描后仍有额度，留下的是非递减序列，从末尾补删最合算。',
      'n 位数字，时间 O(n)，栈空间 O(n)。',
      '相等时不要浪费删除额度。先按要求删满 k 位，再去掉前导零，空结果返回字符串 0。',
      '删末尾的 4 和 5，剩下 123。这样能保留最小的三位前缀。',
    )
    const [num, k] = variant ? ['12345', 2] : ['1432219', 3],
      s = []
    let left = k
    ;[...num].forEach((c, i) => {
      const view = () => [row('原数字', num, [i], seq(i)), row('保留栈', s), row('还可删', [left])]
      while (left && s.at(-1) > c) {
        const x = s.pop()
        left--
        t.add(`移掉 ${x}`, `${x} 大于新来的 ${c}，删掉它让更小的数字靠前。`, view(), 6)
      }
      s.push(c)
      t.add(
        `保留 ${c}`,
        left ? '暂存在栈顶，后续遇到更小数字还可调整。' : '额度已用完，余下数字全部保留。',
        view(),
        7,
      )
    })
    if (left) {
      const removed = s.splice(-left)
      t.add(
        '从末尾补删',
        `还需删 ${left} 位，去掉 ${removed.join('')}。`,
        [row('保留', s), row('移除', removed)],
        9,
      )
    }
    const out = s.join('').replace(/^0+/, '') || '0'
    return t.finish(`最小数 ${out}`, `已按顺序删除 ${k} 位，再清理前导零。`, [row('答案', out)], 11)
  },
  513(variant = 0) {
    const t = story(
      '每层决定一段 IP 地址的长度，只试一、二、三位。先排除多位前导零和大于 255 的段，再递归。放满四段且正好读完输入，才是一个完整地址。',
      'IPv4 最多四段，每层三种长度。搜索上界 O(3⁴)，路径 O(4)，均为常数。',
      '单独的 0 合法，00、01 等均无效。仅凑满四段还不够，必须没有剩余数字。',
      '只能取长度 1。单独的 0 合法，扩成两位或三位就会有前导零。',
    )
    const s = variant ? '25601' : '01001',
      p = [],
      out = []
    function visit(i) {
      if (p.length === 4) {
        if (i === s.length) {
          out.push(p.join('.'))
          t.add('四段刚好用完', '所有数字都已使用，记录这个地址。', [row('四段', p)], 11)
        }
        return
      }
      for (let n = 1; n <= 3 && i + n <= s.length; n++) {
        const x = s.slice(i, i + n),
          bad = n > 1 && x[0] === '0' ? '多位段不能以 0 开始。' : +x > 255 ? '超过单段上限 255。' : ''
        if (bad || n === 1 || i === 0)
          t.add(
            `第 ${p.length + 1} 段试 ${x}`,
            bad || '当前段合法，继续试下一段。',
            [row('输入', s, seq(n, i), seq(i)), row('之前各段', p)],
            17,
          )
        if (!bad) {
          p.push(x)
          visit(i + n)
          p.pop()
        }
      }
    }
    t.add(
      '四个位置',
      '每段只能占用一到三位。以下展开单字符选择、剪枝和成功路径。',
      [row('输入', s), row('地址', ['?', '?', '?', '?'])],
      13,
    )
    visit(0)
    return t.finish(
      `得到 ${out.length} 个地址`,
      out.join('，') || '没有能完整用完输入的合法切分，返回空列表。',
      out.length ? out.map((x) => row('地址', x.split('.'))) : [row('答案', [])],
      22,
    )
  },
  514(variant = 0) {
    const t = story(
      '先沿四条边寻找能逃出去的 O。任何和边界通过上下左右相连的 O 都安全，沿途做临时标记。扫描结束，所有剩下的 O 都被围住，最后恢复安全区。',
      'm 行 n 列，时间 O(mn)，递归栈最坏 O(mn)。',
      '只和边界斜对角接触不足以逃出。用临时字符区别已访问的安全格与原始 X。',
      '只要存在一条完全由 O 构成、上下左右连到边界的路径，就会和边界一起被保护。',
    )
    const a = (variant ? ['XOXX', 'XOOX', 'XXOX', 'XXXX'] : ['XXXX', 'XOOX', 'XXOX', 'XOXX']).map((s) => [
      ...s,
    ])
    const safe = [],
      captured = []
    t.add('先看四边', '从边界上的 O 出发，沿四个方向寻找相连的 O。', grid(a), 12)
    function visit(i, j) {
      if (a[i]?.[j] !== 'O') return
      a[i][j] = '#'
      safe.push([i, j])
      t.add(
        '标为安全区',
        '井号表示可以沿 O 走到边界，这一格不能填。',
        grid(a, [[i, j]], safe.slice(0, -1)),
        7,
      )
      cross.forEach(([x, y]) => visit(i + x, j + y))
    }
    for (let i = 0; i < 4; i++) {
      visit(i, 0)
      visit(i, 3)
    }
    for (let j = 0; j < 4; j++) {
      visit(0, j)
      visit(3, j)
    }
    a.forEach((r, i) =>
      r.forEach((x, j) => {
        if (x === 'O') {
          captured.push([i, j])
          r[j] = 'X'
        }
      }),
    )
    t.add(`填掉 ${captured.length} 格`, '只有未被标记的 O 会变成 X。', grid(a, captured, safe), 21)
    safe.forEach(([i, j]) => (a[i][j] = 'O'))
    return t.finish(
      '最终棋盘',
      `恢复 ${safe.length} 个安全格，保留所有与边界相通的区域。`,
      grid(a, safe, captured),
      24,
    )
  },
  515(variant = 0) {
    const t = story(
      '每堂课拆为取、还两个事件。按时刻、类型、编号排序，用 0 表示还、1 表示取，自然得到同刻先还后取、归还时按编号递增的顺序。再用数组逐个模拟挂钩。',
      'N 把钥匙，M 堂课。时间 O(N + M log M + MN)，空间 O(N+M)。',
      '归还找当前最左空位，取走则按钥匙编号查找，钥匙编号和挂钩位置可能早已不同。',
      '先还 2，再还 4，最后取 1。取走 1 新产生的空位不能提前让归还的钥匙使用。',
    )
    const lessons = variant
        ? [
            [4, 1, 3],
            [2, 2, 2],
            [1, 4, 1],
          ]
        : [
            [4, 3, 3],
            [2, 2, 7],
          ],
      hooks = seq(5, 1)
    const events = lessons
      .flatMap(([w, s, c]) => [
        [s, 1, w],
        [s + c, 0, w],
      ])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])
    const actions = events.map(([s, p, w]) => (p ? '取' : '还') + w),
      times = events.map((x) => x[0])
    t.add(
      '排好时间线',
      '同时发生时，先按编号归还，再取走钥匙。',
      [row('时刻', times), row('事件', actions), row('挂钩', hooks)],
      7,
    )
    events.forEach(([s, p, w], i) => {
      const j = hooks.indexOf(p ? w : '空')
      hooks[j] = p ? '空' : w
      t.add(
        `时刻 ${s} · ${actions[i]}`,
        p ? `钥匙 ${w} 在第 ${j + 1} 个挂钩，取走后留空。` : `第 ${j + 1} 个挂钩是当前最左空位，挂上 ${w}。`,
        [row('时刻', times, [i]), row('事件', actions, [i], seq(i)), row('挂钩', hooks, [j])],
        p ? 17 : 12,
      )
    })
    return t.finish(
      `最终 [${hooks}]`,
      '依次读取挂钩，保留实际排列。',
      [row('挂钩号', seq(5, 1)), row('钥匙号', hooks)],
      19,
    )
  },
  516(variant = 0) {
    const t = story(
      '把每个海拔零的格子看成节点，斜对角也连边。从未标记的水格启动一轮栈搜索，入栈就标记，弹出才计面积。最后把所有池塘大小升序排列。',
      'm 行 n 列，有 p 片池塘。时间 O(mn+p log p)，空间 O(mn)。',
      '入栈时就标记，避免同一水格被多个方向重复压入。还要检查对角线。',
      '算一片。八方向规则允许从一格斜着走到另一格。',
    )
    const a = variant
        ? [
            [0, 2, 0],
            [2, 0, 2],
            [0, 2, 0],
          ]
        : [
            [0, 2, 1, 0],
            [0, 1, 0, 1],
            [1, 1, 0, 1],
            [0, 1, 0, 1],
          ],
      seen = [],
      out = []
    const mark = (i, j) => {
      a[i][j] = '水'
      seen.push([i, j])
    }
    t.add('找到水格', '海拔为零的是水，横竖斜向都能连接。', grid(a), 6)
    a.forEach((r, i) =>
      r.forEach((v, j) => {
        if (v !== 0) return
        const s = [[i, j]]
        let count = 0
        mark(i, j)
        while (s.length) {
          const [x, y] = s.pop()
          count++
          for (let u = x - 1; u <= x + 1; u++)
            for (let w = y - 1; w <= y + 1; w++)
              if (a[u]?.[w] === 0) {
                mark(u, w)
                s.push([u, w])
              }
          t.add(
            `池塘 ${out.length + 1} · 已数 ${count} 格`,
            `高亮为本次弹出的水格。检查八邻后，还有 ${s.length} 格等待计数。`,
            grid(a, [[x, y]], seen),
            19,
          )
        }
        out.push(count)
      }),
    )
    const sorted = out.slice().sort((a, b) => a - b)
    return t.finish(
      `池塘大小 [${sorted}]`,
      '一轮搜索完成一片水域，最后按面积排序。',
      [row('发现顺序', out), row('升序', sorted)],
      26,
    )
  },
  517(variant = 0) {
    const t = story(
      '假设最后一枚硬币面额是 c，之前必须已凑出金额 a−c。枚举每种最后一枚，选用币数最少的方案再加一。按金额从小到大计算，每个更小金额都有确定答案。',
      '目标金额 A，面额 m 种。时间 O(Am)，空间 O(A)。',
      '金额 0 需要零枚，其余位置初始不可达。不可达前驱不能凭空变成可达，最终仍不可达才返回 −1。',
      '先拿 4 还差 2，只能用两枚 1，共三枚。用 3+3 只需两枚。',
    )
    const [coins, A] = variant ? [[2, 4], 7] : [[1, 3, 4], 6],
      d = [0, ...Array(A).fill(Infinity)]
    const view = (i, from) => [
      row('面额', coins),
      row('金额', seq(A + 1), [i], from),
      row(
        '最少枚数',
        d.map((v) => (v === Infinity ? '∞' : v)),
        [i],
        from,
      ),
    ]
    t.add('从零开始', '金额 0 已经凑好，∞ 表示暂时无解。', view(0, []), 3)
    for (let i = 1; i <= A; i++) {
      const eligible = coins.filter((c) => c <= i),
        from = eligible.map((c) => i - c)
      d[i] = Math.min(...from.map((x) => d[x] + 1))
      const j = from.find((x) => d[x] + 1 === d[i])
      t.add(
        `尝试凑 ${i}`,
        d[i] === Infinity
          ? '没有能凑出的前驱，保留 ∞。'
          : `最优选择之一是先凑 ${j}，再加一枚 ${i - j}。共 ${d[j]} + 1 = ${d[i]} 枚。`,
        view(i, from),
        d[i] === Infinity ? 6 : 7,
      )
    }
    return t.finish(
      d[A] === Infinity ? '无解 · −1' : `最少 ${d[A]} 枚`,
      d[A] === Infinity ? '只有偶数面额，凑不出奇数目标。' : '3 + 3 正好达到目标，优于先取最大面额。',
      view(A, []),
      8,
    )
  },
  520(variant = 0) {
    const t = story(
      '只关心正整数是否出现，顺序与重复次数都无关。先把正数放进集合，再从 1 向上检查，第一次查不到的数必然是最小缺失值。',
      'n 个元素，平均时间 O(n)，空间 O(n)。候选最多试到 n+1。',
      '零和负数不用入集合。若 1 到 n 都在，答案是 n+1。',
      '停在 2。集合里有 1、3、4，却没有 2。',
    )
    const a = variant ? [1, 1, 2, 3, 0] : [3, 4, -1, 1],
      s = [...new Set(a.filter((x) => x > 0))]
    let x = 1
    t.add('只保留正整数', '去掉非正数，重复值只存一份。', [row('输入', a), row('集合', s)], 2)
    while (s.includes(x)) {
      t.add(
        `找到 ${x}`,
        `所有更小的正整数都在，再检查 ${x + 1}。`,
        [row('集合', s, [s.indexOf(x)]), row('候选', seq(a.length + 1, 1), [x - 1], seq(x - 1))],
        5,
      )
      x++
    }
    return t.finish(
      `首个缺失值 ${x}`,
      '从 1 到它之前的所有数都存在，可以立刻停止。',
      [row('集合', s), row('候选', seq(a.length + 1, 1), [x - 1], seq(x - 1))],
      6,
    )
  },
  526(variant = 0) {
    const t = story(
      '相邻两位不同才有分界。一次前缀或后缀翻转只改变一处分界，因此每个已有分界都必须处理，且可以独立选择较短的一侧。所有分界消失时字符就全部相同。',
      'n 位，时间 O(n)，参考解只累加成本，空间 O(1)。',
      '不需要真的反复改字符串。下面翻转只用来验证边界独立性，参考解扫描原串就够了。',
      '前缀内部相邻两位同时翻转，相同仍相同，不同仍不同。只有跨越切口的两位恰有一位改变。',
    )
    const s = variant ? '0011' : '010101',
      n = s.length,
      a = [...s]
    let cost = 0
    t.add(
      '先找分界',
      '高亮每处相邻不同的右侧字符。',
      [
        row(
          '原串',
          s,
          seq(n - 1, 1).filter((i) => s[i] !== s[i - 1]),
        ),
      ],
      5,
    )
    for (let i = 1; i < n; i++)
      if (s[i] !== s[i - 1]) {
        const ids = i <= n - i ? seq(i) : seq(n - i, i),
          before = row('翻转前', a, ids)
        ids.forEach((j) => (a[j] = a[j] === '0' ? '1' : '0'))
        cost += ids.length
        t.add(
          `处理第 ${i} 位之后的分界`,
          `左边 ${i} 位，右边 ${n - i} 位。花费 ${ids.length}，累计 ${cost}。`,
          [before, row('翻转后', a, ids)],
          6,
        )
      }
    return t.finish(
      `最小成本 ${cost}`,
      '相邻字符全部相同，每处分界只支付了较低的一次成本。',
      [row('原串', s), row('结果', a)],
      7,
    )
  },
  601(variant = 0) {
    const t = story(
      '所有单词等长，可以把每种起始偏移拆成一条按词对齐的轨道。每条轨道维护词频窗口。遇到多余的词就从左侧整词移出，遇到陌生词清空。词数够且没有超额，就恰好覆盖目标。',
      '原串长 n，词数 m，词宽 w，命中 r 次。计切片、哈希及结果排序，平均时间 O((n+m)w+r log r)，空间 O(mw+r)。',
      '命中后只移出最左一个词以保留重叠匹配。不能用集合代替频次表，否则会漏看重复次数。',
      '会遗漏起点除以 3 余 1 或余 2 的匹配，例如下标 1、2、4、5。',
    )
    const s = variant ? 'xababcdab' : 'ababcda',
      words = variant ? ['ab', 'cd', 'ab'] : ['ab', 'cd'],
      w = 2,
      need = freq(words),
      out = []
    t.add(
      '按词宽分组',
      '每个词宽 2，依次考虑从下标 0 和 1 开始的分块。',
      [row('输入', s), row('目标', words)],
      8,
    )
    for (let offset = 0; offset < w; offset++) {
      const blocks = seq(Math.floor((s.length - offset) / w)).map((i) =>
          s.slice(offset + i * w, offset + (i + 1) * w),
        ),
        win = []
      let l = 0
      blocks.forEach((word, r) => {
        let msg = '加入窗口。',
          line = 17
        if (!need[word]) {
          win.length = 0
          l = r + 1
          msg = '不在词表中，清空窗口。'
          line = 31
        } else {
          win.push(word)
          while (freq(win)[word] > need[word]) {
            win.shift()
            l++
            msg = '次数超额，从左侧移词直到合规。'
            line = 23
          }
          if (win.length === words.length) {
            out.push(offset + l * w)
            msg = `词频完全吻合，记录起点 ${offset + l * w}，再移走最左一个词。`
            line = 25
          }
        }
        t.add(
          `偏移 ${offset} · 读到 ${word}`,
          msg,
          [
            row(
              '起点',
              blocks.map((_, i) => offset + w * i),
            ),
            row('分词', blocks, [r], seq(l)),
            row('窗口', win),
            row('目标', words),
          ],
          line,
        )
        if (win.length === words.length) {
          win.shift()
          l++
        }
      })
    }
    out.sort((a, b) => a - b)
    return t.finish(
      `起点 [${out}]`,
      '合并各轨道的命中，按原串下标排序。',
      [row('输入', s, out), row('下标', seq(s.length), out)],
      35,
    )
  },
  607(variant = 0) {
    const t = story(
      '第一颗和最后一颗总会计分。每增加一道切口，就额外贡献左右相邻珠子的重量和。任意 k−1 道不同切口都合法，最大与最小分数分别选最大的和最小的 k−1 项。',
      'n 颗珠子，排序时间 O(n log n)，空间 O(n)。',
      '分成 k 段只要 k−1 刀。k=1 时直接返回零，避免负零切片取到整个数组。',
      '两种分法的固定项完全相同，做减法时正好抵消。',
    )
    const [a, k] = variant ? [[2, 7, 4, 1, 3, 5], 3] : [[1, 3, 5, 1], 2],
      pairs = [],
      q = k - 1
    t.add(
      `分为 ${k} 段`,
      `先固定首尾贡献 ${a[0] + a.at(-1)}，还需选 ${q} 个切口。`,
      [row('珠子', a, [0, a.length - 1])],
      4,
    )
    for (let i = 1; i < a.length; i++) {
      pairs.push(a[i - 1] + a[i])
      t.add(
        `切在第 ${i} 颗之后`,
        `新增的两端合计 ${a[i - 1]} + ${a[i]} = ${pairs.at(-1)}。`,
        [row('珠子', a, [i - 1, i]), row('切口贡献', pairs, [i - 1])],
        4,
      )
    }
    pairs.sort((a, b) => a - b)
    const low = sum(pairs.slice(0, q)),
      high = sum(pairs.slice(-q))
    return t.finish(
      `分数差 ${high - low}`,
      `最大贡献 ${high}，最小贡献 ${low}，固定首尾抵消后相减。`,
      [row('选最小', pairs, seq(q)), row('选最大', pairs, seq(q, pairs.length - q))],
      7,
    )
  },
  608(variant = 0) {
    const t = story(
      '把两个数组各切成左右两段，左边合计放一半元素，奇数时左边多放一个。只要两排交叉比较都满足左侧不大于右侧，整个左半就是较小的一半。短数组切点右移一格，长数组切点必须左移一格。',
      '长度 m、n，二分时间 O(log(min(m,n)+2))，空间 O(1)。',
      '切点可以在开头或结尾。空左区用负无穷，空右区用正无穷，避免下标越界。',
      '短数组左区取多了，切口应左移，长数组相应多取一项。',
    )
    const [a, b] = variant
        ? [
            [7, 9],
            [1, 3, 4],
          ]
        : [
            [1, 2],
            [3, 4],
          ],
      n = a.length + b.length,
      h = Math.ceil(n / 2)
    let l = 0,
      r = a.length
    t.add(
      '确定左侧容量',
      `共 ${n} 项，左边需要 ${h} 项。竖线表示切口。`,
      [row('短数组', a), row('长数组', b)],
      5,
    )
    while (l <= r) {
      const i = (l + r) >> 1,
        j = h - i,
        A = a[i - 1] ?? -Infinity,
        B = a[i] ?? Infinity,
        C = b[j - 1] ?? -Infinity,
        D = b[j] ?? Infinity
      const cut = (label, x, u) => row(label, [...x.slice(0, u), '│', ...x.slice(u)], [u], seq(u))
      const rows = [cut('短数组', a, i), cut('长数组', b, j)]
      const dir = A > D ? -1 : C > B ? 1 : 0
      t.add(
        `短数组取 ${i}，长数组取 ${j}`,
        dir < 0
          ? `${A} 大于 ${D}，短数组左区取多了，左移。`
          : dir
            ? `${C} 大于 ${B}，短数组左区取少了，右移。`
            : '两组交叉比较都合格，已经把整体分成较小和较大的两半。',
        rows,
        dir < 0 ? 19 : dir ? 21 : 14,
      )
      if (dir === 0) {
        const x = Math.max(A, C),
          y = Math.min(B, D)
        return t.finish(
          `中位数 ${n % 2 ? x : (x + y) / 2}`,
          n % 2 ? `总长为奇数，左侧最大值 ${x} 正好居中。` : `总长为偶数，取 (${x} + ${y}) ÷ 2。`,
          rows,
          n % 2 ? 16 : 17,
        )
      }
      if (dir < 0) r = i - 1
      else l = i + 1
    }
  },
  609(variant = 0) {
    const t = story(
      '把单词看成节点，只改一个字母就能抵达的词之间连一条边。每条边花一次改动，广度优先搜索依次探索改动更少的路径，首次抵达终点即最短。',
      '词典 N 个词、每词 L 个字母。逐位试 26 个字母并构造新串，时间 O(26NL²)，空间 O(NL)。',
      '题目数的是单词个数，起点从 1 开始计。终点也必须在词典里。',
      '返回 5。起点 hit 本身计一次，四次改动再增加四个词。',
    )
    const dict = variant ? ['hot', 'dot', 'lot', 'cog'] : ['hot', 'dot', 'dog', 'lot', 'log', 'cog'],
      seen = new Set(['hit'])
    let q = [['hit']]
    t.add(
      '从 hit 出发',
      '每走一步只能替换一个字母，新词必须在词典中。',
      [row('词典', dict), row('第 1 层', ['hit'])],
      8,
    )
    while (q.length) {
      const next = []
      for (const path of q) {
        const x = path.at(-1)
        if (x === 'cog')
          return t.finish(
            `最短序列长 ${path.length}`,
            '首次取出目标词。路径中包含起点和终点。',
            [row('路径', path)],
            13,
          )
        const found = dict.filter((w) => !seen.has(w) && [...w].filter((c, i) => c !== x[i]).length === 1)
        found.forEach((w) => {
          seen.add(w)
          next.push([...path, w])
        })
        t.add(
          `扩展 ${x}`,
          found.length
            ? `每个新词只改一位，入队时标记，路径长度变为 ${path.length + 1}。`
            : '没有未访问的相邻词，继续处理队列。',
          [
            row('路径', path),
            row('新邻居', found),
            row(
              '下一层',
              next.map((p) => p.at(-1)),
            ),
          ],
          found.length ? 19 : 17,
        )
      }
      q = next
    }
    return t.finish(
      '无法接龙 · 0',
      '词典里虽然有 cog，却没有从 hit 到它的单字母变换路径。',
      [row('到达过', [...seen]), row('目标', ['cog'])],
      20,
    )
  },
  616(variant = 0) {
    const t = story(
      '让每格记录以自己为右下角的最大全 1 正方形边长。若当前是 1，上、左和左上的三个小正方形能共同覆盖新正方形除本格外的部分，能扩展多大取决于最小的那一块。',
      'm 行 n 列，时间 O(mn)，空间 O(mn)。',
      '输入是字符 1。动态规划存边长，题目要面积，最后必须平方。',
      '边长为 1。左上角为零时，2×2 的四个格子没法全部为 1。',
    )
    const a = variant
        ? [
            [0, 1],
            [1, 1],
          ]
        : [
            [1, 0, 1],
            [1, 1, 1],
            [1, 1, 1],
          ],
      d = a.map((r) => r.map(() => '·'))
    let best = 0,
      region = []
    t.add('从左上角扫描', '记录每个右下角能撑起的最大边长，矩阵外视为零。', grid(a), 5)
    a.forEach((r, i) =>
      r.forEach((v, j) => {
        const deps = [
            [i - 1, j],
            [i, j - 1],
            [i - 1, j - 1],
          ],
          values = deps.map(([u, w]) => d[u]?.[w] ?? 0)
        const x = (d[i][j] = v ? 1 + Math.min(...values) : 0)
        if (x > best) {
          best = x
          region = seq(x, i - x + 1).flatMap((u) => seq(x, j - x + 1).map((w) => [u, w]))
        }
        t.add(
          `第 ${i + 1} 行第 ${j + 1} 列`,
          v ? `原格为 1，最小邻接边长 min(${values}) + 1 = ${x}。` : '原格为零，任何正方形都不能以它结尾。',
          grid(
            d,
            [[i, j]],
            deps.filter(([u, w]) => u >= 0 && w >= 0),
          ),
          v ? 10 : 9,
        )
      }),
    )
    return t.finish(
      `最大面积 ${best * best}`,
      `回到原图，最大边长 ${best}，面积 ${best} × ${best}。`,
      grid(a, region),
      13,
    )
  },
  622(variant = 0) {
    const t = story(
      '每个终点维护最长长度与达到该长度的条数。发现更长路径就用新条数覆盖，发现等长路径就累加。按倒数第二个下标分类，各组不会重叠。最后汇总达到全局最长长度的终点。',
      'n 个数，时间 O(n²)，空间 O(n)。',
      '每个数字单独算长度 1、条数 1。相同的数不能相接，但不同位置可以分别贡献方案。',
      '5 和 4 各自结尾的最长序列都是长度 3、数量 1。接上 7 后同为长度 4，合计 1+1=2 条。',
    )
    const a = variant ? [2, 2, 2, 2] : [1, 3, 5, 4, 7],
      len = a.map(() => 1),
      cnt = len.slice()
    const view = (hot, from = []) => [
      row('数值', a, hot, from),
      row('长度', len, hot, from),
      row('条数', cnt, hot, from),
    ]
    t.add('每个位置先独立成序列', '单个数字本身就构成一条长度为 1 的递增子序列。', view([]), 6)
    for (let i = 1; i < a.length; i++) {
      let hit = false
      for (let j = 0; j < i; j++)
        if (a[j] < a[i] && len[j] + 1 >= len[i]) {
          hit = true
          const longer = len[j] + 1 > len[i]
          cnt[i] = longer ? cnt[j] : cnt[i] + cnt[j]
          len[i] = len[j] + 1
          t.add(
            `从 ${a[j]} 接到 ${a[i]}`,
            longer
              ? `发现更长的路径，长度改为 ${len[i]}，条数重置为 ${cnt[j]}。`
              : `长度同为 ${len[i]}，再加 ${cnt[j]} 条，共 ${cnt[i]} 条。`,
            view([i], [j]),
            longer ? 12 : 14,
          )
        }
      if (!hit) t.add('没有更小的前驱', '相等不能接，当前位置仍只有自己这一条路径。', view([i]), 9)
    }
    const m = Math.max(...len),
      ids = seq(a.length).filter((i) => len[i] === m)
    return t.finish(
      `最长序列共 ${sum(ids.map((i) => cnt[i]))} 条`,
      `只对长度达到 ${m} 的高亮终点汇总条数。`,
      view(ids),
      16,
    )
  },
  623(variant = 0) {
    const t = story(
      '一次合并总会少 k−1 堆，先用总堆数检查可行性。每个区间记录把它压到能达到的最少堆数所需的最低成本。左子区间要恰好压到一堆，因此分割点每次跳 k−1。整段能收成一堆时才加最后一次合并费。',
      'n 堆，时间上界 O(n³/(k−1)+n²)，前缀和与区间表共占 O(n²)。',
      '区间暂时不能并成一堆时仍要保留子问题成本。只有 (长度−1) 能被 k−1 整除才支付整段总和。',
      '每次少两堆，四堆只能变成两堆，此后不够三堆。要变成一堆需减少三堆，不是两堆的整数倍。',
    )
    const a = variant ? [3, 5, 1, 2, 6] : [3, 2, 4, 1],
      k = variant ? 3 : 2,
      n = a.length,
      d = a.map(() => a.map(() => 0)),
      pre = [0]
    a.forEach((x) => pre.push(pre.at(-1) + x))
    t.add(
      '先验堆数',
      `每次合并 ${k} 堆，减少 ${k - 1} 堆。${n - 1} 能被 ${k - 1} 整除，全局可行。`,
      [row('原石堆', a), row('前缀和', pre)],
      3,
    )
    for (let size = k; size <= n; size++)
      for (let i = 0; i + size <= n; i++) {
        const j = i + size - 1,
          parts = []
        for (let mid = i; mid < j; mid += k - 1) parts.push(d[i][mid] + d[mid + 1][j])
        const one = (j - i) % (k - 1) === 0,
          extra = one ? pre[j + 1] - pre[i] : 0
        d[i][j] = Math.min(...parts) + extra
        t.add(
          `区间 [${i}, ${j}]`,
          `最佳子成本 ${Math.min(...parts)}。${one ? '最后合并再付 ' + extra + '。' : '不能并成单堆，暂不加整段费用。'}`,
          [row('原石堆', a, seq(size, i)), row('切分成本', parts), row('区间最优', [d[i][j]])],
          one ? 17 : 15,
        )
      }
    return t.finish(
      `最低成本 ${d[0][n - 1]}`,
      '第 i 行第 j 列记录对应区间的最优值，右上角覆盖全部石堆。',
      grid(d, [[0, n - 1]]),
      18,
    )
  },
  624(variant = 0) {
    const t = story(
      '每个有序列表选一个数，当前最小到最大就形成覆盖区间。固定最小值时，其余数只会变大，想缩短就必须推进最小值所在的列表。小根堆负责找最小值，同时维护当前最大值。',
      '共 N 个元素，k 个列表，时间 O(N log(k+1))，空间 O(k)。',
      '某一行已走到末尾时，先评估当前区间再停止。宽度相同优先左端点小的区间。',
      '不能。其他行的最小值没变，最大值只可能保持或变大。',
    )
    const a = variant
        ? [
            [1, 4],
            [2, 5],
            [3, 6],
          ]
        : [
            [4, 10, 15, 24, 26],
            [0, 9, 12, 20],
            [5, 18, 22, 30],
          ],
      p = a.map(() => 0)
    let best
    while (true) {
      const x = p.map((j, i) => a[i][j]),
        lo = Math.min(...x),
        hi = Math.max(...x),
        r = x.indexOf(lo)
      const improved = !best || hi - lo < best[1] - best[0]
      if (improved) best = [lo, hi]
      const stop = p[r] === a[r].length - 1
      t.add(
        `覆盖 [${lo}, ${hi}]`,
        `宽 ${hi - lo}，${improved ? '更新最优。' : '保留已有最优。'}${stop ? '最小值所在行已经用尽。' : '接着推进第 ' + (r + 1) + ' 行。'}`,
        [
          ...grid(
            a,
            p.map((j, i) => [i, j]),
          ),
          row('各行代表', x, [r], [], { [r]: '堆顶' }),
          row('最佳区间', best),
        ],
        stop ? 17 : 19,
      )
      if (stop) break
      p[r]++
    }
    return t.finish(
      `最小区间 [${best}]`,
      '回到每个列表，验证区间内至少有一个代表。',
      grid(
        a,
        a.map((r, i) => [i, r.findIndex((x) => x >= best[0] && x <= best[1])]),
      ),
      22,
    )
  },
  627(variant = 0) {
    const t = story(
      '每座城市是一个节点，矩阵一行表示它能直接到达的城市。选一个还没访问的城市做起点，用栈探索所有直接和间接邻居。这一轮找到的所有城市恰好组成一个省。',
      'n 座城市，每座都扫描一整行，时间 O(n²)，额外空间 O(n)。',
      '一个省只在发起新一轮搜索时计一次。对角线的 1 代表城市自己，不应重复入栈。',
      '三个城市在同一条连通路径上，所以只算一个省。',
    )
    const a = variant
        ? [
            [1, 0, 0],
            [0, 1, 1],
            [0, 1, 1],
          ]
        : [
            [1, 1, 0, 0],
            [1, 1, 1, 0],
            [0, 1, 1, 0],
            [0, 0, 0, 1],
          ],
      p = a.map(() => '·')
    let count = 0
    for (let i = 0; i < a.length; i++)
      if (p[i] === '·') {
        count++
        const s = [i]
        p[i] = count
        t.add(
          `从城市 ${i + 1} 出发`,
          `它还没被任何搜索覆盖，新增第 ${count} 个省。`,
          [row('城市', seq(p.length, 1), [i]), row('所属省', p)],
          8,
        )
        while (s.length) {
          const u = s.pop(),
            found = []
          a[u].forEach((v, j) => {
            if (v && p[j] === '·') {
              p[j] = count
              s.push(j)
              found.push(j)
            }
          })
          t.add(
            `检查城市 ${u + 1} 的邻居`,
            found.length
              ? `新找到城市 ${found.map((j) => j + 1)}，标记为同省并压栈。`
              : '没有未访问的邻居，回到栈中继续。',
            [
              row('城市', seq(p.length, 1), [u]),
              row('连接行', a[u], found),
              row('所属省', p, found),
              row(
                '待查栈',
                s.map((j) => j + 1),
              ),
            ],
            found.length ? 17 : 15,
          )
        }
      }
    return t.finish(
      `共 ${count} 个省`,
      '每座城市都已归入某个连通分量。',
      [row('城市', seq(p.length, 1)), row('所属省', p)],
      18,
    )
  },
  628(variant = 0) {
    const t = story(
      '每天结束时只需区分持股、今天刚卖、空仓休息三种状态。卖出当天的利润只能在次日转为休息，再下一日才可以用来买入。同一状态的后续选择完全一样，因此只保留最高收益。',
      'n 天，时间 O(n)，三个滚动状态只占 O(1) 空间。',
      '先保存昨天的三个状态再一起更新。今天不能拿刚卖出的收益再买，最后也不能把持股状态作为已实现利润。',
      '今天是冷冻日，只能从昨天刚卖出转到今天休息。最早明天才能用这笔利润买入。',
    )
    const a = variant ? [3, 1, 5, 1, 7] : [1, 2, 3, 0, 2],
      h = [-a[0]],
      s = [0],
      r = [0]
    const view = (i) => [row('价格', a, [i]), row('持有', h, [i]), row('刚卖', s, [i]), row('休息', r, [i])]
    t.add('第 1 天', `买入花 ${a[0]}，不交易利润为零。首日没有实际卖出，参考解把该栏初始化为 0。`, view(0), 6)
    for (let i = 1; i < a.length; i++) {
      const p = a[i],
        x = h[i - 1],
        y = s[i - 1],
        z = r[i - 1]
      h.push(Math.max(x, z - p))
      s.push(x + p)
      r.push(Math.max(y, z))
      t.add(
        `第 ${i + 1} 天 · 股价 ${p}`,
        `持有取 max(${x}, ${z}−${p})。卖出得 ${x}+${p}。休息可接昨天的休息或刚卖，取 max(${z}, ${y})。`,
        view(i),
        9,
      )
    }
    return t.finish(
      `最大利润 ${Math.max(s.at(-1), r.at(-1))}`,
      '最后一天只能在刚卖和休息两种空仓状态中取较大值。',
      view(a.length - 1),
      12,
    )
  },
  630(variant = 0) {
    const t = story(
      '只要确定前两项，后面每段就由两项之和唯一决定。因此先按短到长枚举两个切点，再逐段匹配。若和超过 32 位有符号整数上限或原串不吻合，就回头改变切点。',
      '长度 n，前两项各最多 10 位。固定整数上限下最多试 100 组，每组线性核对，时间 O(n)，路径和递归 O(n)。',
      '除了单个零，任何一段都不能以零开头。参考解按前两段由短到长的顺序返回首个解，其他有效序列也可接受。',
      '首段为 1 的切法全部失败。改选 11 和 0 后，依次匹配 11 和 11，已经用尽原串，所以在尝试 110 之前就返回。',
    )
    return followSum(t, variant ? '112358' : '1101111', true)
  },
  631(variant = 0) {
    const t = story(
      '若问号总数为奇数，先手有最后一笔可以破坏相等。偶数时两边问号可以成对抵消，多出来的同侧问号两两配成和 9。若这样恰能平衡，后手可用同数或补数回应。若仍偏向一边，先手就偏向这边填极值，让后手无法拉平。',
      'n 个字符，时间 O(n)，只记两边的数字和与问号数，空间 O(1)。',
      '不要把问号都当 0。每对同侧问号可由后手凑成 9，公式把两边扩大两倍来避免半数。',
      '不能。左半已经固定为 7，右半至少是 9，后手能填的最小数字是 0。',
    )
    const a = variant ? '36??' : '25??',
      left = +a[0] + +a[1],
      score = 2 * left - 9 * 2
    t.add(
      '先统计两半',
      '左边没有问号，右边剩一对问号。后手要让左右两边一样大。',
      [row('左半', a.slice(0, 2)), row('右半', a.slice(2)), row('左和', [left])],
      14,
    )
    t.add(
      '假设先手填 9',
      `后手需要填 ${left} − 9 = ${left - 9}。${score ? '该数字不在 0 到 9 内。' : '可以填 0 来打平。'}`,
      [row('左半', a.slice(0, 2)), row('右半', [9, '?'], [0])],
      15,
    )
    t.add(
      '检查所有先手动作',
      '上排是先手可填的数，下排是为打平需要填的数。高亮代表后手无法应对。',
      [
        row('先手', seq(10)),
        row(
          '后手所需',
          seq(10).map((i) => left - i),
          seq(10).filter((i) => left - i < 0),
        ),
      ],
      15,
    )
    return t.finish(
      score ? '先手胜 · True' : '后手胜 · False',
      `加倍后的差值为 2 × ${left} − 9 × 2 = ${score}。${score ? '先手可让两边失衡。' : '后手总能用 9 减去先手数字来补齐。'}`,
      [row('左侧加倍', [2 * left]), row('右侧加倍', [18])],
      15,
    )
  },
  632(variant = 0) {
    const t = story(
      '到达 i 分的上一步只能来自前面 maxPts 个分数，且来源必须小于停牌线 k。每个来源以相同概率抽到所需点数。用滑动窗口保存这些来源的概率和，除以可抽点数，再把落在目标区内的停牌概率相加。',
      '目标上限 n，时间 O(n)，概率数组占 O(n) 空间。',
      '达到 k 分就不能再作为来源。移出窗口时也只扣除当初真正加入过的未停牌分数。',
      '到达 k 已触发停牌。这部分概率属于最终结果，如果再传给下一轮就会把同一条路径重复计数。',
    )
    const [n, k, w] = variant ? [3, 3, 2] : [5, 4, 3],
      d = [1],
      fmt = (x) => Number(x.toFixed(5))
    let win = 1,
      ans = 0
    t.add(
      `满 ${k} 分停牌`,
      `每次等概率抽 1 到 ${w}。求停牌时不超过 ${n} 分的概率。`,
      [row('分数', seq(n + 1)), row('到达概率', [1])],
      6,
    )
    for (let i = 1; i <= n; i++) {
      const src = seq(i).filter((j) => j >= i - w && j < k),
        old = win
      d.push(win / w)
      if (i < k) win += d[i]
      else ans += d[i]
      if (i >= w && i - w < k) win -= d[i - w]
      t.add(
        `到达 ${i} 分`,
        `来源概率合计 ${fmt(old)}，除以 ${w} 得 ${fmt(d[i])}。${i < k ? '还能继续抽，加入窗口。' : '已停牌，只计入答案。'}`,
        [
          row('分数', seq(n + 1), [i], src),
          row('到达概率', d.map(fmt), [i], src),
          row('停牌累计', [fmt(ans)]),
        ],
        i < k ? 11 : 13,
      )
    }
    return t.finish(
      `概率约为 ${fmt(ans)}`,
      `只把 ${k} 到 ${n} 分的停牌概率相加。展示数字已四舍五入。`,
      [row('分数', seq(n + 1), seq(n - k + 1, k)), row('到达概率', d.map(fmt), seq(n - k + 1, k))],
      16,
    )
  },
  633(variant = 0) {
    const t = story(
      '选择首两段后，下一段的内容和长度都由前两项的和决定。验证这一段，再把后两项向前滚动。只要有一对切点能把整个字符串用尽，就找到了一条累加序列。',
      '长度 n，前两个切点有 O(n²) 种，按数字串线性加法与比较估算时间 O(n³)，单条路径空间 O(n)。Python 大整数转换另计。',
      '这一题没有 32 位上限。切前两段时要给第三段留下至少一位，且禁止多位前导零。',
      '要读三位。1 + 99 = 100，读完后还要用 99 + 100 验证余下的 199。',
    )
    return followSum(t, variant ? '1245' : '199100199', false)
  },
  634(variant = 0) {
    const t = story(
      '一次跳跃花一步，适合按步数分层搜索。同一位置若上次左跳，接下来只能右跳，所以用位置与上次方向共同标记状态。搜索允许越过家再返回，并在最远目标或禁点之外再留 a+b 的缓冲。',
      '令 B 为搜索右界，F 为禁点数。每个位置最多两个状态，平均时间和空间 O(B+F)。',
      '仅用位置去重可能丢掉可用的左跳机会。入队时检查禁点、非负位置和方向限制，再标记访问。',
      '不一样。从左边到达意味着刚右跳，下一步可左可右。从右边到达意味着刚左跳，下一步只能右跳。',
    )
    const [a, b, x, blocked] = variant ? [2, 3, 1, 4] : [3, 2, 4, 2],
      limit = Math.max(x, blocked) + a + b
    let q = [[0, 0, [0]]]
    const seen = new Set(['0,0'])
    const display = () => [
      row('位置', seq(limit + 1), [x], [], { [x]: '家', [blocked]: '禁' }),
      ...[0, 1].map((back) =>
        row(
          back ? '刚左跳' : '可左跳',
          seq(limit + 1).map((i) => (i === blocked ? '×' : seen.has([i, back].join()) ? '●' : '·')),
          q.filter((v) => v[1] === back).map((v) => v[0]),
        ),
      ),
    ]
    t.add(
      `右跳 ${a}，左跳 ${b}`,
      `从 0 出发去 ${x}，不得落在 ${blocked}。实点是已发现状态，高亮为当前层。`,
      display(),
      7,
    )
    while (q.length) {
      const next = []
      for (const [pos, back, path] of q) {
        if (pos === x)
          return t.finish(
            `最少 ${path.length - 1} 跳`,
            '按层第一次到达家，下面是一条最短路径。',
            [row('路径', path)],
            11,
          )
        for (const [u, v] of [
          [pos + a, 0],
          [pos - b, 1],
        ]) {
          const key = [u, v].join()
          if ((back && v) || u < 0 || u > limit || u === blocked || seen.has(key)) continue
          next.push([u, v, [...path, u]])
          seen.add(key)
        }
      }
      const step = q[0][2].length
      q = next
      t.add(
        `第 ${step} 跳`,
        q.length
          ? `新增 ${q.map(([u, v]) => u + (v ? '（只能右跳）' : '（方向不限）')).join('、')}。`
          : '没有新的合法落点。',
        display(),
        16,
      )
    }
    return t.finish('无法到家 · −1', '可达状态已经用尽，队列为空。', display(), 21)
  },
}

// Both exercises enumerate two prefixes. Only 630 limits integer width and returns a path.
function followSum(t, s, bounded) {
  const n = s.length
  t.add(
    '先定两个切点',
    bounded ? '从最短的前两段开始，另留至少一位给第三段。' : '数字不限 32 位，至少要切出三段。',
    [row('数字串', s)],
    bounded ? 20 : 13,
  )
  for (let i = 1; i < n - 1; i++) {
    if (s[0] === '0' && i > 1) break
    for (let j = i + 1; j < n; j++) {
      if (s[i] === '0' && j > i + 1) break
      const p = [s.slice(0, i), s.slice(i, j)]
      if (bounded && p.some((x) => +x >= 2 ** 31)) break
      let start = j
      while (start < n) {
        const x = p.at(-2),
          y = p.at(-1),
          z = String(BigInt(x) + BigInt(y))
        const match = s.startsWith(z, start) && (!bounded || +z < 2 ** 31)
        t.add(
          `${x} + ${y} = ${z}`,
          match
            ? '正好匹配，高亮段加入序列，再用末尾两项继续。'
            : '余串开头与目标不匹配，退回去更换前两段的切点。',
          [
            row('原串', s, seq(Math.min(n - start, z.length), start), seq(start)),
            row('已切', p),
            row('期望', z),
          ],
          bounded ? 12 : 9,
        )
        if (!match) break
        p.push(z)
        start += z.length
      }
      if (start === n)
        return t.finish(
          bounded ? `答案 [${p}]` : '是累加数 · True',
          '从第三项开始，每项都等于前两项之和，且刚好用完所有字符。',
          [row('序列', p)],
          bounded ? 34 : 20,
        )
    }
  }
  return t.finish(
    bounded ? '无合法序列 · []' : '不是累加数 · False',
    '用尽所有合法的首两段切法，均无法匹配至串尾。',
    [row('原串', s)],
    bounded ? 35 : 21,
  )
}
