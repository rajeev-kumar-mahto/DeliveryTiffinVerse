import { appConfig } from "@/config/app";
import { GovAuthLayout } from "@/components/layout/GovAuthLayout";
import { LoginForm } from "@/features/auth/LoginForm";

/**
 * GOV LOGIN — /login-gov, and /login when `authLayout` is `gov`.
 * Left: full-height local sugarcane photo with the plain emblem, org pill,
 * brand title, department line and the config hero pills. Right: centred
 * plain emblem, brand name in blue small caps, "Sign In" and the shared
 * LoginForm with the plain 4-digit image captcha (same mock login and
 * Google/GitHub mock buttons as every other login variant). Below 768px
 * the photo panel hides — form only. All text comes from `appConfig.gov`;
 * nothing here hardcodes a brand.
 */
function GovHeroPanel() {
  const gov = appConfig.gov;
  return (
    <div className="position-relative h-100 overflow-hidden">
      <img
        src="/sugarcane-field.jpg"
        alt=""
        aria-hidden="true"
        className="asb-gov-hero-photo"
      />
      <div className="asb-gov-hero-shade" aria-hidden="true" />
      <div className="position-relative d-flex flex-column justify-content-between h-100 p-4 p-lg-5 text-white">
        <div>
          <img
            src="/emblem.svg"
            alt="Emblem of India"
            className="asb-gov-emblem asb-gov-emblem--lg asb-gov-emblem--on-dark"
          />
        </div>
        <div>
          <span className="asb-gov-org-pill text-uppercase">
            {gov.orgName}
          </span>
          <h2 className="asb-gov-hero-title display-6 fw-bold mb-1 mt-3">{gov.brandName}</h2>
          <p className="mb-3 opacity-75">{gov.department}</p>
          <div className="d-flex flex-wrap gap-2">
            {gov.heroPills.map((pill) => (
              <span key={pill} className="asb-gov-pill">
                {pill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuthGovPage() {
  const gov = appConfig.gov;
  return (
    <GovAuthLayout hero={<GovHeroPanel />}>
      <div className="text-center mb-3">
        <img
          src="/emblem.svg"
          alt="Emblem of India"
          className="asb-gov-emblem asb-gov-emblem--lg mb-2"
        />
        <div className="asb-gov-brand-eyebrow text-uppercase">
          {gov.brandName}
        </div>
      </div>
      <LoginForm
        title="Sign In"
        subtitle={`Access your ${gov.brandName} account`}
        submitLabel="Sign In"
        submitVariant="dark"
      />
    </GovAuthLayout>
  );
}
