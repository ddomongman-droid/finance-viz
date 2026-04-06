import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parseString } from 'xml2js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const XML_PATH = join('c:', 'Users', 'ktk11', 'OneDrive', '문서', 'cursor', '오픈다트', 'corp.xml');
const OUT_PATH = join(__dirname, '..', 'public', 'corps.json');

// On Vercel (or any environment without the source XML), skip regeneration
// if corps.json already exists — it was committed to the repository.
if (!existsSync(XML_PATH)) {
  if (existsSync(OUT_PATH)) {
    console.log('ℹ corps.xml not found — using committed public/corps.json');
    process.exit(0);
  }
  console.error('✗ corps.xml not found and public/corps.json is missing. Cannot build.');
  process.exit(1);
}

const xml = readFileSync(XML_PATH, 'utf-8');

parseString(xml, { explicitArray: false, trim: true }, (err, result) => {
  if (err) {
    console.error('XML parsing failed:', err);
    process.exit(1);
  }

  const root = result?.result ?? result;
  const lists = root?.list ?? [];
  const items = Array.isArray(lists) ? lists : [lists];

  const corps = items
    .filter((item) => item?.corp_code && item?.corp_name)
    .map((item) => ({
      corp_code: item.corp_code,
      corp_name: item.corp_name,
      corp_eng_name: item.corp_eng_name || '',
      stock_code: item.stock_code || '',
    }));

  writeFileSync(OUT_PATH, JSON.stringify(corps, null, 0), 'utf-8');
  console.log(`✓ Wrote ${corps.length} companies to public/corps.json`);
});
