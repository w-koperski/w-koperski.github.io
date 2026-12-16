import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const pages = ['', 'about/', 'skills/', 'contact/', 'blog/', 'projects/'];
const read = path => readFileSync(`dist/${path}index.html`, 'utf8');
const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
assert.doesNotMatch(sitemap, /\/blog\/project-desk\//);
let articleCount = 0;
for (const prefix of ['', 'en/']) {
  const index = read(`${prefix}blog/`);
  const indexLinks = [...index.matchAll(/<a href="(\/(?:en\/)?blog\/[^/"]+\/)" hreflang=/g)].map(match => match[1]);
  const routes = pages.map(page => prefix + page);
  const files=read(`${prefix}projects/`);
  for (const folder of readdirSync(`dist/${prefix}projects`, {withFileTypes:true})) {
    if (!folder.isDirectory()) continue;
    const path=`${prefix}projects/${folder.name}/`;
    assert.ok(existsSync(`src/content/projects/${folder.name}.md`), `Unexpected project: ${path}`);
    assert.ok(files.includes(`href="/${path}"`) && read(prefix).includes(`href="/${path}"`),path);
    routes.push(path);
  }
  assert.ok(routes.includes(`${prefix}projects/sp23-redesign/`));
  assert.ok(routes.includes(`${prefix}projects/rks-mat/`));
  const pairedPosts = ['a-five-node-coolify-cluster','cheap-agency-grade-web-dev','redesigning-koperski-os','rks-mat-bykowina','what-my-ai-gateway-saw'];
  for(const slug of pairedPosts) {
    const path=`${prefix}blog/${slug}/`;
    assert.ok(files.includes(`href="/${path}"`) && read(prefix).includes(`href="/${path}"`),path);
    const alternate=prefix ? `/blog/${slug}/` : `/en/blog/${slug}/`;
    assert.ok(read(path).includes(`href="${alternate}"`), `Missing translation link: ${path}`);
  }
  for (const folder of readdirSync(`dist/${prefix}blog`, {withFileTypes:true})) {
    if (!folder.isDirectory()) continue;
    const path = `${prefix}blog/${folder.name}/`;
    assert.ok(index.includes(`href="/${path}"`), `Missing blog entry: ${path}`);
    const related = read(path).match(/<nav class="related"[^>]*>(.*?)<\/nav>/s)?.[1] ?? '';
    assert.deepEqual([...related.matchAll(/href="([^"]+)"/g)].map(match => match[1]),
      indexLinks.filter(link => link !== `/${path}`).slice(0, 3), `Wrong related posts: ${path}`);
    assert.ok(read(path).includes('property="og:type" content="article"'), `Missing article metadata: ${path}`);
    routes.push(path);
    articleCount++;
  }
  for (const path of routes) {
    const html = read(path);
    assert.doesNotMatch(html, /\/blog\/project-desk\//i, path);
    assert.ok(sitemap.includes(`<loc>https://koperski.is-a.dev/${path}</loc>`), `Missing sitemap entry: ${path}`);
    assert.equal(html.match(/<main\b/g)?.length, 1, path);
    assert.ok(html.includes(`rel="canonical" href="https://koperski.is-a.dev/${path}"`), path);
    for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"?#]*)/g)) {
      assert.ok(existsSync(`dist${link}`), `Broken link on ${path}: ${link}`);
    }
  }
  assert.ok(!existsSync(`dist/${prefix}blog/project-desk`), 'Retired post published');
}
assert.ok(articleCount > 0, 'No published articles');
for (const file of ['404.html', 'robots.txt', 'sitemap-index.xml']) assert.ok(existsSync(`dist/${file}`), file);
console.log(`Checked ${pages.length * 2} localized pages, ${articleCount} ${articleCount===1?'post':'posts'} and Pages artifacts.`);
