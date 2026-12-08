// App layout (SRS 7.3): sidebar + content + voice panel on desktop, tab bar on mobile.
// Sections are a simple state value — no router (SRS 10.3).
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CloudOff } from 'lucide-react';
import { Header } from './Header.jsx';
import { Sidebar } from './Sidebar.jsx';
import { TabBar } from './TabBar.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { QuickBar } from '../features/voice/QuickBar.jsx';
import { VoicePanel } from '../features/voice/VoicePanel.jsx';
import { ConfirmationSheet } from '../features/commands/ConfirmationSheet.jsx';
import { useCommandFlow } from '../features/commands/useCommandFlow.js';
import { CustomerSheet } from '../features/khata/CustomerSheet.jsx';
import { HomePage } from '../pages/HomePage.jsx';
import { KhataPage } from '../pages/KhataPage.jsx';
import { StockPage } from '../pages/StockPage.jsx';
import { InsightsPage } from '../pages/InsightsPage.jsx';
import { SettingsPage } from '../pages/SettingsPage.jsx';
import { ReportPage } from '../pages/ReportPage.jsx';
import { TourCaption } from '../features/tour/TourCaption.jsx';
import { useTour, wantsTour } from '../features/tour/useTour.js';
import {
  DemoShopProvider,
  useShop,
  useStorageAvailable,
  useStrings,
} from '../store/ShopContext.jsx';
import { useCloudSync } from '../store/useCloudSync.js';
import { useTheme } from '../store/useTheme.js';
import { DEMO_PHRASES } from '../lib/parser/index.js';

const PAGES = {
  home: HomePage,
  khata: KhataPage,
  stock: StockPage,
  insights: InsightsPage,
  settings: SettingsPage,
  report: ReportPage, // opened from Insights; not in the navigation
};
const DESKTOP = '(min-width: 1024px)';
const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'];

/** The section named in the URL (?view=khata), else Home. */
function sectionFromUrl() {
  const view = new URLSearchParams(window.location.search).get('view');
  return view && Object.hasOwn(PAGES, view) ? view : 'home';
}

export function App() {
  const [demo, setDemo] = useState(wantsTour);
  const exitDemo = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('tour');
    window.history.replaceState(window.history.state, '', url);
    window.speechSynthesis?.cancel();
    setDemo(false);
    requestAnimationFrame(() => document.getElementById('main')?.focus());
  }, []);

  useEffect(() => {
    if (!demo) return undefined;
    const onEscape = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      exitDemo();
    };
    window.addEventListener('keydown', onEscape, true);
    return () => window.removeEventListener('keydown', onEscape, true);
  }, [demo, exitDemo]);

  if (demo) {
    return (
      <DemoShopProvider>
        <ToastProvider>
          <ShopApp demo onExitDemo={exitDemo} />
        </ToastProvider>
      </DemoShopProvider>
    );
  }
  return <ShopApp onStartDemo={() => setDemo(true)} />;
}

