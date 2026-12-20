import { jsxDEV as dev } from 'react/jsx-dev-runtime'
import { localize } from './render'
export { Fragment } from 'react/jsx-dev-runtime'
export const jsxDEV = (type, props, ...rest) => {
  const next = localize(type, props)
  if (rest[1] && !Array.isArray(next?.children)) rest[1] = false
  return dev(type, next, ...rest)
}
