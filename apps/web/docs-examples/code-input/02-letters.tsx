'use client';
// @example {"title":"Letters and numbers","description":"mode accepts letters too. length sets the number of cells."}
import { CodeInput } from '@sorbet-ui/react';

export default function Letters() {
  return <CodeInput label="Invite code" length={5} mode="alphanumeric" defaultValue="MINT" />;
}
