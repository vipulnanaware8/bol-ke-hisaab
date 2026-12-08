// Light / dark / follow the phone. Saved in settings; applied by store/useTheme.js.
import { MonitorSmartphone, Moon, Sun } from 'lucide-react';
import { Chip } from '../../components/ui/Chip.jsx';
import { useShop, useShopDispatch, useStrings } from '../../store/ShopContext.jsx';

const OPTIONS = [
  { id: 'light', icon: Sun },
  { id: 'dark', icon: Moon },
  { id: 'system', icon: MonitorSmartphone },
];

export function ThemeSwitch() {
  const t = useStrings();
  const dispatch = useShopDispatch();
  const theme = useShop((s) => s.settings.theme ?? 'system');

  return (
    <div className="flex flex-col gap-2">
      <p className="text-small text-muted">{t.theme.help}</p>
      <div role="group" aria-label={t.theme.label} className="flex flex-wrap gap-2">
        {OPTIONS.map(({ id, icon: Icon }) => (
          <Chip
            key={id}
            selected={theme === id}
            onClick={() => dispatch({ type: 'UPDATE_SETTINGS', payload: { theme: id } })}
          >
            <Icon size={18} className="mr-2" aria-hidden="true" />
            {t.theme[id]}
          </Chip>
        ))}
      </div>
    </div>
  );
}
