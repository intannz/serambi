/* Official KHGT snapshot for 1448 H. Do not extrapolate future years. */
(function(g){
const KHGT=Object.freeze({calendarMode:"khgt",ramadanStart:"2027-02-08",ramadanDays:29,eidDate:"2027-03-08"});
const source="https://khgt.muhammadiyah.or.id/kalendar-hijriah?year=1448";
const legacy=s=>!s.calendarMode&&s.ramadanStart==="2027-02-08"&&s.ramadanDays===30&&!s.eidDate;
const resolve=(s={})=>s.calendarMode==="manual"||(!s.calendarMode&&s.ramadanStart&&!legacy(s))?{...KHGT,...s,calendarMode:"manual",eidDate:s.eidDate||""}:{...s,...KHGT};
const next=d=>new Date(Date.parse(d)+86400000).toISOString().slice(0,10);
function isTakbir(s,date,minutes,row){let e=resolve(s).eidDate;if(!e||!row||row.date!==date)return false;const toMin=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t||"")?+t.slice(0,2)*60 + +t.slice(3):NaN;return date===e&&minutes>=toMin(row.maghrib)||date===next(e)&&minutes<toMin(row.subuh)}
g.SerambiCalendar=Object.freeze({KHGT,source,resolve,isTakbir,next});
})(typeof window!=="undefined"?window:globalThis);
