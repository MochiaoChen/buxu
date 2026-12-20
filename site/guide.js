// Each program runs on its own. The prompt asks the learner to try a new
// experiment, while output records the original program's standard output.
export default [
  {
    n: 115,
    title: '第一次运行 print',
    intro:
      '点一下“运行当前代码”，看看下面出现了什么。print 会把括号里的内容显示出来。要原样显示一段文字，就用英文引号把它括起来。',
    code: 'print("Hello, World!")',
    task: '把 Hello, World! 换成你的名字。另起一行，再用 print 打印一句问候。',
    explain:
      '屏幕上只有 Hello, World! 这行文字，两边的引号不会显示。写两行 print，Python 就从上到下依次打印两行。',
    output: 'Hello, World!',
  },
  {
    n: 115,
    title: '电量还剩多少？',
    intro: 'battery 是保存电量的变量。写下 battery = 12，后面就可以用 battery 代表这个数。',
    code: 'battery = 12\nprint("出发", battery)\nbattery = battery - 5\nprint("到站", battery)',
    task: '到站后再充 8 格电。在末尾加两行，先更新 battery，再打印它。运行前先算算应该剩几格。',
    explain:
      '读 battery = battery - 5 时，先算等号右边。原来有 12 格，用掉 5 格，再把 7 存回 battery。所以两次打印的电量不同。',
    output: '出发 12\n到站 7',
  },
  {
    n: 115,
    title: '列表里有几项？',
    intro: '把 5、12、8、10 放在方括号里，用英文逗号隔开，就得到一个列表。len(samples) 会数出里面有几项。',
    code: 'samples = [5, 12, 8, 10]\nprint(samples)\nprint("样本数", len(samples))',
    task: '在列表末尾再加一个 12，看看样本数会不会变。然后把列表换成 []，再运行一次。',
    explain: '原来的列表有 4 项。两个 12 即使数值一样，也各算一项，加完就是 5 项。[] 是空列表，长度为 0。',
    output: '[5, 12, 8, 10]\n样本数 4',
  },
  {
    n: 115,
    title: '刚好 10 算不算？',
    intro:
      '比较两个数，Python 会用 True 表示条件成立，用 False 表示条件不成立。看这三行，差别只在中间的比较符号。',
    code: 'reading = 10\nprint(reading > 10)\nprint(reading >= 10)\nprint(reading == 10)',
    task: '把 reading 改成 9，再改成 11。每次先猜哪几行会输出 True，再运行核对。',
    explain:
      '10 和 10 相等，所以 10 > 10 的结果是 False。第二行的 >= 允许相等，第三行的 == 专门检查相等。给变量赋值只用一个等号。',
    output: 'False\nTrue\nTrue',
  },
  {
    n: 115,
    title: 'for 循环和缩进',
    intro: 'for x in samples 会依次把 5、12、8 赋给 x。每取到一个数，就执行一次下面缩进的那行 print。',
    code: 'samples = [5, 12, 8]\nfor x in samples:\n    print("收到", x)\nprint("接收完毕")',
    task: '把最后一行也向右缩进 4 个空格。“接收完毕”会打印几次？保留这个缩进，把列表换成 [] 再试。',
    explain:
      '原来的“收到”在循环里，所以打印 3 次。“接收完毕”顶格写，等循环结束才打印一次。把它也缩进后，两行就会一起重复。',
    output: '收到 5\n收到 12\n收到 8\n接收完毕',
  },
  {
    n: 115,
    title: '用 if 判断是否报警',
    intro: '这段程序逐个检查 5、10、12。x > 10 成立就打印“报警”，否则执行 else 下面那行，打印“正常”。',
    code: 'for x in [5, 10, 12]:\n    if x > 10:\n        print(x, "报警")\n    else:\n        print(x, "正常")',
    task: '改一下条件，让 10 也报警。再删掉 else 和它下面那行，看看哪些数字还会打印出来。',
    explain:
      '原来的条件只让 12 报警。要把 10 也算进去，可以用 >=。注意 if 和 else 要对齐，它们下面的 print 都要多缩进一级。',
    output: '5 正常\n10 正常\n12 报警',
  },
  {
    n: 115,
    title: 'print 和 return 有什么区别？',
    intro:
      'def 定义了一个叫 recharge 的函数。写 recharge(7, 5) 就是在调用它，这次 power 是 7，extra 是 5。函数用 return 返回两数之和，结果存在 energy 里。',
    code: 'def recharge(power, extra):\n    return power + extra\n\nenergy = recharge(7, 5)\nprint(energy)\nprint(energy * 2)',
    task: '第一次充完电后，再调用一次 recharge，用刚得到的 energy 作为起始电量，再充 3 格。最后只打印一次总电量。',
    explain:
      'energy 的值是 12，乘 2 得到 24。如果把函数里的第二行换成 print(power + extra)，屏幕上也能看到 12，但 energy 的值会变成 None，乘法就会报错。判题时，程序检查的是 solve 用 return 返回的值。',
    output: '12\n24',
  },
  {
    n: 115,
    title: '在循环里求和',
    intro:
      '还记得数字卡里的两个 12 吗？这次让 Python 来加。total 从 0 开始，每读到一个数 x，total += x 就把它加进总和。',
    code: 'a = [5, 12, 8, 10, 12]\ntotal = 0\nfor x in a:\n    total += x\n    print("累计", total)\nprint("合计", total)',
    task: '在循环里加一个 if，只加大于 10 的数，看看合计是不是 24。再把 > 换成 >=。先猜总和会多多少，再运行。',
    explain:
      'total += x 就是 total = total + x。原例把五个数都加上，得到 47。只选大于 10 的数，两个 12 相加是 24。换成 >= 后，刚好等于 10 的那张卡也算，合计变成 34。',
    output: '累计 5\n累计 17\n累计 25\n累计 35\n累计 47\n合计 47',
  },
  {
    n: 126,
    title: '用余数判断奇偶',
    intro: '7 颗石头，每盒放 2 颗，能装满几盒，还剩几颗？7 // 2 算出满盒数 3，7 % 2 算出余数 1。',
    code: 'for stones in [7, 8, 0]:\n    print(stones, "颗，满盒", stones // 2, "剩余", stones % 2)',
    task: '把每盒容量改成 3，记得同时改 // 和 % 后面的数。在列表里加上 9，看看哪些数量刚好装完。再把容量改回 2。',
    explain: '8 和 0 除以 2 的余数都是 0，所以它们都是偶数。判断一个整数 x 是否为偶数，可以写 x % 2 == 0。',
    output: '7 颗，满盒 3 剩余 1\n8 颗，满盒 4 剩余 0\n0 颗，满盒 0 剩余 0',
  },
  {
    n: 126,
    title: '用 append 保留想要的项',
    intro: 'cargo = [] 先建一个空列表。每执行一次 cargo.append(item)，就把当前这件物品放到列表末尾。',
    code: 'cargo = []\nfor item in ["岩石", "冰", "岩石"]:\n    cargo.append(item)\nprint(cargo)',
    task: '在循环里加一个 if，只保留“岩石”。再把输入换成只有“冰”的列表，结果应该是什么？',
    explain:
      '原例把三件物品按顺序都加进去了。append 直接修改 cargo，返回值是 None。单独写 cargo.append(item) 就行，写成 cargo = cargo.append(item) 会让 cargo 变成 None。',
    output: "['岩石', '冰', '岩石']",
  },
  {
    n: 101,
    title: '从两头数下标',
    intro: '下标就是元素的位置编号。从左数，第一项是 crew[0]。从右数，最后一项是 crew[-1]。',
    code: 'crew = ["阿月", "小北", "星星", "小乔"]\nprint(crew[0])\nprint(crew[-1])\nprint(crew[2], crew[-2])',
    task: '分别从左边和右边数，找出“小北”的两个下标，用它们各打印一次名字。再给列表末尾加一个人，用刚才的下标重试。',
    explain:
      '原来一共 4 个人，crew[2] 和 crew[-2] 都是“星星”。末尾加人后，正着数的位置没变，倒着数的位置就变了。下标超出列表范围时会报 IndexError。',
    output: '阿月\n小乔\n星星 星星',
  },
  {
    n: 101,
    title: 'pop 取出哪一项？',
    intro:
      '运行 box.pop(0) 会从列表里删掉第一项，并把删掉的内容返回给 taken。看看两行输出，哪一行是取出的物品？',
    code: 'box = ["地图", "绳子", "氧气瓶"]\ntaken = box.pop(0)\nprint("取出", taken)\nprint("剩下", box)',
    task: '把下标改成能取出“绳子”的位置。再调用一次 box.pop()，这次括号里不写下标，打印取出的物品和剩下的列表。',
    explain:
      '原例中 taken 得到“地图”，box 里还剩“绳子”和“氧气瓶”。不写下标时，pop() 默认取走最后一项。题目如果要剩余列表，就返回 box。',
    output: "取出 地图\n剩下 ['绳子', '氧气瓶']",
  },
  {
    n: 224,
    title: 'range 数到哪里停？',
    intro: 'range(3, 0, -1) 从 3 开始，每次减 1，到 0 就停。它会给出 3、2、1，最后的 0 不在里面。',
    code: 'for second in range(3, 0, -1):\n    print(second)\nprint("发射！")',
    task: '改成从 1 数到 5，别漏掉 5。再把步长改成 2，看看会打印哪几个数。',
    explain:
      '要打印 1 到 5，可以写 range(1, 6)。省略步长时，每次加 1。只写 range(3) 则从 0 开始，依次得到 0、1、2。',
    output: '3\n2\n1\n发射！',
  },
  {
    n: 224,
    title: '连乘为什么从 1 开始？',
    intro: 'signals 从 1 开始，每轮执行 signals *= 2，也就是把当前值乘 2，再存回 signals。',
    code: 'signals = 1\nfor turn in range(1, 4):\n    signals *= 2\n    print("轮次", turn, "信号", signals)',
    task: '先让程序运行 5 轮。然后试试 range(1, 1)，在循环外加一行 print(signals)，看看一次都没乘时结果是多少。',
    explain:
      '原例运行 3 轮，依次得到 2、4、8。初值如果设为 0，乘多少次都还是 0。设为 1，循环一次也不执行时结果就是 1，这也符合 0! = 1。',
    output: '轮次 1 信号 2\n轮次 2 信号 4\n轮次 3 信号 8',
  },
  {
    n: 104,
    title: '单词数和字符数',
    intro:
      '双引号里的文字叫字符串。message.split() 把它拆成单词列表。len(words) 数单词，len(message) 数原文中的字符。',
    code: 'message = "  fly   to  Mars  "\nwords = message.split()\nprint(words)\nprint("单词数", len(words))\nprint("原文长度", len(message))',
    task: '把 message 改成只有空格的字符串，看看 words 里还有几个单词。再换成一句英文，打印第一个单词的长度。',
    explain:
      '原文有 18 个字符，空格也算。split() 会忽略首尾空白，连续几个空格只分隔一次，所以只得到 3 个单词。如果拆完是 []，直接取 words[0] 会报错。',
    output: "['fly', 'to', 'Mars']\n单词数 3\n原文长度 18",
  },
  {
    n: 106,
    title: '用集合检查重复',
    intro: '用 set() 建一个空集合 seen。seen.add("A7") 记下一个编号，"A7" in seen 就可以查它在不在里面。',
    code: 'seen = set()\nseen.add("A7")\nprint("B2" in seen)\nseen.add("A7")\nprint("A7" in seen)\nprint(len(seen))',
    task: '在原例最后加几行。先查 B2，再用 add 加入 B2，然后再查一次。打印两次查询结果和最后的集合大小。',
    explain:
      '原例中 B2 没出现过，所以第一行是 False。A7 虽然加了两次，集合里也只有一项。要判断之前是否见过某个编号，记得先查再加。',
    output: 'False\nTrue\n1',
  },
  {
    n: 201,
    title: '用字典查停机位',
    intro: '字典可以用一个值查另一个值。比如 berth["A7"] = 3，飞船编号 "A7" 叫作键，停机位 3 是对应的值。',
    code: 'berth = {}\nberth["A7"] = 3\nberth["B2"] = 8\nprint(berth["A7"])\nprint("C9" in berth)\nprint(berth.get("C9", "未到站"))',
    task: '把 A7 的位置改成 5，再给 C9 安排一个位置。每改一次都打印 len(berth)，看看哪次会增加一项。',
    explain:
      '原例里还没有 C9，所以 "C9" in berth 得到 False。直接读 berth["C9"] 会报 KeyError。用 get 可以约定找不到时返回什么，这里返回“未到站”。',
    output: '3\nFalse\n未到站',
  },
  {
    n: 201,
    title: '同时读出下标和数值',
    intro:
      '列表里有两个 3，怎么知道现在读到的是哪一个？用 enumerate(weights) 循环时，i 是下标，weight 是对应的重量。',
    code: 'weights = [3, 7, 3]\nfor i, weight in enumerate(weights):\n    print("下标", i, "重量", weight)',
    task: '两件物品的总重量要凑到 10。让程序逐行打印每件物品还差多少。再找找，有哪两组不同的下标能凑到 10？',
    explain:
      '重量 3 分别在下标 0 和 2，都可以和下标 1 的 7 配对。做“两数之和”时要返回下标。同一件物品只能用一次，列表里只有一个 5 时，不能拿它凑出 10。',
    output: '下标 0 重量 3\n下标 1 重量 7\n下标 2 重量 3',
  },
  {
    n: 108,
    title: '用 while 逐位读数',
    intro:
      'while 每轮开始前都会检查条件。这里每轮先打印 code 的末位，再去掉末位。只要 code 还大于 0，就继续读。',
    code: 'code = 507\nwhile code > 0:\n    print("末位", code % 10)\n    code = code // 10\nprint("读取完毕")',
    task: '把 code 改成 8003，先写下你预计看到的顺序，再运行。接着试试 0，看看循环会执行几次。',
    explain:
      '507 % 10 得到末位 7，507 // 10 得到 50。下一轮能读到末位 0，再下一轮读到 5。每轮都要更新 code，否则循环可能一直停不下来。',
    output: '末位 7\n末位 0\n末位 5\n读取完毕',
  },
  {
    n: 238,
    title: '递归为什么会倒着返回？',
    intro:
      '函数调用自己叫递归。text[0] 是第一个字符，text[1:] 是去掉它后剩下的部分。传入 "ABC" 时，下一次调用处理 "BC"，再下一次处理 "C"。',
    code: 'def transmit(text):\n    if len(text) == 0:\n        print("结束")\n        return\n    print("进入", text[0])\n    transmit(text[1:])\n    print("返回", text[0])\n\ntransmit("ABC")',
    task: '把 "ABC" 改成 "MOON"。先写出每行输出，特别留意“返回”的顺序。再传入空字符串 ""，看哪几行会执行。',
    explain:
      '每次调用都有自己的 text。处理 A 时要等 BC 结束，处理 B 时又要等 C 结束。遇到空串，程序打印“结束”并返回。之前等着的三次调用才依次打印“返回 C”“返回 B”“返回 A”。',
    output: '进入 A\n进入 B\n进入 C\n结束\n返回 C\n返回 B\n返回 A',
  },
]
