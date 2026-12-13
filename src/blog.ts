import { getCollection } from 'astro:content';

export async function publishedPosts() {
  const entries = await getCollection('blog', ({data}) => !data.draft);
  return entries.map(entry => {
    const [lang, file, ...extra] = entry.id.split('/');
    if ((lang !== 'en' && lang !== 'pl') || extra.length || !/^[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(file)) {
      throw new Error(`Use src/content/blog/{pl,en}/my-post.md: ${entry.id}`);
    }
    const slug = file.slice(0, -3);
    const path = `${lang === 'en' ? 'en/' : ''}blog/${slug}`;
    return {entry, slug, lang, path};
  }).sort((a,b) => b.entry.data.date.getTime() - a.entry.data.date.getTime() || a.slug.localeCompare(b.slug));
}

export function postDate(date: Date, lang: string) {
  return date.toLocaleDateString(lang === 'pl' ? 'pl-PL' : 'en-GB', {dateStyle:'long', timeZone:'UTC'});
}
