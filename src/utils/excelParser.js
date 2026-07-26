import * as XLSX from 'xlsx';

const STATUS_SHEET = 'REKAP STATUS GIZI';
const SASARAN_SHEET = 'DAFTAR SASARAN';

export async function parseExcelFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        const statusRecords = parseStatusSheet(workbook, file.name);
        const sasaranMap = parseSasaranSheet(workbook, file.name);

        resolve({
          fileName: file.name,
          records: statusRecords,
          sasaran: sasaranMap,
        });
      } catch (err) {
        reject(new Error(`Gagal memproses file "${file.name}": ${err.message}`));
      }
    };

    reader.onerror = () => reject(new Error(`Gagal membaca file "${file.name}".`));
    reader.readAsArrayBuffer(file);
  });
}

function parseStatusSheet(workbook, fileName) {
  const sheetName = workbook.SheetNames.find(
    (name) => name.toUpperCase().trim() === STATUS_SHEET.toUpperCase().trim(),
  );

  if (!sheetName) {
    throw new Error(
      `Sheet "${STATUS_SHEET}" tidak ditemukan. Sheet tersedia: ${workbook.SheetNames.join(', ')}`,
    );
  }

  const sheet = workbook.Sheets[sheetName];
  const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  if (rawData.length < 2) {
    throw new Error(`Sheet "${STATUS_SHEET}" kosong.`);
  }

  return normalizeStatusRows(rawData, fileName);
}

function normalizeStatusRows(rawData, fileName) {
  const headerRowIndex = findHeaderRow(rawData, 'posyandu');
  if (headerRowIndex === -1) {
    throw new Error('Tidak dapat menemukan baris header yang mengandung "Posyandu" di sheet REKAP STATUS GIZI.');
  }

  const rawHeaders = rawData[headerRowIndex].map((h) => String(h).trim());
  const nextRow = rawData[headerRowIndex + 1];

  const hasSubHeader =
    nextRow &&
    nextRow.some((cell) => {
      const s = String(cell).trim().toLowerCase();
      return s === 'l' || s === 'p' || s === 'laki-laki' || s === 'perempuan' || s === 'lk' || s === 'pr';
    });

  const posIndex = rawHeaders.findIndex((h) => h.toLowerCase().includes('posyandu'));
  if (posIndex === -1) {
    throw new Error('Kolom "Posyandu" tidak ditemukan di header.');
  }

  const metricMap = buildMetricMap(rawHeaders, posIndex, hasSubHeader, nextRow);

  const startRow = hasSubHeader ? headerRowIndex + 2 : headerRowIndex + 1;
  const records = [];

  for (let i = startRow; i < rawData.length; i++) {
    const row = rawData[i];
    if (!row || row.length === 0) continue;

    const posyandu = String(row[posIndex] || '').trim();
    if (!posyandu || posyandu.toLowerCase() === 'jumlah' || posyandu.toLowerCase() === 'total') continue;

    const record = { Posyandu: posyandu, _source: fileName };

    for (const { key, colIndex } of metricMap) {
      const val = parseInt(row[colIndex], 10);
      record[key] = isNaN(val) ? 0 : val;
    }

    records.push(record);
  }

  return records;
}

function parseSasaranSheet(workbook, fileName) {
  const sheetName = workbook.SheetNames.find(
    (name) => name.toUpperCase().trim() === SASARAN_SHEET.toUpperCase().trim(),
  );

  if (!sheetName) {
    console.warn(`Sheet "${SASARAN_SHEET}" tidak ditemukan di file "${fileName}".`);
    return {};
  }

  const sheet = workbook.Sheets[sheetName];
  const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  if (rawData.length < 2) {
    console.warn(`Sheet "${SASARAN_SHEET}" kosong di file "${fileName}".`);
    return {};
  }

  return normalizeSasaranRows(rawData, fileName);
}

