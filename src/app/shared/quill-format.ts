import Quill from 'quill';

export function importQuillFormatWithWhitelist(path: string) {
  const format = Quill.import(path);

  if (
    format === null ||
    (typeof format !== 'function' && typeof format !== 'object')
  ) {
    throw new TypeError(`Invalid Quill format "${path}".`);
  }

  return Object.assign(format, { whitelist: [] as string[] });
}