import first from './first.js'
import second from './second.js'
export const ladders = {
  ...first,
  ...second,
  37: {
    ids: [701, 702, 501],
    example:
      '只看点 (4, 1)。横坐标是 4 时，对角线的高度是 2。点的高度是 1，比 2 低，所以计入。落在线上的点呢？',
    bridge: '整块矩形面积是 200。如果 5 个点里有 2 个落进圆里，你会拿哪个比例来估圆的面积？',
    transfer: '上题判断一个圆，这次要同时避开两个圆。如果最后乘的是整个矩形的面积 200，为什么分母要用全部采样点？',
  },
}
export function pathStep(route, n) {
  const match = route?.match(/^path(\d+)$/)
  const data = match && ladders[match[1]]
  const pos = data?.ids.indexOf(n) ?? -1
  if (pos < 0) return null
  const next = data.ids[pos + 1]
  return { ...data, idx: +match[1], pos, next, route, href: next ? '#p/' + next + '/' + route : '#courses/topic/' + match[1] }
}
