# 步序 · 三题训练表

每组按顺序减少提示。点题号直接打开对应练习。第三题先做，再读追问。带有挑战标记的题可选做。

每组还可以用手机做两道随手练，换个输入，试试第三题用过的方法。38 组共 76 道，三个选项各有解释，共 228 条反馈。作答单独记录，不影响 166 道编程题的难度和通过数。

想穿插练习，可以直接做[随手练三题](https://mochiaochen.github.io/buxu/#check)。选错可以马上改，错题留到第二天[复习](https://mochiaochen.github.io/buxu/#check/review)。复习时第一遍就答对才移出，跳过不记对错。

## 1　条件判断与筛选

**看例题**　[115 列表条件求和（>10）](https://mochiaochen.github.io/buxu/#p/115/path0)　入门

依次读 12、10、8、11。总和先变成 12，跳过 10 和 8，再加 11 得到 23。等于 10 也不算过关。

**试着写**　[126 筛选列表中的偶数](https://mochiaochen.github.io/buxu/#p/126/path0)　入门

试试 4、3、4、0。怎样既保留两个 4，又让所有偶数按原来的顺序出现？

**独立做**　[113 FizzBuzz](https://mochiaochen.github.io/buxu/#p/113/path0)　入门

前两题只要决定留不留。到了 15，两条规则同时成立，为什么判断顺序会影响输出？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/0)　做完展开「找个反例」。先试 9 和 10，再试 15。程序在哪一条停了？调整顺序后，换成 30 试试。

## 2　累乘与迭代

**看例题**　[120 非负整数次幂](https://mochiaochen.github.io/buxu/#p/120/path1)　入门

算 2 的三次方，从 1 开始乘，每轮依次得到 2、4、8。起点选 1，这样乘零次也能直接得到正确结果。

**试着写**　[224 计算阶乘](https://mochiaochen.github.io/buxu/#p/224/path1)　基础

把 2 的四次方和 4 的阶乘写成连乘式，每一轮的乘数有什么不同？

**独立做**　[110 整数次幂（含负指数）](https://mochiaochen.github.io/buxu/#p/110/path1)　入门

指数变成 −3 时，怎样把原来的连乘用在这里？如果直接从 1 数到 −3，循环会执行几次？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/1)

## 3　列表下标与修改

**看例题**　[101 删除列表倒数第 n 个元素](https://mochiaochen.github.io/buxu/#p/101/path2)　入门

从 [3, 8, 3, 6] 删除倒数第二项。从右数先碰到 6，再碰到 3。按位置删掉后一个 3，才能保住开头的 3。

**试着写**　[205 移除指定元素](https://mochiaochen.github.io/buxu/#p/205/path2)　基础

这次要删掉所有的 3。两个 3 紧挨着时，边走边删为什么容易漏掉一个？

**独立做**　[202 移动零（新列表）](https://mochiaochen.github.io/buxu/#p/202/path2)　基础

前两题删完都变短了。把零移到末尾时，怎样利用原长度判断到底该补几个零？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/2)

## 4　连续片段与峰值

**看例题**　[123 最大连续 1 的个数](https://mochiaochen.github.io/buxu/#p/123/path3)　入门

读到 1、1、0、1 时，连续长度依次是 1、2、0、1。零只打断当前这段，之前记下的最长长度 2 仍然有效。

**试着写**　[220 最长连续递增序列](https://mochiaochen.github.io/buxu/#p/220/path3)　基础

看 2、4、4、5。第二个 4 能接在前一段后面吗？它自己能当新起点吗？

**独立做**　[230 寻找峰值下标](https://mochiaochen.github.io/buxu/#p/230/path3)　基础

前两题读到当前格就能更新长度。判断 2、5、5 里的第一个 5 是不是峰值，为什么还要往右看？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/3)

## 5　分词、定位与连续分组

**看例题**　[104 最后一个单词的长度](https://mochiaochen.github.io/buxu/#p/104/path4)　入门

给“go home”末尾多加两个空格。先跳过它们，从 e 往前数到 h，碰到空格就停，最后一个词仍然长 4。

**试着写**　[319 字符串压缩](https://mochiaochen.github.io/buxu/#p/319/path4)　进阶

读 aaabb 时，看到哪个字符才知道第一段结束？最后一段又在什么时候结算？

**独立做**　[247 外观数列](https://mochiaochen.github.io/buxu/#p/247/path4)　基础

从找词尾到压缩连续字母，现在还要把结果再读一遍。为什么读完 111 后，下一轮必须重新分组？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/4)

## 6　字符分类与格式校验

**看例题**　[221 统计字符类别](https://mochiaochen.github.io/buxu/#p/221/path5)　基础

逐个读“A 7!”。A 算字母，中间一格算空格，7 算数字，叹号归其他。每个字符只进一类，四类总数正好是 4。

**试着写**　[135 学生出勤记录 I](https://mochiaochen.github.io/buxu/#p/135/path5)　入门

LLPL 和 LLLP 的迟到总数相同。要判断是否连续迟到，还要看哪里？

**独立做**　[244 校验密码强度](https://mochiaochen.github.io/buxu/#p/244/path5)　基础

前面数类别、查连续迟到。密码里的 abc 和 acb 也有相同的字母，为什么只有前者触发升序限制？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/5)

## 7　拆分数位与进制转换

**看例题**　[217 位数与逆序各位](https://mochiaochen.github.io/buxu/#p/217/path6)　基础

305 有三位。先取个位 5，去掉它剩 30。再取个位 0，最后取 3。中间的零占了一位，不能跳过。

**试着写**　[228 整数反转](https://mochiaochen.github.io/buxu/#p/228/path6)　基础

把 −120 从右向左拆开。每读到下一位，之前拼好的数要挪到哪一位？

**独立做**　[243 Excel列名称](https://mochiaochen.github.io/buxu/#p/243/path6)　基础

前两题都能直接取个位。列号 26 对应 Z，为什么每次除以 26 前都要先减 1？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/6)

## 8　整除、素数与因子

**看例题**　[136 2 到 n 之间的所有素数](https://mochiaochen.github.io/buxu/#p/136/path7)　入门

找 2 到 9 的素数。检查 9 时，试过 2 还不够，3 恰好整除 9。因子可以成对出现，试到平方根这一步也要算。

**试着写**　[226 质数之和](https://mochiaochen.github.io/buxu/#p/226/path7)　基础

上限分别取 7 和 8，哪些数需要检查？每找到一个素数，这次要更新什么？

**独立做**　[327 不超过 num 的完全数](https://mochiaochen.github.io/buxu/#p/327/path7)　进阶

判断素数时找到一个额外因子就能停。改求所有真因子的和，为什么遇到 6×6 还得防止重复？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/7)

## 9　枚举与计数

**看例题**　[241 鸡兔同笼](https://mochiaochen.github.io/buxu/#p/241/path8)　基础

笼里有 5 个头、14 只脚。先按 5 只鸡算，只有 10 只脚。每把一只鸡换成兔子多两只脚，所以要换两只。

**试着写**　[240 百钱买百鸡](https://mochiaochen.github.io/buxu/#p/240/path8)　基础

要买够 100 只鸡。定下公鸡和母鸡的数量后，小鸡还需要一只只试吗？

**独立做**　[326 哥德巴赫素数对](https://mochiaochen.github.io/buxu/#p/326/path8)　进阶

鸡兔和买鸡都要凑足总数。改成两个素数凑 10，为什么试到 5 就能停，却不能漏掉 5？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/8)

## 10　用差值简化计算

**看例题**　[133 缺失的数字](https://mochiaochen.github.io/buxu/#p/133/path9)　入门

拿到 [3, 0, 1]，完整的 0 到 3 加起来是 6，手头只有 4。两边共有的数相减抵消，差出来的 2 就是缺项。

**试着写**　[330 使数组元素相等的最少操作](https://mochiaochen.github.io/buxu/#p/330/path9)　进阶

让 1 不动，把 2、3 各加 1。再让三个数一起减 1，彼此的差变了吗？

**独立做**　[631 求和游戏](https://mochiaochen.github.io/buxu/#p/631/path9)　挑战

前两题都能抵消相同的部分。若左右各剩一个问号，后手怎样填才能保持两边原来的差？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/9)

## 11　二进制计数与异或

**看例题**　[107 2 的幂](https://mochiaochen.github.io/buxu/#p/107/path10)　入门

8 写成二进制是 1000，减一得到 0111，两者没有一列同时为 1。换成 12，1100 和 1011 的最高位仍重合。

**试着写**　[213 汉明距离](https://mochiaochen.github.io/buxu/#p/213/path10)　基础

把 5 和 3 写成 101 和 011，逐列比较。哪些位置应该给距离加一？

**独立做**　[306 汉明距离总和](https://mochiaochen.github.io/buxu/#p/306/path10)　进阶

从检查一个数、比较两个数到统计所有数对。某列有两个 0、三个 1，为什么这一列要贡献六次？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/10)

## 12　集合判重与下标查询

**看例题**　[106 存在重复元素](https://mochiaochen.github.io/buxu/#p/106/path11)　入门

依次读 7、2、7。先记下 7 和 2，第三个数来时，发现 7 已经在集合里。只问有没有重复，到这里就能停。

**试着写**　[201 两数之和](https://mochiaochen.github.io/buxu/#p/201/path11)　基础

目标和为 8，读到第一个 4 时，应该先查还是先记？怎样避免把自己用两次？

**独立做**　[206 存在重复元素 II](https://mochiaochen.github.io/buxu/#p/206/path11)　基础

这次既查重复又限制距离。看 4、8、4、4，为什么只记最近一个 4 的下标就够了？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/11)

## 13　词频统计与排名

**看例题**　[245 词频统计（去标点）](https://mochiaochen.github.io/buxu/#p/245/path12)　基础

读到“cat! dog cat?”，先去掉词尾的叹号和问号。两个 cat 就能记在同一栏，次数从 1 变成 2，dog 仍是 1。

**试着写**　[235 单词出现频率](https://mochiaochen.github.io/buxu/#p/235/path12)　基础

看 Cat2cat 和 CAT。哪些字符能把单词分开？什么时候处理大小写才不会分成两栏？

**独立做**　[307 前 K 个高频元素](https://mochiaochen.github.io/buxu/#p/307/path12)　进阶

前两题数完次数就能交卷。改找最常出现的两个数时，为什么要按次数排名，却把数本身交出去？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/12)

## 14　字符计数与配对

**看例题**　[130 判定是否互为字符重排](https://mochiaochen.github.io/buxu/#p/130/path13)　入门

aab 里有两个 a、一个 b。按 abb 的顺序逐个划掉，第二个 b 已经没了。字母种类相同，数量对不上也拼不出来。

**试着写**　[212 最长回文串的长度](https://mochiaochen.github.io/buxu/#p/212/path13)　基础

把 aaabbc 摆成左右对称的串。哪些字母能成对摆？中间最多能放几个落单的？

**独立做**　[416 一次交换使不同字符数相等](https://mochiaochen.github.io/buxu/#p/416/path13)　提高

前面数每个字母有几个，这次只比种类数。同样换来 c，从 aab 换走 a 和换走 b 有什么区别？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/13)

## 15　前缀和与区间计数

**看例题**　[125 找到最高海拔](https://mochiaochen.github.io/buxu/#p/125/path14)　入门

海拔从 0 开始，先降 3 米再升 2 米，依次到达 −3 和 −1。起点也算经过的地方，所以最高海拔仍是 0。

**试着写**　[201 两数之和](https://mochiaochen.github.io/buxu/#p/201/path14)　基础

找两个数凑到 9，读到 5 时该查找谁？如果已经做过这题，想想累计有 5 个奇数，想截出恰有 3 个的片段，应该找哪个前缀？

**独立做**　[316 统计优美子数组](https://mochiaochen.github.io/buxu/#p/316/path14)　进阶

把累计海拔换成累计奇数个数。像两数求和那样查差值时，为什么要记出现次数而非一个下标？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/14)

## 16　比较排序与排名

**看例题**　[122 冒泡排序](https://mochiaochen.github.io/buxu/#p/122/path15)　入门

给 [4, 2, 3] 排序。先交换 4 和 2，再交换 4 和 3。最大的 4 已经到了最右边，下一轮只需比较前两项。

**试着写**　[207 选择排序](https://mochiaochen.github.io/buxu/#p/207/path15)　基础

同样看 4、2、3。若想第一轮就确定最左边那一格，应该先在整段里找什么？

**独立做**　[246 H指数](https://mochiaochen.github.io/buxu/#p/246/path15)　基础

前两题排完序就结束。论文按引用次数从高到低排好后，为什么只看第 h 篇就能判断前 h 篇够不够？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/15)

## 17　原地去重与分区

**看例题**　[225 移动零（原地）](https://mochiaochen.github.io/buxu/#p/225/path16)　基础

从左往右读 [0, 4, 0, 7]。把 4 和最前面的零交换，再把 7 和现在最靠前的零交换。这样 4 仍然排在 7 前面。

**试着写**　[203 删除有序数组中的重复项](https://mochiaochen.github.io/buxu/#p/203/path16)　基础

读到 1、1、2 里的第二个 1 时，和哪个已写好的数比较，才能决定要不要写进去？

**独立做**　[332 颜色排序（荷兰国旗）](https://mochiaochen.github.io/buxu/#p/332/path16)　进阶

移零和去重都能读完一格就前进。三色排序把 2 换去右端后，为什么还要检查换回来的数？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/16)

## 18　有序数组的双指针

**看例题**　[111 有序数组的平方](https://mochiaochen.github.io/buxu/#p/111/path17)　入门

在 [−5, −1, 3] 里，绝对值最大的数一定在两端。比较 25 和 9，先把 25 放到结果末尾，再把左端移向 −1。

**试着写**　[216 两个数组的最小差](https://mochiaochen.github.io/buxu/#p/216/path17)　基础

两列都从小到大排好，当前一边是 2，一边是 7。移动哪一边才有机会缩小差距？

**独立做**　[323 三数之和](https://mochiaochen.github.io/buxu/#p/323/path17)　进阶

前两题只比较两个数。三数求和先固定一个后，如果总和偏小，为什么能排除当前左端的所有搭配？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/17)

## 19　多路归并与最小堆

**看例题**　[229 合并两个有序列表](https://mochiaochen.github.io/buxu/#p/229/path18)　基础

合并 [1, 6] 和 [3, 4]。先取 1，第一列露出 6，第二列仍从 3 开始。两列都已排好，每次只比开头就够了。

**试着写**　[318 第 n 个丑数](https://mochiaochen.github.io/buxu/#p/318/path18)　进阶

三列候选数里，2×3 和 3×2 同时排在最前。取一次 6 后，哪些列还可能再给出 6？

**独立做**　[624 覆盖 k 个列表的最小区间](https://mochiaochen.github.io/buxu/#p/624/path18)　挑战

前两题都挑最小值接到结果里。现在要让区间覆盖每一列，为什么除了最小值还得记住当前最大值？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/18)

## 20　定长窗口与变长窗口

**看例题**　[121 子数组最大平均数 I](https://mochiaochen.github.io/buxu/#p/121/path19)　入门

在 [2, 3, 1, 5] 中连续取 3 项。窗口右移一格时，3 和 1 还在，原来的和只需减 2、加 5。

**试着写**　[305 长度最小的子数组](https://mochiaochen.github.io/buxu/#p/305/path19)　进阶

现在长度可以变。总和刚达到目标时，往哪边挪能试出更短的区间？

**独立做**　[407 无重复字符的最长子串](https://mochiaochen.github.io/buxu/#p/407/path19)　提高

这次遇到重复字符才缩窗。读到 abba 的第二个 b 时，为什么只移走 a 还不够？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/19)

## 21　二分查找与边界定位

**看例题**　[239 二分查找](https://mochiaochen.github.io/buxu/#p/239/path20)　基础

在 [2, 4, 7, 9, 12] 里找 9。中间是 7，左边都比它小，所以连同 7 一起排除，只查右边。

**试着写**　[103 搜索插入位置](https://mochiaochen.github.io/buxu/#p/103/path20)　入门

如果目标不存在，最后一次比较之后，左右边界各自停在哪里？

**独立做**　[118 平方根的整数部分](https://mochiaochen.github.io/buxu/#p/118/path20)　入门

求整数平方根时没有现成的有序列表。你在搜索哪些数？为什么平方恰好等于目标时也要保留它？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/20)

## 22　栈与嵌套结构

**看例题**　[218 有效的括号](https://mochiaochen.github.io/buxu/#p/218/path21)　基础

读到 ([ 时，先后把两个左括号放进栈。接下来若是 )，它跨过了还没闭合的方括号，因此不能配对。

**试着写**　[505 逆波兰表达式求值](https://mochiaochen.github.io/buxu/#p/505/path21)　困难

遇到减号要取出两个数。先弹出来的数在减号左边还是右边？

**独立做**　[405 解码字符串](https://mochiaochen.github.io/buxu/#p/405/path21)　提高

嵌套解码时，栈里要多保存哪些信息？只记重复次数，展开 a2[b] 时会丢掉什么？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/21)

## 23　单调栈与贪心删除

**看例题**　[311 下一个更大元素 I](https://mochiaochen.github.io/buxu/#p/311/path22)　进阶

依次读 3、1、5。前两个数都还没遇到更大的数，先留在栈里。读到 5，依次弹出 1 和 3，它们等到的都是 5。

**试着写**　[511 移掉 K 位数字](https://mochiaochen.github.io/buxu/#p/511/path22)　困难

左边的大数字会影响高位。遇到更小的数时，什么情况下还能继续删？

**独立做**　[409 最具竞争力的子序列](https://mochiaochen.github.io/buxu/#p/409/path22)　提高

现在必须选满 k 项。即使新数更小，什么时候也不能弹栈？这和上一题的删除次数有什么关系？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/22)

## 24　矩阵坐标与遍历顺序

**看例题**　[322 矩阵顺时针旋转 90 度](https://mochiaochen.github.io/buxu/#p/322/path23)　进阶

把两行 [1, 2, 3] 和 [4, 5, 6] 顺时针转 90 度。原来最左列变成最上行，顺序也倒过来，成了 [4, 1]。

**试着写**　[315 螺旋矩阵](https://mochiaochen.github.io/buxu/#p/315/path23)　进阶

沿上边读完一行后，右边这一列应该从哪一格开始，才不会重复读右上角？

**独立做**　[328 螺旋矩阵](https://mochiaochen.github.io/buxu/#p/328/path23)　进阶

从螺旋读数改成螺旋填数，哪几条边界还能照用？奇数阶矩阵正中间的格子会在哪一步写入？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/23)

## 25　递归调用与返回

**看例题**　[237 递归求和](https://mochiaochen.github.io/buxu/#p/237/path24)　基础

求 1 到 4 的和，先把 4 留下，交给下一层去算 1 到 3 的和。等它返回 6，加上留下的 4 就得到 10。

**试着写**　[238 递归反转字符串](https://mochiaochen.github.io/buxu/#p/238/path24)　基础

如果下一层已经把 bc 反转成 cb，最先取出的 a 应该接在哪一边？

**独立做**　[320 整数转英文单词](https://mochiaochen.github.io/buxu/#p/320/path24)　进阶

把 305 写成英文时，递归处理的是哪部分？换成 300，为什么不能再接一个 zero？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/24)

## 26　逐位生成与剪枝

**看例题**　[414 字母大小写全排列](https://mochiaochen.github.io/buxu/#p/414/path25)　提高

输入 a1B。第一个字母可以选 a 或 A，数字 1 只能照写，末尾再选 b 或 B。因此一共能拼出 4 种写法。

**试着写**　[424 电话号码的字母组合](https://mochiaochen.github.io/buxu/#p/424/path25)　提高

电话按键上的字母数量不全相同。固定第一个字母后，下一步能选哪些字母？

**独立做**　[404 括号生成](https://mochiaochen.github.io/buxu/#p/404/path25)　提高

生成括号时，下一位能选什么还取决于前面写了什么。为什么写完 () 后不能马上再写一个右括号？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/25)

## 27　组合、排列与重复选择

**看例题**　[411 组合](https://mochiaochen.github.io/buxu/#p/411/path26)　提高

从 1、2、3 里选两个数。先选 2 后只试 3，因为 2 和 1 这一组在先选 1 时已经列过了。

**试着写**　[418 全排列](https://mochiaochen.github.io/buxu/#p/418/path26)　提高

排列里 [1, 2] 和 [2, 1] 都要保留。怎样记住当前排列已经用了哪些数？

**独立做**　[403 组合总和](https://mochiaochen.github.io/buxu/#p/403/path26)　提高

组合求和允许再选一次 3，却不用在选了 3 后回头选 2。为什么这两条规则可以同时成立？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/26)

## 28　字符串切分与验证

**看例题**　[506 最长回文子串](https://mochiaochen.github.io/buxu/#p/506/path27)　困难

在 cbbd 里，从两个 b 中间的缝隙向外看。先匹配到 bb，再往外 c 和 d 不同，这个中心最长只能扩到 bb。

**试着写**　[510 分割回文串](https://mochiaochen.github.io/buxu/#p/510/path27)　困难

现在每一段都要是回文。试定第一段的终点后，剩下的字符串还要解决什么问题？

**独立做**　[513 复原 IP 地址](https://mochiaochen.github.io/buxu/#p/513/path27)　困难

复原 IP 地址时，除了检查每段是否合法，为什么还得同时检查段数和剩余字符数？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/27)

## 29　深度优先搜索与连通区域

**看例题**　[329 图像渲染](https://mochiaochen.github.io/buxu/#p/329/path28)　进阶

画两行 [1, 0] 和 [0, 1]。从左上角开始换色，右下角虽然同色，却只在斜角相接，颜色传不过去。

**试着写**　[503 岛屿的最大面积](https://mochiaochen.github.io/buxu/#p/503/path28)　困难

地图上可能有好几座岛。走完一座后，怎样找到下一座，又不重复算已经走过的陆地？

**独立做**　[514 被围绕的区域](https://mochiaochen.github.io/buxu/#p/514/path28)　困难

上一题要找遍每座岛，这次为什么只从四条边的 O 出发，就能找出所有该保留的 O？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/28)

## 30　广度优先搜索与最短路

**看例题**　[509 腐烂的橘子](https://mochiaochen.github.io/buxu/#p/509/path29)　困难

一排 5 个橘子，只有两端已腐烂。两头同时传，第一分钟各传一格，第二分钟在中间相遇。中间那颗只算一次。

**试着写**　[508 到最近 0 的距离](https://mochiaochen.github.io/buxu/#p/508/path29)　困难

把所有 0 当作起点。两条路线先后抵达同一格，哪一次能确定它到最近的 0 有多远？

**独立做**　[634 跳蚤回家](https://mochiaochen.github.io/buxu/#p/634/path29)　挑战

前两题同一格只需入队一次。跳蚤从不同方向落到同一点，下一跳有什么不同？该怎样记录？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/29)

## 31　最低买价与最远可达位置

**看例题**　[215 买卖股票的最佳时机](https://mochiaochen.github.io/buxu/#p/215/path30)　基础

股价依次是 7、2、5、1。考虑在 5 卖出时，之前最低买价是 2，能赚 3。后来的 1 不能拿来算这笔利润。

**试着写**　[325 跳跃游戏](https://mochiaochen.github.io/buxu/#p/325/path30)　进阶

走到某个位置时，怎样判断它是否可达？只有哪类位置能帮你跳得更远？

**独立做**　[413 加油站](https://mochiaochen.github.io/buxu/#p/413/path30)　提高

跳跃游戏只问能否到终点，加油站还要选起点。油箱首次亏空时，为什么可以跳过中间所有站？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/30)

## 32　贪心选择与切分成本

**看例题**　[304 最大前缀分数](https://mochiaochen.github.io/buxu/#p/304/path31)　进阶

把 [2, −3, 5] 的 −3 和 5 交换，第二个前缀和从 −1 变成 7，其余都不变。大的数先放，正前缀和的个数就不会减少。

**试着写**　[526 使字符全部相等的最小成本](https://mochiaochen.github.io/buxu/#p/526/path31)　困难

翻转 0011 的前两位后，哪对相邻字符的关系变了？改翻后两位呢？

**独立做**　[607 珠子放进背包的分数差](https://mochiaochen.github.io/buxu/#p/607/path31)　挑战

珠子不能重排，只能选切口。多切一刀会让哪两个数计入总分？为什么各切口能独立比较？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/31)

## 33　线性递推与状态转移

**看例题**　[219 最大子数组和](https://mochiaochen.github.io/buxu/#p/219/path32)　基础

在 [-3, 5, -1] 中，5 接上 −3 只能得到 2，从 5 重新开始更好。接上 −1 后当前和为 4，最高仍是 5。

**试着写**　[301 打家劫舍](https://mochiaochen.github.io/buxu/#p/301/path32)　进阶

相邻房屋不能同时选。选了第 4 间，还能直接加上前 3 间的最优金额吗？

**独立做**　[406 环形房屋偷窃](https://mochiaochen.github.io/buxu/#p/406/path32)　提高

房屋围成一圈后，首尾也相邻。去首和去尾两种情况为什么能覆盖所有方案，包括首尾都不选？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/32)

## 34　最长递增子序列与方案数

**看例题**　[308 最长递增子序列](https://mochiaochen.github.io/buxu/#p/308/path33)　进阶

在 [1, 5, 2, 3] 中，3 接不上 5，却能接在 1、2 后面。求以 3 结尾的最长长度时，要看前面所有比它小的数。

**试着写**　[408 最长公共子串](https://mochiaochen.github.io/buxu/#p/408/path33)　提高

公共子串必须连续。如果两个字符不相等，这一格的长度还能从前面接过来吗？

**独立做**　[622 最长递增子序列的个数](https://mochiaochen.github.io/buxu/#p/622/path33)　挑战

在 [1, 3, 5, 4, 7] 里，5 和 4 都能接到 7。只保存以 7 结尾的最长长度，会丢掉什么？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/33)

## 35　网格中的动态规划

**看例题**　[310 网格不同路径数](https://mochiaochen.github.io/buxu/#p/310/path34)　进阶

从左上角出发，只能向右或向下走。到 2 行 2 列网格的右下角，最后一步要么从上面来，要么从左边来，各有一条路。

**试着写**　[415 最小路径和](https://mochiaochen.github.io/buxu/#p/415/path34)　提高

现在要求沿途总和最小。进入同一格之前，应该比较邻格的原值还是到达邻格的累计值？

**独立做**　[616 最大正方形](https://mochiaochen.github.io/buxu/#p/616/path34)　挑战

求全是 1 的最大正方形时，除了上方和左方，为什么还得看左上角？试着画出一个反例。

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/34)

## 36　从最后一步倒推

**看例题**　[517 零钱兑换](https://mochiaochen.github.io/buxu/#p/517/path35)　困难

用 1、3、4 元硬币凑 6 元。先拿 4 元还得补两枚 1 元，换成两枚 3 元就够了。最大面额未必最省枚数。

**试着写**　[410 单词拆分](https://mochiaochen.github.io/buxu/#p/410/path35)　提高

如果末尾几个字母正好是词典里的单词，前面的部分还得满足什么条件？

**独立做**　[623 合并石头的最低成本](https://mochiaochen.github.io/buxu/#p/623/path35)　挑战

前两题只需记录金额或前缀长度。合并石堆时，为什么只知道有几堆还不够，还要知道是哪几堆？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/35)

## 37　事件顺序与状态更新

**看例题**　[209 小球反弹](https://mochiaochen.github.io/buxu/#p/209/path36)　基础

球从 100 米落下，反弹到 50 米再落下。第二次落地时已经走了 100 + 50 + 50 米，下一次反弹还没开始。

**试着写**　[231 34人报数留一人](https://mochiaochen.github.io/buxu/#p/231/path36)　基础

报到 3 的人退出后，谁接着报 1？删掉列表里最后一个人时，下一位又在哪里？

**独立做**　[515 公共钥匙盒](https://mochiaochen.github.io/buxu/#p/515/path36)　困难

同一时刻既有人还钥匙，也有人取钥匙。和轮流报数相比，为什么要另外规定先还后取？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/36)

## 38　随机采样与概率递推

**看例题**　[701 对角线下方有几个点？](https://mochiaochen.github.io/buxu/#p/701/path37)　入门

只看点 (4, 1)。横坐标是 4 时，对角线的高度是 2。点的高度是 1，比 2 低，所以计入。落在线上的点呢？

**试着写**　[702 用散点估算圆面积](https://mochiaochen.github.io/buxu/#p/702/path37)　基础

整块矩形面积是 200。如果 5 个点里有 2 个落进圆里，你会拿哪个比例来估圆的面积？

**独立做**　[501 蒙特卡洛阴影面积](https://mochiaochen.github.io/buxu/#p/501/path37)　困难

上题判断一个圆，这次要同时避开两个圆。为什么分母要用全部采样点，不能只数对角线下方的点？

[换个输入，试两题](https://mochiaochen.github.io/buxu/#check/37)
