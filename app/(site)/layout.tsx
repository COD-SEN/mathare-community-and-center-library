import { BackToTop } from '@/components/site/back-to-top'
import { PageViewTracker } from '@/components/site/page-view-tracker'
import { SiteFooter, type FooterGroup } from '@/components/site/site-footer'
import { SiteHeader, type HeaderNavItem } from '@/components/site/site-header'
import { SiteJsonLd } from '@/components/site/site-jsonld'
import { getBrandingContent, getNavigationContent, getThemeContent } from '@/lib/cms/public'

export const revalidate = 60

const SAFE_COLOR = /^#[0-9a-fA-F]{3,8}$/

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [branding, theme, navigation] = await Promise.all([
    getBrandingContent(),
    getThemeContent(),
    getNavigationContent(),
  ])

  const defaultTheme = theme.default_theme === 'red' ? 'red' : 'green'
  const allowSwitch = theme.allow_switch !== false

  // Applies the administrator-chosen default theme when the visitor has not
  // picked one, and locks the palette when switching is disabled.
  const defaultsScript =
    `(function(){try{var s=localStorage.getItem('mccl-theme');` +
    `var fallback='${defaultTheme}';var chosen;` +
    `if(${allowSwitch ? 'true' : 'false'}){chosen=(s==='red'||s==='green')?s:fallback;}else{chosen=fallback;}` +
    `document.documentElement.setAttribute('data-theme',chosen);}catch(e){}})();`

  const brandVars: [string, string][] = (
    [
      ['--forest', theme.brand_primary],
      ['--forest-mid', theme.brand_mid],
      ['--forest-deep', theme.brand_deep],
      ['--terracotta', theme.accent],
    ] as [string, string][]
  ).filter(([, value]) => typeof value === 'string' && SAFE_COLOR.test(value))

  const brandCss =
    brandVars.length > 0
      ? `html:not([data-theme="red"]){${brandVars.map(([name, value]) => `${name}:${value}`).join(';')}}`
      : ''

  const navItems: HeaderNavItem[] | undefined =
    navigation.primary_nav.length > 0
      ? navigation.primary_nav
          .filter((link) => link.label && link.href && link.href.startsWith('/'))
          .map((link) => ({ href: link.href, label: link.label }))
      : undefined

  const footerGroups: FooterGroup[] = (
    [
      { heading: navigation.footer_explore_heading || 'Explore', links: navigation.footer_explore },
      { heading: navigation.footer_take_heading || 'Take part', links: navigation.footer_take },
      {
        heading: navigation.footer_support_heading || 'Support the library',
        links: navigation.footer_support,
      },
    ] as FooterGroup[]
  )
    .map((group) => ({
      heading: group.heading,
      links: (group.links ?? []).filter(
        (link) => link && link.label && link.href && link.href.startsWith('/'),
      ),
    }))
    .filter((group) => group.links.length > 0)

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <script dangerouslySetInnerHTML={{ __html: defaultsScript }} />
      {brandCss && <style dangerouslySetInnerHTML={{ __html: brandCss }} />}
      <SiteHeader
        navItems={navItems}
        allowThemeSwitch={allowSwitch}
        motto={branding.motto || undefined}
      />
      <div id="main-content" tabIndex={-1} className="outline-none">
        {children}
      </div>
      <SiteFooter
        branding={branding}
        groups={footerGroups.length > 0 ? footerGroups : undefined}
      />
      <BackToTop />
      <SiteJsonLd />
      <PageViewTracker />
    </>
  )
}
