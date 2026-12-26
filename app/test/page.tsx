import type { Metadata } from "next";
import { Check } from "../../components/Check.tsx";

export const metadata: Metadata = { title: "Check Sarvam", robots: { index: false } };
export default function Page() { return <Check />; }
