/**
 * One address per ad, so that the visit counts show which one brought a
 * visitor: public/umami.js drops everything after a "?", utm tags included.
 * `next.config.ts` serves the ordinary page at each.
 */
export const AD_ADDRESSES: Readonly<Record<string, string>> = {
  "/go/google-bloch": "/simulators/bloch-sphere",
  "/go/google-problems": "/problems",
  "/go/google-learn": "/",
  "/go/reddit-story": "/simulators/hydrogen-orbital-explorer",
  "/go/reddit-wall": "/simulators/wavefunction-explorer",
  "/go/youtube": "/simulators/wavefunction-explorer",
};

/**
 * Runs in the head, before React and before umami.js. Components read the
 * address (the wavefunction simulator opens on its wall only on its own page),
 * so the real one goes in the address bar, and `sqAd`, which umami.js calls
 * with each count, puts the ad's address on the first.
 */
export const AD_ADDRESS_SCRIPT = `(function(){var ad=location.pathname,page=${JSON.stringify(AD_ADDRESSES)}[ad];if(!page)return;history.replaceState(null,"",page+location.search+location.hash);window.sqAd=function(type,count){if(ad&&type==="event"&&!count.name){count.url=location.origin+ad;ad=""}return count}})()`;
