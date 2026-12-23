export const PDF_FILE_ENCODING: BufferEncoding = 'latin1'

export const PDF_FILE_HEAD: string = '%PDF-1.4\n'

export const PDF_FILE_PAGES: string[] = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
]

export const PDF_FILE_FONT: string =
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'

export const PDF_FILE_PACKED: string = ' /FlateDecode'

export const PDF_FILE_ZLIB_HEAD: number[] = [0x78, 0x9c]

export const PDF_FILE_ZLIB_LAST: number[] = [0x03, 0x00]

export const PDF_FILE_MEGABYTE: number = 1024 * 1024

export const PDF_FILE_FIRST_ENTRY: string = '0000000000 65535 f \n'

export const PDF_FILE_OFFSET_DIGITS: number = 10

export const pdfFileText = (lines: string[]): string =>
  lines.length === 0
    ? ''
    : `BT /F1 12 Tf 72 720 Td ${lines.map((line) => `(${line}) Tj 0 -16 Td`).join(' ')} ET`
