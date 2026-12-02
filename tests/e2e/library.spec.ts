import { expect, test } from '@playwright/test';

test('the home directory opens cooperative chapters at the selected starting level', async ({ page }) => {
  for (const [name, level] of [['萤火虫矿洞', 'mine'], ['摇摇晃晃送龙蛋', 'egg'], ['泡泡潜艇', 'sub']]) {
    await page.goto('/');
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('region', { name: name + ' 详情' })).toBeVisible();
    await page.getByRole('button', { name: '创建房间' }).click();
    await expect(page.getByRole('combobox', { name: '关卡' })).toHaveValue(level);
    await page.getByRole('button', { name: '退出房间' }).click();
  }
});

test('the detective game connects and starts a case from the unified site', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '知识侦探社', exact: true }).click();
  await page.getByRole('link', { name: '进入侦探社' }).click();
  await expect(page).toHaveURL(/\/detective\/$/);
  await page.getByRole('button', { name: '开始单人探案' }).click();
  await expect(page.getByRole('button', { name: '开始单人探案' })).toHaveCount(0);
  await expect(page.getByText('消失的校园广播', { exact: true }).first()).toBeVisible();
});

test('a detective invitation from the unified site connects two players to the same case', async ({ page, context }) => {
  await page.goto('/detective/');
  await page.getByRole('button', { name: '创建双人房间' }).click();
  const code = await page.getByTestId('room-code').innerText();
  const guest = await context.newPage();
  await guest.goto('/detective/?room=' + encodeURIComponent(code));
  await expect(guest.getByRole('textbox', { name: '房间码' })).toHaveValue(code);
  await guest.getByRole('button', { name: '加入调查' }).click();
  await page.getByRole('button', { name: '我准备好了' }).click();
  await guest.getByRole('button', { name: '我准备好了' }).click();
  await page.getByRole('button', { name: '开始调查' }).click();
  await expect(page.getByText('你的身份：调查员')).toBeVisible();
  await expect(guest.getByText('你的身份：分析员')).toBeVisible();
});

test('desktop course directories show lessons beside their details and open the animation player with audio', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: '课程', exact: true }).click();
  await page.getByRole('button', { name: '智力挑战', exact: true }).click();
  await page.getByRole('searchbox', { name: '搜索课时' }).fill('早餐');
  await page.getByRole('button', { name: /早餐搭配/ }).click();
  await page.getByRole('button', { name: '开始这一课' }).click();
  await expect(page.getByRole('heading', { name: '早餐搭配', exact: true })).toBeVisible();
  await page.goBack();
  await page.getByRole('button', { name: '← 全部游戏与课程' }).click();
  await page.getByRole('button', { name: '沪上动画课堂', exact: true }).click();
  const play = page.getByRole('link', { name: '播放动画课' });
  await page.getByRole('combobox', { name: '学科', exact: true }).selectOption('math');
  await expect(play).toHaveAttribute('href', /\/courses\/#lesson\//);
  const title = await page.locator('.library-title').innerText();
  const master = await page.getByRole('navigation', { name: '沪上动画课堂课时目录' }).boundingBox();
  const detail = await page.getByRole('region', { name: '课程详情' }).boundingBox();
  expect(master!.x + master!.width).toBeLessThan(detail!.x);
  expect(master!.y).toBeCloseTo(detail!.y, 0);
  await play.click();
  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  const audio = page.locator('audio');
  await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.readyState)).toBeGreaterThan(0);
  await page.getByRole('button', { name: '播放', exact: true }).click();
  await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.currentTime)).toBeGreaterThan(0);
  await page.getByRole('link', { name: '返回游戏与课程' }).click();
  await expect(page.getByRole('heading', { name: '沪上动画课堂', exact: true })).toBeVisible();
});

test('junior high reading cards and official classes are available in the course directory', async ({ page }) => {
  await page.goto('/?item=study');
  await page.getByRole('combobox', { name: '年级', exact: true }).selectOption('9');
  await page.getByRole('combobox', { name: '学期', exact: true }).selectOption('2');
  await page.getByRole('combobox', { name: '学科', exact: true }).selectOption({ label: '物理' });
  await expect(page.locator('.library-reader legend')).not.toBeEmpty();
  await page.locator('.library-reader fieldset button').first().click();
  await expect(page.locator('.library-reader [role="status"]')).toBeVisible();
  await page.getByRole('button', { name: '公开课', exact: true }).click();
  await expect(page.getByRole('link', { name: /观看官方课程/ })).toHaveAttribute('href', /^https:\/\/basic\.sh\.smartedu\.cn\//);
  await page.getByRole('searchbox').fill('xyz-no-such-lesson');
  await expect(page.getByRole('status').filter({ hasText: '没有匹配的课时' })).toBeVisible();
});
