// Keep each animation step addressable by its exact source text.
const notes = {
  "暂存为空，不产生空单词。": ["The buffer is empty. There is no word to count.","文字がたまっていないので、空の単語を数えずに進む。"],
  "暂存串变为 b，还不能确定单词是否结束。": ["The buffer now holds b. We need another character to tell whether the word ends here.","今は b が入っている。ここで単語が終わるかは次の文字を見て判断する。"],
  "2 × 1 = 2。这个 2! 之前算过，当前实现没有缓存。": ["2 × 1 = 2. We computed 2! earlier, but this version does not save the result.","2 × 1 = 2。2! は前にも求めたが、この実装では結果を保存していない。"],
  "当 n 等于 1，直接返回 1，开始逐层做加法。": ["At n = 1 return 1. Now work back up the calls, adding at each step.","n = 1 で 1 を返す。ここから呼び出しを 1 段ずつ戻りながら足していく。"],
  "1 到 1 的和就是 1，递归不再向下展开。": ["The sum from 1 to 1 is 1. There are no more recursive calls.","1 から 1 までの和は 1。ここで再帰の呼び出しが止まる。"],
  "100 文最多买 20 只公鸡或 33 只母鸡。两者确定后，小鸡数由总数 100 唯一决定。": ["100 coins can buy at most 20 roosters or 33 hens. Pick both counts and the remaining birds out of 100 must be chicks.","100 枚で買えるのは雄鶏なら最大 20 羽、雌鶏なら 33 羽。両方を決めれば、100 羽の残りはすべてひよこになる。"],
  "截取这一行的七个候选。每多一只母鸡就少一只小鸡，只有小鸡能整分为三只一组时才算费用。": ["Here are seven choices in one row. Each extra hen replaces one chick. Price only the choices with complete groups of three chicks.","この行の候補を 7 通り見る。雌鶏が 1 羽増えるとひよこは 1 羽減る。ひよこが 3 羽ずつに分けられる場合だけ金額を計算する。"],
  "跳过无法整组购买的列，其余按公鸡每只 5 文、母鸡每只 3 文、小鸡每组 1 文计算。": ["Skip columns with an incomplete group. A rooster costs 5 coins, a hen 3 and a group of three chicks 1.","3 羽ずつにならない列は飛ばす。雄鶏は 1 羽 5 枚、雌鶏は 1 羽 3 枚、ひよこは 3 羽で 1 枚と数える。"],
  "每列是一组，按公鸡数递增列出。(0, 25, 75)、(4, 18, 78)、(8, 11, 81)、(12, 4, 84)。": ["Each column is a solution in order of increasing rooster count. The triples are (0, 25, 75), (4, 18, 78), (8, 11, 81) and (12, 4, 84).","1 列が 1 通りの解。雄鶏が少ない順に (0, 25, 75)、(4, 18, 78)、(8, 11, 81)、(12, 4, 84)。"],
  "兔数 24 ÷ 2 = 12，鸡数 35 − 12 = 23，两者都非负。": ["Rabbits total 24 ÷ 2 = 12. Chickens total 35 − 12 = 23. Both counts are nonnegative.","ウサギは 24 ÷ 2 = 12 匹、鶏は 35 − 12 = 23 羽。どちらも 0 以上になる。"],
  "两项合计 35 个头，脚数 46 + 48 = 94。先返回鸡数，再返回兔数。": ["Together they have 35 heads and 46 + 48 = 94 legs. Return the chicken count first and the rabbit count second.","合わせて頭は 35 個、足は 46 + 48 = 94 本。鶏、ウサギの順に返す。"],
  "额外脚数为奇数，无法全部分成两只脚一组，无整数解。": ["An odd number of extra legs cannot form pairs, so there is no integer solution.","余った足が奇数では 2 本ずつに分けられない。整数解はない。"],
  "每个候选都满足平方数条件，标出的项还满足数位和为偶数。": ["Every candidate is a square. The highlighted ones also have even digit sums.","候補はすべて平方数。強調したものは各桁の合計も偶数になる。"],
  "已取到 1 位。商为 26，下一轮继续减一。": ["One letter found. The quotient is 26, so subtract 1 again next round.","1 文字求まった。商は 26 なので次の回も 1 を引く。"],
  "最先取出的余数属于最右边的字母，反转读取顺序后拼接。": ["The first remainder gave the rightmost letter. Reverse the letters before joining them.","最初の余りで求めた文字は一番右に来る。逆順にしてからつなぐ。"],
  "共有 8 个字符，达到题目要求的 8 个。接下来确认四类字符是否齐全。": ["The length is 8, meeting the minimum. Now check for all four character types.","長さは条件どおり 8 文字。次に 4 種類の文字がそろっているか調べる。"],
  "A 使“大写”条件成立。后续的同类字符不用重复计数。": ["A satisfies the uppercase requirement. No more uppercase letters are needed.","A で大文字の条件を満たした。以降の大文字は数えなくてよい。"],
  "b 使“小写”条件成立。后续的同类字符不用重复计数。": ["b satisfies the lowercase requirement. No more lowercase letters are needed.","b で小文字の条件を満たした。以降の小文字は数えなくてよい。"],
  "! 使“特殊”条件成立。后续的同类字符不用重复计数。": ["! satisfies the special-character requirement. No more special characters are needed.","! で記号の条件を満たした。以降の記号は数えなくてよい。"],
  "两个编码差都是 1，发现禁止的连续升序。": ["Both code differences are 1. These three characters form a forbidden ascending run.","文字コードの差がどちらも 1。禁止された 3 文字の昇順が見つかった。"],
  "即使类别齐全，123 仍违反了题目的升序限制。": ["All four types are present, but 123 breaks the rule against ascending runs.","4 種類がそろっても、123 が連続した昇順なので条件を満たさない。"],
  "长度和字符类别合格，所有三字符窗口都通过了本题检查。": ["The length and character types pass, and every three-character window is allowed.","長さと文字の種類は条件どおり。連続する 3 文字もすべて検査を通った。"],
  "要判断有无 h 篇论文至少被引 h 次，只需看排序后第 h 篇能不能达标。": ["After sorting by citation count, just check paper h. If it has at least h citations, so do the first h papers.","被引用数の多い順なら h 本目だけ調べればよい。そこが h 件以上なら、上位 h 本すべてが条件を満たす。"],
  "至少有 3 篇论文被引用了 3 次或更多，无法再提高门槛。": ["At least 3 papers have 3 or more citations each. A higher threshold fails.","3 件以上引用された論文が少なくとも 3 本ある。これ以上は基準を上げられない。"],
  "至少有 1 篇论文被引用了 1 次或更多，无法再提高门槛。": ["At least one paper has one or more citations. A threshold of 2 already fails.","1 件以上引用された論文が少なくとも 1 本ある。基準を 2 にすると満たせない。"],
  "每组已升序。对比新组前，历史最小值和最大值都只来自之前的数组。": ["Each list is sorted. Before comparing a new list, the stored minimum and maximum must come only from earlier lists.","各リストは昇順。新しいリストと比べるときは、それ以前のリストだけから求めた最小値と最大値を使う。"],
  "每个位置可放 0 或 1，两位共有 2² = 4 种。窗口每次只走一格，保留所有重叠片段。": ["Each position can hold 0 or 1, giving 2² = 4 two-bit patterns. Slide by one position to include overlaps.","各桁は 0 か 1 なので 2 桁では 2² = 4 通り。1 桁ずつずらせば重なる区間も調べられる。"],
  "已滑到末尾，缺少 00。": ["The window reached the end without finding 00.","末尾まで進んだが 00 は見つからなかった。"],
  "已经见过四种串，即便继续滑动也不会改变答案。": ["All four patterns have appeared. Further moves cannot change the answer.","4 種類がそろった。これ以上進んでも答えは変わらない。"],
  "对任意长度，前面放最大的几个数都能拿到最大的前缀和。先降序，再逐项累计。": ["For any prefix length the largest available numbers give the greatest sum. Sort descending and add one at a time.","先頭から何個取る場合でも、大きい数を先に並べれば和が最大になる。降順にして順に足す。"],
  "只看同一列。某一对数字在这一列不同，就给总距离贡献 1。": ["Inspect one column at a time. A pair of different bits adds 1 to the total distance.","1 列ずつ見る。2 数のこの列のビットが違えば、距離の合計に 1 を足す。"],
  "开头放 0 会与短一位的数重复。先从 1 到 9 中选一张卡，以选到 4 为例。": ["A leading 0 would repeat a shorter number. Pick a digit from 1 to 9 first. Here we chose 4.","先頭を 0 にすると 1 桁短い数と重なる。最初に 1〜9 から選ぶ。ここでは 4 にする。"],
  "前面已用 4，剩下 9 种选择，0 也能用。每个合法前缀都一样多，本层新增 9 × 9 = 81。": ["After 4 there are 9 choices, including 0. Each valid first digit has that many options, giving 9 × 9 = 81 new numbers.","4 を使った後は 0 を含めて 9 通り。どの先頭の数字でも同じなので、新たに 9 × 9 = 81 個。"],
  "前面已用 4、7，剩下 8 种选择，0 也能用。每个合法前缀都一样多，本层新增 81 × 8 = 648。": ["After 4 and 7 there are 8 choices, including 0. Every valid two-digit prefix has that many options, adding 81 × 8 = 648 numbers.","4 と 7 を使うと 0 を含めて 8 通りが残る。どの 2 桁の並びでも同じなので、新たに 81 × 8 = 648 個。"],
  "从左上角出发，只能向右或向下。第一行只能一直向右，第一列只能一直向下。下方一维数组先存第一行。": ["Start at the top left and move only right or down. On the first row there is just one way across, and on the first column just one way down. The array below starts with the first row.","左上から右か下へ進む。最上段は右に進む 1 通り、左端は下に進む 1 通りだけ。下の配列にはまず最上段を入れる。"],
  "最右下角已经算完，读取滚动行的最后一项。": ["The bottom-right cell is ready. Read the final entry of the updated row.","右下まで計算できた。更新してきた 1 行の最後の値を読む。"],
  "[-1, 1, 2] 的和为 2，与目标 1 相差 1。和偏大，右指针向左移。": ["[-1, 1, 2] adds up to 2, a distance of 1 from the target 1. The sum is too large, so move the right pointer left.","[-1, 1, 2] の和は 2。目標 1 との差は 1。和が大きいので右ポインタを左に動かす。"],
  "各个首数都试过，最小差距是 1，题目要返回对应的和。": ["Every first value has been tried. The smallest gap is 1. Return the sum that produced it.","先頭の候補をすべて試した。最小の差は 1。その差を作った和を返す。"],
  "[-1, 2, 6] 的和为 7，与目标 7 相差 0。已经精确命中。": ["[-1, 2, 6] adds up to 7. The difference from 7 is 0, an exact match.","[-1, 2, 6] の和は 7。目標 7 との差は 0 でぴったり一致する。"],
  "差距为零，可以提前结束。": ["The gap is zero. Stop here.","差が 0 なので、ここで終了できる。"],
  "左上角下标为 (0,0)。沿斜线走，每次一维加一、另一维减一，行列下标之和 s 不变。": ["The top-left index is (0,0). Each diagonal step raises one index by 1 and lowers the other by 1, keeping their sum s constant.","左上は (0,0)。斜めに 1 マス進むと一方の添字が 1 増え、もう一方が 1 減るので、和 s は変わらない。"],
  "只留下越过阈值的数字，返回顺序不限。": ["Keep only values above the frequency threshold. Any order is allowed.","回数が基準を超えた値だけを残す。返す順序は自由。"],
  "没有一种数字严格超过阈值，返回空列表。": ["No count exceeds the threshold. Return an empty list.","基準を超える値はない。空のリストを返す。"],
  "每个奇数贡献 1，偶数贡献 0。在数组开头放一个空前缀，奇数个数为 0，出现次数为 1。": ["An odd number contributes 1 and an even number 0. Start with one empty prefix, containing zero odd numbers.","奇数は 1、偶数は 0 として足す。先頭には奇数 0 個の空の区間が 1 回ある。"],
  "当前累计 2 个奇数，向前查找 2 − 2 = 0。匹配前缀的长度为 0、1，可从对应下标开始。新增 2 段。": ["We have seen 2 odd numbers. Look for 2 − 2 = 0. Prefixes of lengths 0 and 1 match, so two new ranges start at those indices.","ここまでに奇数が 2 個。2 − 2 = 0 を探す。長さ 0 と 1 の前半が一致し、その添字から始まる区間が 2 個増える。"],
  "位数固定后，越靠前的数字越重要。尽量使第一次不同的位置更大。": ["With the length fixed, earlier digits matter most. Make the first differing digit as large as possible.","桁数が同じなら上の桁ほど影響が大きい。先頭から初めて異なる桁をできるだけ大きくする。"],
  "试放在 7 前会得到 673。这一位保留原数字更有利，继续向右找。": ["Inserting before 7 gives 673. Keeping 7 here is better, so look farther right.","7 の前に挿入すると 673。この桁には 7 を残す方が大きいので、さらに右を調べる。"],
  "在下标 1 前插入 6，原有的各位仍按原顺序排列。": ["Insert 6 before index 1. The original digits keep their order.","添字 1 の直前に 6 を入れる。元の桁の順は変わらない。"],
  "负号固定。绝对值越小，原数越大，所以优先压低靠前的数字。": ["The minus sign stays put. A smaller magnitude means a larger negative number, so make the early digits smaller.","負号はそのまま。負の数は絶対値が小さいほど大きいので、上の桁を優先して小さくする。"],
  "20 可以直接读成 twenty。若继续调用 solve(0)，反而会多出一个 zero。": ["20 is simply twenty. Calling solve(0) would add an unwanted zero.","20 は twenty だけでよい。solve(0) を呼ぶと余分な zero が付く。"],
  "7 小于 20，直接查到 seven。向上一层返回 twenty seven。": ["7 is below 20, so the table gives seven. Return twenty seven to the previous call.","7 は 20 未満なので表で seven と分かる。呼び出し元に twenty seven を返す。"],
  "相同的一位做异或得 0，不同得 1。先把全部数字异或，出现两次的数字就会消失。": ["XOR gives 0 for equal bits and 1 for different bits. XOR all values and each duplicated number cancels itself.","XOR は同じビットなら 0、違えば 1。すべての数の XOR を取ると、2 回現れる数が打ち消し合う。"],
  "逐项异或的结果列在下方。最后保留下来的正好是两个单独数字的异或值。": ["The running XOR appears below. At the end only the XOR of the two unpaired values remains.","順に XOR を取った結果が下に並ぶ。最後には 1 回ずつ現れる 2 数の XOR だけが残る。"],
  "总异或值与它的相反数做按位与，得到 010。这一位在两个单独数字中必然不同，正好用来分组。": ["Bitwise AND of the total XOR and its negative gives 010. The two unpaired numbers differ at this bit, so it separates them.","全体の XOR とその符号を反転した数のビットごとの AND は 010。このビットで 1 回だけ現れる 2 数が異なるので、組分けに使える。"],
  "成对相同的数会进入同一组并互相抵消，每组只留下一个单独数字。": ["Each identical pair lands in the same group and cancels out. One unpaired value remains in each group.","同じ値の対は同じ組に入り、打ち消し合う。各組に 1 度だけ現れる値が 1 つずつ残る。"],
  "顺时针旋转后，原来最上面一行成为最右一列。先分配交换了行列数的新矩阵。": ["Clockwise rotation sends the top row to the rightmost column. Create a new matrix with row and column counts exchanged.","時計回りに回すと最上段が右端の列になる。行数と列数を入れ替えて新しい行列を作る。"],
  "逐行得到 [22, 23]，[77, 17]，[34, 54]，[79, 66]。原矩阵左上角的 23 已到达新矩阵的右上角。": ["The rows are [22, 23], [77, 17], [34, 54] and [79, 66]. The original top-left 23 is now at the top right.","各行は [22, 23]、[77, 17]、[34, 54]、[79, 66]。元の左上の 23 が右上に移った。"],
  "逐行得到 [7, 4, 1]，[8, 5, 2]，[9, 6, 3]。原矩阵左上角的 1 已到达新矩阵的右上角。": ["The rows are [7, 4, 1], [8, 5, 2] and [9, 6, 3]. The original top-left 1 is now at the top right.","各行は [7, 4, 1]、[8, 5, 2]、[9, 6, 3]。元の左上の 1 が右上に移った。"],
  "整行最大值出现在下标 2，一条可行序列为 [1, 2, 3]。只取最后一格会错过它。": ["The maximum occurs at index 2. One example is [1, 2, 3]. Reading just the final cell would miss it.","行全体の最大値は添字 2 にある。例は [1, 2, 3]。末尾のマスだけ見ていると見落とす。"],
  "整行最大值出现在下标 0，一条可行序列为 [7]。最终返回长度即可。": ["The maximum occurs at index 0. One example is [7]. Return only its length.","行全体の最大値は添字 0 にある。例は [7]。返すのは長さだけ。"],
  "两个数都通过了素数检查，保存这对。": ["Both values are prime. Save this pair.","両方が素数なので、この組を保存する。"],
  "写入 16。下边界上移，左下角已经处理。边界已交错，没有剩余格子。": ["Write 16. Move the bottom edge up past the completed bottom-left corner. The bounds have crossed, leaving no cells.","16 を書く。左下は処理済みなので下端を上げる。境界が交差し、空きマスはなくなった。"],
  "最后一个数是 16，结果按行读作 [1, 2, 3, 4]，[12, 13, 14, 5]，[11, 16, 15, 6]，[10, 9, 8, 7]。": ["The last value is 16. The rows are [1, 2, 3, 4], [12, 13, 14, 5], [11, 16, 15, 6] and [10, 9, 8, 7].","最後の数は 16。行ごとに読むと [1, 2, 3, 4]、[12, 13, 14, 5]、[11, 16, 15, 6]、[10, 9, 8, 7]。"],
  "写入 9。上边界下移，右上角不会重复。边界已交错，没有剩余格子。": ["Write 9 and move the top edge down to avoid revisiting the top-right corner. The bounds cross and no cells remain.","9 を書く。右上を繰り返さないよう上端を下げる。境界が交差し、空きマスはなくなった。"],
  "最后一个数是 9，结果按行读作 [1, 2, 3]，[8, 9, 4]，[7, 6, 5]。": ["The last value is 9. The rows are [1, 2, 3], [8, 9, 4] and [7, 6, 5].","最後の数は 9。行ごとに読むと [1, 2, 3]、[8, 9, 4]、[7, 6, 5]。"],
  "0 是红色，1 是白色，2 是蓝色。L 标出红区下一格，M 是当前检查位置，R 是待查区最右端。": ["0 is red, 1 white and 2 blue. L is the next red slot, M the position being checked and R the last unchecked position.","0 は赤、1 は白、2 は青。L は赤を次に置く位置、M は今見る位置、R は未確認範囲の右端。"],
  "当前的 1 已经处在白区的下一格，无需交换。只把 M 向右推进。": ["This 1 is already next to the white region. No swap is needed. Advance only M.","今の 1 は白の領域のすぐ隣なので交換は不要。M だけを進める。"],
  "0 与右移一位的 0 异或，得到 0。从全零出发。": ["Shift 0 one bit right to get 0. XOR with the original 0 gives 0, so the sequence starts with all zeroes.","0 を右に 1 ビットずらしても 0。元の 0 と XOR を取っても 0 なので、すべて 0 の状態から始まる。"],
  "候选已排序，可以重复选同一项。": ["The candidates are sorted. You may pick the same entry again.","候補は昇順。同じ値を何度選んでもよい。"],
  "保存当前路径的副本，再退回上一个选择点。": ["Save a copy of this path and backtrack to the previous choice.","今の経路をコピーして保存し、直前の選択に戻る。"],
  "每一条从根到叶的路径恰好对应一个合法字符串。": ["Each path from the root to a leaf spells one valid string.","根から葉までの経路 1 本につき、正しい文字列が 1 つできる。"],
  "外层前缀和倍数入栈，新的一层从空串开始。": ["Push the outer prefix and repeat count onto the stack. Start the inner group with an empty string.","外側の文字列と回数をスタックに積む。内側は空文字列から始める。"],
  "把这个字母接到当前层末尾。": ["Append this letter to the current group.","この文字を今の区間の末尾に付ける。"],
  "读完所有字符，栈已经清空。": ["All characters have been read and the stack is empty.","すべての文字を読み終え、スタックが空になった。"],
  "首尾相邻，不能同时收入。下方分别拿掉一端。": ["The first and last houses are neighbors. We can’t take both, so try leaving out each end in turn.","先頭と末尾は隣り合うので両方は選べない。下では一方の端を外す場合を別々に試す。"],
  "两个方案可以重叠，只取两边最佳结果中的较大值。": ["The two cases can overlap. Take the larger of their best totals.","2 つの場合には共通する選び方もある。それぞれの最大額のうち大きい方を取る。"],
  "高亮区在两串中都连续，长度相同的答案取第一串中最靠左的。": ["The highlighted substring is contiguous in both strings. For equal lengths, choose the leftmost match in the first string.","強調した部分は両方の文字列で連続している。同じ長さなら 1 つ目の文字列で最も左のものを選ぶ。"],
  "剩余数刚够，不能再丢弃已有选择。": ["Every remaining value is needed. No earlier choice can be dropped.","残りを全部使ってちょうど必要な数になる。すでに選んだものはもう捨てられない。"],
  "栈已满，当前数也没让前缀变小。": ["The stack is full, and the incoming value cannot make the prefix smaller.","スタックは満杯で、今の値を使っても先頭側を小さくできない。"],
  "末尾有 dog，可前面的 catsan 拼不成。": ["The string ends in dog, but the prefix catsan cannot be formed.","末尾には dog があるが、その前の catsan を作れない。"],
  "虽有后缀 dog，但它前面的 catsan 无法拆分。": ["The word dog matches the suffix, yet there is no valid split for catsan before it.","末尾の dog は一致しても、前半の catsan を単語に分けられない。"],
  "例如 cats + and + dog。": ["One valid split is cats + and + dog.","例えば cats + and + dog と区切れる。"],
  "已经位于底边时，无须再向下走，代价等于格子的数值。": ["On the bottom row there is nowhere farther down to go. The cost is the cell’s own value.","最下段ではそれ以上下に進まない。費用はそのマスの値だけ。"],
  "顶点的值已经包括从顶到底的全部代价。": ["The top cell now includes the entire cost from the top to the bottom.","頂点の値には、上から下までの費用がすべて含まれている。"],
  "共加 15，共耗 15，可以寻找起点。": ["The route supplies 15 units of fuel and costs 15. We can now look for a starting station.","補給量は合計 15、消費量も 15。出発地点を探せる。"],
  "按新顺序绕一整圈验证，途中余额始终非负。": ["Check a full lap from the new start. The fuel balance never drops below zero.","新しい出発地点から 1 周してみる。途中で燃料の残量は 0 を下回らない。"],
  "先走小写分支，返回后再走大写分支。": ["Try the lowercase branch first. On return try uppercase.","小文字の枝を先に試し、戻ってから大文字の枝を試す。"],
  "数字位置始终相同，字母大小写的所有选择都在这里。": ["Digits stay in place. These are all possible choices of case for the letters.","数字の位置は変えず、英字の大文字と小文字の組み合わせをすべて並べた。"],
  "本次试换后，甲有 2 种，乙有 2 种。数量相等。": ["After this swap each string has 2 distinct characters. The counts match.","交換後はどちらの文字列も 2 種類。種類数が一致した。"],
  "将甲的 b 与乙的 a 交换即可。": ["Swap b from the first string with a from the second.","1 つ目の b と 2 つ目の a を交換すればよい。"],
  "所有字符配对都试过，均不能让两边种数相等。": ["Every character pair has been tried. None equalizes the two distinct counts.","すべての文字の組を試したが、種類数が等しくなる交換はなかった。"],
  "去掉多余的前导零，按原次序连接所有位。": ["Remove extra leading zeroes and join the digits in their existing order.","先頭の余分な 0 を除き、各桁をそのままの順でつなぐ。"],
  "加减后均超出 0 到 9，整支舍去。": ["Both adding and subtracting give values outside 0–9. Stop this branch.","足しても引いても 0〜9 の範囲を外れるので、この枝を打ち切る。"],
  "样本量变大时估计值会波动，不保证每一批都更接近真实值。": ["As the sample grows, the estimate fluctuates. A new batch can move it farther from the true value.","標本を増やしても推定値は上下する。追加するたびに真の値へ近づくとは限らない。"],
  "有 2 个 1，数量匹配，锁定这一侧。": ["The binary form has two 1s, matching the original count. Keep this value and stop searching in this direction.","1 が 2 個で元の数と一致した。この方向の答えはこれで決まる。"],
  "按略大、略小的顺序返回。": ["Return the nearest larger value first, then the nearest smaller one.","最も近い大きい値、最も近い小さい値の順に返す。"],
  "所有字符和缝隙都已检查。": ["Every character and every gap has been tried as a center.","すべての文字と文字の間を中心として調べ終えた。"],
  "实数是确定的距离，小点是尚未访问的格子。": ["Numbers mark known distances. Dots mark cells we have yet to visit.","数字は確定した距離、小さな点はまだ訪れていないマスを表す。"],
  "每格已记录走到最近一个零所需的最少步数。": ["Each cell now holds the minimum number of steps to the nearest zero.","各マスに最寄りの 0 までの最少歩数が入った。"],
  "复制这一整条分割路径，再回去试更长的段。": ["Save a copy of the entire partition. Go back and try a longer piece.","分割全体をコピーして保存する。戻ってもっと長い区間を試す。"],
  "两端有字符不相等，不能把这段单独切出来。": ["A pair of characters on opposite sides differs, so this piece cannot stand alone as a palindrome.","左右で対応する文字が異なるため、この区間は回文として切り出せない。"],
  "每格是一种方案，圆点标出切口。": ["Each cell shows one partition. Dots mark its cuts.","1 マスが 1 通りの分割。丸い点が区切りを表す。"],
  "额度已用完，余下数字全部保留。": ["All allowed deletions are used. Keep every remaining digit.","指定回数を削り終えたので、残りの桁はすべて残す。"],
  "还需删 2 位，去掉 45。": ["Two deletions remain. Remove the final 45.","あと 2 桁削るので、末尾の 45 を除く。"],
  "每段只能占用一到三位。以下展开单字符选择、剪枝和成功路径。": ["Each part takes one to three digits. The branches below show a single-digit choice, early rejection and completed addresses.","各区間には 1〜3 桁を使う。下では 1 桁を選ぶ場合、途中で除く枝、最後まで進める経路を順に見る。"],
  "所有数字都已使用，记录这个地址。": ["All digits have been used. Save this address.","すべての数字を使い切った。このアドレスを保存する。"],
  "超过单段上限 255。": ["This part exceeds the limit of 255.","この区間は上限の 255 を超えている。"],
  "从边界上的 O 出发，沿四个方向寻找相连的 O。": ["Start from border O cells. Follow connected O cells up, down, left or right.","境界の O から始め、上下左右につながる O をたどる。"],
  "只有未被标记的 O 会变成 X。": ["Only unmarked O cells change to X.","印の付いていない O だけを X に変える。"],
  "恢复 1 个安全格，保留所有与边界相通的区域。": ["Restore the single safe cell. Every region reaching the border is preserved.","安全な 1 マスを元に戻す。境界とつながる領域はすべて残る。"],
  "恢复 4 个安全格，保留所有与边界相通的区域。": ["Restore the 4 safe cells. Every region reaching the border is preserved.","安全な 4 マスを元に戻す。境界とつながる領域はすべて残る。"],
  "海拔为零的是水，横竖斜向都能连接。": ["Elevation 0 means water. Cells can connect horizontally, vertically or diagonally.","標高 0 が水を表す。縦、横、斜めのどの方向にもつながる。"],
  "一轮搜索完成一片水域，最后按面积排序。": ["Each search covers one pond. Sort the finished ponds by area.","1 回の探索で池を 1 つ調べ終える。最後に面積順に並べる。"],
  "去掉非正数，重复值只存一份。": ["Discard zero and negative values. Keep only one copy of each positive integer.","0 以下の数を除き、同じ正の整数は 1 つだけ残す。"],
  "从 1 到它之前的所有数都存在，可以立刻停止。": ["All positive integers from 1 up to this gap are present. Stop here.","1 からこの欠番の直前まではすべてそろっている。ここで止める。"],
  "高亮每处相邻不同的右侧字符。": ["At each change between adjacent bits, highlight the bit on the right.","隣り合う文字が異なる場所で、右側の文字に印を付ける。"],
  "相邻字符全部相同，每处分界只支付了较低的一次成本。": ["All neighboring bits now match. Each original boundary cost only the cheaper of its two possible flips.","隣り合うビットがすべて一致した。元の各境目では安い方の反転費用だけを払った。"],
  "每个词宽 2，依次考虑从下标 0 和 1 开始的分块。": ["Each word has length 2. Split the text into two-letter blocks starting at index 0, then at index 1.","単語はすべて 2 文字。添字 0、次に 1 から始め、2 文字ずつ区切る。"],
  "加入窗口。": ["Add the word to the window.","この単語を窓に加える。"],
  "次数超额，从左侧移词直到合规。": ["This word occurs too often. Remove words from the left until the count fits.","この単語が多すぎる。規定の回数に収まるまで左から単語を取り除く。"],
  "合并各轨道的命中，按原串下标排序。": ["Combine the matches from all offsets and sort by index in the original text.","各開始位置の結果をまとめ、元の文字列の添字順に並べる。"],
  "先固定首尾贡献 2，还需选 1 个切口。": ["The outer ends contribute 2 in every split. Choose one cut.","両端の寄与はどの分け方でも 2。切れ目を 1 か所選ぶ。"],
  "先固定首尾贡献 7，还需选 2 个切口。": ["The outer ends contribute 7 in every split. Choose two cuts.","両端の寄与はどの分け方でも 7。切れ目を 2 か所選ぶ。"],
  "3 大于 2，短数组左区取少了，右移。": ["3 exceeds 2. Too few values from the shorter list are on the left. Shift its cut right.","3 は 2 より大きい。短い配列から左側に取った数が少ないので切れ目を右に移す。"],
  "两组交叉比较都合格，已经把整体分成较小和较大的两半。": ["Both comparisons across the cuts pass. The left half holds the smaller values and the right half the larger ones.","切れ目をまたぐ 2 つの比較がどちらも条件を満たす。全体を小さい側と大きい側に分けられた。"],
  "总长为偶数，取 (2 + 3) ÷ 2。": ["The total count is even. Take the mean (2 + 3) ÷ 2.","全体が偶数個なので、中央 2 個の平均 (2 + 3) ÷ 2 を取る。"],
  "7 大于 4，短数组左区取多了，左移。": ["7 exceeds 4. Too many values from the shorter list are on the left. Shift its cut left.","7 は 4 より大きい。短い配列から左側に取りすぎたので切れ目を左に移す。"],
  "总长为奇数，左侧最大值 4 正好居中。": ["The total count is odd. The largest on the left, 4, lies exactly in the middle.","全体が奇数個なので、左側の最大値 4 がちょうど中央に来る。"],
  "每走一步只能替换一个字母，新词必须在词典中。": ["Change exactly one letter per step. Each new word must be in the dictionary.","1 回で変えるのは 1 文字だけ。新しい単語は辞書に入っている必要がある。"],
  "没有未访问的相邻词，继续处理队列。": ["No unvisited neighboring words remain here. Continue with the next word in the queue.","未訪問の隣の単語はない。キューの次の単語へ進む。"],
  "首次取出目标词。路径中包含起点和终点。": ["The target word has reached the front of the queue for the first time. Count the starting and ending words too.","初めて目標の単語をキューから取り出した。経路には最初と最後の単語も含める。"],
  "词典里虽然有 cog，却没有从 hit 到它的单字母变换路径。": ["The dictionary contains cog, but no chain of one-letter changes leads there from hit.","辞書に cog はあるが、hit から 1 文字ずつ変えてたどり着く経路はない。"],
  "记录每个右下角能撑起的最大边长，矩阵外视为零。": ["For each cell record the largest square ending there at its bottom right. Treat positions outside the matrix as 0.","各マスを右下とする正方形の最大の辺の長さを記録する。行列の外側は 0 とみなす。"],
  "原格为零，任何正方形都不能以它结尾。": ["The original value is zero, so no square of ones can end here.","元の値が 0 なので、ここを右下とする 1 だけの正方形は作れない。"],
  "单个数字本身就构成一条长度为 1 的递增子序列。": ["A single number forms one increasing subsequence of length 1.","数 1 個だけでも長さ 1 の増加部分列が 1 通りできる。"],
  "长度同为 4，再加 1 条，共 2 条。": ["This candidate also has length 4. Add its one way to get 2 ways in total.","今回も長さ 4。さらに 1 通りを加えて計 2 通りになる。"],
  "相等不能接，当前位置仍只有自己这一条路径。": ["Equal values cannot extend a strictly increasing sequence. Only the single value remains here.","同じ値はつなげない。この位置では自分だけの 1 通りが残る。"],
  "第 i 行第 j 列记录对应区间的最优值，右上角覆盖全部石堆。": ["Row i, column j holds the best cost for that interval. The upper-right cell covers all piles.","行 i、列 j にはその区間の最小費用が入る。右上のマスがすべての山を含む。"],
  "最佳子成本 8。不能并成单堆，暂不加整段费用。": ["The best cost for the smaller parts is 8. This interval cannot yet become one pile, so leave out the full interval cost.","部分区間の最小費用は 8。この区間はまだ 1 山にできないので、区間全体の費用は足さない。"],
  "宽 4，更新最优。最小值所在行已经用尽。": ["Width 4 is a new best. The row supplying the minimum has no values left.","幅 4 で最短記録を更新する。最小値を出した行が尽きた。"],
  "回到每个列表，验证区间内至少有一个代表。": ["Check that the interval contains at least one value from every list.","各リストに戻り、区間内の値が 1 個以上あることを確かめる。"],
  "宽 2，保留已有最优。最小值所在行已经用尽。": ["Width 2 leaves the earlier best unchanged. The row supplying the minimum is exhausted.","幅 2 なのでこれまでの最適区間を残す。最小値を出した行が尽きた。"],
  "没有未访问的邻居，回到栈中继续。": ["No unvisited neighbors remain. Continue with the next city on the stack.","未訪問の隣はない。スタックに戻って次の都市を調べる。"],
  "每座城市都已归入某个连通分量。": ["Every city now belongs to a connected component.","すべての都市がいずれかの連結成分に入った。"],
  "最后一天只能在刚卖和休息两种空仓状态中取较大值。": ["On the last day, finish without a share. Choose the better of selling today and resting.","最終日は株が手元に残らないよう、今日売った場合と休んだ場合の大きい方を選ぶ。"],
  "从最短的前两段开始，另留至少一位给第三段。": ["Try the shortest first two parts first. Leave at least one digit for the third.","最初の 2 区間は短いものから試す。3 番目に少なくとも 1 桁残す。"],
  "从第三项开始，每项都等于前两项之和，且刚好用完所有字符。": ["Starting at the third term, every term equals the sum of the previous two. All characters have been used exactly once.","3 項目からはすべて直前 2 項の和に等しく、文字列もちょうど使い切った。"],
  "左边没有问号，右边剩一对问号。后手要让左右两边一样大。": ["The left half has no question marks. Two remain on the right. The second player needs equal sums.","左半分に疑問符はなく、右半分に 2 個残った。後手は左右の和を等しくしたい。"],
  "后手需要填 7 − 9 = -2。该数字不在 0 到 9 内。": ["The second player would need 7 − 9 = -2. That is outside the allowed digits 0–9.","後手に必要なのは 7 − 9 = -2。0〜9 の数字では対応できない。"],
  "上排是先手可填的数，下排是为打平需要填的数。高亮代表后手无法应对。": ["The top row shows the first player’s choices. The bottom row shows the matching reply. Highlights mark moves with no legal reply that ties the sums.","上段は先手が選べる数字、下段は和をそろえるのに必要な数字。強調した場所では後手が和をそろえられない。"],
  "加倍后的差值为 2 × 7 − 9 × 2 = -4。先手可让两边失衡。": ["Twice the balance is 2 × 7 − 9 × 2 = -4. The first player can force unequal sums.","差を 2 倍すると 2 × 7 − 9 × 2 = -4。先手は左右の和を必ず異なる値にできる。"],
  "后手需要填 9 − 9 = 0。可以填 0 来打平。": ["The second player needs 9 − 9 = 0. Playing 0 makes the sums equal.","後手に必要なのは 9 − 9 = 0。0 を入れれば和がそろう。"],
  "加倍后的差值为 2 × 9 − 9 × 2 = 0。后手总能用 9 减去先手数字来补齐。": ["Twice the balance is 2 × 9 − 9 × 2 = 0. The second player can always reply with 9 minus the first player’s digit.","差を 2 倍すると 2 × 9 − 9 × 2 = 0。後手は常に 9 から先手の数字を引いた値で応じられる。"],
  "只把 4 到 5 分的停牌概率相加。展示数字已四舍五入。": ["Add only the probabilities of stopping at 4 or 5 points. Displayed values are rounded.","4 点または 5 点で終了する確率だけを足す。表示の数値は四捨五入している。"],
  "只把 3 到 3 分的停牌概率相加。展示数字已四舍五入。": ["Only stopping at exactly 3 points counts. Displayed values are rounded.","ちょうど 3 点で終了する確率だけを使う。表示の数値は四捨五入している。"],
  "数字不限 32 位，至少要切出三段。": ["Values can exceed the 32-bit range. The split must contain at least three parts.","数値に 32 ビットの制限はない。少なくとも 3 区間に分ける。"],
  "用尽所有合法的首两段切法，均无法匹配至串尾。": ["Every valid pair of starting pieces has been tried. None leads to a match through the end of the string.","最初の 2 区間の切り方をすべて試したが、文字列の末尾まで一致するものはなかった。"],
  "新增 6（方向不限）、1（只能右跳）。": ["Add 6 with either direction allowed and 1 with only a right jump allowed next.","位置 6 は方向の制限なし、位置 1 は次に右だけ跳べる状態として追加する。"],
  "新增 9（方向不限）、4（只能右跳）、4（方向不限）。": ["Add 9 with either direction allowed. Add two states at 4, one allowing only a right jump and one allowing either direction.","位置 9 は方向の制限なし。位置 4 は次に右だけ跳べる状態と、方向の制限がない状態の 2 つを追加する。"],
  "按层第一次到达家，下面是一条最短路径。": ["This is the first search layer to reach home. One shortest path is shown below.","初めて家に着く層に達した。下に最短経路の 1 つを示す。"],
  "没有新的合法落点。": ["No new legal landing positions are available.","新しく着地できる場所はない。"],
  "可达状态已经用尽，队列为空。": ["Every reachable state has been explored and the queue is empty.","到達できる状態をすべて調べ終え、キューが空になった。"],
  "向右走 20 格，线就升高 10 格。所以走到 x 时，线高是 x 的一半。先把计数设为 0。": ["The line rises 10 units over 20 units to the right. At x its height is half of x. Start the count at 0.","右に 20 進むと高さは 10 上がる。だから x の位置での高さは x の半分。個数は 0 から数え始める。"],
  "离圆心水平 0 格，竖直 0 格。0² + 0² = 0 < 25，在圆心，计入。": ["The horizontal and vertical offsets are both 0. Since 0² + 0² = 0 < 25, the point is at the center. Count it.","中心から横も縦も 0。0² + 0² = 0 < 25 で円の中心にあるので数える。"],
  "离圆心水平 3 格，竖直 4 格。3² + 4² = 25，在圆周上，也计入。": ["The point is 3 units across and 4 up from the center. Since 3² + 4² = 25, it lies on the circle and counts too.","中心から横に 3、縦に 4 離れている。3² + 4² = 25 で円周上にあるので、この点も数える。"],
}

