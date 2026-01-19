export const get_hour_start = (date: Date) => {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), date.getUTCHours(), 0, 0, 0));
};

export const get_hour_key = (date: Date) => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hour = String(date.getUTCHours()).padStart(2, "0");
  return `${year}${month}${day}${hour}`;
};

export const add_hours = (date: Date, hours: number) => {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
};

export const get_next_hour_reschedule_time = (scheduledAt: Date, now: Date) => {
  const currentHourStart = get_hour_start(now);
  const nextHourStart = add_hours(currentHourStart, 1);
  const offsetMs = Math.max(0, scheduledAt.getTime() - currentHourStart.getTime());
  return new Date(nextHourStart.getTime() + offsetMs);
};
