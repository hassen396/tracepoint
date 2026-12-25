import { ImageResponse } from "next/og";
import { brand, profile } from "@/content/profile";
import { socialCard } from "@/lib/metadata";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "66px 76px",
        backgroundColor: "#112720",
        color: "#edf7f0",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 32, fontWeight: 700 }}>
          <svg width="56" height="56" viewBox="0 0 48 48">
            <rect width="48" height="48" rx="10" fill="#21443a" />
            <path d="M9 29h9l8-10h12" fill="none" stroke="#e7f5e9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="26" cy="19" r="3.5" fill="#d6ef99" stroke="#21443a" strokeWidth="1" />
          </svg>
          {brand.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 104, fontWeight: 700, lineHeight: 1 }}>{profile.name}</div>
          <div style={{ fontSize: 44, color: "#d6ef99" }}>{profile.role}</div>
        </div>
        <div style={{ display: "flex", borderTop: "1px solid #45685b", paddingTop: 18, fontSize: 24 }}>
          {brand.motto}
        </div>
      </div>
    ),
    { width: socialCard.width, height: socialCard.height },
  );
}