// Only expand the examples used in the visualizations. A pattern can never claim unrelated UI text.
function variants(zh, en, ja, examples) {
  for (const values of examples) {
    const fill = text => text.replace(/\{(\d+)\}/g, (_, i) => values[i])
    notes[fill(zh)] = [fill(en), fill(ja)]
  }
}

variants(
  "把 {0} 的次数加一，再清空暂存。",
  "Count {0} once more, then clear the buffer.",
  "{0} の回数を 1 増やし、ためた文字を消す。",
  [["a"],["b"]],
)

variants(
  "从 1! 到 {0}! 的每一项都已经加入结果。",
  "Every factorial from 1! through {0}! is now in the sum.",
  "1! から {0}! までのすべての項を足し終えた。",
  [["3"],["4"]],
)

variants(
  "所有等待中的加法已经完成，得到 1 到 {0} 的和。",
  "All pending additions are done. We have the sum from 1 through {0}.",
  "保留していた足し算がすべて終わり、1 から {0} までの和が求まった。",
  [["5"],["3"]],
)

variants(
  "公鸡、母鸡、小鸡共 {0} = 100 只，合计 {1} = 100 文。",
  "Roosters, hens and chicks total {0} = 100 birds. The cost is {1} = 100 coins.",
  "雄鶏、雌鶏、ひよこは計 {0} = 100 羽。代金は {1} = 100 枚。",
  [["4 + 18 + 78","20 + 54 + 26"],["8 + 11 + 81","40 + 33 + 27"]],
)

