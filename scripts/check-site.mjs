import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const dir = 'src/content/projects';
const pages = ['', 'projects/', 'about/', 'skills/', 'contact/', 'blog/'];
const featured = [];
const projects = [];
for (const file of readdirSync(dir).filter(name => name.endsWith('.json'))) {
  const project = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8'));
  const slug = file.slice(0, -5);
  pages.push(`projects/${slug}/`, `projects/${slug}/paper/`);
  projects.push({ slug, ...project });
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
const read = path => readFileSync(`dist/${path}index.html`, 'utf8');
let articleCount = 0;
for (const prefix of ['', 'en/']) {
  const home = read(prefix);
  const index = read(`${prefix}blog/`);
  for (const folder of readdirSync(`dist/${prefix}blog`, {withFileTypes:true})) {
    if (!folder.isDirectory()) continue;
    const path = `${prefix}blog/${folder.name}/`;
    const article = read(path);
    assert.ok(index.includes(`href="/${path}"`), `Missing blog entry: ${path}`);
    assert.ok(article.includes('property="og:type" content="article"'), `Missing article metadata: ${path}`);
    assert.ok(article.includes(`rel="canonical" href="https://koperski.is-a.dev/${path}"`), path);
    articleCount++;
  }
  for (const slug of featured) assert.ok(home.includes(`href="/${prefix}projects/${slug}/"`), `Featured ${slug} missing on ${prefix || 'pl'} home`);
}
for (const project of projects) {
  const paper = JSON.parse(readFileSync(`src/content/papers/${project.slug}.json`, 'utf8'));
  const peers = projects.filter(other => other.category === project.category && other.slug !== project.slug).map(other => other.slug);
  for (const prefix of ['', 'en/']) {
    const path = `${prefix}projects/${project.slug}/`;
    const html = read(path);
    const paperPath = `${path}paper/`;
    const article = read(paperPath);
    assert.ok(html.includes(`href="/${paperPath}"`), `Missing paper link on ${path}`);
    assert.ok(article.includes(`href="/${path}"`), `Missing return link on ${paperPath}`);
    assert.equal(article.match(/<section\b/g)?.length, 4, `Incomplete paper: ${paperPath}`);
    for (const file of paper.files) {
      const source = `${project.githubUrl}/blob/${paper.revision}/${file}`;
      assert.ok(article.includes(`href="${source}"`), `Missing citation on ${paperPath}: ${file}`);
    }
    if (peers.length) {
      assert.ok(peers.some(peer => html.includes(`href="/${prefix}projects/${peer}/"`)), `No related ${project.category} project on ${path}`);
    }
    assert.ok(html.includes(`href="${project.githubUrl}"`), `Source link missing on ${path}`);
    if (project.demoUrl) assert.ok(html.includes(`href="${project.demoUrl}"`), `Demo link missing on ${path}`);
  }
}
for (const file of ['404.html', 'robots.txt', 'sitemap-index.xml']) assert.ok(existsSync(`dist/${file}`), file);
console.log(`Checked ${pages.length * 2} localized pages, ${articleCount} posts and Pages artifacts.`);
