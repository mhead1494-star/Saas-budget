// Extensible theme registry. Adding a new palette is just a new entry here —
// no component changes required. Each theme provides a light and dark token
// set; all colors are consumed as CSS custom properties on :root.

export interface ThemeTokens {
  bg: string
  bgAlt: string
  surface: string
  surfaceHover: string
  border: string
  text: string
  textMuted: string
  primary: string
  primaryHover: string
  primaryForeground: string
  accent: string
  success: string
  danger: string
  warning: string
  info: string
  chart1: string
  chart2: string
  chart3: string
  chart4: string
  chart5: string
  chart6: string
}

export interface ThemeDefinition {
  id: string
  label: string
  swatch: string // representative color for the theme picker UI
  light: ThemeTokens
  dark: ThemeTokens
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'forest',
    label: 'Forest',
    swatch: '#2f6b4f',
    light: {
      bg: '#f4f8f5',
      bgAlt: '#eaf1ec',
      surface: '#ffffff',
      surfaceHover: '#eef5f0',
      border: '#dbe6de',
      text: '#16241b',
      textMuted: '#5c6f62',
      primary: '#2f6b4f',
      primaryHover: '#255a41',
      primaryForeground: '#ffffff',
      accent: '#d8f0e0',
      success: '#2f8f5b',
      danger: '#c4483b',
      warning: '#c98a2c',
      info: '#3378b0',
      chart1: '#2f6b4f',
      chart2: '#5aa07d',
      chart3: '#a8c98f',
      chart4: '#c98a2c',
      chart5: '#3378b0',
      chart6: '#8a6fb0',
    },
    dark: {
      bg: '#101813',
      bgAlt: '#0c120e',
      surface: '#17211a',
      surfaceHover: '#1f2c23',
      border: '#26352b',
      text: '#e8f1ea',
      textMuted: '#94a89c',
      primary: '#4fae80',
      primaryHover: '#63c093',
      primaryForeground: '#0c1710',
      accent: '#1e3327',
      success: '#4fae80',
      danger: '#e06a5c',
      warning: '#e0a94f',
      info: '#5b9bd6',
      chart1: '#4fae80',
      chart2: '#7cc7a2',
      chart3: '#a8c98f',
      chart4: '#e0a94f',
      chart5: '#5b9bd6',
      chart6: '#a98fd6',
    },
  },
  {
    id: 'beige',
    label: 'Beige',
    swatch: '#a8794f',
    light: {
      bg: '#faf6ef',
      bgAlt: '#f2ead9',
      surface: '#ffffff',
      surfaceHover: '#f7f0e4',
      border: '#e7dcc6',
      text: '#2c2318',
      textMuted: '#786954',
      primary: '#a8794f',
      primaryHover: '#8f6440',
      primaryForeground: '#ffffff',
      accent: '#f0e2c9',
      success: '#4c8a5e',
      danger: '#c1503f',
      warning: '#c48a2e',
      info: '#3a7a9c',
      chart1: '#a8794f',
      chart2: '#c9a06a',
      chart3: '#e0c99a',
      chart4: '#4c8a5e',
      chart5: '#3a7a9c',
      chart6: '#8a5f7a',
    },
    dark: {
      bg: '#1c1610',
      bgAlt: '#15110c',
      surface: '#241d15',
      surfaceHover: '#2c2419',
      border: '#38301f',
      text: '#f2e9d8',
      textMuted: '#a8977d',
      primary: '#cc9c66',
      primaryHover: '#d9ad7c',
      primaryForeground: '#1c1610',
      accent: '#3a2f1f',
      success: '#6fae82',
      danger: '#e0806e',
      warning: '#e0ac5c',
      info: '#6ba8cc',
      chart1: '#cc9c66',
      chart2: '#e0c99a',
      chart3: '#a8794f',
      chart4: '#6fae82',
      chart5: '#6ba8cc',
      chart6: '#b088a8',
    },
  },
  {
    id: 'midnight',
    label: 'Midnight',
    swatch: '#4a5fd6',
    light: {
      bg: '#f3f5fb',
      bgAlt: '#e9ecf8',
      surface: '#ffffff',
      surfaceHover: '#eef0fa',
      border: '#dde1f2',
      text: '#161a2e',
      textMuted: '#5c6284',
      primary: '#4a5fd6',
      primaryHover: '#3c4fc0',
      primaryForeground: '#ffffff',
      accent: '#e1e5fa',
      success: '#2f9166',
      danger: '#c4483b',
      warning: '#c98a2c',
      info: '#3378b0',
      chart1: '#4a5fd6',
      chart2: '#7b8bea',
      chart3: '#a8b3f0',
      chart4: '#c98a2c',
      chart5: '#2f9166',
      chart6: '#a25fb0',
    },
    dark: {
      bg: '#0d0f1c',
      bgAlt: '#0a0c16',
      surface: '#151830',
      surfaceHover: '#1c2040',
      border: '#262b4a',
      text: '#e6e8f8',
      textMuted: '#8d92bd',
      primary: '#6f80f0',
      primaryHover: '#8695f5',
      primaryForeground: '#0d0f1c',
      accent: '#232a52',
      success: '#4fc088',
      danger: '#e06a5c',
      warning: '#e0a94f',
      info: '#5b9bd6',
      chart1: '#6f80f0',
      chart2: '#9aa6f5',
      chart3: '#c3caf8',
      chart4: '#e0a94f',
      chart5: '#4fc088',
      chart6: '#c07fda',
    },
  },
  {
    id: 'rose',
    label: 'Rose',
    swatch: '#b8547a',
    light: {
      bg: '#fbf5f7',
      bgAlt: '#f5e9ee',
      surface: '#ffffff',
      surfaceHover: '#f9eef2',
      border: '#ecd8e0',
      text: '#2c1720',
      textMuted: '#7a5866',
      primary: '#b8547a',
      primaryHover: '#9e4468',
      primaryForeground: '#ffffff',
      accent: '#f5dce6',
      success: '#3f8f5f',
      danger: '#c4483b',
      warning: '#c98a2c',
      info: '#3378b0',
      chart1: '#b8547a',
      chart2: '#d488a3',
      chart3: '#eab8cb',
      chart4: '#c98a2c',
      chart5: '#3378b0',
      chart6: '#6f5fb0',
    },
    dark: {
      bg: '#1c1216',
      bgAlt: '#160e11',
      surface: '#241820',
      surfaceHover: '#2c1e27',
      border: '#3a2530',
      text: '#f5e5ec',
      textMuted: '#b08b9a',
      primary: '#e0729c',
      primaryHover: '#e88bae',
      primaryForeground: '#1c1216',
      accent: '#3a2130',
      success: '#4fae80',
      danger: '#e06a5c',
      warning: '#e0a94f',
      info: '#5b9bd6',
      chart1: '#e0729c',
      chart2: '#eaa0c0',
      chart3: '#f0c3d8',
      chart4: '#e0a94f',
      chart5: '#5b9bd6',
      chart6: '#a98fd6',
    },
  },
  {
    id: 'slate',
    label: 'Slate',
    swatch: '#4f6b7d',
    light: {
      bg: '#f4f7f8',
      bgAlt: '#e9eef0',
      surface: '#ffffff',
      surfaceHover: '#eef2f4',
      border: '#dbe3e6',
      text: '#182126',
      textMuted: '#5c6c74',
      primary: '#4f6b7d',
      primaryHover: '#405967',
      primaryForeground: '#ffffff',
      accent: '#dfe9ec',
      success: '#2f8f5b',
      danger: '#c4483b',
      warning: '#c98a2c',
      info: '#3378b0',
      chart1: '#4f6b7d',
      chart2: '#7fa0b0',
      chart3: '#b5cdd6',
      chart4: '#c98a2c',
      chart5: '#3378b0',
      chart6: '#8a6fb0',
    },
    dark: {
      bg: '#10161a',
      bgAlt: '#0c1114',
      surface: '#171f24',
      surfaceHover: '#1f292f',
      border: '#26343b',
      text: '#e8f0f2',
      textMuted: '#8fa3ac',
      primary: '#7fa5bd',
      primaryHover: '#93b5ca',
      primaryForeground: '#0c1418',
      accent: '#243138',
      success: '#4fae80',
      danger: '#e06a5c',
      warning: '#e0a94f',
      info: '#5b9bd6',
      chart1: '#7fa5bd',
      chart2: '#a3c3d6',
      chart3: '#c9dce6',
      chart4: '#e0a94f',
      chart5: '#5b9bd6',
      chart6: '#a98fd6',
    },
  },
  {
    id: 'sunset',
    label: 'Sunset',
    swatch: '#d1691f',
    light: {
      bg: '#fdf7f0',
      bgAlt: '#f7ebd9',
      surface: '#ffffff',
      surfaceHover: '#faf0e2',
      border: '#f0ddbf',
      text: '#2c1d0f',
      textMuted: '#7d6449',
      primary: '#d1691f',
      primaryHover: '#b25818',
      primaryForeground: '#ffffff',
      accent: '#f7e0bd',
      success: '#4c8a5e',
      danger: '#c1503f',
      warning: '#c98a2c',
      info: '#3a7a9c',
      chart1: '#d1691f',
      chart2: '#e0935a',
      chart3: '#eec092',
      chart4: '#4c8a5e',
      chart5: '#3a7a9c',
      chart6: '#8a5f7a',
    },
    dark: {
      bg: '#1c140c',
      bgAlt: '#160f09',
      surface: '#241a10',
      surfaceHover: '#2c2015',
      border: '#382a1a',
      text: '#f2e4d4',
      textMuted: '#b0947a',
      primary: '#e0954f',
      primaryHover: '#e8a868',
      primaryForeground: '#1c140c',
      accent: '#3a2a18',
      success: '#6fae82',
      danger: '#e0806e',
      warning: '#e0ac5c',
      info: '#6ba8cc',
      chart1: '#e0954f',
      chart2: '#eab884',
      chart3: '#f0d4ae',
      chart4: '#6fae82',
      chart5: '#6ba8cc',
      chart6: '#b088a8',
    },
  },
]

export const DEFAULT_THEME_ID = 'forest'

export function getTheme(id: string): ThemeDefinition {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]
}

export function applyTheme(themeId: string, mode: 'light' | 'dark') {
  const theme = getTheme(themeId)
  const tokens = mode === 'dark' ? theme.dark : theme.light
  const root = document.documentElement
  Object.entries(tokens).forEach(([key, value]) => {
    root.style.setProperty(`--color-${camelToKebab(key)}`, value)
  })
  root.dataset.theme = themeId
  root.dataset.mode = mode
  root.classList.toggle('dark', mode === 'dark')
}

function camelToKebab(s: string) {
  return s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
}
