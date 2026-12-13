import { afterEach } from 'vitest'

const defineMissingElementMethod = (name: keyof HTMLElement, implementation: () => unknown) => {
  if (typeof HTMLElement.prototype[name] !== 'function') {
    Object.defineProperty(HTMLElement.prototype, name, {
      configurable: true,
      value: implementation,
    })
  }
}

defineMissingElementMethod('hasPointerCapture', () => false)
defineMissingElementMethod('setPointerCapture', () => undefined)
defineMissingElementMethod('releasePointerCapture', () => undefined)
defineMissingElementMethod('scrollIntoView', () => undefined)

afterEach(() => {
  document.body.innerHTML = ''
})
