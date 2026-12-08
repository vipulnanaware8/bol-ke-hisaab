// Home / Dashboard (SRS 7.5).
import { CirclePlay } from 'lucide-react';
import { useShop, useStrings } from '../store/ShopContext.jsx';
import { StatGrid } from '../features/dashboard/StatGrid.jsx';
import { TodoList } from '../features/dashboard/TodoList.jsx';
import { SalesChart } from '../features/dashboard/SalesChart.jsx';
import { RecentActivity } from '../features/dashboard/RecentActivity.jsx';
import { Onboarding } from '../features/dashboard/Onboarding.jsx';
import { CollectCard } from '../features/insights/CollectCard.jsx';
import '../features/dashboard/dashboard.css';

function timeOfDay(hour) {
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

export function HomePage({ onNavigate, onOpenCustomer, onTry, onTour }) {
  const t = useStrings();
  const onboarded = useShop((s) => s.settings.onboarded);

  return (
    <div className="flex flex-col gap-4">
      <div className="dashboard-greeting flex flex-wrap items-center justify-between gap-2 py-2">
        <div>
          <h1 className="text-h1 font-bold">{t.timeOfDay[timeOfDay(new Date().getHours())]}</h1>
          <p className="text-body text-muted">{t.greetingSub}</p>
        </div>
        {onboarded && onTour && (
          <button
            className="dashboard-tour"
            type="button"
            onClick={onTour}
            title={t.tour.startHint}
          >
            <CirclePlay size={17} aria-hidden="true" />
            {t.tour.start}
          </button>
        )}
      </div>
      <Onboarding onTry={onTry} onTour={onTour} />
      <SalesChart />
      <StatGrid onNavigate={onNavigate} />
      <TodoList onNavigate={onNavigate} onOpenCustomer={onOpenCustomer} />
      <CollectCard onOpenCustomer={onOpenCustomer} />
      <RecentActivity />
    </div>
  );
}
