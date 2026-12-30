'use client';
// @example {"title":"Limits","description":"accept, maxSize and maxFiles also apply to dropped files. Refused files are explained under the drop zone."}
import { FileUpload } from '@sorbet-ui/react';

export default function Limits() {
  return (
    <FileUpload
      label="Photos"
      helperText="Up to 3 images, 2 MB each"
      accept="image/*"
      multiple
      maxFiles={3}
      maxSize={2_000_000}
      style={{ maxWidth: 420 }}
    />
  );
}
