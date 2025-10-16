// small helper functions
function getTodayBase() {
  const d = new Date();
  d.setHours(0,0,0,0);
  return d;
}

// hh:mm string -> Date object for *today*
function hhmmToDateToday(hhmm) {
  const base = getTodayBase();
  const [hh, mm] = hhmm.split(':').map(Number);
  return new Date(base.getFullYear(), base.getMonth(), base.getDate(), hh, mm, 0, 0);
}

// Date -> "HH:MM"
function dateToHHMM(date) {
  const hh = String(date.getHours()).padStart(2,'0');
  const mm = String(date.getMinutes()).padStart(2,'0');
  return `${hh}:${mm}`;
}

// ensure a Date is within today (normalize)
function clampToToday(date) {
  const base = getTodayBase();
  const end = new Date(base); end.setDate(end.getDate()+1);
  if (date < base) return base;
  if (date >= end) return new Date(end.getTime()-1);
  return date;
}

module.exports = { hhmmToDateToday, dateToHHMM, getTodayBase, clampToToday };
