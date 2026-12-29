'use client';
// Sorbet UI beside the libraries people weigh it against. Wide screens show every
// column; on phones the visitor picks one library, so nothing scrolls sideways.
import * as React from 'react';
import { Box, Link, Typography } from '@mui/material';
import Logo from '../Logo';
import Ink from '../fun/Ink';
import { scoop } from '@/lib/scoops';

export const CHECKED_ON = '29 December 2026';

// Marks from Simple Icons (CC0) and svgl. `color` is the brand's own; none = text color.
const MARKS = {
  mui: { color: '#007FFF', d: 'M20.229 15.793a.666.666 0 0 0 .244-.243.666.666 0 0 0 .09-.333l.012-3.858a.666.666 0 0 1 .09-.333.666.666 0 0 1 .245-.243L23 9.58a.667.667 0 0 1 .333-.088.667.667 0 0 1 .333.09.667.667 0 0 1 .244.243.666.666 0 0 1 .089.333v7.014a.667.667 0 0 1-.335.578l-7.893 4.534a.666.666 0 0 1-.662 0l-6.194-3.542a.667.667 0 0 1-.246-.244.667.667 0 0 1-.09-.335v-3.537c0-.004.004-.006.008-.004s.008 0 .008-.005v-.004c0-.003.002-.005.004-.007l5.102-2.93c.004-.003.002-.01-.003-.01a.005.005 0 0 1-.004-.002.005.005 0 0 1-.001-.004l.01-3.467a.667.667 0 0 0-.333-.58.667.667 0 0 0-.667 0L8.912 9.799a.667.667 0 0 1-.665 0l-3.804-2.19a.667.667 0 0 0-.999.577v6.267a.667.667 0 0 1-.332.577.666.666 0 0 1-.332.09.667.667 0 0 1-.333-.088L.336 13.825a.667.667 0 0 1-.246-.244.667.667 0 0 1-.09-.336L.019 2.292a.667.667 0 0 1 .998-.577l7.23 4.153a.667.667 0 0 0 .665 0l7.228-4.153a.666.666 0 0 1 .333-.088.666.666 0 0 1 .333.09.667.667 0 0 1 .244.244.667.667 0 0 1 .088.333V13.25c0 .117-.03.232-.089.334a.667.667 0 0 1-.245.244l-3.785 2.18a.667.667 0 0 0-.245.245.666.666 0 0 0-.089.334.667.667 0 0 0 .09.334.666.666 0 0 0 .247.244l2.088 1.189a.67.67 0 0 0 .33.087.667.667 0 0 0 .332-.089l4.457-2.56Zm.438-9.828a.666.666 0 0 0 .09.335.666.666 0 0 0 .248.244.667.667 0 0 0 .67-.008l2.001-1.2a.666.666 0 0 0 .237-.243.667.667 0 0 0 .087-.329V2.32a.667.667 0 0 0-.091-.335.667.667 0 0 0-.584-.33.667.667 0 0 0-.334.094l-2 1.2a.666.666 0 0 0-.238.243.668.668 0 0 0-.086.329v2.445Z' },
  shadcn: { color: undefined, d: 'M22.219 11.784 11.784 22.219c-.407.407-.407 1.068 0 1.476.407.407 1.068.407 1.476 0L23.695 13.26c.407-.408.407-1.069 0-1.476-.408-.407-1.069-.407-1.476 0ZM20.132.305.305 20.132c-.407.407-.407 1.068 0 1.476.408.407 1.069.407 1.476 0L21.608 1.781c.407-.407.407-1.068 0-1.476-.408-.407-1.069-.407-1.476 0Z' },
  ant: { color: '#0170FE', d: 'M17.4511 6.6808c.5091-.5064.5091-1.3316 0-1.838l-1.8729-1.873.0027.0027c-.4957-.4957-1.3478-1.3478-2.5535-2.5508-.568-.5547-1.487-.5493-2.0498.0134L.426 10.9787a1.4426 1.4426 0 0 0 0 2.047l10.549 10.541a1.4506 1.4506 0 0 0 2.0497 0l4.4238-4.4211c.509-.5064.509-1.3317 0-1.8381a1.3049 1.3049 0 0 0-1.8408 0l-3.3493 3.3546c-.1393.1394-.3564.1394-.4957 0l-8.4268-8.4188c-.1394-.1393-.1394-.3563 0-.4956L11.76 3.3289c.0107-.0108.0241-.0188.0349-.0295.1393-.1099.3322-.0992.4608.0295l3.3547 3.352c.509.509 1.3343.509 1.8407 0zm-8.2446 5.375a2.8482 2.8456 0 1 0 5.6965 0 2.8482 2.8456 0 1 0-5.6965 0zm14.3672-1.0343l-3.293-3.277c-.5092-.5063-1.3344-.5063-1.8408.0028a1.2968 1.2968 0 0 0 0 1.838l2.2239 2.2213c.1393.1393.1393.3564 0 .4957l-2.1918 2.189a1.2968 1.2968 0 0 0 0 1.8382 1.3049 1.3049 0 0 0 1.8408 0l3.2635-3.2609a1.445 1.445 0 0 0-.0026-2.047Z' },
  chakra: { color: '#319795', d: 'M7.678 1.583a3.492 3.492 0 0 0-3.03 1.76L.265 10.997a2.035 2.035 0 0 0-.064 1.886l4.486 7.784a3.493 3.493 0 0 0 3.03 1.751l8.602-.01a3.495 3.495 0 0 0 3.026-1.759l4.39-7.655a2.025 2.025 0 0 0-.002-2.008L19.339 3.34a3.494 3.494 0 0 0-3.028-1.756Zm4.365 1.244V9.11c0 .32.226.595.54.656l6.089 1.187c-2.005 3.466-4.006 6.934-6.008 10.4-.17.296-.62.176-.62-.166v-6.286a.667.667 0 0 0-.538-.656l-6.072-1.193 5.988-10.393c.168-.29.621-.178.621.168z' },
  // The HeroUI mark is drawn on a 74 px tile; this crops to the letters.
  hero: { color: undefined, viewBox: '15 15 44 44', d: 'M50.638 52.566V21.201h3.877v31.365h-3.877ZM31.731 53.22c-2.425 0-4.567-.501-6.425-1.503a11.087 11.087 0 0 1-4.378-4.204c-1.046-1.815-1.569-3.942-1.569-6.382V21.223l3.921-.022v19.604c0 1.48.247 2.773.74 3.877.509 1.089 1.177 1.996 2.005 2.722a8.61 8.61 0 0 0 2.722 1.634 9.039 9.039 0 0 0 2.984.523 8.773 8.773 0 0 0 3.006-.545 8.5 8.5 0 0 0 2.723-1.612c.827-.726 1.488-1.64 1.982-2.744.493-1.104.74-2.389.74-3.855V21.2h3.921v19.93c0 2.425-.53 4.545-1.59 6.36a10.893 10.893 0 0 1-4.356 4.226c-1.859 1.002-4 1.503-6.426 1.503Z' },
} as const;

