import { readFileSync } from 'fs';
import { join } from 'path';
import type { Corp } from './types';

export function getCorpsFromFile(): Corp[] {
  try {
    const filePath = join(process.cwd(), 'public', 'corps.json');
    const raw = readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as Corp[];
  } catch {
    return [];
  }
}
