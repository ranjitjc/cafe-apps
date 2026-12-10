/**
 * The design-system version this package implements (docs/design-system/README.md "Version").
 * tokens.css can lag behind it: TOKENS_VERSION (generated) is the version in its header, the last
 * version that changed tokens.css (0.3.2 to 0.6.10 left it alone). A test keeps this and package.json equal, and
 * checks the README has released it (the docs may be ahead of the code, never behind).
 */
export const DESIGN_SYSTEM_VERSION = '0.6.10';
