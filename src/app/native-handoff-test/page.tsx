import type { Metadata } from "next";
import { NativeHandoffLab } from "@/components/native-handoff/NativeHandoffLab";

export const metadata: Metadata = {
  title: "Native WhatsApp Handoff POC & Browser Capability Lab",
  description:
    "Live proof of concept testing Web Share API, deep links, WebP EXIF 0x5741 metadata, and Android/iOS native sticker pack boundaries from a pure website.",
  alternates: {
    canonical: "/native-handoff-test",
  },
};

export default function NativeHandoffTestPage() {
  return <NativeHandoffLab />;
}
