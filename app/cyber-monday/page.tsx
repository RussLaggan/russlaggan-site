import type { Metadata } from "next";
import { SalePage, saleMetadata } from "../black-friday/sale-page";

export const metadata: Metadata = saleMetadata("/cyber-monday");

export default function CyberMondayPage() {
  return <SalePage path="/cyber-monday" />;
}
