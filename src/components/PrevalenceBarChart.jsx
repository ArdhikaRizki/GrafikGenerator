import Chart from 'react-apexcharts';
import { formatMonthLabel } from '../utils/monthUtils';

export default function PrevalenceBarChart({ stuntingSeries, wastingSeries, monthKeys }) {
  if (!monthKeys.length) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex items-center justify-center h-[400px]">
        <p className="text-gray-400 text-sm">Upload file dengan mapping bulan untuk melihat grafik</p>
      </div>
    );
  }

  const categories = monthKeys.map(formatMonthLabel);

  const options = {
    chart: {
      type: 'bar',
      toolbar: { show: true, tools: { download: true, zoom: false, pan: false, reset: false } },
      fontFamily: 'inherit',
    },
    plotOptions: {
      bar: {
        horizontal: false,
        borderRadius: 6,
        columnWidth: '60%',
        dataLabels: { position: 'top' },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${val}%`,
      offsetY: -20,
      style: { fontSize: '11px', fontWeight: 600, colors: ['#374151'] },
    },
    xaxis: {
      categories,
      labels: { style: { fontSize: '11px' } },
    },
    yaxis: {
      title: { text: 'Prevalensi (%)' },
      min: 0,
      labels: { formatter: (val) => `${val.toFixed(1)}%` },
    },
    colors: ['#EF4444', '#F97316'],
    legend: { position: 'top', fontSize: '13px' },
    tooltip: {
      y: { formatter: (val) => `${val}%` },
    },
    grid: { borderColor: '#f1f5f9' },
    title: {
      text: 'Prevalensi Stunting vs Wasting per Bulan',
      align: 'left',
      style: { fontSize: '16px', fontWeight: 700, color: '#1f2937' },
    },
    subtitle: {
      text: 'Perbandingan persentase kasus dari total balita',
      align: 'left',
      style: { fontSize: '12px', color: '#9ca3af' },
    },
  };

  const series = [
    {
      name: 'Stunting',
      data: stuntingSeries.map((s) => s.prevalence),
    },
    {
      name: 'Wasting',
      data: wastingSeries.map((s) => s.prevalence),
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <Chart options={options} series={series} type="bar" height={400} />
    </div>
  );
}
