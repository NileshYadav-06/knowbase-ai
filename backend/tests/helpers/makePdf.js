// Builds a small but real PDF for the tests.
// pages: one list of text lines per page, e.g. [['Page one'], ['Page two', 'Second line']]
// An empty list makes a page without text, like a scanned page.
export function makePdf(pages) {
  const objects = [];
  // Object 1 is the start of the PDF, 2 the list of pages, 3 the font.
  // After that, every page uses two objects: the page and its content.
  const pageNumbers = pages.map((_, index) => 4 + index * 2);

  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push(
    `<< /Type /Pages /Kids [${pageNumbers.map((n) => `${n} 0 R`).join(' ')}] /Count ${pages.length} >>`,
  );
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');

  pages.forEach((lines, index) => {
    const contentNumber = pageNumbers[index] + 1;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentNumber} 0 R ` +
        '/Resources << /Font << /F1 3 0 R >> >> >>',
    );

    // "Tj" draws one line of text, "T*" moves down to the next line
    const textCommands = lines.map((line) => `(${line.replace(/[\\()]/g, '\\$&')}) Tj T*`).join('\n');
    const content = lines.length > 0 ? `BT /F1 12 Tf 14 TL 72 720 Td\n${textCommands}\nET` : '';
    objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  });

  // A PDF ends with a table that says at which byte every object starts
  let file = '%PDF-1.4\n';
  const offsets = objects.map((object, index) => {
    const offset = file.length;
    file += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const tableStart = file.length;
  const tableRows = offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${tableRows}`;
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${tableStart}\n%%EOF`;

  return Buffer.from(file, 'latin1');
}
