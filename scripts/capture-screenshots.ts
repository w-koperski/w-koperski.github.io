import { chromium } from 'playwright';
import { readdir, mkdir, readFile } from 'fs/promises';
import sharp from 'sharp';
import { existsSync } from 'fs';
import { join } from 'path';

interface ProjectData {
  title: string;
  demoUrl?: string;
  previewData?: {
    type: string;
    screenshots?: string[];
  };
}

const SCREENSHOT_DIR = join(process.cwd(), 'public', 'screenshots');
const PROJECTS_DIR = join(process.cwd(), 'src', 'content', 'projects');
const TIMEOUT = parseInt(process.env.SCREENSHOT_TIMEOUT || '30000', 10);
const VIEWPORTS = [
  { width: 1280, height: 720, suffix: '1280' },
  { width: 1920, height: 1080, suffix: '1920' },
];

async function ensureScreenshotDir(): Promise<void> {
  if (!existsSync(SCREENSHOT_DIR)) {
    await mkdir(SCREENSHOT_DIR, { recursive: true });
    console.log(`✓ Created screenshot directory: ${SCREENSHOT_DIR}`);
  }
}

async function loadProject(filename: string): Promise<{ slug: string; data: ProjectData } | null> {
  try {
    const slug = filename.replace('.json', '');
    const filePath = join(PROJECTS_DIR, filename);
    return { slug, data: JSON.parse(await readFile(filePath, 'utf8')) };
  } catch (error) {
    console.error(`✗ Failed to load project ${filename}:`, error);
    return null;
  }
}

async function captureScreenshots(slug: string, liveUrl: string): Promise<void> {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const page = await browser.newPage();

    for (const viewport of VIEWPORTS) {
      try {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(liveUrl, { waitUntil: 'networkidle', timeout: TIMEOUT });

        const filename = `${slug}-${viewport.suffix}.webp`;
        const filepath = join(SCREENSHOT_DIR, filename);
        await sharp(await page.screenshot()).webp({quality: 90}).toFile(filepath);
        console.log(`  ✓ Captured ${filename}`);
      } catch (error) {
        console.error(`  ✗ Failed to capture ${slug}-${viewport.suffix}.webp:`, error instanceof Error ? error.message : error);
        process.exitCode = 1;
      }
    }
  } finally {
    await browser.close();
  }
}

async function main(): Promise<void> {
  const projectArg = process.argv.find(arg => arg.startsWith('--project='))?.split('=')[1];

  await ensureScreenshotDir();

  try {
    const files = await readdir(PROJECTS_DIR);
    const jsonFiles = files.filter(f => f.endsWith('.json'));

    if (jsonFiles.length === 0) {
      console.log('No projects found.');
      process.exit(0);
    }

    const projectsWithUrls: Array<{ slug: string; liveUrl: string }> = [];

    for (const file of jsonFiles) {
      const project = await loadProject(file);
      if (!project) continue;

      const { slug, data } = project;
      if (data.demoUrl && data.previewData?.type === 'browser') {
        projectsWithUrls.push({ slug, liveUrl: data.demoUrl });
      }
    }

    if (projectsWithUrls.length === 0) {
      console.log('No browser projects with demoUrl found.');
      process.exit(0);
    }

    const targetProjects = projectArg
      ? projectsWithUrls.filter(p => p.slug === projectArg)
      : projectsWithUrls;

    if (projectArg && targetProjects.length === 0) {
      console.error(`Project "${projectArg}" not found or has no liveUrl.`);
      process.exit(1);
    }

    console.log(`Capturing screenshots for ${targetProjects.length} project(s)...\n`);

    for (const { slug, liveUrl } of targetProjects) {
      console.log(`📸 ${slug}`);
      await captureScreenshots(slug, liveUrl);
    }

    if (!process.exitCode) console.log('\n✓ Screenshot capture complete.');
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

main();
