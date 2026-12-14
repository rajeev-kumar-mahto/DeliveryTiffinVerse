import { appConfig } from '@/config/app'
import { useBrandingStore } from '@/lib/store/branding'

/** The app mark: uploaded logo image when one is set, otherwise the charcoal monogram. */
export function LogoMark({ size = 32 }: { size?: number }) {
  const logoUrl = useBrandingStore((state) => state.logoUrl)
  if (logoUrl) {
    return <img src={logoUrl} alt={`${appConfig.name} logo`} className="rounded object-fit-contain" style={{ width: size, height: size }} />
  }
  return (
    <span className="brand-mark" style={{ width: size, height: size, fontSize: size * 0.45 }}>
      {appConfig.shortName}
    </span>
  )
}
