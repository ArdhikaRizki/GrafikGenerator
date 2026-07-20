import Chart from 'react-apexcharts';
import { METRIC_COLORS } from '../utils/aggregator';

export default function StackedBarChart({ categories, series }) {
  if (!categories.length || !series.length) {
    return <EmptyState message="Upload file untuk melihat grafik" />;
  }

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
    xaxis: {
      categories,
      labels: { rotate: -45, rotateAlways: categories.length > 6, style: { fontSize: '11px' } },
    },
    yaxis: { title: { text: 'Jumlah' } },
    legend: { position: 'top', fontSize: '12px' },
    fill: { opacity: 1 },
    colors: METRIC_COLORS.slice(0, series.length),
    tooltip: {
      y: { formatter: (val) => `${val} jiwa` },
    },
    dataLabels: { enabled: false },
    grid: { borderColor: '#f1f5f9' },
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">
        Perbandingan Status Gizi per Posyandu
      </h3>
      <Chart options={options} series={series} type="bar" height={400} />
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex items-center justify-center h-[400px]">
      <p className="text-gray-400 text-sm">{message}</p>
    </div>
  );
}
