import type { Metadata } from "next";
import { NativeHandoffLab } from "@/components/native-handoff/NativeHandoffLab";

export const metadata: Metadata = {
  title: "Browser Capability & Handoff Reference",
  description:
    "Diagnostic test bench inspecting Web Share API file support, deep links, and WebP EXIF 0x5741 metadata across mobile browsers.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/blog/android-ios-whatsapp-native-sticker-handoff-explained",
  },
};

export default function NativeHandoffTestPage() {
  return <NativeHandoffLab />;
}
