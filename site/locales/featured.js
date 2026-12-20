export default {
  "当前总和是 12，读到 10 后会变化吗？": [
    "The running total is 12. What happens when you read 10?",
    "合計は今 12 です。次の数が 10 なら合計は変わりますか？"
  ],
  "不会。10 并不大于 10，total 仍是 12。": [
    "It stays at 12. Only numbers greater than 10 count.",
    "12 のままです。10 より大きい数だけを足すからです。"
  ],
  "先把 total 设为 0。从左到右看每个数，只有大于 10 的才加进 total。比如 [5, 12, 8, 1, 30, 9] 里只有 12 和 30 要加，结果是 42。": [
    "Start with total = 0. Read the list from left to right. Add a number only if it is greater than 10. In [5, 12, 8, 1, 30, 9], only 12 and 30 qualify, so the result is 42.",
    "まず total を 0 にします。左から順に読み、10 より大きい数だけを足します。[5, 12, 8, 1, 30, 9] なら 12 と 30 だけなので答えは 42 です。"
  ],
  "条件写 x > 10，刚好等于 10 要跳过。return 和 for 对齐，等整个列表读完再返回。": [
    "Use x > 10 so that 10 itself is skipped. Align return with for to finish the entire loop before returning.",
    "x > 10 なら 10 は除外されます。全体を読み終えてから返すために return と for の字下げをそろえます。"
  ],
  "先定义一个累加器 `total = 0`，再 `for x in data_list:` 逐个取出元素。": [
    "Start with total = 0. Visit each value with for x in data_list:.",
    "total = 0 と置き、for x in data_list: で 1 つずつ値を読みます。"
  ],
  "循环里用 `if x > 10:` 判断，满足就 `total += x`。": [
    "Inside the loop, use if x > 10: to decide whether to run total += x.",
    "ループ内で if x > 10: が成り立つときだけ total += x を実行します。"
  ],
  "循环结束后 `return total`。列表里没有 >10 的数时应返回 0。": [
    "After the loop, return total. If nothing qualified, the total is still 0.",
    "ループの後で return total。条件を満たす数がなければ 0 のままです。"
  ],
  "窗口从 [1,12,−5] 移到 [12,−5,−6]，和变化多少？": [
    "The window slides from [1, 12, −5] to [12, −5, −6]. How much does the sum change?",
    "窓が [1, 12, −5] から [12, −5, −6] に移ると、合計はいくつ変わりますか？"
  ],
  "减去 1 再加上 −6，和从 8 降为 1，减少了 7。": [
    "Subtract 1 and add −6. The sum drops from 8 to 1, a decrease of 7.",
    "1 を引き、−6 を足します。合計は 8 から 1 に変わり、7 減ります。"
  ],
  "每次只看连续的 k 个数，这一段叫窗口。窗口右移一格，中间重叠的数不用重新加。用原来的和减去移出的数，再加上移入的数。每段都要除以同一个 k，所以最后只除一次就够了。": [
    "A window holds k consecutive numbers. Move it one place right. The middle numbers stay, so just subtract the number that left and add the one that entered. All windows have the same length, so divide the largest sum by k once at the end.",
    "連続した k 個の数を窓で囲みます。右へ 1 つずらすと、重なった部分は同じです。出た数を引き、入った数を足せば次の合計になります。どの窓も長さが等しいので、最後に最大の合計を k で割ります。"
  ],
  "最大值从第一个窗口开始。若从零开始，全负数时会出错。": [
    "Initialize best with the first sum. Starting at zero gives the wrong answer if every number is negative.",
    "最大値の初期値には最初の窓の合計を使います。0 から始めると、すべて負のときに誤ります。"
  ],
  "不要对每个窗口重新求和！先算出前 k 个数的和 `window`。": [
    "Compute the first sum once, using the first k numbers.",
    "最初の k 個の合計を一度だけ求めます。"
  ],
  "窗口右移一格：加上新进来的 `nums[i]`，减去滑出去的 `nums[i-k]`。": [
    "At position i, add nums[i] and subtract nums[i-k].",
    "位置 i では nums[i] を足し、nums[i-k] を引きます。"
  ],
  "用 `best = max(best, window)` 维护最大和，最后 `return best / k`。": [
    "Keep best = max(best, window) and return best / k after the loop.",
    "best = max(best, window) で更新し、ループの後に best / k を返します。"
  ],
  "队列空了还剩一个新鲜橘子，该返回什么？": [
    "The queue is empty, but one orange is still fresh. What should you return?",
    "キューが空なのに新鮮なミカンが 1 個残っています。何を返しますか？"
  ],
  "返回 −1。队列为空说明传播已经停止，剩余的新鲜橘子永远无法被感染。": [
    "Return −1. There is no source left that can reach it.",
    "−1 を返します。残ったミカンに届く経路がありません。"
  ],
  "把所有初始腐烂的橘子放进同一个队列。每分钟只处理这一轮开始时已经排队的橘子。每层恰好代表最短传播时间，剩余新鲜数能告诉我们有没有孤岛。": [
    "Start with every rotten orange in the same queue. One minute processes only the oranges present at the start of that minute. Their fresh neighbors join the next round. The first time an orange changes is the earliest any source can reach it.",
    "初めから腐っているミカンをすべて同じキューに入れます。各分の始めに入っていた分だけを処理し、隣の新鮮なミカンは次の回に回します。初めて色が変わった時刻が、どこかの起点から伝わる最短時間です。"
  ],
  "新腐烂的橘子要在下一分钟传播。入队时立刻改变格子状态，避免两个邻居重复扣减新鲜数。": [
    "Mark a neighbor as soon as you enqueue it. Two sources can reach it in the same minute, but it must be counted only once. It spreads rot starting next minute.",
    "キューに入れた瞬間に状態を変えます。2 方向から同時に届いても数えるのは 1 回です。新たに腐ったミカンは次の分から周囲に広げます。"
  ],
  "先扫描一遍：把所有腐烂橘子的坐标放进队列 `deque`，同时统计新鲜橘子数量 `fresh`。": [
    "Scan the grid once. Enqueue every rotten orange and count the fresh ones.",
    "盤面を一度走査し、腐っているミカンをすべてキューに入れ、新鮮なミカンの数を数えます。"
  ],
  "BFS 按“层”处理：每一层代表过去 1 分钟。`for _ in range(len(queue))` 处理当前层，把相邻的新鲜橘子变成 2、`fresh -= 1`、入队。": [
    "Process len(queue) entries per minute. Mark each new neighbor as 2, subtract one from fresh and enqueue it.",
    "1 分ごとに最初の len(queue) 個を処理します。隣が新鮮なら 2 に変え、fresh を 1 減らし、キューに入れます。"
  ],
  "只有当这一层确实感染了新橘子，`minutes += 1`（或者循环时 `while queue and fresh`）。结束后 `fresh == 0` 返回 minutes，否则 -1。": [
    "Count only minutes when the rot spreads. Return the elapsed time if fresh is zero, otherwise return −1.",
    "広がった分だけ時間を進めます。fresh が 0 なら経過時間、それ以外は −1 を返します。"
  ],
  "刚记录完 123，最少退回几层才能得到 132？": [
    "After recording 123, how far must you backtrack to make 132?",
    "123 を記録した後、132 を作るには何段戻る必要がありますか？"
  ],
  "退两层，先撤销 3 再撤销 2，留下前缀 1。接着选 3 再选 2。": [
    "Two steps. Remove 3 and then 2, leave 1 in place, then choose 3 and 2.",
    "2 段です。3、2 の順に戻し、1 を残して 3、2 の順に選びます。"
  ],
  "每个位置都可以放任意一个还没用过的元素。用标记数组同步记录当前路径，用完一个分支后撤销路径和标记，下一兄弟分支就能从完全相同的状态出发。": [
    "At each position choose an unused number. Mark its index and extend the path. When all positions are filled, save a copy. Undo the last choice and try another number in its place.",
    "各位置に未使用の数を入れ、その添字を使用済みにします。すべて埋まったら並びをコピーして保存します。最後の選択を取り消し、別の数を試します。"
  ],
  "保存排列要复制整条路径。撤销时只弹出数字却不清标记，会让它在后续分支中永远不可选。": [
    "Save a copy of the path. When you remove a number, also clear its used flag so the next branch can choose it.",
    "保存するのは経路のコピーです。数を戻したら使用済みの印も消し、別の分岐で選べるようにします。"
  ],
  "`path` 记录当前排列，`used = [False] * n` 记录哪些下标已被选过。": [
    "Keep the partial ordering in path and the occupied indices in used.",
    "途中の並びを path に、使用済みの添字を used に記録します。"
  ],
  "`len(path) == n` 时保存 `path[:]`。": [
    "When len(path) == n, save path[:].",
    "len(path) == n で path[:] を保存します。"
  ],
  "`for i in range(n): if used[i]: continue` → 选 `nums[i]`：`used[i]=True; path.append(...)`，递归，然后撤销：`path.pop(); used[i]=False`。": [
    "Skip occupied indices. Mark an index, append its value, recurse, then pop the value and clear the flag.",
    "使用済みの添字は飛ばします。印を付けて値を追加し、再帰から戻ったら値を取り出して印を消します。"
  ],
  "同一时刻归还 4 和 2 又有人取 1，三件事先后怎么排？": [
    "Keys 4 and 2 come back just as someone takes 1. Which event comes first?",
    "4 と 2 を返す時刻に 1 を借ります。どの順番で処理しますか？"
  ],
  "先还 2，再还 4，最后取 1。取走 1 新产生的空位不能提前让归还的钥匙使用。": [
    "Return 2, return 4, then take 1. The hook freed by taking 1 is not yet available when the keys come back.",
    "2 を返し、4 を返し、最後に 1 を取ります。1 を取ると空く場所は返却時には使えません。"
  ],
  "每堂课拆为取、还两个事件。按时刻、类型、编号排序，用 0 表示还、1 表示取，自然得到同刻先还后取、归还时按编号递增的顺序。再用数组逐个模拟挂钩。": [
    "Turn each booking into two events. Process events in time order. At the same instant handle returns by increasing key number before any pickups. Put each key on the leftmost free hook.",
    "予約を貸出と返却の 2 つに分け、時刻順に処理します。同じ時刻なら、番号の小さい鍵から返却を済ませて貸し出します。返す場所は左端の空いたフックです。"
  ],
  "归还找当前最左空位，取走则按钥匙编号查找，钥匙编号和挂钩位置可能早已不同。": [
    "A key number is not a hook number. To take a key, look for its label. To return it, look for the first free hook.",
    "鍵の番号とフックの位置は別です。借りるときは鍵の番号を探し、返すときは左端の空きを探します。"
  ],
  "把每个老师拆成两个事件：时刻 s 取钥匙，时刻 s+c 还钥匙。": [
    "Create a pickup at s and a return at s + c.",
    "時刻 s に貸出、s + c に返却の予定を作ります。"
  ],
  "事件按时间排序；时间相同则先还后取；多把钥匙同时归还时按编号从小到大。": [
    "Sort by time. Return before pickup, with smaller key numbers returned first.",
    "時刻順に並べます。同時なら返却を優先し、番号が小さい順に返します。"
  ],
  "挂钩用列表表示，空位记成 None。还钥匙时从左找到第一个空位。": [
    "Use None for an empty hook and scan from the left when returning a key.",
    "空きは None で表し、返却時には左から空いている場所を探します。"
  ],
  "在 [10,2,-5] 中，撞掉 2 后还要比较哪两颗？": [
    "In [10, 2, −5], what collides next after 2 breaks apart?",
    "[10, 2, −5] で 2 が砕けた後に次にぶつかるのはどれですか？"
  ],
  "继续比较 10 和 −5。10 更大，−5 消失，最终只剩 10。": [
    "Compare 10 and −5. The larger asteroid, 10, is the only survivor.",
    "10 と −5 を比べます。大きい方の 10 だけが残ります。"
  ],
  "按原位置从左到右处理。左侧幸存者中，只有最右的右行者有机会先撞上新来的左行者。把它放在栈顶，一次碰撞后判断是否还会连撞。": [
    "Store surviving asteroids in a stack. A left-moving asteroid can hit the last right-moving one. If it survives, compare it with the next one in the stack until no collision is possible.",
    "残った小惑星をスタックに積みます。左向きの小惑星は、直前の右向きのものと衝突します。生き残ったら、その前の小惑星とも衝突しないか調べます。"
  ],
  "只有正数在左、负数在右才相向。大小相等时两颗都消失，不能把当前这颗再放回栈。": [
    "Only a positive value on the left and a negative one on the right can collide. Equal sizes destroy both.",
    "左が正、右が負のときだけ衝突します。同じ大きさなら両方とも消えます。"
  ],
  "从左到右扫描，用栈保存还没爆炸的行星。": [
    "Scan left to right. Keep the survivors in a stack.",
    "左から右へ進み、残った小惑星をスタックに積みます。"
  ],
  "当前是负数、栈顶是正数时才会相撞：栈顶更小就弹出继续比，一样大则两个都弹出，栈顶更大则当前这颗爆炸。": [
    "Compare sizes while the top is positive and the incoming number is negative. Remove the smaller one, or both if tied.",
    "先頭が正で新しい数が負の間、大きさを比べます。小さい方を消し、同じなら両方消します。"
  ],
  "向左飞的行星左边已经没有向右飞的对手时，它会留在栈里。": [
    "If no right-moving asteroid is in its way, keep the incoming asteroid.",
    "進路に右向きの小惑星がなければ、その小惑星を残します。"
  ]
}
