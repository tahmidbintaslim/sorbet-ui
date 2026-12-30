'use client';
// @example {"title":"Promise","description":"One toast that goes from loading to success or error."}
import { Button, toast, Toaster } from '@sorbet-ui/react';

const upload = () => new Promise((resolve) => setTimeout(resolve, 2000));

export default function PromiseToast() {
  return (
    <>
      <Button
        onClick={() =>
          toast.promise(upload(), {
            loading: 'Uploading photo',
            success: 'Photo uploaded',
            error: 'The upload failed',
          })
        }
      >
        Upload photo
      </Button>
      <Toaster />
    </>
  );
}
