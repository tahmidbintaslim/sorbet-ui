import Search from '@mui/icons-material/Search';
import { InputBase } from '@mui/material';
import {
  colors,
  colorScaleForMode,
  sizing,
  textColorsForMode,
  typography,
} from '@sorbet-ui/tokens';
import * as React from 'react';
import { Dialog, type DialogProps } from './Dialog';
import { styled } from './internal/styled';

export interface CommandItem {
  /** Unique id */
  id: string;
  /** Text shown and searched */
  label: string;
  /** Heading the command sits under. Also searched. */
  group?: string;
  /** Second line. Also searched. */
  description?: string;
  /** Extra words that find this command, e.g. "dark light" for "Change theme" */
  keywords?: string;
  /** Decorative icon before the label */
  icon?: React.ReactNode;
  /** Shortcut shown at the end, e.g. ['Ctrl', 'N']. It is only a hint: bind the keys yourself. */
  shortcut?: string[];
  /** Show the command but do not let it run */
  disabled?: boolean;
  /** Runs when the command is picked */
  onSelect?: () => void;
}

export interface CommandPaletteProps extends Omit<
  DialogProps,
  'open' | 'onClose' | 'onSelect' | 'children' | 'title' | 'loading'
> {
  /** The commands. Groups appear in the order they are first used. */
  items: CommandItem[];
  /** Whether the palette is open. Leave out to let it manage itself with hotkey. */
  open?: boolean;
  /** Called when the palette wants to open or close */
  onOpenChange?: (open: boolean) => void;
  /** Key that toggles the palette with Ctrl or Command, e.g. "k" */
  hotkey?: string;
  /** Called with the picked command, after its own onSelect */
  onSelect?: (item: CommandItem) => void;
  /** Placeholder of the search field */
  placeholder?: string;
  /** Shown when nothing matches */
  emptyText?: React.ReactNode;
  /** Accessible name of the dialog and its search field */
  label?: string;
}

const Panel = styled('div', {
  shouldForwardProp: (prop) => prop !== 'sorbetColor',
})<{ sorbetColor: NonNullable<DialogProps['color']> }>(({ theme, sorbetColor }) => {
  const isDark = theme.palette.mode === 'dark';
  const scale = colorScaleForMode(sorbetColor, isDark);
  const text = textColorsForMode(isDark);
  const { neutral } = colors.semantic;
  const line = `1px solid ${isDark ? neutral[700] : neutral[200]}`;
  return {
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    fontFamily: typography.fontFamily.sans,
    color: text.primary,
    '& .SorbetCommandPalette-search': {
      display: 'flex',
      alignItems: 'center',
      flex: 'none',
      gap: sizing.spacing[3],
      padding: `0 ${sizing.spacing[4]}`,
      borderBottom: line,
      '& > svg': { fontSize: 20, color: text.secondary },
      // 16px: iOS zooms the page into smaller fields.
      '& .MuiInputBase-root': { flex: 1, height: 56, fontSize: 16, fontFamily: 'inherit' },
      '& input::placeholder': { color: isDark ? neutral[400] : neutral[600], opacity: 1 },
    },
    '& [role="listbox"]': {
      overflowY: 'auto',
      overscrollBehavior: 'contain',
      maxHeight: 'min(360px, 50dvh)',
      padding: sizing.spacing[2],
      scrollPaddingBlock: sizing.spacing[8],
    },
    '& .SorbetCommandPalette-group': {
      padding: `${sizing.spacing[2]} ${sizing.spacing[3]} ${sizing.spacing[1]}`,
      fontSize: typography.fontSize.xs,
      fontWeight: typography.fontWeight.medium,
      color: text.secondary,
    },
    '& [role="option"]': {
      display: 'flex',
      alignItems: 'center',
      gap: sizing.spacing[3],
      minHeight: 44,
      boxSizing: 'border-box',
      padding: `${sizing.spacing[2]} ${sizing.spacing[3]}`,
      borderRadius: sizing.radius.md,
      fontSize: typography.fontSize.sm,
      cursor: 'pointer',
      '& > svg': { flex: 'none', fontSize: 20, color: text.secondary },
      '&[aria-selected="true"]': {
        backgroundColor: scale.alpha12,
        '& > svg': { color: isDark ? scale.light : scale.main },
      },
      '&[aria-disabled="true"]': {
        cursor: 'not-allowed',
        color: text.disabled,
        '& > svg, & .SorbetCommandPalette-description, & kbd': { color: text.disabled },
      },
    },
    '& .SorbetCommandPalette-text': { flex: 1, minWidth: 0, overflowWrap: 'anywhere' },
    '& .SorbetCommandPalette-description': {
      fontSize: typography.fontSize.xs,
      color: text.secondary,
    },
    '& .SorbetCommandPalette-keys': {
      display: 'flex',
      flex: 'none',
      gap: sizing.spacing[1],
      // Phones have no such keys.
      '@media (pointer: coarse)': { display: 'none' },
    },
    '& kbd': {
      minWidth: 20,
      padding: '1px 5px',
      boxSizing: 'border-box',
      border: line,
      borderRadius: sizing.radius.sm,
      fontFamily: 'inherit',
      fontSize: 11,
      textAlign: 'center',
      color: text.secondary,
    },
    '& .SorbetCommandPalette-empty': {
      textAlign: 'center',
      fontSize: typography.fontSize.sm,
      color: text.secondary,
      '&:not(:empty)': { padding: `${sizing.spacing[8]} ${sizing.spacing[4]}` },
    },
  };
});

