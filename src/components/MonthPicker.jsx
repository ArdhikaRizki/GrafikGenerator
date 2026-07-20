import { useState } from 'react';
import { MONTHS_ID, extractMonthFromFilename, extractYearFromFilename, buildMonthKey } from '../utils/monthUtils';

export default function MonthPicker({ files, monthMap, onUpdate }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-1">Mapping Bulan per File</h3>
      <p className="text-xs text-gray-400 mb-4">
        Tentukan bulan & tahun untuk setiap file. Otomatis terdeteksi dari nama file.
      </p>
      <div className="space-y-3">
        {files.map((f) => (
          <FileMonthRow key={f.name} file={f} monthMap={monthMap} onUpdate={onUpdate} />
        ))}
      </div>
    </div>
  );
}

function FileMonthRow({ file, monthMap, onUpdate }) {
  const mapping = monthMap[file.name];
  const detectedMonth = extractMonthFromFilename(file.name);
  const detectedYear = extractYearFromFilename(file.name);

  const [month, setMonth] = useState(mapping?.month || detectedMonth || new Date().getMonth() + 1);
  const [year, setYear] = useState(mapping?.year || detectedYear);

  const handleChange = (newMonth, newYear) => {
    setMonth(newMonth);
    setYear(newYear);
    onUpdate(file.name, { month: newMonth, year: newYear, key: buildMonthKey(newYear, newMonth) });
  };

  return (
    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gray-50 border border-gray-100">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{file.name}</p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <select
          value={month}
          onChange={(e) => handleChange(parseInt(e.target.value, 10), year)}
          className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        >
          {MONTHS_ID.map((name, i) => (
            <option key={i} value={i + 1}>{name}</option>
          ))}
        </select>
        <input
          type="number"
          value={year}
          min={2000}
          max={2099}
          onChange={(e) => handleChange(month, parseInt(e.target.value, 10) || year)}
          className="w-20 text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        />
      </div>
    </div>
  );
}