variants(
  "每个头配两只脚。{0} 个头先用去 {1} 只脚。",
  "Give each animal two legs to start. {0} heads account for {1} legs.",
  "まず 1 匹につき足を 2 本ずつ割り当てる。頭が {0} 個なら足は {1} 本。",
  [["35","70"],["10","20"]],
)

variants(
  "实际脚数减去基准得 {0}。每把一只鸡换成一只兔，头数不变，脚数增加 2。",
  "There are {0} extra legs. Replacing a chicken with a rabbit adds 2 legs and keeps the head count unchanged.",
  "余る足は {0} 本。鶏を 1 羽ウサギに替えるたび、頭の数はそのままで足が 2 本増える。",
  [["24"],["5"]],
)

variants(
  "从 1² 开始，直到下一项将超过 {0}。跳过所有非平方数。",
  "Start at 1² and generate only squares. Stop before the next one exceeds {0}.",
  "1² から平方数だけを並べる。次の二乗が {0} を超える手前で止める。",
  [["100"],["30"]],
)

variants(
  "从个位起相加，{0}，为奇数，跳过。",
  "Add digits from right to left. {0} is odd, so skip this square.",
  "一の位から足すと {0}。奇数なのでこの平方数は飛ばす。",
  [["1 = 1"],["9 = 9"]],
)

