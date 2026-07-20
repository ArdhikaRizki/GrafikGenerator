import { useState, useMemo, useCallback } from 'react';
import FileUpload from './components/FileUpload';
import FileList from './components/FileList';
import MonthPicker from './components/MonthPicker';
import StackedBarChart from './components/StackedBarChart';
import DonutChart from './components/DonutChart';
import PrevalenceLineChart from './components/PrevalenceLineChart';
import { parseExcelFile } from './utils/excelParser';
import {
  aggregateByPosyandu,
  getMetricNames,
  buildStackedBarData,
  buildDonutData,
  computePrevalenceByMonth,
} from './utils/aggregator';
import {
  extractMonthFromFilename,
  extractYearFromFilename,
  buildMonthKey,
} from './utils/monthUtils';

export default function App() {
  const [files, setFiles] = useState([]);
  const [allRecords, setAllRecords] = useState([]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [monthMap, setMonthMap] = useState({});

  const handleFilesAdded = useCallback(
    async (newFiles) => {
      setLoading(true);
      setErrors([]);

      const newRecords = [];
      const newErrors = [];
      const newMonthMap = {};

      for (const file of newFiles) {
        try {
          const result = await parseExcelFile(file);
          result.records.forEach((r) => (r._source = file.name));
          newRecords.push(...result.records);

          const m = extractMonthFromFilename(file.name);
          const y = extractYearFromFilename(file.name);
          newMonthMap[file.name] = {
            month: m || new Date().getMonth() + 1,
            year: y,
            key: buildMonthKey(y, m || new Date().getMonth() + 1),
          };

          setFiles((prev) => {
            const exists = prev.some((f) => f.name === file.name);
            return exists ? prev : [...prev, file];
          });
        } catch (err) {
          newErrors.push(err.message);
        }
      }

      if (newRecords.length > 0) {
        setAllRecords((prev) => [...prev, ...newRecords]);
      }

      if (Object.keys(newMonthMap).length > 0) {
        setMonthMap((prev) => ({ ...prev, ...newMonthMap }));
      }

      if (newErrors.length > 0) {
        setErrors(newErrors);
      }

      setLoading(false);
    },
    [],
  );

  const handleRemove = useCallback((fileName) => {
    setFiles((prev) => prev.filter((f) => f.name !== fileName));
    setAllRecords((prev) => prev.filter((r) => r._source !== fileName));
    setMonthMap((prev) => {
      const next = { ...prev };
      delete next[fileName];
      return next;
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setFiles([]);
    setAllRecords([]);
    setErrors([]);
    setMonthMap({});
  }, []);

  const handleMonthUpdate = useCallback((fileName, mapping) => {
    setMonthMap((prev) => ({ ...prev, [fileName]: mapping }));
  }, []);

  const aggregated = useMemo(() => aggregateByPosyandu(allRecords), [allRecords]);
  const metrics = useMemo(() => getMetricNames(aggregated), [aggregated]);
  const barData = useMemo(() => buildStackedBarData(aggregated, metrics), [aggregated, metrics]);
  const donutTotals = useMemo(() => buildDonutData(aggregated, metrics), [aggregated, metrics]);

  const recordsByMonth = useMemo(() => {
    const grouped = {};
    for (const record of allRecords) {
      const mapping = monthMap[record._source];
      if (!mapping) continue;
      const key = mapping.key;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(record);
    }
    return grouped;
  }, [allRecords, monthMap]);

  const prevalenceData = useMemo(
    () => computePrevalenceByMonth(recordsByMonth, metrics),
    [recordsByMonth, metrics],
  );

  const hasPrevalenceData =
    prevalenceData.monthKeys.length > 0 &&
    (prevalenceData.stuntingSeries.some((s) => s.total > 0) ||
      prevalenceData.wastingSeries.some((s) => s.total > 0));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-blue-600 text-white">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard Statistik Gizi</h1>
              <p className="text-sm text-gray-500">Rekap status gizi dari data posyandu</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {errors.length > 0 && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <svg className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div>
                <h3 className="text-sm font-semibold text-red-800">Peringatan</h3>
                <ul className="mt-1 text-sm text-red-700 space-y-1">
                  {errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <FileUpload onFilesAdded={handleFilesAdded} />
          </div>
          <div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 h-full">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Ringkasan Data</h3>
              <div className="space-y-3">
                <SummaryItem label="File Terupload" value={files.length} icon="file" />
                <SummaryItem label="Total Record" value={allRecords.length} icon="rows" />
                <SummaryItem label="Posyandu" value={aggregated.length} icon="map" />
                <SummaryItem label="Metrik Gizi" value={metrics.length} icon="chart" />
              </div>
            </div>
          </div>
        </div>

        <FileList files={files} onRemove={handleRemove} onClearAll={handleClearAll} />

        {files.length > 0 && (
          <div className="mt-6">
            <MonthPicker files={files} monthMap={monthMap} onUpdate={handleMonthUpdate} />
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-sm text-gray-600">Memproses file...</span>
          </div>
        )}

        {hasPrevalenceData && (
          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-800 mb-5">Grafik Prevalensi per Bulan</h2>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <PrevalenceLineChart
                title="Prevalensi Stunting"
                subtitle="Persentase balita stunting dari total sasaran"
                series={[
                  {
                    name: 'Stunting',
                    data: prevalenceData.stuntingSeries.map((s) => s.prevalence),
                  },
                ]}
                monthKeys={prevalenceData.monthKeys}
                color="#EF4444"
              />
              <PrevalenceLineChart
                title="Prevalensi Wasting"
                subtitle="Persentase balita wasting/gizi buruk dari total sasaran"
                series={[
                  {
                    name: 'Wasting',
                    data: prevalenceData.wastingSeries.map((s) => s.prevalence),
                  },
                ]}
                monthKeys={prevalenceData.monthKeys}
                color="#F97316"
              />
            </div>

            <div className="mt-6">
              <PrevalenceLineChart
                title="Stunting vs Wasting"
                subtitle="Perbandingan tren prevalensi stunting dan wasting"
                series={[
                  {
                    name: 'Stunting',
                    data: prevalenceData.stuntingSeries.map((s) => s.prevalence),
                  },
                  {
                    name: 'Wasting',
                    data: prevalenceData.wastingSeries.map((s) => s.prevalence),
                  },
                ]}
                monthKeys={prevalenceData.monthKeys}
                color="#8B5CF6"
              />
            </div>
          </div>
        )}

        {aggregated.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-6">
            <h2 className="text-xl font-bold text-gray-800">Rekap per Posyandu</h2>
            <div className="overflow-x-auto">
              <DataTable data={aggregated} metrics={metrics} />
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2">
                <StackedBarChart categories={barData.categories} series={barData.series} />
              </div>
              <div>
                <DonutChart totals={donutTotals} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function SummaryItem({ label, value, icon }) {
  const icons = {
    file: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    rows: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
      </svg>
    ),
    map: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    chart: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-gray-600">
        {icons[icon]}
        <span className="text-sm">{label}</span>
      </div>
      <span className="text-lg font-bold text-gray-900">{value}</span>
    </div>
  );
}

function DataTable({ data, metrics }) {
  const displayMetrics = metrics.slice(0, 12);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Tabel Agregat per Posyandu</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-3 font-semibold text-gray-700 sticky left-0 bg-white z-10">
                Posyandu
              </th>
              {displayMetrics.map((m) => (
                <th key={m} className="text-right py-3 px-3 font-semibold text-gray-700 whitespace-nowrap">
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((row, i) => (
              <tr key={i} className="hover:bg-gray-50 transition-colors">
                <td className="py-2.5 px-3 font-medium text-gray-800 sticky left-0 bg-white z-10">
                  {row.Posyandu}
                </td>
                {displayMetrics.map((m) => (
                  <td key={m} className="text-right py-2.5 px-3 text-gray-600 tabular-nums">
                    {row[m] || 0}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
