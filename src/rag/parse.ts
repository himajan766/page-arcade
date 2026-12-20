// Turn an uploaded file into markdown-ish text that the chunker understands.
import * as pdfjs from 'pdfjs-dist';

export async function parseFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.md') || name.endsWith('.txt')) return file.text();
  if (name.endsWith('.pdf')) return parsePdf(await file.arrayBuffer());
  throw new Error(`Unsupported file type: ${file.name} (use PDF, Markdown or text)`);
}

// Each PDF page becomes a "## Page N" section, so citations can point to a page.
async function parsePdf(data: ArrayBuffer): Promise<string> {
  pdfjs.GlobalWorkerOptions.workerSrc ||= new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
  const doc = await pdfjs.getDocument({ data }).promise;
  const pages: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const content = await (await doc.getPage(p)).getTextContent();
    const text = content.items.map((it) => ('str' in it ? it.str : '')).join(' ');
    pages.push(`## Page ${p}\n\n${text}`);
  }
  return pages.join('\n\n');
}
