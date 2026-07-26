import Chart from 'react-apexcharts';
import { formatMonthLabel } from '../utils/monthUtils';

export default function MonthlyTotalsBarChart({ stuntingSeries, wastingSeries, monthKeys }) {
  if (!monthKeys.length) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex items-center justify-center h-[400px]">
        <p className="text-gray-400 text-sm">Upload file untuk melihat grafik</p>
      </div>
    );
  }

  const categories = monthKeys.map(formatMonthLabel);

  const stuntingCases = stuntingSeries.map((s) => s.total);
  const wastingCases = wastingSeries.map((s) => s.total);
  const normalCases = stuntingSeries.map((s) => {
    const other = s.balitaTotal - s.total - (wastingSeries[stuntingSeries.indexOf(s)]?.total || 0);
    return Math.max(0, other);
  });

  const options = {
    chart: {
      type: 'bar',
      stacked: true,
      toolbar: { show: true, tools: { download: true, zoom: false, pan: false, reset: false } },
      fontFamily: 'inherit',
    },
    plotOptions: {
      bar: {
        horizontal: false,
        borderRadius: 4,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'last',
        columnWidth: '55%',
      },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories,
      labels: { style: { fontSize: '11px' } },
    },
    yaxis: {
      title: { text: 'Jumlah Balita' },
      labels: { formatter: (val) => Math.round(val).toLocaleString('id-ID') },
    },
    colors: ['#EF4444', '#F97316', '#22C55E'],
    legend: { position: 'top', fontSize: '13px' },
    tooltip: {
      y: { formatter: (val) => `${val.toLocaleString('id-ID')} jiwa` },
    },
    grid: { borderColor: '#f1f5f9' },
    title: {
      text: 'Total Kasus per Bulan (Stacked)',
      align: 'left',
      style: { fontSize: '16px', fontWeight: 700, color: '#1f2937' },
    },
    subtitle: {
      text: 'Stunting + Wasting + Sisanya dianggap Normal/Lainnya',
      align: 'left',
      style: { fontSize: '12px', color: '#9ca3af' },
    },
  };

  const series = [
    { name: 'Stunting', data: stuntingCases },
    { name: 'Wasting', data: wastingCases },
    { name: 'Normal/Lainnya', data: normalCases },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <Chart options={options} series={series} type="bar" height={400} />
    </div>
  );
}
