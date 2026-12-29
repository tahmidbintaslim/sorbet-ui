import { ThemeProvider } from '@mui/material/styles';
import { darkTheme } from '@sorbet-ui/theme';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Alert } from './Alert';
import { Autocomplete } from './Autocomplete';
import { Badge } from './Badge';
import { Card } from './Card';
import { Chip } from './Chip';
import { DatePicker } from './DatePicker';
import { Dialog } from './Dialog';
import { Drawer } from './Drawer';
import { mergeStyles } from './internal/styled';
import { Pagination } from './Pagination';
import { Popover } from './Popover';
import { Select } from './Select';
import { TextField } from './TextField';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
const VARIANTS = ['solid', 'soft', 'outlined', 'ghost', 'plain'] as const;

/**
 * The declarations Sorbet sends to a slot: every top-level rule for one of the root's
 * own classes that ends in `selector`. Read from the stylesheet because jsdom resolves
 * the cascade by source order, not specificity, so getComputedStyle returns MUI's.
 */
function slotStyle(root: Element, selector: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const sheet of Array.from(document.styleSheets)) {
    for (const rule of Array.from(sheet.cssRules) as CSSStyleRule[]) {
      const own = Array.from(root.classList).some((c) => rule.selectorText === `.${c}${selector}`);
      if (!own) continue;
      for (const prop of Array.from(rule.style)) out[prop] = rule.style.getPropertyValue(prop);
    }
  }
  return out;
}

describe('mergeStyles', () => {
  it('merges nested slots instead of replacing them', () => {
    expect(
      mergeStyles(
        { padding: 1, '& .slot': { height: 10, color: 'red' } },
        { '& .slot': { color: 'blue' } }
      )
    ).toEqual({ padding: 1, '& .slot': { height: 10, color: 'blue' } });
  });

  it('does not change its inputs', () => {
    const base = { '& .slot': { height: 10 } };
    mergeStyles(base, { '& .slot': { height: 20 } });
    expect(base).toEqual({ '& .slot': { height: 10 } });
  });
});

// A variant used to overwrite the base rule for the same slot, so `size` did nothing.
describe('size reaches the slot in every variant', () => {
  it.each(VARIANTS)('%s Badge', (variant) => {
    const heights = SIZES.map((size) => {
      const { container } = render(<Badge variant={variant} size={size} badgeContent={3} />);
      return slotStyle(container.firstElementChild!, ' .MuiBadge-badge').height;
    });
    expect(heights).toEqual(['14px', '18px', '22px', '26px', '32px']);
  });

  it.each(VARIANTS)('%s Pagination', (variant) => {
    const heights = SIZES.map((size) => {
      const { container } = render(<Pagination variant={variant} size={size} count={3} />);
      return slotStyle(container.firstElementChild!, ' .MuiPaginationItem-root').height;
    });
    expect(heights).toEqual(['24px', '28px', '32px', '40px', '48px']);
  });

  it.each(VARIANTS)('%s Alert keeps its icon aligned with the text', (variant) => {
    render(<Alert variant={variant}>Saved</Alert>);
    expect(slotStyle(screen.getByRole('alert'), ' .MuiAlert-icon').padding).toBe('0px');
  });

  it.each(VARIANTS)('%s Chip sizes its delete icon', (variant) => {
    const { container } = render(
      <Chip variant={variant} size="xs" label="A" onDelete={() => {}} />
    );
    expect(slotStyle(container.firstElementChild!, ' .MuiChip-deleteIcon')['font-size']).toBe(
      '12px'
    );
  });

  it('renders a dot Badge small and without content', () => {
    render(
      <Badge variant="dot" size="md" badgeContent={4} data-testid="b">
        x
      </Badge>
    );
    const badge = slotStyle(screen.getByTestId('b'), ' .MuiBadge-badge');
    expect(badge).toMatchObject({ height: '10px', 'min-width': '10px' });
    expect(screen.queryByText('4')).toBeNull();
  });

  it("maps MUI's severity to a Sorbet color, and lets color win", () => {
    render(
      <>
        <Alert severity="error" data-testid="severity" />
        <Alert color="danger" data-testid="danger" />
        <Alert severity="error" color="success" data-testid="both" />
        <Alert color="success" data-testid="success" />
      </>
    );
    const cls = (id: string) => screen.getByTestId(id).className;
    expect(cls('severity')).toBe(cls('danger'));
    expect(cls('both')).toBe(cls('success'));
  });

  it('keeps space between a dialog title and its content', () => {
    render(
      <Dialog open data-testid="d">
        content
      </Dialog>
    );
    const gap = slotStyle(
      screen.getByTestId('d'),
      ' .MuiDialogTitle-root+.MuiDialogContent-root'
    );
    expect(gap['padding-top']).toBe('16px');
  });

  it.each(VARIANTS)('%s Dialog', (variant) => {
    render(
      <Dialog open variant={variant} size="sm" data-testid="d">
        Hi
      </Dialog>
    );
    expect(slotStyle(screen.getByTestId('d'), ' .MuiDialog-paper')['max-width']).toBe('400px');
  });

  it.each(VARIANTS)('%s Drawer keeps its width and stays fixed to the screen', (variant) => {
    render(
      <Drawer open variant={variant} size="sm" data-testid="d">
        Hi
      </Drawer>
    );
    const paper = slotStyle(screen.getByTestId('d'), ' .MuiDrawer-paper');
    expect(paper.width).toBe('320px');
    expect(paper.position).toBeUndefined();
  });

  it.each(VARIANTS)('%s Popover keeps its radius and stays anchored', (variant) => {
    render(
      <Popover open variant={variant} anchorEl={document.body} data-testid="p">
        Hi
      </Popover>
    );
    const paper = slotStyle(screen.getByTestId('p'), ' .MuiPopover-paper');
    expect(paper['border-radius']).toBeTruthy();
    expect(paper.position).toBeUndefined();
  });
});

describe('text inputs share one size scale', () => {
  const HEIGHTS = ['24px', '32px', '40px', '48px', '56px'];
  const options = [{ label: 'One', value: 1 }];

  it.each(VARIANTS)('%s', (variant) => {
    const read = (ui: React.ReactElement, slot: string, pick = (el: Element) => el) => {
      const { container, unmount } = render(ui);
      const height = slotStyle(pick(container.firstElementChild!), slot)['min-height'];
      unmount();
      return height;
    };
    const props = (size: (typeof SIZES)[number]) => ({ variant, size, label: 'Field' });
    expect(SIZES.map((s) => read(<TextField {...props(s)} />, ' .MuiInputBase-root'))).toEqual(
      HEIGHTS
    );
    expect(
      SIZES.map((s) =>
        read(<Select {...props(s)} value="" />, '', (el) => el.querySelector('.MuiInputBase-root')!)
      )
    ).toEqual(HEIGHTS);
    expect(
      SIZES.map((s) =>
        read(<Autocomplete {...props(s)} options={options} />, ' .MuiInputBase-root')
      )
    ).toEqual(HEIGHTS);
    expect(
      SIZES.map((s) => read(<DatePicker {...props(s)} />, ' .MuiPickersInputBase-root'))
    ).toEqual(HEIGHTS);
  });
});

it('dims a loading surface with a dark overlay in dark mode', () => {
  const { container } = render(
    <ThemeProvider theme={darkTheme}>
      <Card loading>Hi</Card>
    </ThemeProvider>
  );
  const overlay = container.querySelector('.card-loading-overlay')!;
  expect(getComputedStyle(overlay).backgroundColor).not.toContain('255, 255, 255');
});
