export type WebinarId = "ai-operator" | "best-known-brand";

export const SEAT_CAP = 100;

export type TimeZone = {
  zone: string;
  time: string;
};

export type WebinarBridge = {
  heading: string;
  body: string;
  href: string;
  cta: string;
  button: boolean;
};

export type WebinarData = {
  id: WebinarId;
  crumb: string;
  titleLead: string;
  titleEm: string;
  titleTail: string;
  subtitle: string;
  heroLine: string;
  positioning: string;
  learn: string[];
  when: string;
  times: TimeZone[];
  note: string;
  bridge: WebinarBridge;
  eventTitle: string;
  calendarStart: string;
  calendarEnd: string;
  seo: {
    title: string;
    description: string;
    path: string;
    crumbName: string;
    startDate: string;
    endDate: string;
  };
};
