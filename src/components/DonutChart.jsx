import Chart from 'react-apexcharts';
import { METRIC_COLORS } from '../utils/aggregator';

export default function DonutChart({ totals }) {
  const labels = Object.keys(totals);
  const values = Object.values(totals);

  if (!labels.length) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex items-center justify-center h-[400px]">
        <p className="text-gray-400 text-sm">Upload file untuk melihat grafik</p>
      </div>
    );
  }

  const totalSum = values.reduce((a, b) => a + b, 0);

  const options = {
    chart: { type: 'donut', fontFamily: 'inherit' },
    labels,
    colors: METRIC_COLORS.slice(0, labels.length),
    legend: { position: 'bottom', fontSize: '12px' },
    plotOptions: {
      pie: {
        donut: {
          size: '65%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total',
              formatter: () => `${totalSum} jiwa`,
            },
          },
        },
      },
    },
    tooltip: {
      y: { formatter: (val) => `${val} jiwa` },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${val.toFixed(1)}%`,
    },
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">
        Distribusi Status Gizi Keseluruhan
      </h3>
      <Chart options={options} series={values} type="donut" height={400} />
    </div>
  );
}
