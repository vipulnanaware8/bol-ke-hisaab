// The five sections (FR-NAV-1; Insights added for profit and udhaar ageing). Labels come from strings.js (t.nav[id]).
import { BookOpenText, ChartPie, House, Package, Settings } from 'lucide-react';

export const SECTIONS = [
  { id: 'home', icon: House },
  { id: 'khata', icon: BookOpenText },
  { id: 'stock', icon: Package },
  { id: 'insights', icon: ChartPie },
  { id: 'settings', icon: Settings },
];
