/**
 * Money and clock times in US English (tablet flow rev 2026-12-07a and 2026-12-07b; contract
 * revision 5):
 *  - money in US dollars, written "$10.80": an en-US number format with USD (en-GB with USD
 *    gives "US$10.80");
 *  - clock times as en-US 12-hour times ("7:30 AM", "2:30 PM"); the device's 12/24-hour
 *    preference no longer applies (flow §9 Build note, 2026-12-07b).
 *
 * TODO(design-gap #3): the shared `formatMoney` (@kirks/orders) still defaults to en-GB and GBP,
 * and the shared `formatTime` uses `hour: '2-digit'`, which writes "07:30 AM" instead of
 * "7:30 AM". Until the shared defaults change (owner: Chief of Staff, shared packages), the
 * tablet runs the design-system provider in en-US with USD, which fixes money and the 12-hour
 * clock but not the leading zero.
 */
export const APP_LOCALE = 'en-US';
export const CURRENCY = 'USD';
