import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "ALIC — Sikunya Phommavanh, Computer Science student interested in backend development and web systems.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const credential = await readFile(
    join(process.cwd(), "public", "portfolio", "ALIC-CARD-FRONT.png"),
  );
  const credentialSrc = `data:image/png;base64,${credential.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          position: "relative",
          alignItems: "center",
          backgroundColor: "#080d10",
          color: "#f2f6f5",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 45,
            top: 34,
            width: 560,
            height: 560,
            borderRadius: 280,
            border: "1px solid rgba(49,224,183,0.22)",
            boxShadow:
              "0 0 0 45px rgba(49,224,183,0.035), 0 0 0 95px rgba(49,224,183,0.025)",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 730,
            paddingLeft: 74,
            paddingRight: 25,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              color: "#31e0b7",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            <span style={{ width: 38, height: 2, background: "#31e0b7" }} />
            ALIC / Developer portfolio
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 28,
              fontSize: 78,
              fontWeight: 850,
              lineHeight: 0.98,
              letterSpacing: -3,
            }}
          >
            <span>ALIC</span>
            <span style={{ color: "#31e0b7", fontSize: 64, marginTop: 8 }}>
              BACKEND
            </span>
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 28, fontWeight: 700 }}>
            Sikunya Phommavanh
          </div>
          <div
            style={{
              display: "flex",
              maxWidth: 570,
              marginTop: 10,
              color: "#a9b8ba",
              fontSize: 20,
              lineHeight: 1.45,
            }}
          >
            Computer Science student interested in backend development and web systems.
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            right: 100,
            bottom: 40,
            display: "flex",
            width: 280,
            height: 420,
            filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.4))",
          }}
        >
          {/* The Open Graph renderer uses the embedded approved credential artwork. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={credentialSrc}
            width={280}
            height={420}
            alt="ALIC credential card front artwork"
            style={{ objectFit: "contain" }}
          />
        </div>
      </div>
    ),
    size,
  );
}
