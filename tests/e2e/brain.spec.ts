import { expect, test } from '@playwright/test';
import { BRAIN_LESSONS, BRAIN_QUESTION_COUNT } from '../../src/shared/brain-challenges.js';

test('a child can finish a lesson, earn stars and keep progress after reload', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(String(error)));
  await page.goto('/');
  await page.getByRole('button', { name: '智力挑战', exact: true }).click();
  await expect(page.getByText(`${BRAIN_LESSONS.length} 个思维主题`, { exact: true })).toBeVisible();
  await expect(page.getByText(`${BRAIN_QUESTION_COUNT} 道互动挑战`, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '进入智力挑战' }).click();
  await expect(page).toHaveURL(/\?brain=1/);
  await expect(page.getByRole('heading', { name: /把数学/ })).toBeVisible();
  await expect(page.locator('.brain-lesson-card')).toHaveCount(13);
  await expect(page.locator('.brain-hero-art img')).toHaveJSProperty('complete', true);
  expect(await page.locator('.brain-hero-art img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

  await page.locator('.brain-lesson-card').first().click();
  await expect(page.getByRole('heading', { name: '间隔问题', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: '先数点，再数段' })).toBeVisible();
  await page.getByRole('button', { name: '开始挑战' }).click();
  await expect(page.locator('.brain-practice-heading h1')).toBeFocused();

  await page.getByRole('button', { name: /5 个/ }).click();
  await page.getByRole('button', { name: '检查答案' }).click();
  await expect(page.locator('.brain-feedback')).toContainText('想对了');
  await page.getByRole('button', { name: '下一题' }).click();

  await page.getByRole('spinbutton', { name: '答案' }).fill('6');
  await page.getByRole('button', { name: '检查答案' }).click();
  await page.getByRole('button', { name: '完成本课' }).click();
  await expect(page.getByRole('heading', { name: /挑战成功/ })).toBeVisible();
  await expect(page.locator('.brain-stars.large .earned')).toHaveCount(3);
  await page.getByRole('button', { name: '学习下一课' }).click();
  await expect(page.getByRole('heading', { name: '排队与重叠', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: '先找“被数了两次”的人' })).toBeVisible();

  await page.reload();
  await expect(page.locator('.brain-map-heading')).toContainText('已完成 1 / 13 课');
  await expect(page.locator('.brain-lesson-card').first().locator('.brain-stars .earned')).toHaveCount(3);
  expect(errors).toEqual([]);
});

test('the three new lessons can be completed in sequence and keep their stars', async ({ page }) => {
  await page.goto('/?brain=1');
  await page.getByRole('button', { name: /早餐搭配/ }).click();
  const lessons = [
    { title: '早餐搭配', number: '6', choice: '4 种' },
    { title: '天平换一换', number: '5', choice: '左盘重' },
    { title: '读懂图画统计表', number: '15', choice: '3 颗星' },
  ];
  for (const [index, lesson] of lessons.entries()) {
    await expect(page.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
    await page.getByRole('button', { name: '开始挑战' }).click();
    await page.getByRole('spinbutton', { name: '答案' }).fill(lesson.number);
    await page.getByRole('button', { name: '检查答案' }).click();
    await page.getByRole('button', { name: '下一题' }).click();
    await page.getByRole('button', { name: new RegExp(lesson.choice) }).click();
    await page.getByRole('button', { name: '检查答案' }).click();
    await page.getByRole('button', { name: '完成本课' }).click();
    await expect(page.locator('.brain-stars.large .earned')).toHaveCount(3);
    await page.getByRole('button', { name: index === lessons.length - 1 ? '查看全部课程' : '学习下一课' }).click();
  }
  await page.reload();
  await expect(page.locator('.brain-map-heading')).toContainText('已完成 3 / 13 课');
  for (const lesson of lessons) {
    await expect(page.getByRole('button', { name: new RegExp(lesson.title) }).locator('.earned')).toHaveCount(3);
  }
});

test('hints, wrong-answer explanations and ordered steps work together', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(String(error)));
  await page.goto('/?brain=1');
  await page.locator('.brain-lesson-card').nth(6).click();
  await page.getByRole('button', { name: '开始挑战' }).click();

  await page.getByRole('button', { name: '给我一点提示' }).click();
  await expect(page.locator('.brain-hint')).toContainText('乙已经确定拿香蕉');
  await page.getByRole('button', { name: '再给一点提示' }).click();
  await expect(page.locator('.brain-hint')).toContainText('甲不拿苹果');
  await page.evaluate(() => {
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      performance.mark('answer-tone');
      start.call(this, when);
    };
  });
  const toneCount = () => page.evaluate(() => performance.getEntriesByName('answer-tone').length);
  await page.getByRole('button', { name: /香蕉/ }).click();
  await page.getByRole('button', { name: '检查答案' }).click();
  await expect(page.locator('.brain-feedback')).toContainText('你选了“香蕉”');
  expect(await toneCount()).toBe(1);
  await page.getByRole('button', { name: '看解析' }).click();
  await expect(page.locator('.brain-feedback')).toContainText('丙只能拿苹果');
  expect(await toneCount()).toBe(1);
  await page.getByRole('button', { name: '下一题' }).click();

  for (const step of ['列出所有可能', '根据线索划掉不可能', '检查是否每个人都符合']) {
    await page.locator('.brain-order-source').getByRole('button', { name: step, exact: true }).click();
  }
  await page.getByRole('button', { name: '检查答案' }).click();
  await expect(page.locator('.brain-feedback')).toContainText('想对了');
  expect(await toneCount()).toBe(2);
  await page.getByRole('button', { name: '完成本课' }).click();
  await expect(page.locator('.brain-stars.large .earned')).toHaveCount(2);
  expect(errors).toEqual([]);
});

