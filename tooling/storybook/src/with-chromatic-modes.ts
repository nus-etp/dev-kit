import type { ChromaticModeKey } from './modes'
import { modes } from './modes'

export const withChromaticModes = (args: ChromaticModeKey[]) => {
  const uniqueModes = [...new Set(args)]

  return {
    modes: Object.fromEntries(
      uniqueModes.map((mode) => [mode, modes[mode]])
    ) as Partial<typeof modes>,
  }
}
