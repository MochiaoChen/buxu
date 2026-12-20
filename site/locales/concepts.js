export default {
  "列表最后一项的下标是 −1，倒数第二项是 −2。照这个规律，倒数第 n 项可以直接写成 lst[-n]。用 lst.pop(-n) 就能删掉它。": [
    "The last index is −1, then −2. Count n places from the end with −n and remove that item with lst.pop(-n).",
    "末尾の添字は −1、その前は −2 です。後ろから n 番目の要素は lst.pop(-n) で削除できます。"
  ],
  "pop 返回的是被删掉的那一项。删完后记得写 return lst，才能把剩下的列表交给判题器。": [
    "pop returns the removed item. Return lst to give the judge the remaining list.",
    "pop の戻り値は削除した要素です。残りのリストは return lst で返します。"
  ],
  "数组已经排好序。中间的数比目标小，就只查右边。比目标大，就只查左边。相等时直接返回下标。如果一直没找到，left 就是插入位置。": [
    "In a sorted list, keep the right half if the middle value is too small, or the left if too large. Return its index on a match. If no match remains, insert at left.",
    "中央の値が小さければ右半分、大きければ左半分を調べます。一致すればその添字を、見つからなければ挿入位置 left を返します。"
  ],
  "目标比所有数都大时，插入位置是 len(nums)，比最后一个下标大 1。": [
    "A value above the maximum goes at len(nums), one past the last index.",
    "最大値より大きければ、最後の添字の次の len(nums) に入れます。"
  ],
  "用 s.split() 把句子拆成单词，首尾的空格会被忽略。比如 \"Go  up  \" 拆完是 [\"Go\", \"up\"]，最后一个单词 up 的长度是 2。": [
    "s.split() ignores surrounding spaces and groups runs of whitespace. “Go  up  ” gives two words. The last one, up, has length 2.",
    "s.split() は前後の空白を無視し、連続する空白で単語を区切ります。「Go  up  」の最後の単語 up は長さ 2 です。"
  ],
  "如果整句只有空格，拆完得到 []。这时先返回 0，否则读取 words[-1] 会报错。": [
    "All spaces give an empty list. Return 0 before trying words[-1].",
    "空白だけなら空リストになります。words[-1] を読む前に 0 を返します。"
  ],
  "末尾每多一个零，乘积里就多一组 2 × 5。阶乘里的因子 2 总比 5 多或一样多，所以只要数 5。先数 5 的倍数，再数 25、125 等的倍数，补上每个数里多出来的 5。": [
    "Each trailing zero needs a pair of factors 2 and 5. A factorial has enough twos. Count multiples of 5, then 25, then 125 and so on to include every five.",
    "末尾の 0 一つには 2 と 5 が一組必要です。階乗では 2 は十分あるので、5、25、125… の倍数を順に数え、余分な 5 も拾います。"
  ],
  "25 贡献两个 5，不能只算一次。": [
    "25 supplies two factors of 5.",
    "25 は 5 を二つ含みます。"
  ],
  "每读到一个数，先看它在不在集合里。在，就说明之前见过，可以直接返回 True。没见过就把它加进去。所有数都看完还没有重复，才返回 False。": [
    "Check the set before adding each value. A hit means a duplicate, so return True. Return False only after checking the entire list.",
    "各値を集合に追加する前に調べます。すでにあれば True を返し、最後まで重複がなければ False を返します。"
  ],
  "如果先放再查，每个数都会匹配自己。": [
    "If you insert first, every value finds itself.",
    "先に追加すると自分自身が必ず見つかります。"
  ],
  "8 写成二进制是 1000，减 1 变成 0111。按位与要求同一位两个数都是 1 才保留 1。计算 n & (n - 1) 会去掉最右边的 1。如果正整数 n 这时变成 0，说明它原来只有一个 1，正好是 2 的幂。": [
    "8 is 1000 in binary. Subtract 1 to get 0111. The operation n & (n - 1) clears the lowest set bit. A positive power of two has just that one bit.",
    "8 は 2 進数で 1000、1 を引くと 0111 です。n & (n - 1) は最も右の 1 を消します。正の整数で結果が 0 なら、元は 1 が一つだけの 2 のべき乗です。"
  ],
  "先排除非正数，再做位判断。": [
    "Rule out zero and negative values first.",
    "先に 0 と負の数を除きます。"
  ],
  "38 % 10 得到个位 8，38 // 10 剩下 3。把两位相加得到 11。只要和还大于等于 10，就对这个和再做一轮，直到只剩一位数。": [
    "38 % 10 gives 8 and 38 // 10 leaves 3. Their sum is 11. Repeat with 11 until one digit remains.",
    "38 % 10 で 8、38 // 10 で 3 を得ます。足すと 11 です。同じ操作を 1 桁になるまで繰り返します。"
  ],
  "每一轮拆位前都要重新把和置零。": [
    "Reset the digit sum to zero at the start of each round.",
    "各回の最初に桁の合計を 0 に戻します。"
  ],
  "用字典记录每个数出现了几次。比如列表一共 5 项，某个数一出现第 3 次，就已经占了多数。即使后面全是别的数，答案也不会变。": [
    "Count each value in a dictionary. In a list of five, a third occurrence already gives a majority. The remaining items cannot change it.",
    "辞書で出現回数を数えます。全 5 個なら同じ値が 3 回出た時点で過半数が確定します。"
  ],
  "用整个列表的长度算一半。只看目前读过几项，会在读到第一个数时就误判。": [
    "Use half the full length as the threshold. Using the length so far would accept the first value.",
    "全体の長さの半分と比べます。読んだ個数だけで判定すると最初の値で決まってしまいます。"
  ],
  "求 2 的三次方，可以先把结果设为 1，再连续乘 3 次 2。结果依次是 2、4、8。如果指数是负数，就按它的绝对值决定乘几次，最后再取倒数。": [
    "Start at 1 and multiply by the base once per unit of the absolute exponent. For 2³ you get 2, 4, 8. For a negative exponent, take the reciprocal at the end.",
    "1 から始めて指数の絶対値の回数だけ底を掛けます。2³ なら 2、4、8 です。指数が負なら最後に逆数を取ります。"
  ],
  "累乘初值不能是 0。": [
    "A product initialized to 0 will stay at 0.",
    "積の初期値を 0 にすると、何を掛けても 0 のままです。"
  ],
  "升序列表里，离 0 最远的数一定在两端。比较左右两端的绝对值，把较大那个数的平方放到结果最后一格。用掉哪一端，就把那一端的指针往里移一格。": [
    "In a sorted list the number farthest from zero is at an end. Square the larger absolute value, fill the result from the back, then move that end inward.",
    "昇順のリストで 0 から最も遠い値は両端のどちらかです。絶対値が大きい方を二乗して答えの末尾から入れ、その側の位置を内へ動かします。"
  ],
  "负数的平方可能比最右端数字的平方大。": [
    "The square of a negative number can exceed the square of the rightmost number.",
    "負の数を二乗すると右端の数の二乗を超えることがあります。"
  ],
  "已经算出 4! = 24，接着乘 5 就得到 5! = 120。用 fact 记住刚算出的阶乘，用 total 记录所有已算出的阶乘之和。": [
    "Keep the latest factorial in fact and the sum in total. Once you have 4! = 24, multiplying by 5 gives 5! = 120.",
    "直前の階乗を fact、合計を total に記録します。4! = 24 があれば、5 を掛けるだけで 5! = 120 です。"
  ],
  "先乘后加，避免漏掉最后一项。": [
    "Multiply before adding to include the final factorial.",
    "最後の階乗も含めるため、先に掛けてから加えます。"
  ],
  "15 既能被 3 整除，又能被 5 整除，应该输出 FizzBuzz。先检查是不是 15 的倍数，再分别检查 3 和 5，就不会漏掉这种情况。": [
    "15 is divisible by both 3 and 5. Check multiples of 15 first so they get FizzBuzz, then check 3 and 5 separately.",
    "15 は 3 と 5 の両方で割り切れます。先に 15 の倍数を FizzBuzz とし、その後で 3 と 5 を個別に調べます。"
  ],
  "普通数字也要转换成字符串。": [
    "Convert ordinary numbers to strings too.",
    "通常の数字も文字列に変換します。"
  ],
  "只要还能整除 3，就继续除。最后剩 1，说明原数可以写成 3 的幂。比如 27 依次变成 9、3、1。别忘了 1 本身也算，因为 3 的零次方是 1。": [
    "Divide by 3 while the remainder is zero. If you reach 1, the original was a power of three. For example, 27 → 9 → 3 → 1. Also, 3⁰ = 1.",
    "3 で割り切れる間は割り続けます。27 → 9 → 3 → 1 のように 1 に着けば 3 のべき乗です。1 自身も 3⁰ です。"
  ],
  "0 可以一直被 3 整除，所以先排除非正数。": [
    "Reject nonpositive inputs first. Zero would loop forever.",
    "最初に 0 以下を除きます。0 は何度でも 3 で割れてしまいます。"
  ],
  "写 x, y = y, x 时，Python 先读出右边的两个旧值，再按顺序赋给左边。比如原来 x 是 10、y 是 20，右边先得到 20、10，再分别赋给 x 和 y。": [
    "Python evaluates the right side of x, y = y, x before assigning either value. If x is 10 and y is 20, it reads 20 and 10, then assigns them in order.",
    "x, y = y, x では先に右辺の値を両方読みます。x が 10、y が 20 なら、20 と 10 を読んで順に代入します。"
  ],
  "先写 x = y 再写 y = x，就再也读不到原来的 x。": [
    "Writing x = y first loses the original x before y = x.",
    "先に x = y と書くと、y = x の時には元の x が失われています。"
  ],
  "如果 x 是合数，就能写成两个大于 1 的整数相乘。两个因子不可能都大于 √x，否则乘积会超过 x。所以从 2 试到 √x 就够了，找到一个能整除 x 的数就可以停。": [
    "A composite x has a factor between 2 and √x. Two factors both above √x would have a product greater than x. Stop at the first divisor.",
    "合成数 x には 2 以上 √x 以下の約数があります。二つの因数が両方 √x より大きいと積が x を超えるからです。約数が見つかれば終了です。"
  ],
  "循环条件要包括平方根自身，否则会把平方数认成素数。": [
    "Include √x itself to catch perfect squares.",
    "平方数を見落とさないよう √x 自身も調べます。"
  ],
  "要找最大的整数 m，让 m² 不超过 x。在 0 到 x 之间做二分查找。若中间的数平方后太大，就往左找。否则先记下它，再往右试试有没有更大的数也符合条件。": [
    "Binary search from 0 to x for the largest m with m² ≤ x. If m² is too large, look left. Otherwise save m and try farther right.",
    "0 から x の間で m² ≤ x を満たす最大の整数を二分探索します。大きすぎれば左へ、条件を満たせば m を記録してさらに右へ進みます。"
  ],
  "如果 m² 小于 x，别急着返回 m。比如 1² 小于 8，但 2² 也小于 8。": [
    "For x = 8, both 1² and 2² fit. Keep looking after the first success.",
    "x = 8 なら 1² も 2² も条件を満たします。最初の成功で止めずに続けます。"
  ],
  "先数每行开头有几个空格，从上到下是 2、1、0、1、2。星号则是 1、3、5、3、1 个。把五行写好，用换行符连接起来就行。": [
    "Use 2, 1, 0, 1, 2 leading spaces and 1, 3, 5, 3, 1 stars. Join the five rows with newline characters.",
    "先頭の空白を 2、1、0、1、2 個、星を 1、3、5、3、1 個とし、5 行を改行でつなぎます。"
  ],
  "返回拼好的字符串，末尾不加额外换行。": [
    "Return the string without an extra newline at the end.",
    "末尾に余分な改行を付けずに返します。"
  ],
  "求 2 的三次方，可以先把结果设为 1，再连续乘 3 次 2。结果依次是 2、4、8。": [
    "To compute 2³, start at 1 and multiply by 2 three times. The successive products are 2, 4 and 8.",
    "2³ を求めるには 1 から始めて 2 を 3 回掛けます。積は 2、4、8 と変わります。"
  ],
  "从左往右比较相邻的两个数，左边大就交换。这样一轮下来，最大的数一定到了最右边。下一轮少检查最后一格，依次排好剩下的数。": [
    "Compare neighbors from left to right and swap any pair in descending order. Each pass puts the largest remaining value at the right, so the next pass can stop one position earlier.",
    "左から隣同士を比べ、左が大きければ交換します。1 周で最大値が右端に移るので、次は 1 個手前で止めます。"
  ],
  "内层最后一次比较会读 j+1，需要提前一格停下。": [
    "The pair includes j+1. Stop before j reaches the last index.",
    "j+1 を読むので、j が最後の添字になる前に止めます。"
  ],
  "用两个变量分别记“现在连续有几个 1”和“最多连续有几个 1”。读到 1 就把当前长度加一，读到 0 就把当前长度清零，之前的最长纪录仍然保留。": [
    "Keep the current run of ones and the longest run seen. A 1 extends the current run. A 0 resets only that run.",
    "現在連続する 1 の個数と、これまでの最長記録を持ちます。1 なら長さを増やし、0 なら現在の長さだけを 0 に戻します。"
  ],
  "每读到 1 就更新纪录，别等遇到 0 再更新。": [
    "Update the record at every 1. The list might end without a 0.",
    "1 を読むたびに記録を更新します。最後に 0 が来るとは限りません。"
  ],
  "从 100 到 999 逐个检查。把每个数拆成百位、十位和个位，再把三个数字的立方相加。比如 153 = 1³ + 5³ + 3³，所以保留 153。": [
    "Try every number from 100 to 999. Separate its hundreds, tens and units, then compare the sum of their cubes with the number itself.",
    "100 から 999 まで順に、百・十・一の位を取り出し、それぞれの 3 乗の合計が元の数と一致するか調べます。"
  ],
  "求 153 的十位，先用 153 // 10 得到 15，再用 15 % 10 得到 5。": [
    "For the tens digit of 153, use 153 // 10 = 15, then 15 % 10 = 5.",
    "153 の十の位は 153 // 10 で 15 にしてから 15 % 10 で 5 を取り出します。"
  ],
  "列表里存的是每段路上升或下降了多少。起点海拔为 0，先下降 5 再上升 1，此时海拔是 −4。每走完一段，都把当前海拔和之前的最高值比一次。": [
    "Each entry is a change in altitude. Start at 0, add each change, and keep the highest altitude reached so far.",
    "各要素は標高の変化量です。標高 0 から順に変化量を足し、これまでの最高地点を記録します。"
  ],
  "起点也是一个候选，最高值至少为零。": [
    "The starting point counts, so the maximum is at least zero.",
    "出発点も含めるので最高値は必ず 0 以上です。"
  ],
  "准备一个空列表，从左到右读每个数。x % 2 == 0 说明 x 是偶数，就用 append 把它加到新列表末尾。这样即使同一个偶数出现两次，也会保留两次。": [
    "Start with an empty list. Append each x for which x % 2 == 0, keeping the original order.",
    "空のリストから始めます。左から x % 2 == 0 を満たす数を順に追加すれば元の順序が保たれます。"
  ],
  "0 和负偶数也能被 2 整除。": [
    "Zero and negative even numbers also divide evenly by 2.",
    "0 と負の偶数も 2 で割り切れます。"
  ],
  "把 1 到 9 的平方按顺序排成三行三列。从左上角走到右下角，主对角线上三个位置的行号和列号都相同。把 1²、5²、9² 相加，得到 107。": [
    "Arrange the squares of 1 through 9 in three rows. On the main diagonal from top left to bottom right, the row and column indices match.",
    "1 から 9 の二乗を 3 行 3 列に並べます。左上から右下への主対角線では行と列の添字が一致します。"
  ],
  "主对角线只取一个方向，不要重复计入中心。": [
    "Follow just the main diagonal. Count the center once.",
    "主対角線だけをたどり、中央を二重に数えないようにします。"
  ],
  "n 是奇数时，分母依次取 1、3、5，直到 n。n 是偶数时就从 2 开始。两种情况都让分母每次加 2，再把每一项的倒数加到总和里。": [
    "For odd n, add reciprocals with denominators 1, 3, 5, …, n. For even n, start at 2. In both cases advance by 2.",
    "n が奇数なら分母を 1、3、5、…、n、偶数なら 2 から 2 ずつ増やし、逆数を足します。"
  ],
  "range 的右端不包含在内，所以要写到 n + 1。": [
    "range excludes its stop value. Set the stop to n + 1.",
    "range は終点を含まないので n + 1 を指定します。"
  ],
  "重排可以改变字符的顺序，但不能改变每种字符出现的次数。先确认两串等长，再统计第一串的字符次数。读第二串时，每读到一个字符就减去一次。某个字符的次数不够减，就无法重排得到第二串。": [
    "Reordering preserves the count of each character. Check the lengths, then compare the two frequency tables.",
    "並べ替えても各文字の個数は変わりません。長さを確認し、文字ごとの出現回数を比べます。"
  ],
  "只比较集合会忽略重复次数。": [
    "Sets alone miss repeated characters.",
    "集合だけでは重複回数が分かりません。"
  ],
  "本题按示例允许重复使用数字。两位及以上时，第一位不能是 0，有 7 种选法。个位只能是 1、3、5、7，中间每位都能选 0 到 7。把各位的选法数相乘即可。": [
    "Follow the examples and allow repetitions. With two or more digits, the first has 7 choices, each middle digit has 8, and the last must be 1, 3, 5 or 7. Multiply the choices.",
    "例に合わせて同じ数字を複数回使えます。2 桁以上なら先頭は 0 以外の 7 通り、中間は 8 通り、末尾は 1、3、5、7 の 4 通りです。各桁の選択肢の数を掛けます。"
  ],
  "一位数时首尾重合，只有 4 种。题面文字与示例冲突，本题按示例。": [
    "A single digit is both first and last, giving 4 choices. The examples take precedence here.",
    "1 桁なら先頭と末尾が同じなので 4 通りです。ここでは問題文より例を優先します。"
  ],
  "find 找到的是第一次匹配的起始下标。比如 cde 在 abcdefg 里占下标 2、3、4。要算最后一个字符的下标，就从起点加上子串长度，再减 1。": [
    "find gives the start of the first match. In abcdefg, cde covers indices 2 through 4. The last index is start + length − 1.",
    "find は最初の一致の開始位置を返します。abcdefg の cde は添字 2 から 4 で、末尾は開始位置 + 長さ − 1 です。"
  ],
  "find 返回 −1 就说明没找到，这时直接返回 (−1, −1)。下标 0 则表示从第一个字符就匹配了。": [
    "Return (−1, −1) for a miss. Index 0 is a match at the start.",
    "見つからなければ (−1, −1) を返します。0 は先頭で一致した場合です。"
  ],
  "列表长 n，题目保证 0 到 n 里只少了一个数。这些整数原本的和是 n × (n + 1) // 2。减去列表里所有数的和，差值就是缺的那个数。": [
    "The integers from 0 to n sum to n(n+1)/2. Subtract the actual list sum to recover the missing number.",
    "0 から n までの和は n(n+1)/2 です。ここからリストの合計を引くと抜けた数が残ります。"
  ],
  "缺失值也可能是 0 或 n。": [
    "Either endpoint, 0 or n, can be missing.",
    "0 や n が抜ける場合もあります。"
  ],
  "从 [1, 1] 开始，最后两项相加得到 2，把它加到末尾。现在最后两项是 1 和 2，相加得到 3。照这样继续，列表里有 n 项时就停。": [
    "Start with [1, 1]. Add the last two numbers and append the sum. Repeat until there are n terms.",
    "[1, 1] から始め、末尾の 2 項を足して追加します。n 項になるまで繰り返します。"
  ],
  "n=0 或 1 时先返回对应长度的列表。": [
    "For n = 0 or 1, return just that many terms.",
    "n が 0 か 1 なら最初からその長さで返します。"
  ],
  "缺勤看总次数，迟到看有没有连着发生。先用 count 统计 A 是否超过一次，再看字符串里有没有 LLL。缺勤不超过一次，并且没有连续三次迟到，才返回 True。": [
    "Count all absences A, then look for the consecutive string LLL. The record passes if there is at most one A and no LLL.",
    "欠席 A の総数を数え、連続する LLL があるかを調べます。A が 1 回以下で LLL がなければ合格です。"
  ],
  "被 P 隔开的迟到天数不连续。": [
    "A P breaks a run of late days.",
    "間に P が入ると遅刻の連続は途切れます。"
  ],
  "固定右边的数 x，左边能与它配对的值只能是 target − x。把已经走过的值映射到下标，第二个数一出现就能找齐这一对。": [
    "For each x, look up target − x among earlier values. A hit gives the other index. Otherwise store x and its index.",
    "各 x について前に出た値の中から target − x を探します。見つかれば相手の添字が分かり、なければ x と添字を記録します。"
  ],
  "先查再存，否则当目标恰为当前数的两倍时，同一个位置会被用两次。": [
    "Look up before inserting, or x could pair with itself when target = 2x.",
    "登録より先に検索します。target = 2x のとき同じ位置を二度使うのを防げます。"
  ],
  "保持相对顺序意味着非零数按遇见的顺序进入新列表即可。原长减去非零数个数，正好是跳过的零的个数。": [
    "Append nonzero items in order. Subtract their count from the original length to find how many zeros to append.",
    "0 以外を元の順に追加します。元の長さからその個数を引いた分だけ末尾に 0 を足します。"
  ],
  "用尾部元素直接覆盖零可能打乱顺序。每次只向新列表末尾追加。": [
    "Filling gaps from the back can scramble the order.",
    "後ろから空きを埋めると順番が崩れることがあります。"
  ],
  "有序数组中相等的值必然相邻。快指针只挑每组第一个数，慢指针之前始终存着去重后的前缀。慢指针从不超过快指针，原地写入是安全的。": [
    "Equal values are neighbors in a sorted list. Read each group with a fast pointer and write only its first value at the slow pointer.",
    "昇順では同じ値が隣り合います。速いポインタで読み、各グループの最初の値だけを遅いポインタの位置に書き込みます。"
  ],
  "返回的是有效长度，判题还会检查原列表的前 k 项。空列表应先返回 0。": [
    "Return the length k. The judge also checks the first k entries in the original list. An empty list gives 0.",
    "長さ k を返し、元のリストの先頭 k 個も正しく書き換えます。空なら 0 です。"
  ],
  "若连续重复 k 次能匹配，它的任意较短整词前缀也能匹配。按长度递增构造候选，第一次失败就可以停。": [
    "If k consecutive copies fit, every shorter run fits too. Test one more copy each time and stop at the first miss.",
    "k 回連続で一致すれば、それより短い繰り返しも一致します。1 回ずつ増やし、最初に失敗したら止めます。"
  ],
  "count 可能数到分散的匹配。还应防止空单词导致循环不结束。": [
    "count can include scattered matches. Handle the empty word to avoid an endless loop.",
    "count は離れた一致も数えます。空の単語では無限ループに注意します。"
  ],
  "每个位置是否保留只取决于它是否等于 val。按原顺序收集全部合格项，直接读取新列表的长度即可。": [
    "Keep every item unequal to val in its original order. The length of this new list is the remaining count.",
    "val と異なる要素だけを元の順で集めます。新しいリストの長さが残った個数です。"
  ],
  "不要一边遍历一边删除，连续出现的目标值可能被跳过。即使全部删除也要返回两个值。": [
    "Deleting during iteration can skip neighbors. Return both requested values even when nothing remains.",
    "走査中に削除すると隣の要素を飛ばしがちです。全て消えても二つの値を返します。"
  ],
  "固定当前下标，同值的最近一次出现离它最近。若这个距离还超限，更早的下标也无法成功，因此每个值只用存一个位置。": [
    "Store the most recent index of each value. If even the nearest equal value is too far away, earlier ones cannot help.",
    "各値の直近の添字を記録します。一番近い同じ値が遠すぎるなら、それ以前のものも範囲外です。"
  ],
  "超限后也要更新位置，否则会错过后面紧挨着的重复值。距离等于 k 也算成功。": [
    "A distance of k qualifies. Refresh the index even after a miss.",
    "距離 k も含みます。範囲外でも添字を更新します。"
  ],
  "每轮把未排序部分最小的元素放到最前，后面再也没有更小的值。不断扩大有序前缀，直到所有位置都固定。": [
    "Find the smallest remaining value and move it to the front of the unsorted region. Each pass extends the sorted prefix by one.",
    "未整列の部分から最小値を見つけてその先頭に置きます。1 周ごとに整列済みの部分が 1 個伸びます。"
  ],
  "扫描中只更新候选下标。等整轮结束再交换，避免反复改写数组。": [
    "Track the minimum index during the scan and swap only at the end.",
    "走査中は最小値の添字だけを更新し、最後に一度交換します。"
  ],
  "从 k 起步，已处理的每个占位数都让第 k 个空位右移一格。遇到比候选还大的数时，严格递增保证其余占位也都在答案右边。": [
    "Start the candidate at k. For each occupied value at or below it, move it right by one. Stop at the first larger value.",
    "候補を k から始めます。候補以下の使用済みの数を通るたびに 1 増やし、候補より大きい数で止めます。"
  ],
  "判断条件要含等号。候选本身若被占也必须右移，数组结束后候选还可以在末项之外。": [
    "Include equality. The candidate can pass the last array value.",
    "等しい場合も進めます。候補が配列の最後の値を超えても構いません。"
  ],
  "先画出事件顺序。前九轮各有一次下落和一次反弹，第十轮只把下落加入路程，再单独计算反弹高度。": [
    "Count both the fall and rebound for the first nine rounds. In round ten, count only the fall toward distance and compute the rebound height separately.",
    "最初の 9 回は落下と跳ね返りの両方を距離に加えます。10 回目は落下だけを加え、跳ね返りの高さは別に求めます。"
  ],
  "不要把最后一次反弹算进路程，也不要提前四舍五入。": [
    "Leave the final rebound out of the distance. Round only at the end.",
    "最後の跳ね返りは距離に含めず、丸めは最後に行います。"
  ],
  "目标是最靠左的完整匹配，Python 字符串的 find 方法直接给出这个起点。空串可放在开头，找不到时返回 −1。": [
    "Use the string method find to locate the leftmost full match. Its return value is the starting index or −1.",
    "文字列の find は最も左にある完全一致の開始位置を返します。見つからない場合は −1 です。"
  ],
  "下标 0 是合法命中。不能用 if 直接判断 find 的返回值，应显式检查是否为 −1。": [
    "Index 0 is valid. Check explicitly for −1 instead of testing the truth value.",
    "0 も有効な位置です。真偽値にせず −1 と明示的に比較します。"
  ],
  "把计数写成对每个负数贡献的 1 求和。逐行扫描即使不使用行列有序这一条件也能得到正确的基准解。": [
    "Scan each row and add one for every negative value. This works regardless of the order of the rows and columns.",
    "各行を順に読み、負の値ごとに 1 を加えます。行や列の並び順によらず使えます。"
  ],
  "条件要写成严格小于 0。遇到 0 不能停止，这一行右边仍可能有负数。": [
    "Use a strict comparison with zero. Negative values may still follow a zero.",
    "0 未満だけを数えます。0 の右にも負の数があり得ます。"
  ],
  "任一回文除中心外都成对。某字符出现 c 次，最多提供 2⌊c/2⌋ 个对称位置。所有字符的配对都能同时使用，再任选一个剩余字符放到中心就达到上界。": [
    "Every character in a palindrome except the center needs a partner. Take the largest even count available for each character, then use one leftover in the center if possible.",
    "回文の中央以外には対が必要です。各文字を使える最大の偶数個ずつ取り、余りがあれば中央に 1 文字置きます。"
  ],
  "奇数频次可以贡献许多对，但所有奇数频次合起来最多额外贡献 1。": [
    "Several odd counts still give only one center.",
    "奇数回の文字がいくつあっても中央は 1 か所です。"
  ],
  "逐位比较时，只关心这两个位是否相异。异或在相异时恰好产生 1，因此数出异或结果中 1 的个数就得到了距离。": [
    "XOR produces a 1 precisely where two bits differ. Count the ones in the XOR result.",
    "排他的論理和では異なるビットだけが 1 になります。結果に含まれる 1 を数えます。"
  ],
  "比较前右对齐。直接相减会发生借位，改变其他位，无法代表逐位差异。": [
    "Align bits on the right. Subtraction can borrow across positions.",
    "右端をそろえます。引き算では繰り下がりがほかの桁にも影響します。"
  ],
  "每行只依赖上一行。先写首项 1，中间位置 j 取上一行的 j−1 和 j 相加，末尾补 1。由正确的第一行即可逐行推出全部结果。": [
    "Build each row from the preceding row. Both ends are 1, and each interior value is the sum of entries j−1 and j above it.",
    "各行を前の行から作ります。両端は 1 で、内側の j 番目には前の行の j−1 番目と j 番目の和を置きます。"
  ],
  "第一行只有一个 1。每一轮都要创建新行，不能直接改写作为依据的上一行。": [
    "Start with a single 1 and create a new list for every row.",
    "最初の行は 1 が一つだけです。前の行を残し、毎回新しい行を作ります。"
  ],
  "先固定卖出日，最赚钱的买入日只能是此前价格最低的那一天。逐日维护最低价和截至当天的最大利润，便考察了每个卖出日的最优交易。": [
    "For each possible sale day, the best purchase price is the lowest one seen earlier. Track that minimum and your best profit so far.",
    "各売却日に対して最適な購入価格はそれまでの最安値です。最安値と過去最高の利益を記録します。"
  ],
  "全局最高价可能早于最低价。只能用已经走过的最低价，且遇到新低时不能清空利润纪录。": [
    "The highest price may come first. A new low must not erase an earlier profit.",
    "最高値が先に来ることもあります。安値を更新しても過去の利益は残します。"
  ],
  "两行升序时，较小值与另一行后续任何数的差都不会缩小。记下当前差后可以安全放弃较小值，再考察下一对。": [
    "In two sorted lists, advancing the larger value cannot narrow the gap. Record the difference, then advance the smaller value.",
    "二つの昇順リストでは大きい方を進めても差は縮まりません。差を記録し、小さい方を進めます。"
  ],
  "比较的是绝对差。只移动一侧，若两边一起移动就可能跳过最佳配对。": [
    "Use the absolute difference. Moving both pointers could skip the best pair.",
    "絶対差を使います。両方を同時に進めると最良の組を飛ばす恐れがあります。"
  ],
  "十进制整数除以 10 的余数正是个位，整除后原来的十位成为新的个位。重复取余就天然得到逆序。": [
    "The remainder modulo 10 gives the units digit. Integer division by 10 exposes the next digit. Repeat to read the digits in reverse.",
    "10 で割った余りが一の位です。10 で整数除算すると次の桁が現れます。繰り返すと逆順に読めます。"
  ],
  "余数为零也要追加。判断何时停止要看剩下的商，不能看刚取出的余数。": [
    "Append zero remainders too. Stop based on the quotient.",
    "余りが 0 でも追加します。終了の判定には商を使います。"
  ],
  "嵌套里最后打开的括号要最先闭合。栈恰好按这个次序保存尚未配对的左括号，右括号只能消去匹配的栈顶。": [
    "The last bracket opened must close first. Push opening brackets onto a stack and compare each closing bracket with the top.",
    "最後に開いた括弧から閉じます。開き括弧をスタックに積み、閉じ括弧を先頭と照合します。"
  ],
  "遇到右括号先检查栈是否为空。读完所有字符后还要检查有没有未闭合的左括号。": [
    "Check for an empty stack before popping. At the end the stack must be empty.",
    "取り出す前に空でないか確認します。最後には空である必要があります。"
  ],
  "以当前数结尾的连续段，要么只有它自己，要么接在前一格结尾的某段后面。后一种只需保留前一格的最大和，两种取大，再更新历史纪录。": [
    "A subarray ending here either starts here or extends the best one ending just before it. Pick the larger sum and update the overall best.",
    "ここで終わる連続部分列は、ここから始めるか、直前の最良の列に続けるかです。大きい方の和で全体の記録を更新します。"
  ],
  "当前最佳必须以本格结尾，全局最佳可以更早结束。全是负数时也必须选一个数。": [
    "The overall best may end earlier. Even with all negatives, select at least one number.",
    "全体の最良の列はもっと前に終わることもあります。全て負でも 1 個は選びます。"
  ],
  "连续性要求每一步都通过相邻比较。一旦出现相等或下降，跨过这个位置的任何连续段都不合法，只能从当前项重新计数。": [
    "Compare each adjacent pair. A rise extends the run. A tie or a drop starts a new run at the current item.",
    "隣同士を比べます。増加なら長さを 1 伸ばし、等しいか減少なら現在の要素から数え直します。"
  ],
  "不能跳过中间项拼成子序列。空数组的长度是 0，非空时断点本身算 1 个元素。": [
    "Do not skip items. Start a new run at length 1. An empty list gives 0.",
    "途中の要素は飛ばせません。新しい区間は長さ 1、空のリストは 0 です。"
  ],
  "四种情况互斥且覆盖所有字符。沿着 if 和 elif 逐个分类，每次只让一个计数器加一。": [
    "Classify each character as a letter, digit, space or other. Use if and elif so that exactly one counter increases.",
    "各文字を英字、数字、空白、その他に分類します。if と elif で毎回一つのカウンタだけを増やします。"
  ],
  "题目只数普通空格。isspace 还会把制表符和换行算进去，范围过宽。": [
    "Count ordinary spaces only. isspace also accepts tabs and newlines.",
    "通常の空白だけを数えます。isspace ではタブと改行まで含まれます。"
  ],
  "用一个数到最小值的距离，除以整个区间的宽度。宽度非零时，最小值被映到 0，最大值被映到 1，中间的位置比例保持不变。": [
    "Subtract the minimum from each value and divide by the range. When the range is positive, the minimum becomes 0 and the maximum becomes 1.",
    "各値から最小値を引き、最大値と最小値の差で割ります。差が正なら最小値は 0、最大値は 1 になります。"
  ],
  "最大值和最小值只需求一次。若两者相等，先返回同长度全零列表，不做除法。": [
    "Compute both limits once. If they coincide, return a list of zeros of the same length.",
    "最大値と最小値は一度だけ求めます。同じなら割らずに同じ長さの 0 のリストを返します。"
  ],
  "若 a = qb + r，能整除 a 和 b 的数也整除 r。反过来，能整除 b 和 r 的数也整除 a。替换成 (b, r) 保留全部公约数且余数严格缩小。": [
    "If a = qb + r, the common divisors of a and b are also those of b and r. Replace the pair with b and r until r is zero.",
    "a = qb + r なら、a と b の公約数は b と r の公約数と同じです。余りが 0 になるまで組を入れ替えます。"
  ],
  "同时更新两数。先把 a 覆盖成 b 再求余会错误地算成 b 除以自身。": [
    "Update both together. Overwriting a first would compute b % b.",
    "二つを同時に更新します。先に a を b で上書きすると b % b になってしまいます。"
  ],
  "每次多乘一个正整数，就从上一个阶乘得到下一个。把乘积初值设成 1，空循环也能直接处理 0!。": [
    "Start the product at 1 and multiply by each positive integer through n. With no factors, 0! stays at 1.",
    "積を 1 から始め、1 から n まで順に掛けます。0! は何も掛けないので 1 です。"
  ],
  "range 的右端不包含在内，要写到 n + 1。负数按题目约定提前返回 −1。": [
    "Stop range at n + 1. For negative inputs return −1 as specified.",
    "range の終点は n + 1 です。負の入力は規定通り −1 を返します。"
  ],
  "已扫描部分始终由非零前缀和紧随其后的零组成。遇到下一个非零数，就把它与第一个零交换，既保持顺序，又不需要新建列表。": [
    "Keep the nonzero items together at the front. Swap each new nonzero item into the next write position, leaving zeros behind it.",
    "0 以外を先頭に集めます。次の 0 以外の要素を見つけたら書き込み位置と交換し、その後ろに 0 を残します。"
  ],
  "只有遇到非零数才移动写指针。若从右端随意换一个非零数过来，可能破坏相对顺序。": [
    "Advance the write position only for a nonzero item. Taking items from the end may disturb their order.",
    "書き込み位置を進めるのは 0 以外のときだけです。末尾から取ると順序が崩れます。"
  ],
  "一个合数分解成两个大于 1 的因子，至少有一个不超过它的平方根。只要试完这个范围还不能整除，它就是质数，可以加入总和。": [
    "Every composite has a factor at most its square root. If no integer from 2 through that limit divides a candidate, add it to the prime sum.",
    "合成数には平方根以下の因数があります。2 から平方根までに割り切れる数がなければ素数なので合計に加えます。"
  ],
  "必须允许 i² 等于候选值。小于 2 时没有候选，和为 0。": [
    "Include i² equal to the candidate. Below 2 the sum is zero.",
    "i² が候補と等しい場合も調べます。2 未満なら合計は 0 です。"
  ],
  "结果的每个坐标只依赖两个输入在同一坐标的值。外层逐行，内层逐列，每次新建一行就能避免不同行引用同一列表。": [
    "Each output cell depends only on the two input cells at that position. Build a fresh row each time and fill it column by column.",
    "結果の各マスは同じ位置の二つの入力だけで決まります。行ごとに新しいリストを作り、列を順に埋めます。"
  ],
  "列数取当前行长度。只用行数控制两层循环，碰到非方阵就会少算或越界。": [
    "Use each row’s length for the column count. A matrix can be rectangular.",
    "列数はその行の長さで決めます。正方行列とは限りません。"
  ],
  "先分开符号与数字，就可以把数位顺序当作字符顺序反转。转回整数会自然丢弃前导零，最后按有符号整数的边界检查。": [
    "Set the sign aside, reverse the digits as text, then convert back to an integer to drop leading zeros. Restore the sign and check the bounds.",
    "符号を分けて数字だけを文字列として逆順にします。整数に戻すと先頭の 0 が消えます。符号を戻して範囲を調べます。"
  ],
  "不能把负号一起翻转。上下界分别是 −2147483648 和 2147483647，要在恢复符号后检查。": [
    "Check the signed result against −2147483648 and 2147483647.",
    "符号を戻してから −2147483648 以上 2147483647 以下か確認します。"
  ],
  "两个有序列表各自的首项是各行最小值。先拿走两者中较小的一项，余下仍是两个有序列表，重复这个选择就能合并。": [
    "Compare the first remaining elements of the two sorted lists. Take the smaller one and repeat until one list runs out.",
    "二つの昇順リストで残りの先頭を比べ、小さい方を取り出します。片方が空になるまで繰り返します。"
  ],
  "相等时只前进一边。循环后别忘了接上另一边，某一行最初就为空也一样。": [
    "On a tie advance only one side. Append the remainder even if a list started empty.",
    "同じ値でも片方だけ進めます。最初から片方が空のときも残りを追加します。"
  ],
  "峰值由左右两个局部比较完全决定。让每个内部元素恰好当一次三格窗口的中心，不会重复或漏掉合法峰值。": [
    "Center a three-item window on each interior element. It is a peak if it exceeds both neighbors.",
    "両端以外の各要素を 3 個の窓の中央に置きます。両隣より大きければピークです。"
  ],
  "相等的邻居不能形成严格峰值。结果里要放下标，不能把峰顶的数值放进去。": [
    "Equality fails the test. Save the peak’s index.",
    "隣と同じならピークではありません。ピークの添字を記録します。"
  ],
  "用列表保存仍在圈内的原编号。从报 1 的位置向前数两步就是报 3 的人，用当前人数取余实现绕圈。删除后，下一人自动移到被删位置。": [
    "Store the original numbers of everyone still in the circle. From the person saying 1, advance two places modulo the current size and remove that person.",
    "残っている人の元の番号をリストに持ちます。1 と言う人から 2 人分進み、現在の人数で余りを取った位置の人を外します。"
  ],
  "别用旧人数取余。删除后也不要额外前进一步，否则会错过应报 1 的人。": [
    "Use the new size on the next turn. The next count starts at the removed position.",
    "次は新しい人数を使います。削除した位置から 1 を数え始めます。"
  ],
  "把要求拆成整体、域名、末段三层。按依赖顺序检查，任何一条失败就能确定整个地址不合格，通过全部检查才返回真。": [
    "Check the whole address, then the domain, then its final segment. Return False at the first failed rule and True after all checks pass.",
    "アドレス全体、ドメイン、末尾の部分の順に調べます。一つでも失敗すれば False、全て通れば True です。"
  ],
  "域名的连续点规则只检查 @ 右侧。按题目明列的规则判断，别给本地部分增加额外限制。": [
    "Check consecutive dots only to the right of @. Use the stated rules for the local part.",
    "連続する点は @ の右側だけで調べます。左側は問題文の条件に従います。"
  ],
  "每一档只处理落在该范围内的利润。从剩余利润中取出不超过档宽的一段，计算本档提成并扣去这段金额。各段恰好覆盖原利润。": [
    "Apply each rate only to the profit inside its bracket. Take at most the bracket width, then pass the remaining amount to the next bracket.",
    "各料率をその区間に入る利益だけに適用します。区間の幅までを取り、残額を次の区間に回します。"
  ],
  "档宽等于上下限之差。利润刚跨入新档时，前面各档已经算过的提成不变。": [
    "The width is upper minus lower limit. Moving up a bracket leaves earlier commissions unchanged.",
    "幅は上限と下限の差です。次の区間に入ってもそれ以前の手数料は変わりません。"
  ],
  "比较只依赖每个词的最小字母频次。先给词表计算好这些值，每次查询就只需要和一组整数做比较。": [
    "For each word, count occurrences of its alphabetically first letter. Precompute these counts so each query compares integers.",
    "各単語で辞書順が最小の文字を数えます。先に全単語の値を求めておけば、各問い合わせでは整数を比較するだけです。"
  ],
  "找的是字典序最小的字母，再求该字母的次数。严格大于才入选。": [
    "Choose the letter by alphabetical order. Count only strictly larger frequencies.",
    "辞書順で最小の文字を選び、出現回数が厳密に多いものだけを数えます。"
  ],
  "边读边积累连续的英文字母。只有到达分隔符或文本末尾，才知道一个词已经读全。此时统一计数并清空暂存串。": [
    "Collect consecutive English letters. At a separator or the end of the text, count the completed word and clear the buffer.",
    "連続する英字を集めます。区切りか文末に来たら完成した単語を数え、作業用の文字列を空にします。"
  ],
  "数字和标点都是分隔符，不能简单删除后把两侧单词连起来。最后若无分隔符也要结算。": [
    "Digits and punctuation separate words. Remember the last word even without a trailing separator.",
    "数字と句読点は区切りです。末尾に区切りがなくても最後の単語を数えます。"
  ],
  "用两个函数分别描述乘法和加法。fact(k) 递归算 k!，solve(k) 把它加到前 k−1 项的和上。两者都在 1 结束。": [
    "Use one recursive function to multiply out k! and another to add each factorial to the sum of the preceding ones.",
    "一つの再帰関数で k! を掛け算で求め、もう一つでそれまでの階乗の和に k! を加えます。"
  ],
  "返回时分清阶乘层做乘法，求和层做加法。若要减少重复计算，可同时返回当前阶乘与累计和。": [
    "Multiply in the factorial function and add in the sum function. Returning both values together can save work.",
    "階乗では掛け、和では足します。階乗と合計を一緒に返せば再計算を減らせます。"
  ],
  "把最后一项单独拿出，剩下恰好是规模小一的同类问题。每次递归少一项，在 1 处返回，逐层把拆走的项加回去。": [
    "Set the last term aside. The remaining sum has one fewer term. Stop at 1 and add the saved terms as the calls return.",
    "最後の項を取り分けると、残りは 1 項少ない同じ問題です。1 で止まり、再帰から戻るたびに取り分けた項を足します。"
  ],
  "只调用下一层却没有 return，结果将无法传回上一层。递归参数必须逐步接近 1。": [
    "Move toward 1 on every call and return each result to the caller.",
    "呼ぶたびに引数を 1 に近づけ、各段で return を使って結果を返します。"
  ],
  "首字符反转后应当在最右端。把剩下的后缀交给递归，得到反转后的后缀再接上首字符。长度不超过 1 时可以原样返回。": [
    "Reverse the suffix recursively, then append the first character. It belongs at the very end of the reversed string.",
    "先頭以外を再帰で逆順にし、その末尾に元の先頭文字を付けます。先頭文字は反転後の最後に来るからです。"
  ],
  "拼接顺序决定是否真的反转。首字符应接在子问题答案右边，空串也必须命中终止条件。": [
    "Append on the right and include the empty string in the base case.",
    "先頭文字は右側に付けます。空文字列でも再帰を止めます。"
  ],
  "在升序数组中，如果中点小于目标，那么中点及左侧全都太小。另一种情况对称。每一步排除约一半元素，尚未排除的闭区间始终容纳所有可能答案。": [
    "Compare the middle value with the target. If it is smaller, discard it and everything to its left. If larger, discard it and everything to its right.",
    "中央の値が目標より小さければ中央から左を、大きければ中央から右を候補から外します。"
  ],
  "闭区间在 L 等于 R 时还有一个候选，必须再查一次。移动边界要越过已经比过的中点。": [
    "A closed interval still has a candidate when L = R. Move past a tested midpoint.",
    "閉区間では L = R でも 1 個残っています。調べた中央の位置は次の範囲から外します。"
  ],
  "用鸡的总数消去第三重循环。枚举公鸡和母鸡后先判断小鸡能否成组，再检查总价。所有合法解都在预算给出的范围内。": [
    "Try counts of roosters and hens. The total fixes the number of chicks. Check that the chicks form groups of three before calculating the cost.",
    "雄鶏と雌鶏の数を決めると合計からひよこの数が決まります。3 羽ずつに分けられることを確認して金額を計算します。"
  ],
  "枚举从 0 开始，允许某种鸡一只也不买。先验证小鸡数是 3 的倍数，才能整除计价。": [
    "Start both counts at zero. Check divisibility by 3 before integer division.",
    "両方とも 0 羽から試します。整数除算の前に 3 の倍数か確認します。"
  ],
  "从脚数中减去两倍头数，鸡的贡献恰好抵消，只留下每只兔多出的两只脚。由这个差唯一确定兔数，鸡数再由总头数确定。": [
    "Subtract twice the head count from the leg count. Chickens now contribute zero and each rabbit contributes two. Divide by two to get the rabbits.",
    "足の数から頭の数の 2 倍を引きます。鶏の分は消え、ウサギ 1 匹につき 2 本残ります。2 で割るとウサギの数です。"
  ],
  "整除之前先验奇偶。即便除得尽，若任一数量为负也应当返回 (0, 0)。": [
    "Check parity before dividing. If either count is negative, return (0, 0).",
    "割る前に偶数か確認します。どちらかが負なら (0, 0) を返します。"
  ],
  "所有正平方数都能由递增的正整数平方生成。只遍历这些候选，再用除以 10 的商和余数逐位累加，检查总和的奇偶性。": [
    "Square successive positive integers to generate candidates. Use quotient and remainder by 10 to sum the digits and test the parity of that sum.",
    "正の整数を順に二乗して候補を作ります。10 で割った商と余りで各桁を足し、合計の偶奇を調べます。"
  ],
  "拆位要用平方数的副本，否则循环结束时只剩 0。检测数位和的奇偶性，不要检测原数。": [
    "Extract digits from a copy. Test the digit sum for parity, keeping the square intact.",
    "桁の取り出しにはコピーを使います。偶奇を調べるのは各桁の和です。"
  ],
  "列号可以写成 26 × 前缀列号 + 末位值，其中末位值在 1 到 26 之间。先减 1 让末位落在 0 到 25，取余选字母，取商得到前缀。": [
    "Spreadsheet columns use digits 1 through 26. Subtract 1 before taking the remainder modulo 26 to select a letter. The quotient gives the remaining prefix.",
    "表計算の列名では各桁が 1 から 26 です。先に 1 を引き、26 で割った余りから文字を選び、商で残りの桁を処理します。"
  ],
  "每次迭代都要减一。刚好是 26 的倍数时直接取余会得到 0，把 Z 错写成 A。": [
    "Subtract 1 on every pass. At a multiple of 26 a direct remainder would map Z to A.",
    "毎回 1 を引きます。26 の倍数に直接余りを使うと Z が A になります。"
  ],
  "分开处理整体条件和局部禁例。第一遍记录出现过的字符类别，第二遍用长度为 3 的窗口检查每段是否全是字母或全是数字且编码逐次加一。": [
    "First record which character classes appear. Then scan triples of letters or digits and check whether the character codes increase by one each time.",
    "まず登場する文字の種類を記録します。次に 3 文字ずつ見て、全て英字または全て数字で文字コードが 1 ずつ増えるか調べます。"
  ],
  "不要先转小写，这会误判 Abc。降序数字也不属于题目禁止的升序。这里只演示题设规则。": [
    "Keep the case of Abc intact. Descending digits do not violate this exercise’s ascending sequence rule.",
    "Abc を小文字に変換しないで判定します。この問題の規則では降順の数字は許されます。"
  ],
  "先让同一个词的不同标点形式得到相同的键，再更新字典。对新键默认从 0 开始，每读到一次就加一。": [
    "Strip the specified punctuation at both ends of each word, then use the result as a dictionary key. Start new counts at zero and add one per occurrence.",
    "各単語の両端から指定の記号を除き、残りを辞書のキーにします。初期値を 0 とし、出現のたびに 1 を加えます。"
  ],
  "strip 只去除首尾的指定字符。本题没有要求转小写，与 hwc235 的规则不同。": [
    "strip affects only the ends. Unlike HWC235, this task preserves case.",
    "strip が取り除くのは両端だけです。HWC235 と違い、大文字と小文字を区別します。"
  ],
  "降序排列后，前 h 篇中引用最少的是第 h 篇。它达到 h 就足够，一旦它未达到，任何更靠后的排名只会更难满足。": [
    "Sort citation counts in descending order. If the paper ranked h has at least h citations, the first h papers all meet that threshold. Keep the largest such h.",
    "被引用数を降順に並べます。h 位が h 回以上なら上位 h 本が全て条件を満たします。そのような最大の h を求めます。"
  ],
  "排名从 1 开始，下标从 0 开始。比较的是引用数与 i + 1，相等也符合要求。": [
    "The rank at index i is i + 1. Equality counts.",
    "添字 i の順位は i + 1 です。同じ値でも条件を満たします。"
  ],
  "把上一项从左到右分成连续同值段。左端 i 固定，右端 j 走到第一个不同字符，段长为 j−i。写下段长和字符，再令 i 移到 j。": [
    "Read the previous term in runs of equal digits. Advance j to the end of each run starting at i, then write its length and digit.",
    "前の項を同じ数字が連続する区間に分けます。開始位置 i から j を区間の直後まで進め、長さと数字を順に書きます。"
  ],
  "同一数字隔开后要分开描述。生成下一项时另开缓冲区，避免把刚写出的数字又读一遍。": [
    "Separated runs count separately. Write into a fresh buffer so you only read the previous term.",
    "離れた区間は別に数えます。次の項は別の場所に書き、前の項だけを読みます。"
  ],
  "把问题缩小到街道前 i 间。若选最后一间，前一间必须空着，剩余部分可直接用前 i−2 间的最优值。若跳过它，前 i−1 间的最优方案仍然有效。这两种情况覆盖全部合法方案。": [
    "At house i, compare skipping it with taking its money plus the best result through i−2. Taking it rules out its immediate neighbor.",
    "家 i を見送る場合と、i の金額に i−2 までの最良値を足す場合を比べます。i を選ぶと直前の家は選べません。"
  ],
  "更新 prev1 后再拿它覆盖 prev2 会丢失旧值。用 Python 同时赋值，让两个新值都从旧状态计算。": [
    "Use simultaneous assignment so both new values use the old pair.",
    "二つの新しい値をどちらも更新前の組から求めるため、同時代入を使います。"
  ],
  "固定一个新数组，另一端只能在已处理的数组中选。把两端尽量拉开，只需尝试新大配旧小、新小配旧大。每对数组都在较晚的一组到达时得到考虑。": [
    "Compare each new array’s maximum with the minimum of earlier arrays, then its minimum with their maximum. Keep the largest distance.",
    "新しい配列の最大値と過去の最小値、新しい最小値と過去の最大値を比べ、一番大きい距離を残します。"
  ],
  "若先把新数组并入历史，两端可能来自同一组。完成两次距离比较后再更新历史极值。": [
    "Update the historical extremes only after both comparisons, so the endpoints come from different arrays.",
    "両端が別の配列から来るよう、二つの比較を終えてから過去の最大値と最小値を更新します。"
  ],
  "每个合法窗口都贡献一个 k 位串。集合会合并重复值，所以看集合大小是否达到 2ᵏ 就能判断是否覆盖全部可能。图中清单仅为展示，代码无需提前生成所有串。": [
    "Slide a window of k characters one step at a time. A set holds the distinct strings. All patterns occur exactly when its size is 2ᵏ.",
    "長さ k の窓を 1 文字ずつずらします。異なる文字列を集合に集め、その大きさが 2ᵏ なら全種類がそろいます。"
  ],
  "窗口总数足够也可能全是重复值。按步长 1 滑动，用集合记不同内容，保留前导零。": [
    "Many windows may be identical. Preserve leading zeros.",
    "窓の数が多くても同じ文字列の繰り返しかもしれません。先頭の 0 も残します。"
  ],
  "要在某个长度上得分，先问这个长度的最大前缀和能否为正。降序排列同时把每一种长度的前缀和推到最大，因此能拿齐所有可能的分数。": [
    "To maximize the sum at every prefix length, put the largest values first. Count the strictly positive prefix sums in that order.",
    "どの長さでも先頭からの和が最大になるよう、大きい値から並べます。累積和が正の位置を数えます。"
  ],
  "零不计分。只有已经按降序排好时，第一次遇到非正前缀和才可提前停止。": [
    "Zero earns no point. Early stopping at the first nonpositive sum requires descending order.",
    "0 は得点になりません。最初の 0 以下の和で止められるのは降順にした後です。"
  ],
  "固定右端，只要和达标就尽量把左端往右推。被移出的起点已经找到过可行终点，以后用同一个起点只会更长。正数保证收缩时和严格变小，所以首次不达标就可以停。": [
    "Extend the right edge. While the sum meets the target, record the length and remove the leftmost value. Positive values make the sum shrink each time.",
    "右端を伸ばし、合計が目標以上の間は長さを記録して左端を外します。全て正の値なので、外すたびに和は小さくなります。"
  ],
  "用 if 只缩一次会漏掉同一右端对应的更短解。用 while 反复收缩，每次先更新长度，再减去左端值。": [
    "Use while so a single right edge can yield several shorter candidates. Record before removing.",
    "右端が同じでも短い候補が続くため while で縮めます。左端を外す前に長さを記録します。"
  ],
  "先枚举数字对再数不同位，需要反复查看相同的列。把求和顺序调换，逐列数有多少对不同。差异必定由一个 1 和一个 0 组成，两组人数相乘就是贡献。": [
    "Count differences one bit position at a time. If a column has a ones and b zeros, it contributes a × b pairs. Sum over all columns.",
    "ビットの位置ごとに違いを数えます。1 が a 個、0 が b 個なら異なる組は a × b 個です。各列の分を合計します。"
  ],
  "从 1 组挑一个再从 0 组挑一个，每对只出现一次，无需乘二或除二。对齐时低位靠右。": [
    "Each pair appears once. Align the low bits at the right.",
    "各組は一度だけ数えています。下位ビットを右にそろえます。"
  ],
  "把每个不同的数当作字典的键，出现次数作为值。按值从高到低排列键，前 k 个自然是出现最频繁的数字。题目保证第 k 名和下一名没有并列。": [
    "Map each value to its frequency. Order the keys by decreasing frequency and take the first k.",
    "各値をキー、出現回数を値として辞書に記録します。キーを出現回数の降順に並べ、先頭 k 個を取ります。"
  ],
  "直接对字典排序默认比较键的大小。把排序依据写成 cnt[x]，再按降序取前 k 个键。": [
    "Sorting a dictionary directly orders the keys. Use cnt[x] as the sorting key.",
    "辞書をそのまま並べるとキー順です。比較には cnt[x] を指定します。"
  ],
  "递增子序列可以跳过数字，但不能改变先后顺序。固定终点 i 后，倒数第二项一定在左边且比它小。依次尝试每个合法前驱，最长的那条接上当前值就是本格最优解。": [
    "For each endpoint i, try extending the best subsequence at every earlier, smaller value. You may skip items while preserving their order.",
    "各終点 i について、手前にある小さい値で終わる最長列を伸ばします。順序を保てば途中の要素を飛ばせます。"
  ],
  "从较短的合法前驱也能连过来，直接覆盖可能把长度变小。每次都和已有 dp[i] 比较，保留更大值。": [
    "Compare every candidate with dp[i]. A later candidate can be shorter.",
    "毎回 dp[i] と比べて大きい方を残します。後から出る候補が短いこともあります。"
  ],
  "按位数分组后，同一长度的每个前缀都占用了相同张数的数字卡。首位有 9 种选法，第二位放开 0 但少了一张已用卡，仍有 9 种，随后依次减少。超过 10 位不可能全都不同。": [
    "Group numbers by digit count. The first position has 9 choices. Zero becomes available at the second, leaving 9 choices again. Then the count drops by one per position, down to zero after ten digits.",
    "桁数ごとに数えます。先頭は 9 通り、2 桁目は 0 が使えるので再び 9 通りです。その後は 1 通りずつ減り、10 桁で使い切ります。"
  ],
  "不要让多位数以 0 开头，也别丢掉数字 0 本身。n 为 0 时，范围内只有 0，答案为 1。": [
    "A multi-digit number cannot start with 0. Include the number 0 itself. For n = 0 the answer is 1.",
    "複数桁の先頭は 0 にできません。数の 0 自体は含めるので n = 0 の答えは 1 です。"
  ],
  "每条路径到达终点前必在上方或左方，两类由最后一步唯一确定。把两个来源的路径数相加即可。按行从左向右计算，上一行的数据用过后就能被本行覆盖。": [
    "Every path arrives from above or from the left. The last step separates these cases, so add their path counts.",
    "各マスには上か左から入ります。最後の一歩で経路を分類できるので、二つの経路数を足します。"
  ],
  "若从右向左更新，左边仍是上一行的数据。按从左到右的顺序更新，保留首列的 1。": [
    "Update left to right to use the new left neighbor. Leave the first column at 1.",
    "左の更新済みの値を使うため左から右へ進めます。最初の列は 1 のままです。"
  ],
  "一个新数可能同时解决多个旧数。把未找到答案的数从栈底到栈顶按递减顺序排好，当前数大于栈顶就弹出并登记。第一个无法弹出的数比当前数大，下面所有数也一样，可以停下。": [
    "Keep unresolved values in decreasing order on a stack. Each new larger value answers every smaller value it pops.",
    "右側の大きい値を待つ数を、スタックに大きい順に積みます。新しい数より小さい値を取り出すと、その全ての答えが今の数です。"
  ],
  "只弹一次会漏掉更深处的元素。连续弹出所有更小值，再把当前数压栈。只有题中元素不重复时才可直接以数值为键。": [
    "Pop all smaller values before pushing. Only distinct inputs let you use the value itself as a key.",
    "小さい値を全て取り出してから積みます。値をそのままキーにできるのは重複がない場合だけです。"
  ],
  "固定首数，在有序后缀里从两端开始。和偏小时，即使把右端放到最大也偏小，继续缩右端只会更远，可以放弃当前左端。和偏大时对称处理。每次移动前都记下更接近目标的和。": [
    "Sort, fix one value and put pointers at the two ends of the suffix. Advance left when the sum is too small, or move right inward when too large.",
    "並べ替えて一つ目を固定し、残りの両端にポインタを置きます。和が小さすぎれば左端を、大きすぎれば右端を内側へ進めます。"
  ],
  "比较优劣时用绝对差，决定移动方向时要看和偏大还是偏小。用真正的三数和初始化，避免返回一个凑不出的数。": [
    "Compare absolute errors, but use the signed difference for direction. Initialize with an actual triple.",
    "近さは絶対差、進む方向は差の符号で決めます。初期値には実際の 3 数の和を使います。"
  ],
  "按行列下标之和 s 给每格分组，所有组从 0 到 2n−2。偶数和从允许的最大行号出发，奇数和从允许的最大列号出发。到达边界便切换到下一组，方向交替。": [
    "Group cells by row + column, from 0 through 2n−2. For even sums start at the largest valid row, and for odd sums start at the largest valid column. This alternates the diagonal direction.",
    "行と列の添字の和が 0 から 2n−2 までの組に分けます。偶数なら最大の行から、奇数なら最大の列から始めて対角線を交互にたどります。"
  ],
  "题面斜线编号从 1 开始，代码的下标和从 0 开始。s 为偶数对应奇数编号。过中线后用 n−1 限制起始行或列。": [
    "The first diagonal has sum 0. Cap the starting row or column at n−1.",
    "最初の対角線の和は 0 です。開始する行か列の上限は n−1 です。"
  ],
  "需要超过固定比例时，先把比例转为次数阈值。对每种数字独立计数，次数严格大于 n 整除 3 才入选。三个数字若都超过三分之一，总次数会超过 n，因此答案最多两个。": [
    "Count each distinct value. Keep those whose counts exceed one third of the total length.",
    "値ごとに出現回数を数え、全体の長さの 3 分の 1 を超えるものだけを残します。"
  ],
  "严格大于不能写成大于等于。若 n 是 3 的倍数，恰好占三分之一也要排除。": [
    "Exactly one third is too few.",
    "ちょうど 3 分の 1 は含めません。"
  ],
  "已读完的外圈不会再参与后续读取。用上、下、左、右四个下标围住剩余区域，按顺时针顺序消去四条边，直到行或列范围消失。": [
    "Track the remaining rectangle with four boundaries. Walk one side, move that boundary inward, then turn to the next side.",
    "残りの長方形を四つの境界で囲みます。一辺を読み終えるたびにその境界を内へ動かし、次の辺へ進みます。"
  ],
  "处理下边和左边前再次检查边界。最后只剩一行或一列时，两条相对的边会重合，直接沿反方向读就会重复。": [
    "Check bounds again before the bottom and left sides. A final row or column must be read only once.",
    "下辺と左辺の前に境界を再確認します。最後の 1 行や 1 列を二度読まないようにします。"
  ],
  "把每个数换成它对奇数个数的贡献。两个前缀的差正好是中间那段的奇数个数。固定右端后，左端前面的前缀必须等于当前值减 k。相同前缀可能出现多次，每次都对应一个不同起点。": [
    "Count odd values in each prefix. If the current count is s, every earlier prefix with count s−k gives one subarray with k odd values.",
    "先頭からの奇数の個数を数えます。現在が s 個なら、前に s−k 個だった位置ごとに奇数が k 個の区間を一つ作れます。"
  ],
  "起初要登记一个值为 0 的空前缀，否则从下标 0 开始的合法子数组会漏掉。频次表要存次数，不能只记出现与否。": [
    "Register the empty prefix once at count 0. Store frequencies so repeated prefix counts all contribute.",
    "空の区間を個数 0 に 1 回登録します。同じ個数が何度も現れるので頻度を記録します。"
  ],
  "插入后所有候选数位数相同，第一处不同就能分出大小。正数从左找第一个小于 x 的数字，负数从左找第一个大于 x 的数字。在它前面插入，若找不到则放到末尾。": [
    "For a positive number insert x before the first smaller digit. For a negative number insert it before the first larger digit. Append if no such digit exists.",
    "正なら最初に x より小さい桁の前、負なら最初に x より大きい桁の前に挿入します。なければ末尾に付けます。"
  ],
  "负数要从负号后开始，并反转比较方向。数字相同时可以越过它，让后面的数字决定插入点。": [
    "Skip the minus sign. Equal digits can be passed over until a later digit decides the comparison.",
    "負号の後から調べます。同じ数字は飛ばし、次の桁で判断できます。"
  ],
  "每个大于 1 的丑数都能除去一个 2、3 或 5，剩余部分还是更小的丑数。于是所有新数都来自三列已知数的倍数。合并这三个有序序列，每轮取最小的未使用项，就不会漏数。": [
    "Start with 1. Every larger ugly number is a smaller one times 2, 3 or 5. Keep a pointer for each multiplier and append the smallest candidate.",
    "1 から始めます。次の数は既にある数の 2 倍、3 倍、5 倍のいずれかです。倍率ごとに位置を持ち、最小の候補を追加します。"
  ],
  "遇到并列最小值时要用三个独立的 if。若用 elif，某一列会留下刚输出的值，导致重复。": [
    "If candidates tie, advance all matching pointers with independent if statements. Otherwise the same value can appear again.",
    "同じ最小値があれば独立した if で該当する位置を全て進めます。そうしないと同じ値が再び出ます。"
  ],
  "一段连续字符只需要记字符和次数。读到不同字符就知道上一段的准确长度，把它保存起来，最后一次拼接。是否采用压缩串取决于实际拼出的总长度。": [
    "For a run of characters, keep its symbol and count. When the symbol changes, write out the completed run and start the next.",
    "連続する文字とその個数を記録します。文字が変わったら直前の区間を書き出し、次の区間を数え始めます。"
  ],
  "分开的同一字符要分段编码。留意最后一段没有后继字符，需要在循环结束后单独写出。空串直接返回。": [
    "Encode separate runs separately. Flush the last run after the loop and return immediately for empty input.",
    "離れた区間は別々に扱います。最後の区間はループ後に書き、空文字列なら最初に返します。"
  ],
  "百位读法由一个小数的读法加 hundred 构成，余数再交给同一个函数。两位数拆出整十和个位，小于 20 时直接查表。每次递归都缩小数字，因此一定能回到查表这一步。": [
    "Read the hundreds digit and append “hundred”. Handle the remainder with the same rules for smaller numbers, using the words for tens and units as needed.",
    "百の位を読み hundred を続けます。残りはより小さい数と同じ規則で、必要に応じて十の位と一の位を読みます。"
  ],
  "单独输入 0 应读 zero。拆分后的零余数应直接跳过。拼接非空片段时才加空格，以免多出尾随空格。": [
    "Read a standalone 0 as “zero”. Skip a zero remainder and join only nonempty parts with spaces.",
    "入力が 0 だけなら zero です。余りの 0 は省き、空でない部分だけを空白でつなぎます。"
  ],
  "设两个单独数字为 a 和 b。所有数异或得到 a 与 b 的异或值，其中每个 1 都代表二者在那一位不同。任选这样一位分组，相同数必然同组，a 和 b 必然分开。组内再异或就能分别得到它们。": [
    "XOR cancels matching pairs, leaving a XOR b. Pick one bit set in this result to separate the two singletons. XOR within each group to recover them.",
    "ペアは XOR で消え、a XOR b が残ります。結果で 1 のビットを一つ選ぶと二つの単独の数が別の組に入ります。各組で XOR を取ります。"
  ],
  "用总异或值选出其中一位来分组，不能直接用总异或值做掩码。两个数可能各自在不同位置有 1，导致两次检测都为真。": [
    "Use a single differing bit as the mask. A mask with several bits could match both numbers.",
    "マスクには異なる 1 ビットだけを使います。複数のビットでは両方の数に一致する場合があります。"
  ],
  "先观察一整行旋转后的位置。第 0 行变成最右列，第 1 行变成倒数第二列，所以原行号 r 映射为 m−1−r。原来的列号 c 则从左到右依次变成新行号。": [
    "The top row becomes the rightmost column, the next row moves one column left, and so on. With R rows, (i, j) moves to (j, R−1−i).",
    "一番上の行は右端の列、次の行はその左の列になります。元の行数が R なら (i, j) は (j, R−1−i) に移ります。"
  ],
  "新列号用原行数计算。只交换行列坐标得到转置，顺时针旋转还要反转原行号。在非方阵上最容易看出区别。": [
    "Swapping coordinates alone transposes the matrix. Use the original row count when reversing the row index.",
    "行と列を交換するだけでは転置です。元の行数を使って行の添字を反転します。"
  ],
  "排序后固定第一个数，剩下的是有序数组上的两数求和。每次根据和的符号排除一端。命中后，相同的首数与左值只能配出相同的右值，成段跳过重复值不会丢掉新答案。": [
    "Sort and fix one number. Find the remaining pair by moving the left pointer for a negative sum or the right pointer for a positive sum. Skip duplicate triples.",
    "並べ替えて一つを固定します。和が負なら左、正なら右のポインタを内へ動かして残りの組を探し、重複する答えを飛ばします。"
  ],
  "可用相同的值，但必须来自不同下标。不要先用集合去重原数组，否则会删去 [−1,−1,2] 之类的合法答案。": [
    "Distinct indices may hold equal values. Turning the input into a set would lose [−1, −1, 2].",
    "異なる位置に同じ値があっても使えます。集合に変えると [−1, −1, 2] が消えます。"
  ],
  "把终点固定在 i，再找所有更靠左、值更小的前驱。候选长度为对应前驱的最优长度加一。每个终点都可能产生全局最优，所以最后要比较整行。": [
    "For each endpoint i, look at earlier values strictly below it. Take the best length among them and add one, or start at length 1 if none qualify.",
    "各終点 i より前にある小さい値を調べます。その中で最長の長さに 1 を足し、候補がなければ長さ 1 から始めます。"
  ],
  "空列表先返回 0，避免对空表求最大值。相同数不能延长严格递增序列，最后一个数也未必是最佳终点。": [
    "Return 0 for empty input. Equal values cannot extend a strictly increasing sequence. Take the maximum over all endpoints.",
    "空なら 0 を返します。同じ値は使って伸ばせません。全ての終点の最大値を取ります。"
  ],
  "每次可以跳 0 到给定上限内的任意步数，因此所有可达位置构成从 0 开始的连续区间。只需维护最右边界。若下一个下标已超过边界，后面没有可以起跳的落脚点。": [
    "Each jump can land anywhere up to its limit, so reachable positions form an unbroken interval from 0. Keep the farthest reachable index. A gap ends the search.",
    "上限までならどこへでも跳べるので、到達可能な位置は 0 から連続します。最も遠い添字を記録し、次の位置が範囲外なら終了です。"
  ],
  "先确认当前位置可达，再用它延长边界。遇到 0 也不用立刻判失败，早先的位置可能早就能跳过它。": [
    "Only reachable positions extend the boundary. A zero may already be within jumping distance of an earlier position that can pass it.",
    "到達できる位置からだけ範囲を広げます。0 があっても前の位置から飛び越せるかもしれません。"
  ],
  "固定第一个数 a，第二个数只能是 n−a。为避免交换后重复，限制 a 不超过 n 的一半。检查素数时，若一个数可以分解，至少有一个因子不超过它的平方根。": [
    "Choose a up to n/2. Its partner must be n−a. Check both for primality up to their square roots. Limiting a avoids counting the pair in reverse.",
    "a を n/2 まで選ぶと相手は n−a です。両方とも平方根まで割って素数か確かめます。a を半分までにすれば逆順の重複を防げます。"
  ],
  "2 是唯一的偶素数。中点也要检查，两个素数允许相同，Python 的 range 终点要多加 1。": [
    "Include 2, the only even prime. Test the midpoint too, since the two primes may be equal.",
    "唯一の偶素数 2 を含めます。同じ素数の組もあるので中央まで調べます。"
  ],
  "一个真因子 d 出现时，i 除以 d 的商也是它的因子。只试到平方根，就能成对找出除 1 和自身以外的因子。最后用因子和与原数比较。": [
    "Divisors come in pairs d and i/d. Search up to √i, add all proper divisors, and compare their sum with i.",
    "約数は d と i/d の組になります。√i まで探し、その数自身を除く約数の和を i と比較します。"
  ],
  "从 2 开始检查，和先放入 1，避免把自身算进去。完全平方数在平方根处的两个因子相同，只加一次。": [
    "Start the sum at 1 and the search at 2 to exclude i itself. Count a square root only once.",
    "合計を 1、探索を 2 から始めて i 自身を除きます。平方根は一度だけ足します。"
  ],
  "数字顺序已经给定，只需确定下一格。四条边界围成尚未填过的矩形。每写完一条边就删去它，按上、右、下、左循环，下一轮自然进入内圈。": [
    "Four boundaries surround the empty rectangle. Fill the top, right, bottom and left sides in order. Move each boundary inward as you finish its side.",
    "四つの境界で未記入の長方形を囲みます。上、右、下、左の順に一辺ずつ書き、そのたびに境界を内へ動かします。"
  ],
  "新增一行时要创建独立列表，避免所有行共用一块数据。写完一格才给计数器加一，写完一边才移动边界。": [
    "Create independent rows. Increase the value after each cell and move the boundary only after completing a side.",
    "各行は別のリストにします。1 マス書くごとに値を増やし、一辺が終わってから境界を動かします。"
  ],
  "从一个格子出发，所有符合条件的邻居都可以成为新起点。先把当前格染色作为访问标记，再递归探索四个方向。越界、颜色不同或已经染过就返回，这样恰好覆盖相连的旧色区域。": [
    "Recolor a cell to mark it visited, then explore its four neighbors. Stop at edges and at cells that no longer have the original color.",
    "現在のマスを塗り替えて訪問済みにし、上下左右を調べます。範囲外か元の色と異なるマスなら戻ります。"
  ],
  "若新旧颜色相同，换色无法标记访问过的格子，应在搜索前直接返回。仅共用角点的两个像素不算连通。": [
    "Return immediately when both colors are the same. Diagonally touching cells are separate.",
    "新旧の色が同じならすぐに返します。角だけで接するマスはつながりません。"
  ],
  "所有数字一起平移不改变它们是否相等。把每轮的全体加一抵消后，题目等价于每次选一个数减一。只能下降，最高的共同目标就是原最小值。把每项与它的差相加，得到 sum(nums) − n × min(nums)。": [
    "Adding one to all but one entry has the same effect on differences as subtracting one from the remaining entry. Bring everything down to the minimum. The cost is sum(nums) − n × min(nums).",
    "一つを除く全てに 1 を足すと、差はその一つから 1 を引いた場合と同じです。全てを最小値まで下げる回数は sum(nums) − n × min(nums) です。"
  ],
  "别在提交代码中真的一轮轮操作，差距很大时会很慢。只需一次计算所有差距之和。": [
    "Compute the sum of gaps directly. Simulating every move takes too long for large gaps.",
    "各差の合計を直接求めます。差が大きいと 1 回ずつの操作は時間がかかります。"
  ],
  "把数组分成已确定的红色、白色、待检查、已确定的蓝色四段。每轮检查待查区最左端 M，把一个数归入确定区域，使待查区恰好缩短一格。待查区消失时，整个数组已经有序。": [
    "Maintain four regions in order: red, white, unchecked and blue. Inspect the first unchecked item M. Move one item into its final region on each pass until the middle is empty.",
    "赤、白、未確認、青の四つの領域を保ちます。未確認の先頭 M を調べ、毎回一つを正しい領域に入れます。未確認がなくなれば完成です。"
  ],
  "蓝色与右边交换时别急着移动 M，换回的数仍待检查。循环条件包含相等，因为 M 和 R 重合时还有最后一格。": [
    "After swapping blue to the right, check the incoming value at M. When M = R one item still remains.",
    "青を右端に移したら、交換で M に来た値を調べます。M = R でも最後の 1 個が残っています。"
  ]
}
