import Chart from 'react-apexcharts';
import { formatMonthLabel } from '../utils/monthUtils';

export default function PrevalenceLineChart({ title, series, monthKeys, color, subtitle }) {
  if (!monthKeys.length || !series.length) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex items-center justify-center h-[380px]">
        <p className="text-gray-400 text-sm">Upload file dengan mapping bulan untuk melihat grafik prevalensi</p>
      </div>
    );
  }

  const categories = monthKeys.map(formatMonthLabel);

  const options = {
    chart: {
      type: 'line',
      toolbar: { show: true, tools: { download: true, zoom: false, pan: false, reset: false } },
      fontFamily: 'inherit',
    },
    stroke: { curve: 'smooth', width: 3 },
    markers: { size: 5, hover: { size: 7 } },
    xaxis: {
      categories,
      labels: { style: { fontSize: '11px' } },
    },
    yaxis: {
      title: { text: 'Prevalensi (%)' },
      min: 0,
      labels: { formatter: (val) => `${val.toFixed(1)}%` },
    },
    tooltip: {
      y: { formatter: (val) => `${val}%` },
    },
    colors: [color],
    grid: { borderColor: '#f1f5f9' },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${val}%`,
      style: { fontSize: '11px', fontWeight: 600 },
      offsetY: -8,
    },
    title: {
      text: title,
      align: 'left',
      style: { fontSize: '16px', fontWeight: 700, color: '#1f2937' },
    },
    subtitle: {
      text: subtitle,
      align: 'left',
      style: { fontSize: '12px', color: '#9ca3af' },
    },
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <Chart options={options} series={series} type="line" height={350} />
    </div>
  );
}
