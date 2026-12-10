import Image from "next/image";

// Shows a whole photo (certificates, plaques) without cropping, over a blurred copy that fills the frame.
export default function FullImage({ src, sizes, alt = "", priority }: { src: string; sizes: string; alt?: string; priority?: boolean }) {
  return (
    <>
      <Image src={src} alt="" aria-hidden="true" fill sizes={sizes} className="fi-bg" style={{ objectFit: "cover" }} />
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="fi-fg" style={{ objectFit: "contain" }} />
    </>
  );
}
