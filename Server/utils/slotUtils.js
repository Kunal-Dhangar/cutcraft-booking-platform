// utils/slotUtils.js

const Booking = require('../models/Booking');
function hhmmToDate(hhmm, baseDate) {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(baseDate);
  d.setHours(h, m, 0, 0);
  return d;
}

function getOpenCloseForDay(salon, date) {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return {
    open: hhmmToDate(salon.openTime, day),
    close: hhmmToDate(salon.closeTime, day)
  };
}

async function findNextSlot(salon, service, startCandidate) {
  const serviceDurationMs = service.durationMinutes * 60 * 1000;
  let candidate = new Date(startCandidate);

  while (true) {
    const { open, close } = getOpenCloseForDay(salon, candidate);

    // Case 1: before opening
    if (candidate < open) candidate = new Date(open);

    // Case 2: if too close to "now", push 10 minutes ahead
    const nowPlus10 = new Date(Date.now() + 10 * 60 * 1000);
    if (candidate < nowPlus10) candidate = nowPlus10;

    // fetch today's bookings
    const bookings = await Booking.find({
      salonId: salon._id,
      startTime: { $gte: open, $lt: close },
      status: "upcoming"
    }).sort({ startTime: 1 });

    for (const b of bookings) {
      if (candidate.getTime() + serviceDurationMs <= b.startTime.getTime()) {
        break; // fits before this booking
      }
      if (b.endTime.getTime() > candidate.getTime()) {
        candidate = new Date(b.endTime.getTime());
      }
    }

    // if fits before closing
    if (candidate.getTime() + serviceDurationMs <= close.getTime()) {
      return {
        startTime: candidate,
        endTime: new Date(candidate.getTime() + serviceDurationMs)
      };
    }

    // else move to next day
    candidate.setDate(candidate.getDate() + 1);
    candidate.setHours(0, 1, 0, 0);
  }
}

const formatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short"
});

module.exports = { hhmmToDate, getOpenCloseForDay, findNextSlot, formatter };
