import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, Filler, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { format } from 'date-fns';
import type { PlatformStats } from '../lib/api';

ChartJS.register(LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function RatingChart({ contests, label }: { contests: PlatformStats['contests']; label: string }) {
  return (
    <div className="h-60">
      <Line
        role="img"
        aria-label={`${label} rating over ${contests.length} contests; the table below lists recent results`}
        data={{
          datasets: [{
            data: contests.map((c) => ({ x: new Date(c.date).getTime(), y: c.rating })),
            borderColor: '#4f46e5',
            backgroundColor: 'rgba(79, 70, 229, 0.08)',
            fill: true,
            borderWidth: 2,
            pointRadius: contests.length > 20 ? 0 : 4,
            pointHoverRadius: 5,
            pointBackgroundColor: '#4f46e5',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
          }],
        }}
        options={{
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          scales: {
            x: {
              type: 'linear',
              bounds: 'data',
              grid: { display: false },
              ticks: {
                color: '#64748b', maxTicksLimit: 5, maxRotation: 0, includeBounds: false,
                callback: (v) => format(Number(v), 'MMM yyyy'),
              },
            },
            y: {
              border: { display: false },
              grid: { color: '#e2e8f0' },
              ticks: { color: '#64748b', maxTicksLimit: 5 },
            },
          },
          plugins: {
            tooltip: {
              displayColors: false,
              callbacks: {
                title: ([item]) => contests[item.dataIndex].name,
                label: (item) => {
                  const c = contests[item.dataIndex];
                  return [`Rating ${c.rating}${c.rank ? ` · Rank ${c.rank}` : ''}`, format(new Date(c.date), 'd MMM yyyy')];
                },
              },
            },
          },
        }}
      />
    </div>
  );
}