variants(
  "从个位起相加，{0}，为偶数，保留。",
  "Add digits from right to left. {0} is even, so keep this square.",
  "一の位から足すと {0}。偶数なのでこの平方数を残す。",
  [["4 = 4"],["4 + 6 = 10"]],
)

variants(
  "列号 {0} 从 1 开始计数。要用余数选字母，先把每一轮的起点从 1 调到 0。",
  "Column {0} uses one-based numbering. Subtract 1 each round to get a zero-based letter index from the remainder.",
  "列番号 {0} は 1 始まり。余りを 0 始まりの文字番号にするため、毎回先に 1 を引く。",
  [["701"],["26"]],
)

variants(
  "{0}。整除得 {1}，余 {2}，对应字母 {3}。",
  "{0}. Divide by 26 to get quotient {1} and remainder {2}, which selects {3}.",
  "{0}。26 で割ると商は {1}、余りは {2}。対応する文字は {3}。",
  [["701 − 1 = 700","26","24","Y"],["26 − 1 = 25","0","25","Z"]],
)

variants(
  "已取到 {0} 位。商为 0，所有位都已取出。",
  "We have collected {0} of the label’s letters. The quotient is 0, so we are done.",
  "これで {0} 文字。商が 0 になり、すべての文字が求まった。",
  [["2"],["1"]],
)

