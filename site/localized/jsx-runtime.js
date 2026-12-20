import { jsx as element, jsxs as elements } from 'react/jsx-runtime'
import { localize } from './render'
export { Fragment } from 'react/jsx-runtime'
export const jsx = (type, props, key) => element(type, localize(type, props), key)
export const jsxs = (type, props, key) => elements(type, localize(type, props), key)
