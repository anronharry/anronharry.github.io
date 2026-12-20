// Run after npm run build with node --test test/site.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../public');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('shared layout loads the site stylesheet without the music player', () => {
  const pages = fs.readdirSync(root, { recursive: true }).filter(f => f.endsWith('.html'));
  assert.ok(pages.includes('index.html'));
  assert.ok(read('css/ron.css').length);
  for (const file of pages) {
    const html = read(file);
    assert.match(html, /href="\/css\/ron\.css\?v=[a-f0-9]+"/, file);
    assert.doesNotMatch(html, /id="aplayer"|tool-aplayer|src="[^"]*aplayer[^"]*\.js"|\.mp3\b/i, file);
    assert.equal((html.match(/<footer class="footer"/g) || []).length, 1, file);
  }
});

test('all section links resolve to generated pages', () => {
  const home = read('index.html');
  for (const section of ['archives', 'categories', 'tags', 'link', 'about', 'notes', 'tools', 'bookmarks']) {
    assert.ok(home.includes('href="/' + section + '/"'), section);
    const page = read(section + '/index.html');
    assert.match(page, /class="section-label"/, section);
    for (const [, href] of page.matchAll(/href="(\/[^"?#]*)"/g)) {
      if (href.startsWith('//')) continue;
      const dest = decodeURIComponent(href) + (href.endsWith('/') ? 'index.html' : '');
      assert.ok(fs.existsSync(path.join(root, dest)), section + ' → ' + dest);
    }
  }
});

test('single-page lists omit the pager, multi-page lists keep a next link', () => {
  for (const dir of ['', 'categories/', 'tags/', 'link/']) {
    const html = read(dir + 'index.html');
    if (fs.existsSync(path.join(root, dir, 'page/2/index.html'))) {
      assert.match(html, /href="[^"]*\/page\/2\/"/, dir);
    } else {
      assert.doesNotMatch(html, /class="(?:home-)?paginator\b/, dir);
    }
  }
});