function Mark({ name }: { name: keyof typeof MARKS }) {
  const m = MARKS[name];
  return (
    <Box component="svg" aria-hidden viewBox={'viewBox' in m ? m.viewBox : '0 0 24 24'} sx={{ width: 26, height: 26, fill: m.color ?? 'currentColor' }}>
      <path d={m.d} />
    </Box>
  );
}

type Cell = boolean | string;
type Library = { name: string; icon: React.ReactNode; source?: string; cells: Cell[] };

const ROWS = ['Your MUI code keeps working', 'No Tailwind needed', 'Updates through npm', 'License', 'Pick it for'];

/** Cells follow ROWS. Every value was read on the linked page or the npm package: re-check before editing CHECKED_ON. */
const LIBRARIES: Library[] = [
  { name: 'Sorbet UI', icon: <Logo size={28} />, cells: [true, true, true, 'MIT', 'A new look for an MUI app'] },
  { name: 'Material UI', icon: <Mark name="mui" />, source: 'https://mui.com/material-ui/getting-started/', cells: [true, true, true, 'MIT', 'Material Design'] },
  { name: 'HeroUI', icon: <Mark name="hero" />, source: 'https://heroui.com/en/docs/react/getting-started/quick-start', cells: [false, false, true, 'Apache 2.0', 'New Tailwind apps'] },
  { name: 'shadcn/ui', icon: <Mark name="shadcn" />, source: 'https://ui.shadcn.com/docs', cells: [false, false, 'You own the code', 'MIT', 'Owning every component'] },
  { name: 'Ant Design', icon: <Mark name="ant" />, source: 'https://ant.design/docs/react/introduce/', cells: [false, true, true, 'MIT', 'Dense admin screens'] },
  { name: 'Chakra UI', icon: <Mark name="chakra" />, source: 'https://chakra-ui.com/docs/get-started/installation', cells: [false, true, true, 'MIT', 'New apps with style props'] },
];

