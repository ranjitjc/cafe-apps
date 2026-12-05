/**
 * Counter tablet app shell (Phase 5 step 1). Step 3 replaces this with the screens T0 to T6
 * (docs/ux/order-ahead-tablet/flow.md, docs/ui/order-ahead-tablet/). The start screen (T0) is
 * the real design-system pattern; what follows it is a placeholder.
 */
import { DesignSystemProvider, EmptyState, StartScreen, TabletPage } from '@kirks/design-system';
import { tabletCopy } from '@kirks/orders';
import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';

// TODO(phase5-step3): placeholder only. Not product copy; never shown at the counter.
const PLACEHOLDER = 'Tablet app shell. The screens are built in Phase 5 step 3.';

function Shell() {
  const [started, setStarted] = useState(false);
  if (!started) return <StartScreen onStart={() => setStarted(true)} />;
  return (
    <TabletPage heading={tabletCopy['start.heading']}>
      <EmptyState title={PLACEHOLDER} />
    </TabletPage>
  );
}

export function App() {
  return (
    <DesignSystemProvider timeZone="Europe/London" toastPlacement="end">
      <BrowserRouter>
        <Routes>
          <Route path="*" element={<Shell />} />
        </Routes>
      </BrowserRouter>
    </DesignSystemProvider>
  );
}
