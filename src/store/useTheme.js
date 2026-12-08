// Keeps <html data-theme> in step with Settings → Theme and, for 'system', with the phone.
import { useEffect } from 'react';
import { applyTheme, resolveTheme } from '../lib/theme.js';
import { useShop } from './ShopContext.jsx';

const DARK_QUERY = '(prefers-color-scheme: dark)';

export function useTheme() {
  const setting = useShop((s) => s.settings.theme ?? 'system');

  useEffect(() => {
    const media = window.matchMedia?.(DARK_QUERY);
    const update = () => applyTheme(document, resolveTheme(setting, Boolean(media?.matches)));
    update();
    if (setting !== 'system' || !media) return undefined;
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [setting]);
}