test('retrying lets a child use a hint and solve a problem without earning a first-try star', async ({ page }) => {
  await page.goto('/?brain=1');
  await page.getByRole('button', { name: /间隔问题/ }).click();
  await page.getByRole('button', { name: '开始挑战' }).click();
  await page.getByRole('button', { name: /4 个/ }).click();
  await page.getByRole('button', { name: '检查答案' }).click();
  await expect(page.locator('.brain-feedback')).not.toContainText('6 个点之间有 5 段');
  await page.getByRole('button', { name: '再试一次' }).click();
  await expect(page.getByRole('button', { name: '检查答案' })).toBeDisabled();
  await page.getByRole('button', { name: '给我一点提示' }).click();
  await page.getByRole('button', { name: /5 个/ }).click();
  await page.getByRole('button', { name: '检查答案' }).click();
  await expect(page.locator('.brain-feedback')).toContainText('这次想对了');
  await page.getByRole('button', { name: '下一题' }).click();
  await page.getByRole('spinbutton', { name: '答案' }).fill('6');
  await page.getByRole('button', { name: '检查答案' }).click();
  await page.getByRole('button', { name: '完成本课' }).click();
  await expect(page.locator('.brain-complete-stats')).toContainText('1 / 2首次答对');
  await expect(page.locator('.brain-complete-stats')).toContainText('1题使用提示');
  await expect(page.locator('.brain-stars.large .earned')).toHaveCount(2);
});

test('disabled localStorage does not prevent the tutorial from opening', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(String(error)));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() { throw new DOMException('Storage disabled', 'SecurityError'); },
    });
  });
  await page.goto('/?brain=1');
  await expect(page.getByRole('heading', { name: /把数学/ })).toBeVisible();
  await page.locator('.brain-lesson-card').first().click();
  await expect(page.getByRole('heading', { name: '间隔问题', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '开始挑战' }).click();
  await page.getByRole('button', { name: /5 个/ }).click();
  await page.getByRole('button', { name: '检查答案' }).click();
  await page.getByRole('button', { name: '下一题' }).click();
  await page.getByRole('spinbutton', { name: '答案' }).fill('6');
  await page.getByRole('button', { name: '检查答案' }).click();
  await page.getByRole('button', { name: '完成本课' }).click();
  await expect(page.locator('.brain-storage-warning')).toContainText('进度未能保存');
  expect(errors).toEqual([]);
});

test('browser back from practice returns to the catalog after using the chapter shortcut', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '智力挑战', exact: true }).click();
  await page.getByRole('button', { name: '进入智力挑战' }).click();
  await expect(page).toHaveURL(/\?brain=1/);
  await page.getByRole('link', { name: /去生活实验室/ }).press('Enter');
  await expect(page).toHaveURL(/#brain-chapter-lab$/);
  await expect(page.getByRole('heading', { name: '生活实验室' })).toBeFocused();
  await page.getByRole('button', { name: /早餐搭配/ }).click();
  await page.getByRole('button', { name: '开始挑战' }).click();
  await page.goBack();
  await expect(page.getByRole('button', { name: '智力挑战', exact: true })).toBeVisible();
  await expect(page.locator('.brain-app')).toHaveCount(0);
});

test('a chapter deep link opens in view and returning from a lesson restores its card', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?brain=1#brain-chapter-lab');
  const heading = page.getByRole('heading', { name: '生活实验室' });
  await expect(heading).toBeInViewport();
  await expect(heading).toBeFocused();

  const card = page.getByRole('button', { name: /天平换一换/ });
  await card.click();
  await page.getByRole('button', { name: '← 返回课程地图' }).click();
  await expect(card).toBeFocused();
  await expect(card).toBeInViewport();
});

test('the tutorial stays readable on a phone without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?brain=1');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.locator('.brain-lesson-card').nth(9).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole('button', { name: '开始挑战' }).click();
  await expect(page.getByRole('button', { name: '检查答案' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.setViewportSize({ width: 320, height: 740 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('button', { name: /4 份/ }).click();
  await page.getByRole('button', { name: '检查答案' }).click();
  await page.getByRole('button', { name: '下一题' }).click();
  await page.getByRole('button', { name: /5 个/ }).click();
  await page.getByRole('button', { name: '检查答案' }).click();
  await page.getByRole('button', { name: '完成本课' }).click();
  await expect(page.getByRole('heading', { name: /挑战成功/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
