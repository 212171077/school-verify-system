// The test suites use a loopback-only server and synthetic records. Prevent
// Chromium's own background network requests as well as the already-blocked
// cross-origin page requests, including browser metrics and remote fonts.
export const isolatedChromiumArgs = [
  '--disable-background-networking',
  '--disable-sync',
  '--metrics-recording-only',
  '--proxy-server=http://127.0.0.1:9',
  '--proxy-bypass-list=127.0.0.1;localhost',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1',
];
