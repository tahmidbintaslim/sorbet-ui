'use client';
// @example {"title":"Basic","description":"Type or paste a code. onComplete runs when the last cell is filled."}
import * as React from 'react';
import { CodeInput } from '@sorbet-ui/react';

export default function Basic() {
  const [done, setDone] = React.useState(false);
  return (
    <CodeInput
      label="Verification code"
      helperText={done ? 'Checking the code' : 'We sent it to your phone'}
      onChange={() => setDone(false)}
      onComplete={() => setDone(true)}
    />
  );
}
