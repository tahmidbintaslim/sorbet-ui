'use client';
// @example {"title":"Basic","description":"Render one Toaster near the root of your app, then call toast() from any event handler."}
import { Button, toast, Toaster } from '@sorbet-ui/react';

export default function Basic() {
  return (
    <>
      <Button onClick={() => toast('Link copied')}>Copy link</Button>
      <Toaster />
    </>
  );
}
