'use client';
// @example {"title":"Status dot","description":"variant dot shows a small dot instead of a number. Say the status in text too."}
import { Stack } from '@mui/material';
import { Avatar, Badge } from '@sorbet-ui/react';

export default function StatusDot() {
  return (
    <Stack direction="row" spacing={3}>
      <Badge variant="dot" color="success" overlap="circular">
        <Avatar aria-label="Mina, online">MI</Avatar>
      </Badge>
      <Badge variant="dot" color="warning" overlap="circular">
        <Avatar aria-label="Oren, away">OR</Avatar>
      </Badge>
    </Stack>
  );
}
