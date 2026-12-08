const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const address = process.env.BRAIN_QA_URL || 'http://127.0.0.1:5173/';
const note = 'ملاحظات على الجوال';
const near = (actual, expected, label) =>
  assert(Math.abs(actual - expected) < 1, `${label}: expected ${expected}, got ${actual}`);

async function rect(page, selector) {
  return page.locator(selector).evaluate(node => {
    const { left, right, top, bottom } = node.getBoundingClientRect();
    return { left, right, top, bottom, scrollWidth: node.scrollWidth, clientWidth: node.clientWidth };
  });
}

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 320, height: 650 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(address);
    assert.match(await page.title(), /^Local Brain(?: · Canvas & notes)?$/);
    await page.getByRole('button', { name: 'New canvas', exact: true }).tap();
    await page.locator('.app').evaluate(node => {
      // Simulate a display with left/right cutouts and a bottom system bar.
      for (const [edge, pixels] of Object.entries({ left: 12, right: 10, top: 8, bottom: 16 })) {
        node.style.setProperty(`--safe-${edge}`, `${pixels}px`);
      }
    });

    let rail = await rect(page, '.side-navigation');
    await page.getByRole('button', { name: 'Quick controls', exact: true }).tap();
    const quick = await rect(page, '.popover-quick');
    near(quick.left, rail.right, 'quick panel starts where rail ends');
    assert(quick.right <= 310 && quick.bottom <= 634, 'quick panel stays inside safe area');
    assert(quick.scrollWidth <= quick.clientWidth + 1, 'quick panel does not scroll sideways');
    await page.getByRole('button', { name: 'Close menu', exact: true }).tap();

    await page.getByRole('button', { name: 'Write', exact: true }).tap();
    await page.locator('.inline-advanced').tap();
    const editor = page.locator('.block-editor .tiptap');
    await editor.fill(note);

    for (const [width, height] of [[320, 650], [820, 1180], [390, 300], [320, 650]]) {
      await page.setViewportSize({ width, height });
      rail = await rect(page, '.side-navigation');
      const panel = await rect(page, '.block-editor');
      near(panel.left, rail.right, `editor starts beside rail at ${width}px`);
      assert(panel.right <= width - 9, 'editor stays clear of right cutout');
      near(panel.top, 8, 'editor starts inside top safe area');
      near(panel.bottom, height - 16, 'editor ends inside bottom safe area');
      if (width <= 560) near(panel.right, width - 10, 'narrow editor uses entire available width');
      const done = await page.locator('.editor-header .editor-done').boundingBox();
      assert(done && done.y >= 8 && done.y + done.height <= height - 16, 'Done stays visible after resize');
      assert.equal(await editor.innerText(), note, 'draft survives resizing');
    }

    await page.locator('.editor-header').getByRole('button', { name: 'Done', exact: true }).tap();
    await page.locator('.block-editor').waitFor({ state: 'hidden' });
    await page.reload();
    await page.getByRole('button', { name: 'Open canvas New board', exact: true }).tap();
    await page.locator('.viewport').getByText(note, { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS narrow and foldable-size editor, resize, safe area, and Arabic note persistence');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
