import { AGE_BLOCK_COOKIE } from "./accounts/age";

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
  "/go/reddit-courses": "/mechanics",
  "/go/reddit-problem": "/problems/balmer-alpha-transition-energy",
  "/go/reddit-question": "/try",
  "/go/youtube": "/simulators/wavefunction-explorer",
};

/**
 * Runs in the head, before React and before umami.js, which calls `sqAd` with
 * each count. Components read the address (the wavefunction simulator opens on
 * its wall only on its own page), so the real one goes in the address bar, and
 * `sqAd` puts the ad's address on the first count and its name on all of them,
 * until the page is loaded again. A visit that names another site as where it
 * came from is no click on the ad: robots that check ads do that, a dozen at a
 * time. It counts as a visit to the page. `sqAd` drops every count of a reader who said they
 * are under 13.
 */
export const AD_ADDRESS_SCRIPT = `(function(){var ad=location.pathname,page=${JSON.stringify(AD_ADDRESSES)}[ad],from=document.referrer,name=page&&(!from||/[./](reddit|redd|google|youtube|doubleclick|googlesyndication)\\./.test(from.split("/",3).join("/")))&&ad.slice(4);if(page)history.replaceState(null,"",page+location.search+location.hash);window.sqAd=function(type,count){if(/(^|;)\\s*${AGE_BLOCK_COOKIE}=1\\s*(;|$)/.test(document.cookie))return;if(name)count.tag=name;if(name&&ad&&type==="event"&&!count.name){count.url=location.origin+ad;ad=""}return count}})()`;
