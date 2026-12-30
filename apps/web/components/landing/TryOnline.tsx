'use client';
// One click, no install: posts a small Vite app to StackBlitz, which opens it running
// in a new tab. The app is plain Material UI with a switch between MUI's default theme
// and Sorbet's, so the visitor sees the swap in real code they can edit.
import { Button } from '@mui/material';
import Bolt from '@mui/icons-material/Bolt';

const APP = `import { useState } from 'react';
import {
  Alert, Avatar, Button, Card, CardContent, Checkbox, Chip, Container, CssBaseline,
  FormControlLabel, LinearProgress, Stack, Switch, TextField, ThemeProvider, Typography, createTheme,
} from '@mui/material';
import { lightTheme } from '@sorbet-ui/theme';

const muiTheme = createTheme();

export default function App() {
  const [sorbet, setSorbet] = useState(true);
  return (
    // The only change: which theme goes in here.
    <ThemeProvider theme={sorbet ? lightTheme : muiTheme}>
      <CssBaseline />
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Stack spacing={3}>
          <FormControlLabel
            control={<Switch checked={sorbet} onChange={(e) => setSorbet(e.target.checked)} />}
            label={sorbet ? 'Sorbet theme' : 'Default Material UI theme'}
          />
          <Card>
            <CardContent>
              <Stack spacing={2.5}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                  <Avatar>AL</Avatar>
                  <Typography variant="h6" sx={{ flex: 1 }}>Ada Lovelace</Typography>
                  <Chip label="Active" color="success" />
                </Stack>
                <TextField label="Email" defaultValue="ada@example.com" fullWidth />
                <LinearProgress variant="determinate" value={64} />
                <FormControlLabel control={<Checkbox defaultChecked />} label="Send a weekly summary" />
                <Alert severity="info">Edit src/App.jsx and this page updates.</Alert>
                <Stack direction="row" spacing={1.5}>
                  <Button variant="contained">Save</Button>
                  <Button variant="outlined">Cancel</Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </ThemeProvider>
  );
}
`;

export const STARTER: Record<string, string> = {
  'package.json': JSON.stringify(
    {
      name: 'sorbet-ui-starter',
      private: true,
      type: 'module',
      scripts: { dev: 'vite' },
      dependencies: {
        '@emotion/react': '^11.14.0',
        '@emotion/styled': '^11.14.1',
        '@mui/material': '^9.5.0',
        '@sorbet-ui/theme': '^0.1.1',
        react: '^19.0.0',
        'react-dom': '^19.0.0',
      },
      devDependencies: { '@vitejs/plugin-react': '^6.0.0', vite: '^8.0.0' },
      stackblitz: { startCommand: 'npm run dev' },
    },
    null,
    2,
  ),
  'index.html': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sorbet UI starter</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`,
  'vite.config.js': `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ plugins: [react()] });
`,
  'src/main.jsx': `import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
`,
  'src/App.jsx': APP,
};

export default function TryOnline() {
  return (
    <form action="https://stackblitz.com/run?file=src/App.jsx" method="post" target="_blank">
      <input type="hidden" name="project[title]" value="Sorbet UI starter" />
      <input type="hidden" name="project[description]" value="A Material UI app with the Sorbet theme" />
      <input type="hidden" name="project[template]" value="node" />
      {Object.entries(STARTER).map(([path, code]) => (
        <input key={path} type="hidden" name={`project[files][${path}]`} value={code} />
      ))}
      <Button type="submit" variant="outlined" size="large" startIcon={<Bolt />} aria-label="Try it online, opens StackBlitz in a new tab" sx={{ borderRadius: 999, px: 3, py: 1.4, fontWeight: 700, bgcolor: 'background.paper', whiteSpace: 'nowrap' }}>
        Try it online
      </Button>
    </form>
  );
}
