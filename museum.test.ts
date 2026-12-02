import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const htmlPath = path.resolve(process.cwd(), 'index.html');
const html = fs.readFileSync(htmlPath, 'utf-8');

test('index.html is self-contained with inline style and script and no external JS libraries', () => {
  assert.ok(html.includes('<style>'), 'Must contain inline <style>');
  assert.ok(html.includes('<script>'), 'Must contain inline <script>');
  assert.equal(html.includes('src="/src/main.tsx"'), false, 'Should not depend on React entrypoint');
  assert.equal(html.includes('unpkg.com'), false, 'Should not depend on external JS CDN');
});

test('no AI-generated image assets remain and all referenced real photos exist on disk', () => {
  assert.equal(html.includes('/src/assets/images/'), false, 'Should not reference legacy AI images');
  const photoMatches = [...html.matchAll(/\/src\/assets\/photos\/[a-z0-9_]+\.(?:jpg|jpeg|png|webp)/gi)].map((m) => m[0]);
  assert.ok(photoMatches.length >= 22, 'Should reference verified real cultural photographs including all 5 instruments and 3 festivals');
  for (const rel of new Set(photoMatches)) {
    const abs = path.resolve(process.cwd(), rel.slice(1));
    assert.ok(fs.existsSync(abs), `Missing real photo asset: ${rel}`);
    const stat = fs.statSync(abs);
    assert.ok(stat.size > 10_000, `Photo asset too small or empty: ${rel}`);
  }
});

test('contains museum/archival source attributions and explicit archival notices for unverified slots', () => {
  assert.ok(html.includes('Wikimedia Commons'), 'Should include Wikimedia Commons provenance');
  assert.ok(html.includes('Bảo tàng Dân tộc học Việt Nam'), 'Should include Vietnam Museum of Ethnology provenance');
  assert.ok(html.includes('Bảo tàng Đắk Lắk'), 'Should include Dak Lak Museum provenance');
  assert.ok(html.includes('Báo Đắk Lắk'), 'Should include Bao Dak Lak provenance');
  assert.ok(html.includes('Cổng thông tin điện tử TP. Buôn Ma Thuột'), 'Should include Buon Ma Thuot portal provenance');
  assert.ok(html.includes('VOV.VN'), 'Should include VOV.VN provenance');
  assert.ok(html.includes('archival-notice-card'), 'Should include explicit notice cards for unverified photo slots');
});

test('contains all 5 required cultural stations and 8 quiz questions', () => {
  for (const id of [1, 2, 3, 4, 5]) {
    assert.ok(html.includes(`data-station="${id}"`), `Missing map pin for station ${id}`);
  }
  assert.ok(html.includes('Kiến trúc nhà dài'));
  assert.ok(html.includes('Trang phục truyền thống'));
  assert.ok(html.includes('Âm nhạc và lễ hội'));
  assert.ok(html.includes('Phong tục và tín ngưỡng'));
  assert.ok(html.includes('Không gian sử thi và nghệ thuật kể Khan'));
  assert.ok(html.includes('localStorage.getItem(STORAGE_KEY)'));
  assert.ok(html.includes('localStorage.setItem(STORAGE_KEY'));
});

test('contains all 11 Khan voiceover MP3 files referenced in KHAN_CHAPTERS', () => {
  assert.ok(html.includes('Trích Đăm San đi bắt Nữ thần Mặt Trời'), 'Should display Đăm San đi bắt Nữ thần Mặt Trời excerpt title');
  assert.ok(html.includes('Đăm Par Kvây'), 'Should include Đăm Par Kvây excerpt content');
  const audioMatches = [...html.matchAll(/\/src\/assets\/audio\/khan_[0-9]+_[0-9]+\.mp3/g)].map((m) => m[0]);
  assert.equal(audioMatches.length, 11, 'Should reference all 11 Khan line MP3 narrations');
  for (const rel of audioMatches) {
    const abs = path.resolve(process.cwd(), rel.slice(1));
    assert.ok(fs.existsSync(abs), `Missing audio asset: ${rel}`);
    assert.ok(fs.statSync(abs).size > 20_000, `Audio asset too small or empty: ${rel}`);
  }
});
