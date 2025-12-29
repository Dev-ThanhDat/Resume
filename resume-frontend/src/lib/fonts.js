import localFont from 'next/font/local';

export const fonts = [
  { label: 'Inter', value: 'inter', className: inter.className },
  { label: 'Roboto', value: 'roboto', className: roboto.className },
  { label: 'Montserrat', value: 'montserrat', className: montserrat.className },
  { label: 'Open Sans', value: 'opensans', className: opensans.className },
  { label: 'Arial', value: 'arial', className: arial.className },
];

export const inter = localFont({
  variable: '--font-inter',
  display: 'swap',
  src: [
    { path: '../app/fonts/inter/inter.ttf', style: 'normal' },
    { path: '../app/fonts/inter/inter-italic.ttf', style: 'italic' },
  ],
});

export const pacifico = localFont({
  variable: '--font-pacifico',
  display: 'swap',
  src: [{ path: '../app/fonts/pacifico/pacifico-regular.ttf', style: 'normal' }],
});

export const roboto = localFont({
  variable: '--font-roboto',
  display: 'swap',
  src: [
    { path: '../app/fonts/roboto/roboto.ttf', style: 'normal' },
    { path: '../app/fonts/roboto/roboto-italic.ttf', style: 'italic' },
  ],
});

export const montserrat = localFont({
  variable: '--font-montserrat',
  display: 'swap',
  src: [
    { path: '../app/fonts/montserrat/montserrat.ttf', style: 'normal' },
    { path: '../app/fonts/montserrat/montserrat-italic.ttf', style: 'italic' },
  ],
});

export const opensans = localFont({
  variable: '--font-opensans',
  display: 'swap',
  src: [
    { path: '../app/fonts/open-sans/opensans.ttf', style: 'normal' },
    { path: '../app/fonts/open-sans/opensans-italic.ttf', style: 'italic' },
  ],
});

export const arial = localFont({
  variable: '--font-arial',
  display: 'swap',
  src: [
    { path: '../app/fonts/arial/arial.ttf', weight: '400', style: 'normal' },
    { path: '../app/fonts/arial/arial-italic.ttf', weight: '400', style: 'italic' },
    { path: '../app/fonts/arial/arial-bold.ttf', weight: '700', style: 'normal' },
    { path: '../app/fonts/arial/arial-bold-italic.ttf', weight: '700', style: 'italic' },
  ],
});
