import { execFileSync, spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const webDist = join(root, 'apps', 'web', 'dist');
const imagesDir = join(root, 'docs', 'images');
mkdirSync(imagesDir, { recursive: true });

const STUB_API_PORT = 4319;
const WEB_PORT = 4318;
const REAL_API_PORT = 4321;
const CHROME_PATH =
  process.env.PUPPETEER_EXECUTABLE_PATH ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const locations = {
  items: [
    {
      id: '41.8781:-87.6298:US:Illinois:Chicago',
      name: 'Chicago',
      state: 'Illinois',
      country: 'US',
      lat: 41.8781,
      lon: -87.6298,
      label: 'Chicago, Illinois, US',
    },
    {
      id: '40.1106:-88.2073:US:Illinois:Champaign',
      name: 'Champaign',
      state: 'Illinois',
      country: 'US',
      lat: 40.1106,
      lon: -88.2073,
      label: 'Champaign, Illinois, US',
    },
  ],
};

const weather = {
  location: { name: 'Chicago', state: 'Illinois', country: 'US', lat: 41.8781, lon: -87.6298 },
  units: 'imperial',
  current: {
    temperature: 80,
    feelsLike: 82,
    condition: 'Clear',
    description: 'clear sky',
    icon: 'clear-day',
    humidity: 55,
    windSpeed: 8,
    observedAt: '2026-06-08T17:00:00.000Z',
  },
  forecast: [
    {
      date: '2026-06-08',
      weekday: 'Today',
      minTemp: 69,
      maxTemp: 81,
      condition: 'Clouds',
      description: 'scattered clouds',
      icon: 'cloudy',
    },
    {
      date: '2026-06-09',
      weekday: 'Tuesday',
      minTemp: 67,
      maxTemp: 83,
      condition: 'Clear',
      description: 'clear sky',
      icon: 'clear-day',
    },
    {
      date: '2026-06-10',
      weekday: 'Wednesday',
      minTemp: 65,
      maxTemp: 79,
      condition: 'Rain',
      description: 'light rain',
      icon: 'rain',
    },
    {
      date: '2026-06-11',
      weekday: 'Thursday',
      minTemp: 64,
      maxTemp: 78,
      condition: 'Clouds',
      description: 'broken clouds',
      icon: 'cloudy',
    },
    {
      date: '2026-06-12',
      weekday: 'Friday',
      minTemp: 70,
      maxTemp: 85,
      condition: 'Thunderstorm',
      description: 'thunderstorm',
      icon: 'thunderstorm',
    },
  ],
  updatedAt: '2026-06-08T17:05:00.000Z',
};

const THREE_HOURS_MS = 3 * 60 * 60 * 1000;
const baseTime = Date.parse('2026-06-08T15:00:00.000Z');
const hourlyItems = Array.from({ length: 16 }, (_unused, index) => ({
  time: new Date(baseTime + index * THREE_HOURS_MS).toISOString(),
  temperature: 78 - (index % 6),
  feelsLike: 80 - (index % 6),
  condition: 'Clouds',
  description: 'scattered clouds',
  icon: index % 3 === 0 ? 'clear-day' : 'cloudy',
  humidity: 55,
  windSpeed: 7,
  precipitationChance: (index % 5) / 10,
}));

function sendJson(response, payload) {
  response.writeHead(200, {
    'content-type': 'application/json',
    'access-control-allow-origin': '*',
  });
  response.end(JSON.stringify(payload));
}

function startStubApi() {
  const server = createServer((request, response) => {
    const url = new URL(request.url, `http://localhost:${STUB_API_PORT}`);
    if (url.pathname === '/api/locations') {
      sendJson(response, locations);
      return;
    }
    if (url.pathname === '/api/weather') {
      sendJson(response, weather);
      return;
    }
    if (url.pathname === '/api/forecast/hourly') {
      const limit = Number(url.searchParams.get('limit') ?? '8');
      const start = Number(url.searchParams.get('cursor') ?? '0');
      const end = start + limit;
      sendJson(response, {
        items: hourlyItems.slice(start, end),
        nextCursor: end < hourlyItems.length ? String(end) : null,
        hasMore: end < hourlyItems.length,
        timezoneOffset: -18000,
      });
      return;
    }
    response.writeHead(404).end();
  });
  return new Promise((resolve) => {
    server.listen(STUB_API_PORT, () => resolve(server));
  });
}

const CONTENT_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

function startStaticServer() {
  const server = createServer((request, response) => {
    const url = new URL(request.url, `http://localhost:${WEB_PORT}`);
    const candidate = join(webDist, url.pathname);
    const filePath =
      existsSync(candidate) && statSync(candidate).isFile()
        ? candidate
        : join(webDist, 'index.html');
    response.writeHead(200, { 'content-type': CONTENT_TYPES[extname(filePath)] ?? 'text/plain' });
    createReadStream(filePath).pipe(response);
  });
  return new Promise((resolve) => {
    server.listen(WEB_PORT, () => resolve(server));
  });
}

async function waitForHttp(url, attempts = 60) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch (error) {
      void error;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function captureDashboard(browser) {
  console.log('Building web app against the fixture API...');
  execFileSync('npm', ['run', 'build', '--workspace', 'apps/web'], {
    cwd: root,
    stdio: 'ignore',
    env: { ...process.env, VITE_API_BASE_URL: `http://localhost:${STUB_API_PORT}` },
  });
  const stub = await startStubApi();
  const web = await startStaticServer();
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1320, deviceScaleFactor: 2 });
  await page.goto(`http://localhost:${WEB_PORT}`, { waitUntil: 'networkidle0' });
  const input = await page.waitForSelector('input[aria-label="Search by city"]');
  await input.type('Chicago', { delay: 24 });
  await page.waitForSelector('[role="option"]');
  await page.click('[role="option"]');
  await page.waitForFunction(() => document.body.innerText.includes('80°'));
  await new Promise((resolve) => setTimeout(resolve, 800));
  const card = await page.waitForSelector('[data-testid="weatherhub-card"]');
  await card.screenshot({ path: join(imagesDir, 'dashboard.png') });
  await page.close();
  web.close();
  stub.close();
  console.log('Captured docs/images/dashboard.png');
}

async function captureSwagger(browser) {
  console.log('Building and starting the BFF for the Swagger capture...');
  execFileSync('npm', ['run', 'build', '--workspace', 'apps/api'], { cwd: root, stdio: 'ignore' });
  const api = spawn('node', ['apps/api/dist/index.js'], {
    cwd: root,
    env: {
      ...process.env,
      OPENWEATHER_API_KEY: 'documentation-placeholder',
      PORT: String(REAL_API_PORT),
      LOG_LEVEL: 'error',
    },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  try {
    await waitForHttp(`http://localhost:${REAL_API_PORT}/api/health`);
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 1040, deviceScaleFactor: 2 });
    await page.goto(`http://localhost:${REAL_API_PORT}/docs`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('.swagger-ui .opblock');
    await new Promise((resolve) => setTimeout(resolve, 700));
    await page.screenshot({ path: join(imagesDir, 'swagger.png') });
    await page.close();
    console.log('Captured docs/images/swagger.png');
  } finally {
    api.kill('SIGTERM');
  }
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--hide-scrollbars'],
  });
  try {
    await captureDashboard(browser);
    await captureSwagger(browser);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
