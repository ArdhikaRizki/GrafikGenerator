const MONTH_MAP = {
  jan: 1, januari: 1, january: 1,
  feb: 2, februari: 2, february: 2, peb: 2,
  mar: 3, maret: 3, march: 3,
  apr: 4, april: 4,
  mei: 5, may: 5,
  jun: 6, juni: 6, june: 6,
  jul: 7, juli: 7, july: 7,
  agu: 8, agustus: 8, agt: 8, august: 8,
  sep: 9, september: 9,
  okt: 10, oktober: 10, oct: 10, october: 10,
  nov: 11, nop: 11, nopember: 11, november: 11,
  des: 12, desember: 12, dec: 12, december: 12,
};

export const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function extractMonthFromFilename(fileName) {
  const lower = fileName.toLowerCase().replace(/[_\-\.]/g, ' ');
  const words = lower.split(/\s+/).filter(Boolean);

  for (const word of words) {
    const cleaned = word.replace(/[^a-z]/g, '');
    if (MONTH_MAP[cleaned]) {
      return MONTH_MAP[cleaned];
    }
  }

  const yearMatch = lower.match(/(20\d{2})/);
  const monthNumMatch = lower.match(/\b(0?[1-9]|1[0-2])\b/);
  if (monthNumMatch && yearMatch) {
    return parseInt(monthNumMatch[1], 10);
  }

  for (const word of words) {
    const num = parseInt(word, 10);
    if (num >= 1 && num <= 12) return num;
  }

  return null;
}

export function extractYearFromFilename(fileName) {
  const match = fileName.match(/(20\d{2})/);
  return match ? parseInt(match[1], 10) : new Date().getFullYear();
}

export function buildMonthKey(year, month) {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-');
  return `${MONTHS_ID[parseInt(month, 10) - 1]} ${year}`;
}
