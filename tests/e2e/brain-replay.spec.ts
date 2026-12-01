import { expect, test } from '@playwright/test';

test('cutting the ribbon and solving new interval questions keeps the original lesson stars', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?brain=1');
  await page.getByRole('button', { name: '从第一课开始' }).click();
  const ribbon = page.locator('.brain-ribbon');
  for (const position of [1, 3, 4]) {
    await ribbon.getByRole('button', { name: `第 ${position} 处剪口` }).click();
  }
  await expect(ribbon.getByRole('status')).toContainText('得到 4 段');
  await ribbon.getByRole('button', { name: '换个目标' }).click();
  await expect(ribbon.getByRole('status')).toContainText('得到 1 段');
  await expect(ribbon.getByRole('heading')).toContainText('2 段');

  await page.getByRole('button', { name: '开始挑战' }).click();
  await page.getByRole('button', { name: /5 个/ }).click();
  await page.getByRole('button', { name: '检查答案' }).click();
  await page.getByRole('button', { name: '下一题' }).click();
  await page.getByRole('spinbutton').fill('6');
  await page.getByRole('button', { name: '检查答案' }).click();
  await page.getByRole('button', { name: '完成本课' }).click();

  let lastPrompt = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    await page.getByRole('button', { name: '换题再挑战' }).click();
    const prompt = await page.getByRole('heading', { name: /插一面旗/ }).innerText();
    expect(prompt).not.toBe(lastPrompt);
    const flags = Number(/第 (\d+) 面旗/.exec(prompt)?.[1]);
    await page.getByRole('button', { name: '给我一点提示' }).click();
    await page.getByRole('spinbutton').fill(String(2 * (flags - 1)));
    await page.getByRole('button', { name: '检查答案' }).click();
    await expect(page.locator('.brain-feedback')).toContainText('想对了');
    await page.getByRole('button', { name: '回到本课成绩' }).click();
    await expect(page.locator('.brain-stars.large .earned')).toHaveCount(3);
    lastPrompt = prompt;
  }
  await page.reload();
  await expect(page.locator('.brain-map-heading')).toContainText('已完成 1 / 13 课');
  await expect(page.getByRole('button', { name: /间隔问题/ }).locator('.earned')).toHaveCount(3);
});
