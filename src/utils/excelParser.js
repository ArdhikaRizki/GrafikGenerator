import * as XLSX from 'xlsx';

const TARGET_SHEET = 'REKAP STATUS GIZI';

export async function parseExcelFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        const sheetName = workbook.SheetNames.find(
          (name) => name.toUpperCase().trim() === TARGET_SHEET.toUpperCase().trim(),
        );

        if (!sheetName) {
          reject(
            new Error(
              `Sheet "${TARGET_SHEET}" tidak ditemukan di file "${file.name}". Sheet tersedia: ${workbook.SheetNames.join(', ')}`,
            ),
          );
          return;
        }

        const sheet = workbook.Sheets[sheetName];
        const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

        if (rawData.length < 2) {
          reject(new Error(`Sheet "${TARGET_SHEET}" di file "${file.name}" kosong atau tidak memiliki data.`));
          return;
        }

        const records = normalizeRows(rawData, file.name);
        resolve({ fileName: file.name, records });
      } catch (err) {
        reject(new Error(`Gagal memproses file "${file.name}": ${err.message}`));
      }
    };

    reader.onerror = () => reject(new Error(`Gagal membaca file "${file.name}".`));
    reader.readAsArrayBuffer(file);
  });
}

function normalizeRows(rawData, fileName) {
  const headerRowIndex = findHeaderRow(rawData);
  if (headerRowIndex === -1) {
    throw new Error('Tidak dapat menemukan baris header yang mengandung "Posyandu".');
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

  let metricMap = buildMetricMap(rawHeaders, posIndex, hasSubHeader, nextRow);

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

function findHeaderRow(rawData) {
  for (let i = 0; i < Math.min(rawData.length, 10); i++) {
    const row = rawData[i];
    if (!row) continue;
    const found = row.some((cell) => String(cell).trim().toLowerCase().includes('posyandu'));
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
