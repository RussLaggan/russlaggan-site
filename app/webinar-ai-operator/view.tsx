import { WebinarPage } from "@/components/webinar/webinar-page";
import "@/components/webinar/webinar.css";
import { data } from "./data";

export function PageView() {
  return <WebinarPage data={data} />;
}
