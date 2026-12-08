export type WebinarId = "ai-operator" | "best-known-brand";

export type TimeZone = {
  zone: string;
  time: string;
};

export type SystemCard = {
  name: string;
  goal: string;
};

export type WebinarData = {
  id: WebinarId;
  crumb: string;
  titleLead: string;
  titleEm: string;
  titleTail: string;
  subtitle: string;
  positioning: string;
  learn: string[];
  when: string;
  times: TimeZone[];
  systems?: SystemCard[];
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
