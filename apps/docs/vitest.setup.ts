import { getContrastRatio } from '@mui/material/styles';
import { setProjectAnnotations } from '@storybook/react';
import { afterEach, beforeAll, expect } from 'vitest';
import { page } from 'vitest/browser';
import * as projectAnnotations from './.storybook/preview';

// This applies your global Storybook configuration (decorators, theme provider)
// and loads the React renderer.
const project = setProjectAnnotations([projectAnnotations]);

beforeAll(project.beforeAll);

afterEach(async ({ task }) => {
  if (task.meta.storyId !== 'atoms-textfield--soft') return;

  const field = page.getByRole('textbox', { name: 'Soft Input' });
  const input = field.element() as HTMLInputElement;
  const label = input.labels?.[0];
  const surface = input.closest('.MuiInputBase-root');
  if (!label || !surface) throw new Error('Soft TextField must render its label and background');

  expect(label).toHaveAttribute('data-shrink', 'false');
  await field.unhover();
  expect(surface.matches(':hover')).toBe(false);
  await Promise.all(surface.getAnimations().map(({ finished }) => finished));
  const before = getComputedStyle(surface).backgroundColor;

  try {
    // Vitest's Playwright locator moves the actual pointer, unlike storybook/test userEvent.
    await field.hover();
    expect(surface.matches(':hover')).toBe(true);
    await expect.poll(() => getComputedStyle(surface).backgroundColor).not.toBe(before);
    await Promise.all(surface.getAnimations().map(({ finished }) => finished));
    const hover = getComputedStyle(surface).backgroundColor;
    expect(getContrastRatio(getComputedStyle(label).color, hover)).toBeGreaterThanOrEqual(4.5);
  } finally {
    await field.unhover();
  }
});
