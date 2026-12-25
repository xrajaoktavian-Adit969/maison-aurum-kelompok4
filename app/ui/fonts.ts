import localFont from 'next/font/local';

// Font ikut terpasang lewat npm, jadi build tidak bergantung pada server Google Fonts
export const display = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2',
      weight: '300 700',
      style: 'normal',
    },
    {
      path: '../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2',
      weight: '300 700',
      style: 'italic',
    },
  ],
  variable: '--font-display',
  adjustFontFallback: 'Times New Roman',
});

export const sans = localFont({
  src: '../../node_modules/@fontsource-variable/jost/files/jost-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-sans',
});
