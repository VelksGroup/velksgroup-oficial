export const themePreferenceKey = 'velks-lab-theme';
export const themeMediaQuery = '(prefers-color-scheme: dark)';

export function effectiveTheme(manual: string | null, systemDark: boolean) {
  return manual === 'light' || manual === 'dark' ? manual : systemDark ? 'dark' : 'light';
}

// Injected before styles by the Vite build. Its exact bytes are covered by the Preview CSP.
export const themeBootstrap = "try{const m=localStorage.getItem('" + themePreferenceKey
  + "');if(m==='dark'||m==='light')document.documentElement.dataset.velksTheme=m}catch{}"
  + "if(!document.documentElement.dataset.velksTheme)document.documentElement.dataset.velksTheme=matchMedia('"
  + themeMediaQuery + "').matches?'dark':'light';";
