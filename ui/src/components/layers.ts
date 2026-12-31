/**
 * History entries of the layers that smaller windows lay over a page: the day's sheet, an
 * appointment in it, and the menu. The marker lives in the entry's state, which survives a reload.
 */
export type Layer = {
  layer: 'day' | 'flow' | 'menu'
  /** How many entries lead back to the page without this layer. */
  depth: number
  /** The entry reached that way still shows a day that no entry of ours opened. */
  dayBelow?: boolean
}

export const layerOf = (state: unknown): Layer | null =>
  state && typeof state === 'object' && 'layer' in state ? state as Layer : null