variants(
  "{0} 使“数字”条件成立。后续的同类字符不用重复计数。",
  "{0} satisfies the digit requirement. No more digits are needed.",
  "{0} で数字の条件を満たした。以降の数字は数えなくてよい。",
  [["1"],["3"]],
)

variants(
  "相邻编码差为 {0} 和 {1}，未同时满足加 1。",
  "The changes in character codes are {0} and {1}. This is not a pair of +1 steps.",
  "隣り合う文字コードの差は {0} と {1}。2 回連続で 1 ずつ増えてはいない。",
  [["33","1"],["-1","-1"]],
)

variants(
  "第 {0} 篇有 {1} 次引用，前面每篇也都达标。",
  "Paper {0} has {1} citations. Every paper through this rank meets the threshold.",
  "{0} 本目の被引用数は {1} 件。ここまでの論文はすべて基準を満たす。",
  [["1","6"],["2","5"],["3","3"],["1","3"]],
)

variants(
  "第 {0} 篇只有 1 次引用。后面引用更少或相等，门槛却更高，可以停止。",
  "Paper {0} has only 1 citation. Later counts cannot rise, while the threshold keeps climbing. Stop here.",
  "{0} 本目は被引用数が 1 件だけ。後ろほど基準が上がり、被引用数は増えないので、ここで止める。",
  [["4"],["2"]],
)

variants(
  "要得到第 {0} 项，需要从第一项开始做 {1} 轮描述。每段先写个数，再写数字。",
  "To reach term {0}, start at term 1 and describe it {1} times in succession. Write each run’s length before its digit.",
  "第 {0} 項まで、最初の項から {1} 回読み替える。同じ数字のまとまりごとに個数、数字の順で書く。",
  [["5","4"],["6","5"]],
)

variants(
  "完成 {0} 次整行转换，得到第 {1} 项。数字保留为字符串。",
  "After {0} complete passes we have term {1}. Keep the result as a string.",
  "行全体を {0} 回読み替えると第 {1} 項になる。結果は文字列のままにする。",
  [["4","5"],["5","6"]],
)

variants(
  "新组最大值 {0} 到历史最小值 {1} 相距 {2}。新组最小值 {3} 到历史最大值 {4} 相距 {5}。目前最远为 {6}。",
  "The new maximum {0} is {2} away from the earlier minimum {1}. The new minimum {3} is {5} away from the earlier maximum {4}. The best distance so far is {6}.",
  "今回の最大値 {0} と過去の最小値 {1} の差は {2}。今回の最小値 {3} と過去の最大値 {4} の差は {5}。ここまでの最大距離は {6}。",
  [["9","4","5","1","5","4","5"],["5","1","4","4","3","1","4"],["1","1","0","-2","5","7","7"]],
)

variants(
  "新组参与过两次比较，现在可以把它并入历史。接下来的数组将与 {0} 和 {1} 比较。",
  "Both comparisons are complete. Include this list in the running extremes. The next list will be compared with {0} and {1}.",
  "2 回の比較が終わったので、今回の値も集計に含める。次のリストは {0} と {1} と比べる。",
  [["1","9"],["1","5"],["-2","5"]],
)

variants(
  "两个端点 {0} 和 {1} 来自不同组，满足取数限制。",
  "The endpoints {0} and {1} come from different lists, as required.",
  "両端の {0} と {1} は別々のリストから選んだので条件を満たす。",
  [["4","9"],["-2","5"]],
)

variants(
  "加入 {0} 后前缀和为 {1}。后面的数都不大于当前数，和无法重新变正。",
  "Adding {0} brings the running sum to {1}. Every later value is at most {0}, so the sum cannot become positive again.",
  "{0} を足すと累積和は {1}。残りはすべて {0} 以下なので、もう正の和には戻らない。",
  [["-4","0"],["-3","-1"]],
)

variants(
  "前 {0} 项的前缀和都严格大于 0。后续长度即使取最大的前缀和也无法得分。",
  "The first {0} running sums are strictly positive. Even the largest possible longer sums earn no points.",
  "最初の {0} 個の累積和はすべて 0 より大きい。これより長い区間では最大の累積和でも得点できない。",
  [["2"],["6"]],
)

