/** Makes `matchMedia` answer as a viewport of this width would. */
export function setViewport(width: number) {
  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: (query: string) => {
    const min = /min-width:\s*(\d+)px/.exec(query)
    const max = /max-width:\s*(\d+)px/.exec(query)
    return { matches: (!min || width >= Number(min[1])) && (!max || width <= Number(max[1])), media: query,
      addEventListener: () => undefined, removeEventListener: () => undefined }
  } })
}
export const resetViewport = () => { delete (window as { matchMedia?: unknown }).matchMedia }
