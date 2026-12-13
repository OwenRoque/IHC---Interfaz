// Tema del informe: el neutral de Astryx con la identidad del prototipo Wayfinder
// (neutros cálidos, un solo acento violeta, Inter).
import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

const font = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export const wayfinderTheme = defineTheme({
  name: 'wayfinder',
  extends: neutralTheme,
  tokens: {
    '--color-accent': ['#3E2A9E', '#9B8BEA'],
    '--color-text-accent': ['#3E2A9E', '#B3A6F0'],
    '--color-icon-accent': ['#3E2A9E', '#B3A6F0'],
    '--color-background-body': ['#F6F5F2', '#1C1B19'],
    '--color-background-muted': ['#EFEEEA', '#2A2927'],
    '--color-text-primary': ['#1C1B19', '#F6F5F2'],
    '--color-text-secondary': ['#57534E', '#A8A29E'],
    '--color-border': ['#E7E5E1', '#3A3835'],
    '--font-family-body': font,
    '--font-family-heading': font,
  },
});
