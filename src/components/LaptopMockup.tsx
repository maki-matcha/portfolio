/** Simple flat laptop frame (no shadows) around a screenshot. */
export function LaptopMockup({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="mx-auto w-full max-w-[640px]">
      <div className="rounded-t-[18px] border border-ink bg-ink p-[2.2%] pb-[2.6%]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] bg-white">
          <img src={src} alt={alt} loading="lazy" decoding="async" className="size-full object-cover object-top" />
        </div>
      </div>
      <div className="relative mx-[-3%] h-[14px] rounded-b-[14px] border border-ink" style={{ background: 'var(--chakra-colors-stone-200)' }}>
        <span className="absolute top-0 left-1/2 h-[5px] w-[16%] -translate-x-1/2 rounded-b-md bg-ink/40" />
      </div>
    </div>
  )
}
