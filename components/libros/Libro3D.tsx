/** Una tapa con volumen: CSS puro. Con el mouse encima, el libro se endereza. */
export function Libro3D({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="group/libro mx-auto w-44 [perspective:1100px] sm:w-56 md:w-64">
      <div className="relative transition-transform duration-500 [transform-style:preserve-3d] [transform:rotateY(24deg)] group-hover/libro:[transform:rotateY(6deg)] motion-reduce:transition-none">
        {/* Las hojas: el canto izquierdo, perpendicular a la tapa. */}
        <span
          aria-hidden="true"
          className="absolute bottom-[1%] left-0 top-[1%] w-7 origin-left bg-[repeating-linear-gradient(90deg,#d9d4cb_0_1px,#b3ada2_1px_3px)] [transform:rotateY(90deg)]"
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- en Cloudflare `/_next/image` no optimiza */}
        <img
          src={src}
          alt={alt}
          width={540}
          height={960}
          loading="lazy"
          decoding="async"
          className="relative h-auto w-full rounded-r-md shadow-[24px_30px_50px_-12px_rgba(0,0,0,0.85)] ring-1 ring-white/10"
        />
      </div>
    </div>
  );
}
