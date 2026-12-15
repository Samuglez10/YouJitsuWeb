/* eslint-disable @next/next/no-img-element */

/** "YouJitsu" donde la Y es el logo (BrandTitle.swift) */
export function BrandTitle({ size = 24 }: { size?: number }) {
  return (
    <span
      className="inline-flex items-baseline font-bold tracking-tight"
      style={{ fontSize: size, gap: size * 0.02 }}
      aria-label="YouJitsu"
      role="img"
    >
      <img src="/logo-y.png" alt="" style={{ height: size * 0.74 }} className="self-baseline" />
      <span aria-hidden>ouJitsu</span>
    </span>
  );
}

export function BrandLogo({ size = 80 }: { size?: number }) {
  return <img src="/logo-y.png" alt="YouJitsu" width={size} height={size} style={{ objectFit: "contain" }} />;
}
