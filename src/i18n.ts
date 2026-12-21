export const LOCALES = ["en", "es"] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = "en"

/** A piece of text available in every supported language. */
export type Localized = Record<Locale, string>

export function toLocale(value: string | undefined): Locale {
    return LOCALES.includes(value as Locale) ? (value as Locale) : DEFAULT_LOCALE
}

/** Home page of a locale, optionally pointing at one of its sections. */
export function homePath(locale: Locale, sectionId?: string): string {
    const base = locale === DEFAULT_LOCALE ? "/" : `/${locale}/`
    return sectionId ? `${base}#${sectionId}` : base
}

const PRESENT: Localized = { en: "Present", es: "Actualidad" }

function formatMonth(isoMonth: string, locale: Locale): string {
    const [year, month] = isoMonth.split("-").map(Number)
    if (!month) return String(year)
    const text = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" })
        .format(new Date(Date.UTC(year, month - 1, 1)))
    return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * Formats a period from ISO months ("2023-06") or years ("2008").
 * `end: null` means ongoing; an omitted `end` means a single point in time.
 */
export function formatPeriod(start: string, end: string | null | undefined, locale: Locale): string {
    const from = formatMonth(start, locale)
    if (end === undefined || end === start) return from
    return `${from} — ${end === null ? PRESENT[locale] : formatMonth(end, locale)}`
}
