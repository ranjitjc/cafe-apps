/**
 * Session-only view state: kept while the app runs, reset by a reload (which shows T0 again).
 * Later today is collapsed when the app loads and then stays as the barista left it (tablet
 * flow §2.3, TA8). Not stored on the server or in browser storage.
 */
import { createContext, useContext } from 'react';

export interface SessionState {
  laterExpanded: boolean;
  setLaterExpanded: (expanded: boolean) => void;
}

export const SessionContext = createContext<SessionState>({
  laterExpanded: false,
  setLaterExpanded: () => {},
});

export const useSession = () => useContext(SessionContext);
