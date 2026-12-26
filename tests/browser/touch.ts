import { test as base, type Locator } from '@playwright/test';

/**
 * The girls touch the screen, so in the iPhone project every click is a real tap.
 * It also lets these checks run while the Mac is locked, when WebKit gets no mouse clicks.
 */
export const test = base.extend<{ touch: void }>({
  touch: [async ({ page, hasTouch }, use) => {
    const proto = Object.getPrototypeOf(page.locator('body')) as { click: Locator['click']; tap: Locator['tap'] }, { click } = proto;
    if (hasTouch) proto.click = function (this: Locator, o) { return this.tap(o as Parameters<Locator['tap']>[0]); };
    await use();
    proto.click = click;
  }, { auto: true }],
});