function ShopApp({ demo = false, onStartDemo, onExitDemo }) {
  const [section, setSection] = useState(sectionFromUrl);
  const [params, setParams] = useState(null); // e.g. { filter: 'low' } for Stock
  const [customerSheet, setCustomerSheet] = useState({ id: null, open: false });
  const storageAvailable = useStorageAvailable();
  const t = useStrings();
  const flow = useCommandFlow();
  const language = useShop((s) => s.settings.language);
  const Page = PAGES[section];
  const { toggle: toggleMic } = flow.mic;
  const cardOpen = flow.draft !== null;
  const tourConfirmRef = useRef(null);
  useCloudSync({ demo });
  useTheme();

  // Guided demo (/app?tour): drives the same command flow a shop owner uses.
  const tour = useTour(
    {
      navigate: (id) => {
        if (flow.voiceOpen) flow.closeVoice();
        setCustomerSheet({ id: null, open: false });
        navigate(id);
        window.scrollTo(0, 0);
      },
      canAdvance: (step) =>
        step !== 0 || Boolean(tourConfirmRef.current && !tourConfirmRef.current.disabled),
      run: flow.run,
      confirm: () => flow.draft && flow.confirm(),
      ask: (question) => {
        flow.run(question);
        // Phones show answers in the voice sheet; desktop shows them in the side panel.
        if (!window.matchMedia?.(DESKTOP).matches) flow.showVoice();
      },
    },
    { autoStart: demo },
  );
  const controls = demo ? <TourCaption tour={tour} onExit={onExitDemo} /> : null;
  const tourBill = demo && tour.step === 0;

  // Each section gets a history entry (?view=…), so the phone's Back button moves between
  // sections instead of leaving the app, and a refresh stays on the same screen.
  function navigate(id, options = null) {
    setParams(options);
    setSection(id);
    if (demo || id === sectionFromUrl()) return;
    const url = new URL(window.location.href);
    if (id === 'home') url.searchParams.delete('view');
    else url.searchParams.set('view', id);
    window.history.pushState({ section: id }, '', url);
  }

  useEffect(() => {
    const onPopState = () => {
      setParams(null);
      setSection(sectionFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Customer sheet opens from Khata, the dashboard and answers (FR-KHATA-2).
  function openCustomer(id) {
    if (flow.voiceOpen) flow.closeVoice();
    setCustomerSheet({ id, open: true });
  }

  // Screen readers and fonts follow the chosen language (NFR-11).
  useEffect(() => {
    document.documentElement.lang = { hinglish: 'en-IN', hi: 'hi', mr: 'mr' }[language];
  }, [language]);

  // Space toggles the mic when focus is not in a control (NFR-8).
  useEffect(() => {
    function onKeyDown(event) {
      if (event.code !== 'Space' || cardOpen || TYPING_TAGS.includes(event.target.tagName)) return;
      event.preventDefault();
      toggleMic();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleMic, cardOpen]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_minmax(0,1fr)_380px]">
      <a
        href="#main"
        className="sr-only rounded-md bg-primary px-4 py-2 font-semibold text-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60]"
      >
        {t.skipToContent}
      </a>
      <Sidebar section={section} onNavigate={navigate} />

      <div className="min-w-0">
        {!storageAvailable && (
          <p className="flex items-center justify-center gap-2 bg-warning-soft px-4 py-2 text-small font-medium text-warning">
            <CloudOff size={20} aria-hidden="true" />
            {t.storageBanner}
          </p>
        )}
        <div className="mx-auto max-w-[720px] px-4 pb-[calc(152px+env(safe-area-inset-bottom))] sm:px-6 lg:max-w-[760px] lg:px-8 lg:pb-12">
          {demo && !cardOpen && !flow.voiceOpen && (
            <div className="sticky top-0 z-30 bg-bg py-2">{controls}</div>
          )}
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            {/* 200 ms fade/slide between sections (FR-NAV-5); only fades under reduced motion */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={section}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <Page
                  onNavigate={navigate}
                  onOpenCustomer={openCustomer}
                  onTry={() => flow.run(DEMO_PHRASES[0])}
                  onTour={onStartDemo}
                  params={params}
                />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Desktop: sticky dark voice panel, visible on every section (FR-NAV-3) */}
      <aside
        aria-label={t.voice.panel}
        className="sticky top-0 hidden h-dvh overflow-y-auto bg-panel text-panel-text lg:block"
      >
        <VoicePanel
          flow={flow}
          onOpenCustomer={openCustomer}
          answerFirst={demo && tour.step === 2}
        />
      </aside>

      {/* Mobile: the same panel as a full-height sheet from the quick bar */}
      <Sheet
        open={flow.voiceOpen}
        onClose={flow.closeVoice}
        label={t.voice.panel}
        header={controls}
        dark
        full
      >
        <VoicePanel
          flow={flow}
          onOpenCustomer={openCustomer}
          answerFirst={demo && tour.step === 2}
        />
      </Sheet>

      <ConfirmationSheet
        flow={tourBill ? { ...flow, cancel: onExitDemo } : flow}
        tourHeader={controls}
        tourConfirmRef={tourConfirmRef}
        onTourConfirm={tourBill ? tour.next : undefined}
        onTourEdit={tourBill ? tour.pause : undefined}
      />
      <CustomerSheet
        customerId={customerSheet.id}
        open={customerSheet.open}
        onClose={() => setCustomerSheet((s) => ({ ...s, open: false }))}
      />
      <TabBar section={section} onNavigate={navigate}>
        <QuickBar flow={flow} />
      </TabBar>
    </div>
  );
}
