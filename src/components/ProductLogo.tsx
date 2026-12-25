"use client";

import { useState } from "react";
import { tileFor } from "@/lib/products";
import { adobeTile, autoLogoUrl } from "@/lib/brandLogos";

export default function ProductLogo({
  name,
  logoUrl,
  size = "sm",
}: {
  name: string;
  logoUrl: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const manual = logoUrl && logoUrl.startsWith("https://") ? logoUrl : null;
  const auto = autoLogoUrl(name);
  // urutan tampil: logo manual dari logo_url, lalu logo otomatis merek,
  // terakhir kotak inisial
  const sources = [manual, auto].filter((s): s is string => !!s);
  const [stage, setStage] = useState(0);
  const [prevKey, setPrevKey] = useState(name + "|" + (logoUrl ?? ""));
  const key = name + "|" + (logoUrl ?? "");
  if (prevKey !== key) {
    setPrevKey(key);
    setStage(0);
  }

  const box =
    size === "lg"
      ? "h-56 rounded-md text-7xl"
      : size === "md"
        ? "h-40 rounded-md text-5xl"
        : "h-24 rounded-sm text-3xl";
  const src = sources[stage];

  // Produk Adobe: kotak singkatan khas tiap aplikasi (Ae, Pr, Ps, ...)
  // menggantikan favicon adobe.com yang sama untuk semua. Logo manual
  // dari logo_url tetap menang.
  const adobe = manual ? null : adobeTile(name);
  if (adobe) {
    const tile =
      size === "lg"
        ? "h-32 w-32 rounded-2xl text-6xl"
        : size === "md"
          ? "h-24 w-24 rounded-xl text-4xl"
          : "h-16 w-16 rounded-lg text-2xl";
    return (
      <div className={`flex items-center justify-center bg-[#f1ead9] p-4 ${box}`}>
        <span
          aria-label={name}
          className={`flex items-center justify-center font-extrabold ${tile} ${adobe.className}`}
        >
          {adobe.abbr}
        </span>
      </div>
    );
  }

  if (src) {
    const isAuto = src === auto && src !== manual;
    return (
      <div
        className={`flex items-center justify-center bg-[#f1ead9] p-4 ${box}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setStage(stage + 1)}
          className={
            isAuto
              ? size === "lg"
                ? "h-32 w-32 object-contain"
                : size === "md"
                  ? "h-24 w-24 object-contain"
                  : "h-16 w-16 object-contain"
              : "max-h-full max-w-full object-contain"
          }
        />
      </div>
    );
  }
  return (
    <div
      className={`flex items-center justify-center font-extrabold ${box} ${tileFor(name)}`}
    >
      {name.charAt(0)}
    </div>
  );
}