const matches = (item: CommandItem, words: string[]) => {
  const haystack = [item.label, item.group, item.description, item.keywords]
    .join(' ')
    .toLowerCase();
  return words.every((word) => haystack.includes(word));
};

type BodyProps = Required<Pick<CommandPaletteProps, 'items' | 'placeholder' | 'label'>> &
  Pick<CommandPaletteProps, 'emptyText'> & {
    color: NonNullable<DialogProps['color']>;
    onPick: (item: CommandItem) => void;
  };

// Lives inside the dialog, which unmounts it on close: every opening starts fresh.
function Body({ items, placeholder, emptyText, label, color, onPick }: BodyProps) {
  const id = React.useId();
  const [query, setQuery] = React.useState('');
  const [activeId, setActiveId] = React.useState<string>();

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const groups = new Map<string, CommandItem[]>();
  for (const item of items) {
    if (!matches(item, words)) continue;
    const group = item.group ?? '';
    groups.set(group, [...(groups.get(group) ?? []), item]);
  }
  const enabled = [...groups.values()].flat().filter((item) => !item.disabled);
  const active = enabled.find((item) => item.id === activeId) ?? enabled[0];
  const optionId = (item: CommandItem) => `${id}-${item.id}`;

  const move = (event: React.KeyboardEvent) => {
    const at = active ? enabled.indexOf(active) : -1;
    const last = enabled.length - 1;
    const to = {
      ArrowDown: at === last ? 0 : at + 1,
      ArrowUp: at <= 0 ? last : at - 1,
      PageDown: Math.min(at + 5, last),
      PageUp: Math.max(at - 5, 0),
    }[event.key];
    if (to !== undefined) {
      event.preventDefault();
      if (!enabled[to]) return;
      setActiveId(enabled[to].id);
      document.getElementById(optionId(enabled[to]))?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (active) onPick(active);
    }
  };

  return (
    <Panel sorbetColor={color}>
      <div className="SorbetCommandPalette-search">
        <Search aria-hidden />
        <InputBase
          autoFocus
          fullWidth
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveId(undefined);
          }}
          onKeyDown={move}
          inputProps={{
            role: 'combobox',
            'aria-label': label,
            'aria-expanded': true,
            'aria-controls': `${id}-list`,
            'aria-autocomplete': 'list',
            'aria-activedescendant': active && optionId(active),
            autoComplete: 'off',
            spellCheck: false,
            enterKeyHint: 'go',
          }}
        />
      </div>
      <div role="listbox" id={`${id}-list`} aria-label={label} hidden={groups.size === 0}>
        {[...groups].map(([group, list], g) => (
          <div
            key={group}
            role="group"
            {...(group ? { 'aria-labelledby': `${id}-group-${g}` } : { 'aria-label': label })}
          >
            {group && (
              <div
                id={`${id}-group-${g}`}
                role="presentation"
                className="SorbetCommandPalette-group"
              >
                {group}
              </div>
            )}
            {list.map((item) => (
              <div
                key={item.id}
                id={optionId(item)}
                role="option"
                aria-selected={item === active}
                aria-disabled={item.disabled || undefined}
                // Not onMouseEnter: scrolling with the keys moves rows under a still pointer.
                onMouseMove={() => !item.disabled && setActiveId(item.id)}
                onClick={() => !item.disabled && onPick(item)}
              >
                {item.icon}
                <div className="SorbetCommandPalette-text">
                  {item.label}
                  {item.description && (
                    <div className="SorbetCommandPalette-description">{item.description}</div>
                  )}
                </div>
                {item.shortcut && (
                  <span className="SorbetCommandPalette-keys" aria-hidden="true">
                    {item.shortcut.map((key) => (
                      <kbd key={key}>{key}</kbd>
                    ))}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div role="status" className="SorbetCommandPalette-empty">
        {groups.size === 0 && emptyText}
      </div>
    </Panel>
  );
}

export const CommandPalette = React.forwardRef<HTMLDivElement, CommandPaletteProps>(
  (
    {
      items,
      open: openProp,
      onOpenChange,
      hotkey,
      onSelect,
      placeholder = 'Type a command or search',
      emptyText = 'No results',
      label = 'Commands',
      variant = 'solid',
      color = 'primary',
      size = 'md',
      sx,
      ...rest
    },
    ref
  ) => {
    const [inner, setInner] = React.useState(false);
    const open = openProp ?? inner;
    const setOpen = (next: boolean) => {
      if (openProp === undefined) setInner(next);
      onOpenChange?.(next);
    };

    const toggle = React.useRef(() => {});
    React.useEffect(() => {
      toggle.current = () => setOpen(!open);
    });
    React.useEffect(() => {
      if (!hotkey) return undefined;
      const onKeyDown = (event: KeyboardEvent) => {
        if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.repeat)
          return;
        if (event.key.toLowerCase() !== hotkey.toLowerCase()) return;
        event.preventDefault();
        toggle.current();
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, [hotkey]);

    return (
      <Dialog
        ref={ref}
        variant={variant}
        color={color}
        size={size}
        aria-label={label}
        {...rest}
        open={open}
        onClose={() => setOpen(false)}
        sx={[
          // Near the top, so the field stays put while the list grows and shrinks.
          {
            '& .MuiDialog-container': { alignItems: 'flex-start', paddingTop: 'min(12vh, 120px)' },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        <Body
          items={items}
          placeholder={placeholder}
          emptyText={emptyText}
          label={label}
          color={color}
          onPick={(item) => {
            setOpen(false);
            item.onSelect?.();
            onSelect?.(item);
          }}
        />
      </Dialog>
    );
  }
);
CommandPalette.displayName = 'CommandPalette';
