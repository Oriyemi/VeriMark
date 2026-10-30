import Image from "next/image";

export function LogoMark({ size = 50 }: { size?: number }) {
  return (
    <Image
      src="/logo.svg"
      alt="Verimark"
      width={size}
      height={size}
      priority
    />
  );
}