import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LanyardPlayground from "./LanyardPlayground";
import "./playground.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lanyard Playground | ALIC",
  robots: { index: false, follow: false },
};

export default function LanyardPlaygroundPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <LanyardPlayground />;
}
