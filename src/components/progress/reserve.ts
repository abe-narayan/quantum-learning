import { PREFS_KEY } from "@/lib/learning/prefs";
import { AWAY_DAYS, LESSON_PREFIX, PROBLEM_PREFIX, STUDY_DAYS_KEY } from "@/lib/learning/streak";

const str = JSON.stringify;

/**
 * Run while the page is parsed, before it is painted. It marks its parent with
 * the Today block this browser is about to get, "today" or "back", so that room
 * is held for it and the page under it does not jump when it arrives. A reader
 * with no progress, or who has hidden it, is left unmarked.
 */
export const RESERVE_SCRIPT = `(function(){try{
var s=localStorage,prefs=JSON.parse(s.getItem(${str(PREFS_KEY)})||"{}");
if(prefs&&prefs.hideProgress===true)return;
for(var i=0,studied=false;i<s.length&&!studied;i++){var k=s.key(i);
if(k.indexOf(${str(LESSON_PREFIX)})===0)studied=s.getItem(k).indexOf('"completed":true')>-1;
else if(k.indexOf(${str(PROBLEM_PREFIX)})===0)studied=s.getItem(k).indexOf('"timestamp"')>-1}
if(!studied)return;
var days=JSON.parse(s.getItem(${str(STUDY_DAYS_KEY)})||"[]"),last=days[days.length-1];
var away=last&&Date.now()-new Date(last+"T00:00").getTime()>=${AWAY_DAYS}*864e5;
document.currentScript.parentNode.setAttribute("data-reserve",away?"back":"today")
}catch(e){}})()`;
