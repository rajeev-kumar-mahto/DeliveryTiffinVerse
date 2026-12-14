import { appConfig } from '@/config/app'
import { LogoMark } from '@/components/ui/LogoMark'
import { useBrandingStore } from '@/lib/store/branding'

export function AuthCardHeader({ title, subtitle }: { title?: string; subtitle?: string }) {
  const brandName = useBrandingStore((state) => state.appName)
  const tagline = useBrandingStore((state) => state.tagline)
  return (
    <div className="text-center mb-3">
      <div className="d-flex justify-content-center mb-2">
        {appConfig.authLayout === 'gov' ? (
          <img
            src="/emblem.svg"
            alt="Emblem of India"
            className="asb-gov-emblem asb-gov-emblem--lg"
          />
        ) : (
          <LogoMark size={40} />
        )}
      </div>
      <div className="fw-bold fs-5">{brandName}</div>
      <div className="text-muted small">{tagline}</div>
      {title && <h1 className="h4 mt-3 mb-0">{title}</h1>}
      {subtitle && <span className="text-muted small">{subtitle}</span>}
    </div>
  )
}
