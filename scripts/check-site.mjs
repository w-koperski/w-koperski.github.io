import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const dir = 'src/content/projects';
const pages = ['', 'projects/', 'about/', 'skills/', 'contact/'];
const featured = [];
for (const file of readdirSync(dir).filter(name => name.endsWith('.json'))) {
  const project = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8'));
  const slug = file.slice(0, -5);
  pages.push(`projects/${slug}/`);
  if (project.featured) featured.push(slug);
  if (project.demoUrl) {
    const url = new URL(project.demoUrl);
    assert.equal(url.protocol, 'https:', file);
    assert.notEqual(url.hostname, new URL(project.githubUrl).hostname, `Repo used as demo: ${file}`);
  }
  for (const path of project.previewData?.screenshots ?? []) {
    assert.ok(existsSync(`dist${path}`), `Missing screenshot: ${path}`);
  }
}
assert.ok(featured.includes('price-watcher'), 'The illustrated project must be featured');
assert.equal(featured.length, 3, 'Select one illustrated project and two supporting projects');
for (const prefix of ['', 'en/']) {
  for (const page of pages) {
    const path = `${prefix}${page}`;
    const html = readFileSync(`dist/${path}index.html`, 'utf8');
    assert.equal(html.match(/<main\b/g)?.length, 1, path);
    assert.ok(html.includes(`rel="canonical" href="https://koperski.is-a.dev/${path}"`), path);
    for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"?#]*)/g)) {
      assert.ok(existsSync(`dist${link}`), `Broken link on ${path}: ${link}`);
    }
  }
}
for (const file of ['404.html', 'robots.txt', 'sitemap-index.xml']) assert.ok(existsSync(`dist/${file}`), file);
console.log(`Checked ${pages.length * 2} localized pages and Pages artifacts.`);