variants(
  "{0}。每一列都只从 1 这一侧发起配对，每对恰好计算一次。",
  "{0}. In each column start each pair at a 1 and match it to a 0. This counts every differing pair once.",
  "{0}。各列で 1 の側からだけ 0 と組ませれば、異なる組を 1 回ずつ数えられる。",
  [["2 + 2 + 2 + 0 = 6"],["6 + 6 + 6 = 18"]],
)

variants(
  "上界为 {0}，不含上界。先把一位数全部计入，共 10 个，包含 0。",
  "Count values strictly below {0}. Begin with all 10 one-digit values, including 0.",
  "{0} 未満の数を調べる。まず 0 も含め、1 桁の数を 10 個すべて数える。",
  [["1000"],["100"]],
)

variants(
  "{0}。不同位数的数互不重叠，可以直接相加。",
  "{0}. Numbers of different lengths never overlap, so add the counts directly.",
  "{0}。桁数が違えば重複しないため、個数をそのまま足せる。",
  [["10 + 81 + 648 = 739"],["10 + 81 = 91"]],
)

variants(
  "目标为 {0}。先将数组排序，用前三个数的和 {1} 作为当前最佳答案。",
  "The target is {0}. Sort the list and use {1}, the sum of the first three numbers, as the initial best.",
  "目標値は {0}。ソートした先頭 3 個の和 {1} を最初の候補とする。",
  [["1","-4"],["7","1"]],
)

variants(
  "{0} 的和为 {1}，与目标 {2} 相差 {3}。和偏小，左指针向右移。",
  "{0} adds up to {1}, a distance of {3} from {2}. The sum is too small, so move the left pointer right.",
  "{0} の和は {1}。目標 {2} との差は {3}。和が小さいので左ポインタを右に動かす。",
  [["[-4, -1, 2]","-3","1","4"],["[-4, 1, 2]","-1","1","2"],["[-1, 0, 6]","5","7","2"]],
)

variants(
  "从 {0} 出发，按顺序读出 {1}。下一条斜线换方向。",
  "Starting at {0}, read {1}. Reverse direction on the next diagonal.",
  "{0} から {1} と読む。次の対角線では向きを変える。",
  [["(0,0)","1"],["(0,1)","2 → 4"],["(2,0)","7 → 5 → 3"],["(1,2)","6 → 8"],["(0,1)","2 → 5"],["(2,0)","9 → 6 → 3"],["(0,3)","4 → 7 → 10 → 13"],["(3,1)","14 → 11 → 8"],["(2,3)","12 → 15"]],
)

variants(
  "从 {0} 出发，按顺序读出 {1}。已到达右下角。",
  "Read {1} at {0}. This is the bottom-right corner.",
  "{0} で {1} を読む。右下に着いた。",
  [["(2,2)","9"],["(3,3)","16"]],
)

variants(
  "每格只属于一条斜线，读完全部 {0} 条后得到 {1}。",
  "Each cell lies on just one of the {0} diagonals. Reading them all gives {1}.",
  "各マスが属する対角線は 1 本だけ。{0} 本すべて読むと {1} になる。",
  [["5","[1, 2, 4, 7, 5, 3, 6, 8, 9]"],["7","[1, 2, 5, 9, 6, 3, 4, 7, 10, 13, 14, 11, 8, 12, 15, 16]"]],
)

variants(
  "长度 {0} 整除 3 得 {1}。数字 {2} 出现 {3} 次，保留。",
  "Integer division of {0} by 3 gives {1}. The value {2} appears {3} times, so keep it.",
  "長さ {0} を 3 で割った商は {1}。{2} は {3} 回現れるので残す。",
  [["8","2","1","3"],["8","2","2","3"]],
)

variants(
  "长度 {0} 整除 3 得 {1}。数字 {2} 出现 {3} 次，未严格超过阈值，略过。",
  "Integer division of {0} by 3 gives {1}. The value {2} appears {3} times. That does not exceed the threshold, so skip it.",
  "長さ {0} を 3 で割った商は {1}。{2} は {3} 回で基準を超えないため飛ばす。",
  [["8","2","3","2"],["6","2","1","2"],["6","2","2","2"],["6","2","3","2"]],
)

variants(
  "当前累计 {0} 个奇数，向前查找 {1}。匹配前缀的长度为 {2}，可从对应下标开始。新增 1 段。",
  "We have seen {0} odd numbers. Look for {1}. The matching prefix has length {2}, so one new range starts at index {2}.",
  "ここまでに奇数が {0} 個。{1} を探す。長さ {2} の前半が一致し、添字 {2} から始まる区間が 1 個増える。",
  [["3","3 − 3 = 0","0"],["4","4 − 3 = 1","1"]],
)

variants(
  "依次统计以每个位置结尾的合法子数组，{0}。",
  "Add the counts of valid subarrays ending at each index. The total is {0}.",
  "各位置で終わる条件どおりの部分配列を数える。合計は {0}。",
  [["0 + 0 + 0 + 2 = 2"],["0 + 0 + 0 + 1 + 1 = 2"]],
)

variants(
  "试放在 {0} 前会得到 {1}。当前位改放 {2} 更有利，后面的低位无法抵消这个优势。",
  "Inserting before {0} gives {1}. Putting {2} here improves the value, and later digits cannot undo that advantage.",
  "{0} の直前に入れると {1}。この桁を {2} にした方が有利で、下の桁ではこの差を覆せない。",
  [["3","763","6"],["7","-673","6"]],
)

variants(
  "要找第 {0} 个丑数。将已知丑数分别乘 2、3、5，得到三个递增序列，指针各自指向最小的未使用项。",
  "Find ugly number {0}. Multiply earlier values by 2, 3 and 5 to form three increasing lists. Each pointer marks its list’s smallest unused value.",
  "{0} 番目のアグリー数を探す。分かっている値を 2 倍、3 倍、5 倍して 3 本の昇順の列を作り、各列で未使用の最小値を指す。",
  [["10"],["7"]],
)

variants(
  "{0} 和 {1} 得到本轮最小值 {2}。同一个值只写一次，命中的指针全部前进。",
  "Both {0} and {1} give the minimum, {2}. Write it once and advance every pointer that produced it.",
  "{0} と {1} がどちらも最小値 {2} を作る。書くのは 1 回だけで、該当するポインタはすべて進める。",
  [["3 × 2","2 × 3","6"],["5 × 2","2 × 5","10"],["6 × 2","4 × 3","12"]],
)

variants(
  "每次只输出比上一个数大的最小候选，最终得到 {0}。",
  "Each time, take the smallest candidate strictly larger than the previous value. This gives {0}.",
  "毎回、直前の値より大きい候補の中で最小のものを選ぶ。結果は {0}。",
  [["[1, 2, 3, 4, 5, 6, 8, 9, 10, 12]"],["[1, 2, 3, 4, 5, 6, 8]"]],
)

variants(
  "先用 100 做整除和取余。百位系数 {0} 交给更小的一次调用，剩余 {1} 稍后处理。",
  "Divide by 100. Recursively read the hundreds digit {0} and save the remainder {1} for later.",
  "100 で割り、百の位の {0} を再帰で読ませる。余りの {1} は後で処理する。",
  [["1","20"],["3","27"]],
)

variants(
  "{0} 小于 20，查表即可。回到上一层，在 {1} 后补上 hundred。",
  "{0} is below 20, so look it up. Back in the previous call, add hundred after {1}.",
  "{0} は 20 未満なので表から引く。呼び出し元で {1} の後に hundred を付ける。",
  [["1","one"],["3","three"]],
)

variants(
  "{0} 已经小于 100。用 10 分解为 {1} 个十和 {2} 个一，整十部分查 20 对应的单词。",
  "{0} is below 100. Divide by 10 to get {1} tens and {2} units. Look up the word for 20.",
  "{0} は 100 未満。10 で割ると十の位は {1}、一の位は {2}。十の位は 20 に対応する語を引く。",
  [["20","2","0"],["27","2","7"]],
)

variants(
  "用一个空格连接各部分，得到 “{0}”。",
  "Join the words with single spaces to get “{0}”.",
  "単語の間に空白を 1 個ずつ入れて「{0}」になる。",
  [["one hundred twenty"],["three hundred twenty seven"]],
)

variants(
  "目标和为 {0}。先从最小素数 2 开始，左边每加 1，右边就减 1，直到两边相遇。",
  "Keep the sum at {0}. Start the left value at 2, the smallest prime. Raise it by 1 and lower the right value by 1 until they meet.",
  "目標の和は {0}。左を最小の素数 2 から始め、左右が出会うまで左を 1 増やすたびに右を 1 減らす。",
  [["10"],["20"]],
)

variants(
  "{0} 能被 {1} 整除，这对不符合条件。",
  "{0} is divisible by {1}. This pair fails the prime test.",
  "{0} は {1} で割り切れるので、この組は条件を満たさない。",
  [["8","2"],["18","2"],["15","3"]],
)

variants(
  "按第一个数递增返回 {0}，{1}。",
  "Return {0} and {1} in order of increasing first value.",
  "最初の数が小さい順に {0}、{1} を返す。",
  [["(3, 7)","(5, 5)"],["(3, 17)","(7, 13)"]],
)

variants(
  "逐个检查 2 到 {0}。每个候选数都能被 1 整除，配对的数是它自身，不能加入。",
  "Check 2 through {0}. Every candidate is divisible by 1. The partner of 1 is the candidate itself, which must be excluded.",
  "2 から {0} まで調べる。どの候補も 1 で割り切れるが、1 と対になる数は自分自身なので加えない。",
  [["6"],["36"]],
)

