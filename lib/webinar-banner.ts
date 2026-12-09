/**
 * Homepage banner window for the December 14 webinars.
 * Hide at the Best Known Brand end time (2:45 PM Eastern), which is when the 2 PM session ends.
 */

export function webinarBannerVisible(now: number, endDate: string): boolean {
  const hideAt = Date.parse(endDate);
  return Number.isFinite(hideAt) && now < hideAt;
}

export function webinarDateLine(when: string): string {
  const date = when.split(".")[0]?.trim() ?? "";
  return date;
}

export function easternTimeLabel(times: { zone: string; time: string }[]): string {
  const slot = times.find((item) => item.zone === "Eastern");
  if (!slot) return "";
  return `${slot.time} ${slot.zone}`;
}
