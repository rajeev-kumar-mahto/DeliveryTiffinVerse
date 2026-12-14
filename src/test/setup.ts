import '@testing-library/jest-dom/vitest'

// jsdom has no matchMedia; components that adapt to viewport width
// (e.g. EmailPage auto-selecting the first message on wide screens)
// need a stub that reports "narrow" so they take the mobile path.
if (typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  })
}

// jsdom has no scrolling APIs; components that scroll the chat thread or
// search matches into view need no-op stubs.
if (typeof Element.prototype.scrollTo !== 'function') {
  Element.prototype.scrollTo = () => {}
}
if (typeof Element.prototype.scrollIntoView !== 'function') {
  Element.prototype.scrollIntoView = () => {}
}

// jsdom has no ResizeObserver; DataTable measures its toolbar with one.
if (typeof ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}