variants(
  "因子重合，只加一次 {0}。目前总和是 {1}。",
  "Both factors are {0}, so add it only once. The running sum is {1}.",
  "対の約数がどちらも {0} なので 1 回だけ足す。現在の合計は {1}。",
  [["2","3"],["6","55"]],
)

variants(
  "每列将候选数与真因子之和对比。{0}，把它加入结果。",
  "Each column compares a candidate with its proper divisor sum. Since {0}, keep this candidate.",
  "各列で候補と自分自身を除いた約数の和を比べる。{0} なので結果に加える。",
  [["1 + 2 + 3 = 6"],["1 + 2 + 14 + 4 + 7 = 28"]],
)

variants(
  "已检查到上限 {0}，满足条件的数按从小到大排列。",
  "Checked through {0}. The matching numbers are in ascending order.",
  "上限の {0} まで調べ終えた。条件を満たす数は小さい順に並んでいる。",
  [["6"],["36"]],
)

variants(
  "写入 {0}。上边界下移，右上角不会重复。",
  "Write {0}. Move the top edge down to avoid writing the top-right corner twice.",
  "{0} を書く。右上を 2 回書かないよう、上端を 1 行下げる。",
  [["1 → 2 → 3 → 4"],["13 → 14"],["1 → 2 → 3"]],
)

variants(
  "写入 {0}。右边界左移，右下角已经处理。",
  "Write {0}. Move the right edge left. The bottom-right corner is done.",
  "{0} を書く。右下は処理済みなので右端を左へ移す。",
  [["5 → 6 → 7"],["15"],["4 → 5"]],
)

variants(
  "写入 {0}。下边界上移，左下角已经处理。",
  "Write {0}. Move the bottom edge up. The bottom-left corner is done.",
  "{0} を書く。左下は処理済みなので下端を上げる。",
  [["8 → 9 → 10"],["6 → 7"]],
)

variants(
  "写入 {0}。左边界右移。接下来重新检查能否进入内圈。",
  "Write {0}. Move the left edge right and check whether an inner ring remains.",
  "{0} を書く。左端を右へ動かし、もう 1 周内側に入れるか調べる。",
  [["11 → 12"],["8"]],
)

variants(
  "从每个数减去最低值 {0}，得到各自多出来的部分。其余数加一后，再让所有数同时减一，相当于只给选中的数减一。",
  "Subtract the minimum {0} to see each excess. Adding 1 to the other values and then subtracting 1 from all values decreases only the chosen value.",
  "各値から最小値 {0} を引いて差を求める。選んだ数以外に 1 を足してから全体から 1 を引くと、選んだ数だけ 1 減る。",
  [["1"],["-1"]],
)

variants(
  "每步只能消掉一份高度差。原来相差 {0}，恰好在这些步后全部相等。",
  "Each move removes one unit of excess. The total excess is {0}, so exactly that many moves make all values equal.",
  "1 回で差を 1 だけ縮められる。差の合計は {0} なので、ちょうどその回数ですべて等しくなる。",
  [["0 + 1 + 2 = 3"],["0 + 3 + 1 = 4"]],
)

variants(
  "交换下标 {0} 和 {1}，右界左移。换回来的数还没有检查，所以 M 保持不动。",
  "Swap indices {0} and {1}, then move the right edge left. Keep M here to inspect the incoming value.",
  "添字 {0} と {1} を交換して右端を左へ動かす。入れ替わった値はまだ未確認なので M は動かさない。",
  [["0","2"],["0","5"],["2","4"]],
)

variants(
  "交换下标 {0} 和 {1}。两个指针重合，无需改变数值。L 和 M 一起前进。",
  "Swap indices {0} and {1}. They coincide, so no values change. Advance L and M together.",
  "添字 {0} と {1} を交換する。位置が同じなので値は変わらない。L と M を一緒に進める。",
  [["0","0"],["1","1"]],
)

variants(
  "M 已越过 R，待查区为空。原数组变成 {0}，依次是红、白、蓝。",
  "M has passed R. No unchecked values remain. The original list is now {0}, in red, white and blue order.",
  "M が R を越え、未確認の範囲がなくなった。元の配列は {0} となり、赤、白、青の順に並んだ。",
  [["[0, 1, 2]"],["[0, 0, 1, 1, 2, 2]"]],
)

variants(
  "目标 {0}，取 {1} 项。二分的对象是下方的起点下标。",
  "The target is {0}. Choose {1} values. Binary search the possible starting indices below.",
  "目標は {0}。{1} 個選ぶために、下に並ぶ開始位置の添字を二分探索する。",
  [["3","4"],["6","4"]],
)

variants(
  "{0}，候选起点缩到 {1}。",
  "Since {0}, narrow the possible starting indices to {1}.",
  "{0} なので、開始位置の候補を {1} に絞る。",
  [["3 − 2 ≤ 6 − 3","[0, 1]"],["3 − 1 ≤ 5 − 3","[0, 0]"],["6 − 2 > 6 − 6","[2, 3]"],["6 − 3 > 7 − 6","[3, 3]"]],
)

variants(
  "起点只剩 {0}，连续取出 {1} 个数即可。",
  "Only index {0} remains. Take {1} consecutive values from there.",
  "残った開始位置は {0} だけ。そこから続けて {1} 個取る。",
  [["0","4"],["3","4"]],
)

variants(
  "答案为 {0}。末项 {1} 回到全零时，也只翻转最高位。",
  "The sequence is {0}. Returning from the final binary value {1} to all zeroes also flips just the highest bit.",
  "結果は {0}。末尾の 2 進数 {1} からすべて 0 に戻るときも、最上位の 1 ビットだけが変わる。",
  [["[0,1,3,2,6,7,5,4]","100"],["[0,1,3,2]","10"]],
)

variants(
  "每一格都是和为 {0} 的完整组合。",
  "Each cell shows a complete combination with sum {0}.",
  "各マスに合計が {0} になる完成した組み合わせが 1 つずつある。",
  [["7"],["5"]],
)

variants(
  "{0} 的 {1} 对括号都已匹配。返回上一处岔路。",
  "All {1} pairs in {0} are matched. Return to the previous branch.",
  "{0} の括弧が {1} 組すべて対応した。直前の分かれ道に戻る。",
  [["((()))","3"],["(()())","3"],["(())()","3"],["()(())","3"],["()()()","3"],["(())","2"],["()()","2"]],
)

variants(
  "累积倍数到 {0}，等左括号到来。",
  "The repeat count is now {0}. Wait for an opening bracket.",
  "ここまでの繰り返し回数は {0}。開き括弧を待つ。",
  [["3"],["2"]],
)

variants(
  "恢复前缀 {0}，接上 {1} 份 {2}。",
  "Restore the prefix {0} and append {1} copies of {2}.",
  "保存した前半 {0} を戻し、{2} を {1} 回つなぐ。",
  [["a","2","c"],["∅","3","acc"],["∅","2","b"],["bb","3","a"]],
)

variants(
  "相同列取左上角加一，其余归零。当前保留 {0}。",
  "For matching letters add 1 to the upper-left value. Reset other cells to 0. The best substring so far is {0}.",
  "文字が一致する列は左上に 1 を足し、それ以外は 0 に戻す。ここまでの最長候補は {0}。",
  [["A"],["AB"],["BAB"],["BABC"],["a"],["ab"],["abc"]],
)

variants(
  "丢弃 {0} 后最多还可凑出 {1} 项，足够选 {2} 项。",
  "Dropping {0} leaves up to {1} values available. We can still choose {2}.",
  "{0} を捨てても最大 {1} 個残せるので、必要な {2} 個を選べる。",
  [["5","3","2"],["3","2","2"],["4","7","4"],["5","6","4"]],
)

variants(
  "结果保留了原次序，恰好 {0} 项。",
  "Exactly {0} values remain in their original order.",
  "元の順番のまま、ちょうど {0} 個残った。",
  [["2"],["4"]],
)

variants(
  "试着用词典里的词拼出 {0}。还拼不成，再读一个字母。",
  "The dictionary words cannot form {0} yet. Read one more letter.",
  "辞書の単語ではまだ {0} を作れない。もう 1 文字読む。",
  [["c"],["ca"],["catsa"],["catsan"],["catsando"],["catsandd"],["catsanddo"]],
)

variants(
  "{0} 就在词典里，可以在这里切开。",
  "The dictionary contains {0}. We can make a cut here.",
  "{0} は辞書にあるので、ここで区切れる。",
  [["cat"],["cats"]],
)

variants(
  "{0} 已经拼好了，后面再接一个 {1}。",
  "We can already form {0}. Append the word {1}.",
  "{0} までは作れた。続けて {1} をつなぐ。",
  [["cat","sand"],["catsand","dog"]],
)

variants(
  "{0}。排除 {1} 至 {2} 号站，从 {3} 重新开始。",
  "{0}. Rule out stations {1} through {2} as starting points. Restart at {3}.",
  "{0}。給油所 {1} から {2} までを出発候補から外し、{3} からやり直す。",
  [["0 + (-2) = -2","0","0","1"],["0 + (-2) = -2","1","1","2"],["0 + (-2) = -2","2","2","3"],["0 + (-3) = -3","0","0","1"]],
)

variants(
  "交换前两串为 {0} 和 {1}。观察非零列的数量。",
  "The strings start as {0} and {1}. Count the columns with nonzero entries in each row.",
  "交換前の文字列は {0} と {1}。各行で 0 以外の値が入った列を数える。",
  [["abcc","aab"],["ac","b"]],
)

variants(
  "本次试换后，甲有 {0} 种，乙有 {1} 种。撤销后换一对再试。",
  "After this swap the distinct counts are {0} and {1}. Undo it and try another pair.",
  "交換後の文字の種類数は 1 つ目が {0}、2 つ目が {1}。元に戻して別の組を試す。",
  [["3","2"],["2","1"]],
)