function normalizeSasaranRows(rawData, fileName) {
  const headerRowIndex = findHeaderRow(rawData, 'posyandu');
  if (headerRowIndex === -1) {
    console.warn(`Header "Posyandu" tidak ditemukan di sheet DAFTAR SASARAN file "${fileName}".`);
    return {};
  }

  const rawHeaders = rawData[headerRowIndex].map((h) => String(h).trim());
  const nextRow = rawData[headerRowIndex + 1];
  const nextRow2 = rawData[headerRowIndex + 2];

  const posIndex = rawHeaders.findIndex((h) => h.toLowerCase().includes('posyandu'));
  if (posIndex === -1) {
    console.warn('Kolom "Posyandu" tidak ditemukan.');
    return {};
  }

  let jumlahColIndex = -1;

  for (let col = rawHeaders.length - 1; col > posIndex; col--) {
    const h1 = rawHeaders[col].toLowerCase();
    const h2 = nextRow ? String(nextRow[col] || '').trim().toLowerCase() : '';
    const h3 = nextRow2 ? String(nextRow2[col] || '').trim().toLowerCase() : '';

    if (h1.includes('jumlah') || h2.includes('jumlah') || h3.includes('jumlah')) {
      jumlahColIndex = col;
      break;
    }
  }

  if (jumlahColIndex === -1) {
    for (let col = rawHeaders.length - 1; col > posIndex; col--) {
      const h1 = rawHeaders[col].toLowerCase();
      const h2 = nextRow ? String(nextRow[col] || '').trim().toLowerCase() : '';
      const h3 = nextRow2 ? String(nextRow2[col] || '').trim().toLowerCase() : '';

      if (h1.includes('total') || h2.includes('total') || h3.includes('total')) {
        jumlahColIndex = col;
        break;
      }
    }
  }

  if (jumlahColIndex === -1) {
    jumlahColIndex = rawHeaders.length - 1;
    console.warn(`Kolom "Jumlah" tidak ditemukan, menggunakan kolom terakhir (index ${jumlahColIndex}).`);
  }

  const subHeaderRow = nextRow;
  const subHeaderRow2 = nextRow2;
  
  const isGenderHeader = (s) => {
    const lower = s.toLowerCase();
    return lower === 'l' || lower === 'p' || lower === 'lp' || lower === 'laki-laki' || lower === 'perempuan' || lower === 'lk' || lower === 'pr' || lower === 'l+p' || lower === 'laki-laki+perempuan' || lower === 'lk+pr';
  };

  const hasGenderSubHeader =
    (subHeaderRow && subHeaderRow.some((cell) => isGenderHeader(String(cell).trim()))) ||
    (subHeaderRow2 && subHeaderRow2.some((cell) => isGenderHeader(String(cell).trim())));

  let dataStartRow = headerRowIndex + 1;
  if (hasGenderSubHeader) {
    const genderRow = (subHeaderRow2 && subHeaderRow2.some((cell) => isGenderHeader(String(cell).trim()))) ? subHeaderRow2 : subHeaderRow;
    dataStartRow = genderRow === subHeaderRow ? headerRowIndex + 2 : headerRowIndex + 3;
    
    const genderHeaders = genderRow.map((h) => String(h).trim());
    let lpColIndex = -1;
    for (let col = rawHeaders.length - 1; col > posIndex; col--) {
      const sh = genderHeaders[col].toLowerCase();
      if (sh === 'lp' || sh === 'l+p' || sh === 'laki-laki+perempuan' || sh === 'lk+pr') {
        lpColIndex = col;
        break;
      }
    }
    if (lpColIndex !== -1) {
      jumlahColIndex = lpColIndex;
    }
  }

  const sasaranMap = {};

  for (let i = dataStartRow; i < rawData.length; i++) {
    const row = rawData[i];
    if (!row || row.length === 0) continue;

    const posyandu = String(row[posIndex] || '').trim();
    if (!posyandu || posyandu.toLowerCase() === 'jumlah' || posyandu.toLowerCase() === 'total') continue;

    const val = parseInt(row[jumlahColIndex], 10);
    sasaranMap[posyandu] = isNaN(val) ? 0 : val;
  }

  return sasaranMap;
}

function findHeaderRow(rawData, keyword) {
  for (let i = 0; i < Math.min(rawData.length, 10); i++) {
    const row = rawData[i];
    if (!row) continue;
    const found = row.some((cell) => String(cell).trim().toLowerCase().includes(keyword));
    if (found) return i;
  }
  return -1;
}

function buildMetricMap(headers, posIndex, hasSubHeader, nextRow) {
  const metricMap = [];

  for (let col = posIndex + 1; col < headers.length; col++) {
    let headerVal = headers[col];

    if (!headerVal || headerVal === '' || headerVal.toLowerCase() === 'no') {
      headerVal = nextRow ? String(nextRow[col] || '').trim() : '';
    }

    if (!headerVal || headerVal === '') continue;

    const normalizedName = normalizeMetricName(headerVal);
    if (!normalizedName) continue;

    if (hasSubHeader && nextRow) {
      const subHeader = String(nextRow[col] || '').trim().toLowerCase();
      if (subHeader === 'l' || subHeader === 'laki-laki' || subHeader === 'lk') {
        metricMap.push({ key: `${normalizedName} (L)`, colIndex: col });
      } else if (subHeader === 'p' || subHeader === 'perempuan' || subHeader === 'pr') {
        metricMap.push({ key: `${normalizedName} (P)`, colIndex: col });
      } else {
        metricMap.push({ key: normalizedName, colIndex: col });
      }
    } else {
      metricMap.push({ key: normalizedName, colIndex: col });
    }
  }

  return metricMap;
}

function normalizeMetricName(name) {
  const cleaned = String(name).trim();
  if (!cleaned) return null;

  const lower = cleaned.toLowerCase();
  if (lower === 'no' || lower === 'no.' || lower === 'no ') return null;

  return cleaned;
}
