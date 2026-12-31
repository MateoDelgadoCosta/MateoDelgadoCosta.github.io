import { defineConfig, type Plugin } from 'vite';
import { profile } from './src/data/profile';
import { projects } from './src/data/projects';
import { pageDescription, pageTitle, siteUrl } from './src/data/seo';
import { technologies } from './src/data/technologies';

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const { github, linkedin } = profile.links;
const link = (href: string, text: string) => `<a href="${escape(href)}">${escape(text)}</a>`;

/** El mismo contenido del portfolio en HTML simple, para quien no ejecuta JavaScript. El mail no va. */
const staticContent = `
      <h1>${escape(profile.fullName)}</h1>
      <p>${profile.age} years old. ${escape(profile.career.en)}. ${escape(profile.status.en)}.</p>
      <h2>Projects</h2>
      ${projects.map((p) => `<article><h3>${escape(p.name)}</h3><p>${escape(p.description.en)}</p><p>${escape(p.tech.join(', '))}</p><p>${
        [p.web && link(p.web, `${p.name} website`), p.repo && link(p.repo, `${p.name} repository`),
          ...(p.videos ?? []).map((href, i) => link(href, `${p.name} video ${i + 1}`))].filter(Boolean).join(' · ')}</p></article>`).join('\n      ')}
      <h2>Technologies</h2>
      <ul>${technologies.map((t) => `<li><strong>${escape(t.name.en)}:</strong> ${escape(t.items.join(', '))}</li>`).join('')}</ul>
      <h2>Contact</h2>
      <p>${link(github, 'GitHub')} · ${link(linkedin, 'LinkedIn')}</p>`;

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: siteUrl,
  mainEntity: {
    '@type': 'Person',
    name: profile.fullName,
    url: siteUrl,
    jobTitle: 'Software Developer',
    description: pageDescription.en,
    sameAs: [github, linkedin],
    knowsAbout: technologies.flatMap((t) => t.items),
  },
};

const meta = (key: 'name' | 'property', name: string, content: string) =>
  `<meta ${key}="${name}" content="${escape(content)}" />`;
const head = [
  meta('name', 'description', pageDescription.en),
  meta('name', 'google-site-verification', 'tD7gkWv6FmdsrRirpRmqKyTh6hFeJ3v8YtaE2zKIio0'),
  `<link rel="canonical" href="${siteUrl}" />`,
  meta('property', 'og:type', 'profile'),
  meta('property', 'og:url', siteUrl),
  meta('property', 'og:site_name', profile.fullName),
  meta('property', 'og:title', pageTitle.en),
  meta('property', 'og:description', pageDescription.en),
  meta('property', 'og:image', `${siteUrl}og.png`),
  meta('property', 'og:image:width', '1200'),
  meta('property', 'og:image:height', '630'),
  meta('property', 'og:image:alt', `${profile.fullName}'s portfolio: a haunted Windows XP-style desktop`),
  meta('name', 'twitter:card', 'summary_large_image'),
  `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll('<', '\\u003c')}</script>`,
].join('\n    ');

function seo(): Plugin {
  return {
    name: 'seo',
    transformIndexHtml: (html) => html
      .replace('<!--title-->', () => escape(pageTitle.en))
      .replace('<!--seo-->', () => head)
      .replace('<!--content-->', () => staticContent),
  };
}

/** El CSS pesa poco: dentro del HTML evita una descarga que frena el primer dibujo. */
function inlineCss(): Plugin {
  return {
    name: 'inline-css',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html, { bundle }) => html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/g, (tag, file: string) => {
        const asset = bundle?.[file];
        return asset?.type === 'asset' ? `<style>${String(asset.source)}</style>` : tag;
      }),
    },
  };
}

export default defineConfig({
  plugins: [seo(), inlineCss()],
  // Three.js pesa más de 500 kB, pero se descarga solo al abrir el cubo o las tuberías.
  build: { chunkSizeWarningLimit: 700 },
});
