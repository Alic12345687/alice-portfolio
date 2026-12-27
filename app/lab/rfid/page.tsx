import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RfidLabClient from "./RfidLabClient";
import "./rfid-lab.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "RFID Smart Door Lock Lab | ALIC",
  robots: { index: false, follow: false },
};

export default function RfidLabPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <RfidLabClient />;
}