const SR = { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' } as const;

function Value({ value, own, row }: { value: Cell; own: boolean; row: number }) {
  if (typeof value === 'string') return <>{value}</>;
  return (
    <>
      {value ? (
        <Ink tone="ink" c={own ? 'success' : 'primary'} viewBox="0 0 24 24" strokes={['M4 13 L10 19 L20 6']} width={own ? 4 : 2.5} duration={0.4} delay={0.15 + row * 0.12} sx={{ width: own ? 28 : 20, height: own ? 28 : 20, mx: 'auto' }} />
      ) : (
        <Box component="span" aria-hidden sx={{ display: 'block', width: 14, height: 2, borderRadius: 1, mx: 'auto', bgcolor: 'text.secondary', opacity: 0.5 }} />
      )}
      <Box component="span" sx={SR}>{value ? 'Yes' : 'No'}</Box>
    </>
  );
}

export default function BrandCompare() {
  const [rival, setRival] = React.useState(2);
  const group = React.useId();
  const hide = (i: number) => (i === 0 || i === rival ? {} : { display: { xs: 'none', md: 'table-cell' } });
  const own = { bgcolor: scoop('success', 'tint'), color: 'text.primary', fontWeight: 700 } as const;
  const line = { borderTop: '1.5px dashed', borderColor: 'divider' } as const;
  return (
    <Box data-testid="brand-compare">
      <Box component="fieldset" sx={{ display: { xs: 'flex', md: 'none' }, flexWrap: 'wrap', gap: 1, border: 0, p: 0, m: 0, mb: 3, minWidth: 0 }}>
        <Box component="legend" sx={{ p: 0, mb: 1.5, color: 'text.secondary' }}>
          Compare Sorbet UI with
        </Box>
        {LIBRARIES.slice(1).map((lib, i) => (
          <Box
            component="label"
            key={lib.name}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              minHeight: 44,
              px: 1.75,
              borderRadius: 999,
              border: '1.5px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
              transition: 'background-color .2s, border-color .2s',
              '& svg': { width: 18, height: 18 },
              '&:has(:checked)': { borderColor: scoop('success', 'ink'), bgcolor: scoop('success', 'pastel') },
              '&:has(:focus-visible)': { outline: '3px solid', outlineColor: 'text.primary', outlineOffset: 2 },
            }}
          >
            <Box component="input" type="radio" name={group} checked={rival === i + 1} onChange={() => setRival(i + 1)} sx={SR} />
            {lib.icon}
            {lib.name}
          </Box>
        ))}
      </Box>
      <Box
        component="table"
        sx={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'center', fontSize: { xs: 15, md: 16 }, '& td, & th': { px: { xs: 1, md: 1.5 }, py: 2, overflowWrap: 'break-word' } }}
      >
        <Box component="caption" sx={SR}>
          Sorbet UI compared with Material UI, HeroUI, shadcn/ui, Ant Design and Chakra UI
        </Box>
        <thead>
          <tr>
            <Box component="td" sx={{ width: { xs: '34%', md: '20%' } }} />
            {LIBRARIES.map((lib, i) => (
              <Box component="th" scope="col" key={lib.name} sx={{ verticalAlign: 'bottom', fontWeight: 700, ...(i === 0 && { ...own, borderRadius: '24px 24px 0 0' }), ...hide(i) }}>
                <Box sx={{ display: 'grid', placeItems: 'center', width: 52, height: 52, mx: 'auto', mb: 1, borderRadius: '16px', border: '1.5px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>{lib.icon}</Box>
                {lib.name}
              </Box>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((label, r) => (
            <tr key={label}>
              <Box component="th" scope="row" sx={{ ...line, textAlign: 'left', fontWeight: 600, pl: '0 !important' }}>
                {label}
              </Box>
              {LIBRARIES.map((lib, i) => (
                <Box component="td" key={lib.name} sx={{ ...line, color: 'text.secondary', ...(i === 0 && own), ...(i === 0 && r === ROWS.length - 1 && { borderRadius: '0 0 24px 24px' }), ...hide(i) }}>
                  <Value value={lib.cells[r]} own={i === 0} row={r} />
                </Box>
              ))}
            </tr>
          ))}
        </tbody>
      </Box>
      <Typography color="text.secondary" sx={{ mt: 3, fontSize: 13 }}>
        Most of them have more components than our 36. Checked {CHECKED_ON}:{' '}
        {LIBRARIES.filter((l) => l.source).map((l, i) => (
          <React.Fragment key={l.name}>
            {i > 0 && ', '}
            <Link href={l.source} color="inherit">
              {l.name}
            </Link>
          </React.Fragment>
        ))}
        .
      </Typography>
    </Box>
  );
}
