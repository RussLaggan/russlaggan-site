import type { Metadata } from "next";
import { SalePage, saleMetadata } from "./sale-page";

export const metadata: Metadata = saleMetadata("/black-friday");

export default function BlackFridayPage() {
  return <SalePage path="/black-friday" />;
}
