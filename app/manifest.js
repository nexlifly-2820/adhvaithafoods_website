// /manifest.webmanifest — name and icons used when someone adds the website to their phone's home screen.
// display "browser": it opens as the normal website (the Android app on Google Play is the app).
export default function manifest() {
  return {
    name: 'Ambhujakshi by Adhvaitha Foods',
    short_name: 'Ambhujakshi',
    description: 'Andhra pickles, karam podis, snacks and sweets by Adhvaitha Foods, Deshmukhi, Telangana.',
    start_url: '/',
    display: 'browser',
    background_color: '#FFF8EC',
    theme_color: '#7A1426',
    icons: [
      { src: '/images/brand/app-icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/images/brand/app-icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
