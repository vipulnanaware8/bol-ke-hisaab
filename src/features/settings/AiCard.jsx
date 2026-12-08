// AI help for sentences the app could not understand: off by default, shown only when the
// deployer enabled it. Explains exactly what is sent and that the owner still confirms.
import { useId } from 'react';
import { Card } from '../../components/ui/Card.jsx';
import { aiConfigured } from '../../lib/cloud.js';
import { useShop, useShopDispatch, useStrings } from '../../store/ShopContext.jsx';

export function AiCard() {
  const t = useStrings();
  const enabled = useShop((s) => s.settings.aiAssist === true);
  const dispatch = useShopDispatch();
  const helpId = useId();
  if (!aiConfigured) return null;

  return (
    <Card title={t.ai.settingTitle}>
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
        <span>
          <span className="block text-body font-semibold">{t.ai.settingLabel}</span>
          <span id={helpId} className="block text-small text-muted">
            {t.ai.settingHelp}
          </span>
        </span>
        <input
          type="checkbox"
          role="switch"
          aria-label={t.ai.settingLabel}
          aria-describedby={helpId}
          checked={enabled}
          onChange={(e) =>
            dispatch({ type: 'UPDATE_SETTINGS', payload: { aiAssist: e.target.checked } })
          }
          className="size-6 shrink-0 cursor-pointer accent-primary"
        />
      </label>
    </Card>
  );
}
