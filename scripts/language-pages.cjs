const fs = require('node:fs');
const ts = require('typescript');
const dir = 'dist/resume/browser';
const origin = 'https://www.mihaivarga.com';
const html = fs.readFileSync(dir + '/index.html', 'utf8');
const data = {};
const source = fs.readFileSync('src/app/translations.ts', 'utf8');
new Function('exports', ts.transpile(source, { module: ts.ModuleKind.CommonJS }))(data);
const languages = Object.keys(data.translations);
const alternates = languages.map(code =>
  `<link rel="alternate" hreflang="${code}" href="${origin}/${code}">`
).join('\n');

for (const code of languages) {
  const url = origin + '/' + code;
  const title = 'Mihai Simion Varga | Lead Full Stack Developer';
  const description = data.translations[code].body?.split('. ')[0] + '.';
  const profile = {
    '@context': 'https://schema.org', '@type': 'ProfilePage', inLanguage: code, url,
    mainEntity: {
      '@type': 'Person', name: 'Mihai Simion Varga', jobTitle: 'Lead Full Stack Developer',
      image: origin + '/assets/portrait.webp',
      sameAs: ['https://linkedin.com/in/mihaivarga', 'https://github.com/mihaivarga']
    }
  };
  const page = html.replace('lang="en"', 'lang="' + code + '"')
    .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
    .replaceAll('Mihai Simion Varga - Senior Full Stack Developer',
      code === 'en' ? 'Mihai Simion Varga - Senior Full Stack Developer' : description)
    .replace('</head>', `
      <link rel="canonical" href="${url}">
      <link rel="alternate" hreflang="x-default" href="${origin}/">
      ${alternates}
      <meta property="og:url" content="${url}">
      <meta property="og:title" content="${title}">
      <meta property="og:type" content="profile">
      <meta property="og:image" content="${origin}/assets/share.jpg">
      <meta name="twitter:card" content="summary_large_image">
      <meta name="twitter:image" content="${origin}/assets/share.jpg">
      <script type="application/ld+json">${JSON.stringify(profile)}</script>
    </head>`);
  fs.writeFileSync(dir + '/' + code + '.html', page);
  if (code === 'en') fs.writeFileSync(dir + '/index.html', page);
}
