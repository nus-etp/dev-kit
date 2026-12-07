import type { ChromaticModeKey } from './modes'
import { modes } from './modes'

export const withChromaticModes = (args: ChromaticModeKey[]) => {
  const modesArr = [...new Set(args)]
  return {
    modes: modesArr.reduce<Partial<typeof modes>>(
      (acc, mode) => ({
        ...acc,
        // Only want to preserve width, and not height for Chromatic snapshots.
        [mode]: modes[mode],
      }),
      {}
    ),
  }
}
