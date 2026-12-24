const tz = () => process.env.TIMEZONE || 'Asia/Kolkata';

// "YYYY-MM-DD" and "HH:mm" in the company's timezone, not the server's
export const dayKey = (d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: tz(), year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

export const clock = (d = new Date()) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: tz(), hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);

export const isLate = (d) => clock(d) > (process.env.LATE_AFTER || '09:30');

export const hoursBetween = (a, b) => Math.round(((b - a) / 36e5) * 100) / 100;