variants(
  "每个数的相邻两位之差的绝对值都为 {0}。",
  "In every result the absolute difference between adjacent digits is {0}.",
  "どの数でも隣り合う 2 桁の差の絶対値が {0} になっている。",
  [["7"],["0"]],
)

variants(
  "有 {0} 个 1，与原数不同，继续。",
  "The count of 1 bits is {0}. It differs from the original count, so keep looking.",
  "1 の数は {0} 個。元の数と一致しないので続ける。",
  [["3"],["1"]],
)

variants(
  "两边同步扩展，得到 {0}。当前最长 {1}。",
  "Expanding on both sides gives {0}. The longest so far is {1}.",
  "左右に広げると {0} になる。ここまでの最長は {1}。",
  [["b","b"],["bab","bab"],["aba","bab"],["a","bab"],["d","bab"],["c","c"],["b","c"],["bb","bb"],["b","bb"],["d","bb"]],
)

variants(
  "{0} 大于新来的 {1}，删掉它让更小的数字靠前。",
  "{0} is larger than the incoming {1}. Remove {0} to bring the smaller digit forward.",
  "{0} は次の {1} より大きい。{0} を取り除いて小さい桁を前に出す。",
  [["4","3"],["3","2"],["2","1"]],
)

variants(
  "已按顺序删除 {0} 位，再清理前导零。",
  "Removed {0} digits while keeping the others in order. Now strip leading zeroes.",
  "元の順を保って {0} 桁を削った。次に先頭の余分な 0 を除く。",
  [["3"],["2"]],
)

variants(
  "所有更小的正整数都在，再检查 {0}。",
  "Every smaller positive integer is present. Check {0} next.",
  "これより小さい正の整数はすべてそろった。次に {0} を調べる。",
  [["2"],["3"],["4"]],
)

variants(
  "词频完全吻合，记录起点 {0}，再移走最左一个词。",
  "All word counts match. Record start index {0}, then remove the leftmost word.",
  "各単語の回数が一致した。開始位置 {0} を記録し、一番左の単語を取り除く。",
  [["2"],["1"],["3"]],
)

variants(
  "最大贡献 {0}，最小贡献 {1}，固定首尾抵消后相减。",
  "The cut scores range from {1} to {0}. The fixed endpoints cancel, so subtract {1} from {0}.",
  "切れ目の得点は最大 {0}、最小 {1}。両端の固定分は打ち消し合うため、{0} から {1} を引く。",
  [["8","4"],["20","9"]],
)

variants(
  "共 {0} 项，左边需要 {1} 项。竖线表示切口。",
  "Of the {0} values, {1} must be on the left. The vertical lines mark the cuts.",
  "全 {0} 個のうち左側に {1} 個必要。縦線が切れ目を表す。",
  [["4","2"],["5","3"]],
)

variants(
  "回到原图，最大边长 {0}，面积 {1}。",
  "Back in the original grid, the longest side is {0}. The area is {1}.",
  "元の図で最長の辺は {0}。面積は {1}。",
  [["2","2 × 2"],["1","1 × 1"]],
)

variants(
  "只对长度达到 {0} 的高亮终点汇总条数。",
  "Add the counts only at highlighted endpoints reaching length {0}.",
  "長さ {0} に達した強調表示の終点だけで通り数を合計する。",
  [["4"],["1"]],
)

variants(
  "每次合并 {0} 堆，减少 {1} 堆。{2} 能被 {3} 整除，全局可行。",
  "Merging {0} piles reduces the pile count by {1}. Since {2} is divisible by {3}, one final pile is possible.",
  "{0} 山をまとめると山の数は {1} 減る。{2} は {3} で割り切れるので、全体を 1 山にできる。",
  [["2","1","3","1"],["3","2","4","2"]],
)

variants(
  "宽 {0}，更新最优。接着推进第 {1} 行。",
  "Width {0} is a new best. Advance row {1} next.",
  "幅 {0} で最短記録を更新する。次に {1} 行目を進める。",
  [["5","2"],["2","1"]],
)

variants(
  "它还没被任何搜索覆盖，新增第 {0} 个省。",
  "No earlier search reached this city. Start province {0}.",
  "まだどの探索でも訪れていない都市なので、{0} 番目の省をここから調べる。",
  [["1"],["2"]],
)

variants(
  "新找到城市 {0}，标记为同省并压栈。",
  "We found city {0}. Mark it as part of this province and push it onto the stack.",
  "都市 {0} を新しく見つけた。同じ省として印を付け、スタックに積む。",
  [["2"],["3"]],
)

variants(
  "买入花 {0}，不交易利润为零。首日没有实际卖出，参考解把该栏初始化为 0。",
  "Buying costs {0}. Doing nothing earns 0. No sale occurs on day one, so the reference solution initializes the sale column to 0.",
  "購入費用は {0}。取引しなければ利益は 0。初日の売却は実際にはなく、解答例ではその列を 0 で初期化する。",
  [["1"],["3"]],
)

variants(
  "每次等概率抽 1 到 {0}。求停牌时不超过 {1} 分的概率。",
  "Each draw gives 1 through {0} with equal probability. Find the chance of stopping at {1} points or less.",
  "毎回 1〜{0} の数字を等確率で引く。引き終えたとき {1} 点以下になる確率を求める。",
  [["3","5"],["2","3"]],
)

variants(
  "来源概率合计 {0}，除以 {1} 得 {2}。已停牌，只计入答案。",
  "The contributing probabilities sum to {0}. Divide by {1} to get {2}. Play stops here, so add this only to the answer.",
  "ここに来られる点数の確率の合計は {0}。{1} で割ると {2}。ここで引くのをやめるので答えにだけ加える。",
  [["1.37037","3","0.45679"],["1.03704","3","0.34568"],["1.25","2","0.625"]],
)

variants(
  "从 0 出发去 {0}，不得落在 {1}。实点是已发现状态，高亮为当前层。",
  "Go from 0 to {0} without landing on {1}. Solid dots mark discovered states. The highlight shows the current search layer.",
  "0 から {0} に向かう。{1} には着地できない。塗りつぶした点は発見済みの状態で、今の探索の層を強調している。",
  [["4","2"],["1","4"]],
)

variants(
  "新增 {0}（方向不限）。",
  "Add position {0}. The previous jump allows either direction next.",
  "位置 {0} を追加する。直前の跳び方による方向の制限はない。",
  [["3"],["2"]],
)

variants(
  "在 x = {0} 处，线高 {1}。{2} < {3}，算一个。",
  "At x = {0} the line is at height {1}. Since {2} < {3}, count this point.",
  "x = {0} での線の高さは {1}。{2} < {3} なので 1 個数える。",
  [["4","2","1","2"],["16","8","3","8"],["13","6.5","6","6.5"],["17","8.5","8","8.5"]],
)

variants(
  "在 x = {0} 处，线高 {1}。{2} = {3}，点正好在线上，跳过。",
  "At x = {0} the line is at height {1}. Since {2} = {3}, the point lies on the line. Skip it.",
  "x = {0} での線の高さは {1}。{2} = {3} で点はちょうど線上にあるので飛ばす。",
  [["8","4","4","4"],["5","2.5","2.5","2.5"],["19","9.5","9.5","9.5"]],
)

variants(
  "在 x = {0} 处，线高 {1}。{2} > {3}，点在线上方，跳过。",
  "At x = {0} the line is at height {1}. Since {2} > {3}, the point is above the line. Skip it.",
  "x = {0} での線の高さは {1}。{2} > {3} で点は線より上にあるので飛ばす。",
  [["10","5","8","5"],["2","1","7","1"],["11","5.5","5.6","5.5"],["9","4.5","8","4.5"]],
)

variants(
  "看完了 {0} 个点，返回 {1}。下一题换成判断点有没有落进圆里。",
  "All {0} points have been checked. Return {1}. In the next problem we test whether a point lands inside a circle.",
  "{0} 個の点を調べ終えたので {1} を返す。次の問題では点が円に入るか調べる。",
  [["5","3"],["6","1"]],
)

variants(
  "这 {0} 个点撒在整个矩形里。矩形面积是 20 × 10 = 200 cm²。先数有几个点落在圆内或圆周上。",
  "The {0} points are scattered across the whole rectangle. Its area is 20 × 10 = 200 cm². First count the points inside or on the circle.",
  "{0} 個の点が長方形全体に散らばっている。長方形の面積は 20 × 10 = 200 cm²。まず円の内部か円周上にある点を数える。",
  [["5"],["8"]],
)

variants(
  "{0} 个点里有 {1} 个算在圆里。估计圆占整个矩形的 {2}，也就是 {3}%。",
  "Of {0} points, {1} count as hits. The circle covers an estimated {2} of the rectangle, or {3}%.",
  "{0} 個の点のうち {1} 個が円に入る。円が長方形に占める割合は {2}、つまり {3}% と推定できる。",
  [["5","2","2/5","40"],["8","3","3/8","37.5"]],
)

variants(
  "{0}。换一批点，估计值可能会变。试试另一组样本。",
  "{0}. A different sample may give a different estimate. Try the other set of points.",
  "{0}。使う点が変われば推定値も変わることがある。もう一方の標本でも試そう。",
  [["2 ÷ 5 × 200 = 80"],["3 ÷ 8 × 200 = 75"]],
)

variants(
  "离圆心水平 {0} 格，竖直 {1} 格。{2} < 25，在圆内，计入。",
  "The offsets from the center are {0} horizontally and {1} vertically. Since {2} < 25, the point lies inside. Count it.",
  "中心から横に {0}、縦に {1} 離れている。{2} < 25 で円の内部にあるので数える。",
  [["2","3","2² + 3² = 13"],["4","1","4² + 1² = 17"]],
)

export default notes
