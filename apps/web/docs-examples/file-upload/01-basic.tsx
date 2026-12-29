'use client';
// @example {"title":"Basic","description":"Drop files or browse. The list and the remove buttons are built in; uploading is up to your code."}
import { FileUpload } from '@sorbet-ui/react';

export default function Basic() {
  return <FileUpload label="Attachments" multiple style={{ maxWidth: 420 }} />;
}
