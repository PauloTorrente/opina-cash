import React, { forwardRef } from 'react';
import PhoneInput, { isValidPhoneNumber, getCountries } from 'react-phone-number-input';
// Bundled flag SVGs: by default the flags load from a third-party CDN
// (github.io); if that's slow/blocked the icon shows as a broken image.
import flags from 'react-phone-number-input/flags';
import 'react-phone-number-input/style.css';

// ─────────────────────────────────────────────────────────────────────────────
// Phone field that can't silently store a wrong number.
//
// Found by an end-to-end test (typing like a person):
//  • With the old `international` setup, typing "+58 412 1234567" (with the
//    spaces most people type on a computer) was stored as "+4121234567" —
//    a different country, digits lost. "+52 55 1234 5678" became "+12345678".
//    Cause: a typed separator right after the country code confuses the
//    parser. The component formats the number itself, so typed separators
//    are simply ignored here.
//  • The local format people actually use ("0412 1234567") became
//    "+04121234567" (invalid) because there was no default country. Now the
//    default country comes from the browser's region ONLY when it's one of
//    the countries OpinaCash serves (es-MX → MX, en-US → US…); otherwise VE.
//    The language region alone is unreliable: many people in Latin America
//    use their phone in "Español (España)" — a second e2e run caught es-ES
//    turning a Venezuelan "0412…" into an invalid Spanish number.
//    The flag selector stays visible so anyone else can switch.
//  • Nothing validated the result. Use isPhoneValid() before saving.
// ─────────────────────────────────────────────────────────────────────────────

const SEPARATOR_KEYS = new Set([' ', '-', '(', ')', '.', '/']);

const FilteredInput = forwardRef(({ onKeyDown, ...rest }, ref) => (
  <input
    ref={ref}
    {...rest}
    inputMode="tel"
    autoComplete="tel"
    onKeyDown={(e) => {
      if (SEPARATOR_KEYS.has(e.key)) { e.preventDefault(); return; }
      onKeyDown?.(e);
    }}
  />
));
FilteredInput.displayName = 'FilteredInput';

const SUPPORTED = new Set(getCountries());
export const FALLBACK_COUNTRY = 'VE';
// Countries where OpinaCash has respondents. A browser region outside this
// list (ES, GB, FR…) is ignored in favor of the fallback.
const SERVED_COUNTRIES = new Set(['VE', 'MX', 'CO', 'PE', 'EC', 'BO', 'AR', 'CL', 'UY', 'PY', 'PA', 'CR', 'DO', 'GT', 'HN', 'SV', 'NI', 'US', 'BR']);

export const detectDefaultCountry = () => {
  try {
    const langs = (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || [];
    for (const lang of langs) {
      const region = String(lang || '').split(/[-_]/)[1]?.toUpperCase();
      if (region && SUPPORTED.has(region) && SERVED_COUNTRIES.has(region)) return region;
    }
  } catch { /* fall through */ }
  return FALLBACK_COUNTRY;
};

export const isPhoneValid = (value) => {
  if (!value || typeof value !== 'string') return false;
  try { return isValidPhoneNumber(value); } catch { return false; }
};

const SafePhoneInput = ({ id, value, onChange, onBlur, placeholder }) => (
  <PhoneInput
    id={id}
    value={value || undefined}
    onChange={(v) => onChange?.(v || '')}
    onBlur={onBlur}
    placeholder={placeholder}
    defaultCountry={detectDefaultCountry()}
    inputComponent={FilteredInput}
    flags={flags}
  />
);

export default SafePhoneInput;
