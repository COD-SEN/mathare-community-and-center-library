export const THEME_STORAGE_KEY = 'mccl-theme'

export type ThemeName = 'green' | 'red'

export const THEME_COLORS: Record<ThemeName, string> = {
  green: '#122c21',
  red: '#350a15',
}

export function isThemeName(value: string | null | undefined): value is ThemeName {
  return value === 'green' || value === 'red'
}

/** Applies the stored palette to <html> before first paint, so the default green never flashes for red visitors. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}')==='red'?'red':'green';var d=document.documentElement;d.setAttribute('data-theme',t);var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute('content',t==='red'?'${THEME_COLORS.red}':'${THEME_COLORS.green}');}}catch(e){}})();`
