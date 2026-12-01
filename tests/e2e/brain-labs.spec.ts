import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/?brain=1');
});

test('breakfast pairings count each combination once and can be reset', async ({ page }) => {
  await page.getByRole('button', { name: /早餐搭配/ }).click();
  const lab = page.getByRole('region', { name: '开一间早餐铺' });
  const milk = lab.getByRole('button', { name: '牛奶' });
  await milk.press('Enter');
  await milk.press('Space');
  await expect(lab.getByRole('status')).toContainText('已经在菜单里');
  await expect(lab.getByRole('cell', { name: '已收集', exact: true })).toHaveCount(1);
  for (const food of ['面包', '饭团']) {
    await lab.getByRole('button', { name: food }).click();
    for (const drink of ['牛奶', '豆浆', '果汁']) {
      await lab.getByRole('button', { name: drink }).click();
    }
  }
  await expect(lab.getByRole('status')).toContainText('3＋3＝6');
  await expect(lab.getByRole('cell', { name: '已收集', exact: true })).toHaveCount(6);
  await lab.getByRole('button', { name: '重新配餐' }).click();
  await expect(lab.getByRole('cell', { name: '待收集', exact: true })).toHaveCount(6);
});

test('switching toys and removing a block can restore balance', async ({ page }) => {
  await page.getByRole('button', { name: /天平换一换/ }).click();
  const lab = page.getByRole('region', { name: '把天平调平' });
  const add = lab.getByRole('button', { name: '放上一块' });
  const take = lab.getByRole('button', { name: '拿走一块' });
  await expect(take).toBeDisabled();
  for (let i = 0; i < 3; i++) await add.click();
  await expect(lab.getByRole('status')).toContainText('小熊和 3 块积木一样重');
  await lab.getByRole('button', { name: '小象' }).click();
  await expect(lab.getByRole('status')).toContainText('左盘低');
  for (let i = 0; i < 4; i++) await add.click();
  await expect(lab.getByRole('status')).toContainText('右盘低');
  await take.click();
  await expect(lab.getByRole('status')).toContainText('小象和 6 块积木一样重');
});

test('stars can be moved between activities to reach a four-vote lead', async ({ page }) => {
  await page.getByRole('button', { name: /读懂图画统计表/ }).click();
  const lab = page.getByRole('region', { name: '给班级投票贴星星' });
  const picnic = lab.getByRole('button', { name: '给野餐贴一颗星' });
  const boat = lab.getByRole('button', { name: '给划船贴一颗星' });
  for (let i = 0; i < 3; i++) {
    await picnic.click();
    await boat.click();
  }
  await expect(lab.getByRole('status')).toContainText('票数一样多');
  await expect(picnic).toBeDisabled();
  await lab.getByRole('button', { name: '从划船取下一颗星' }).click();
  await picnic.click();
  await expect(lab.getByRole('status')).toContainText('野餐 8 票，划船 4 票');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
