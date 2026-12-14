import clsx from 'clsx'
import { Check } from 'lucide-react'
import { DENSITIES, FONTS, PALETTES } from '@/lib/theme'
import { useUiStore, type ThemeMode } from '@/lib/store/ui'

const THEME_MODES: { id: ThemeMode; name: string }[] = [
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
  { id: 'auto', name: 'Auto' },
]

export function ThemePicker() {
  const theme = useUiStore((state) => state.theme)
  const setTheme = useUiStore((state) => state.setTheme)
  const palette = useUiStore((state) => state.palette)
  const setPalette = useUiStore((state) => state.setPalette)
  const font = useUiStore((state) => state.font)
  const setFont = useUiStore((state) => state.setFont)
  const density = useUiStore((state) => state.density)
  const setDensity = useUiStore((state) => state.setDensity)

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <span className="form-label" id="theme-mode-label">
          Theme
        </span>
        <div className="btn-group" role="group" aria-labelledby="theme-mode-label">
          {THEME_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={clsx('btn', theme === mode.id ? 'btn-primary' : 'btn-outline-secondary')}
              aria-pressed={theme === mode.id}
              onClick={() => setTheme(mode.id)}
            >
              {mode.name}
            </button>
          ))}
        </div>
        <div className="form-text">Auto follows your operating system preference.</div>
      </div>

      <div>
        <span className="form-label" id="palette-label">
          Colour palette
        </span>
        <div className="d-flex flex-wrap gap-2" role="group" aria-labelledby="palette-label">
          {PALETTES.map((p) => {
            const active = palette === p.id
            return (
              <button
                key={p.id}
                type="button"
                className={clsx('btn btn-sm d-flex align-items-center gap-2', active ? 'btn-outline-primary' : 'btn-outline-secondary')}
                style={active ? { boxShadow: `0 0 0 2px var(--tblr-bg-surface, #fff), 0 0 0 4px ${p.primary}` } : undefined}
                aria-pressed={active}
                title={p.name}
                onClick={() => setPalette(p.id)}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: p.primary, borderRadius: '50%', display: 'inline-block', height: '1rem', width: '1rem' }}
                />
                {active && <Check size={14} aria-label="Selected palette" />}
                {p.name}
              </button>
            )
          })}
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-md-6">
          <label className="form-label" htmlFor="theme-picker-font">
            Font
          </label>
          <select id="theme-picker-font" className="form-select" value={font} onChange={(e) => setFont(e.target.value)}>
            {FONTS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <div className="form-text">Fonts fall back to the system font stack when not installed.</div>
        </div>
        <div className="col-12 col-md-6">
          <span className="form-label" id="density-label">
            Density
          </span>
          <div role="radiogroup" aria-labelledby="density-label">
            {DENSITIES.map((d) => (
              <div className="form-check" key={d.id}>
                <input
                  className="form-check-input"
                  type="radio"
                  name="theme-picker-density"
                  id={`theme-picker-density-${d.id}`}
                  checked={density === d.id}
                  onChange={() => setDensity(d.id)}
                />
                <label className="form-check-label" htmlFor={`theme-picker-density-${d.id}`}>
                  {d.name}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
