import fs from 'fs/promises';
import path from 'path';
import mammoth from 'mammoth';
import { extractText as extractPdfText } from 'unpdf';

export async function extractText(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase();

  if (ext === '.txt') {
    return await fs.readFile(filePath, 'utf-8');
  }

  if (ext === '.pdf') {
    const buffer = await fs.readFile(filePath);
    const { text } = await extractPdfText(new Uint8Array(buffer), { mergePages: true });
    return text;
  }

  if (ext === '.docx' || ext === '.doc') {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  }

  throw new Error('Unsupported file type');
}
