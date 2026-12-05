/**
 * Phone app shell (Phase 5 step 1). Step 3 replaces this placeholder with the screens P0 to P7
 * (docs/ux/order-ahead-phone/flow.md, docs/ui/order-ahead-phone/).
 */
import { DesignSystemProvider, EmptyState, PhonePage } from '@kirks/design-system';
import { phoneCopy } from '@kirks/orders';
import { BrowserRouter, Route, Routes } from 'react-router';

// TODO(phase5-step3): placeholder only. Not product copy; never shipped to customers.
const PLACEHOLDER = 'Phone app shell. The screens are built in Phase 5 step 3.';

function Placeholder() {
  return (
    <PhonePage
      header={<h1 className="text-heading font-bold text-text">{phoneCopy['menu.heading']}</h1>}
    >
      <EmptyState title={PLACEHOLDER} />
    </PhonePage>
  );
}

export function App() {
  return (
    <DesignSystemProvider timeZone="Europe/London" assertive>
      <BrowserRouter>
        <Routes>
          <Route path="*" element={<Placeholder />} />
        </Routes>
      </BrowserRouter>
    </DesignSystemProvider>
  );
}
