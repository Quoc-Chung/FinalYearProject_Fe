export function SidebarIcon({ src, alt }: { src: string; alt: string }) {
    return (
      <img
        src={src}
        alt={alt}
        className="size-5 shrink-0 opacity-90 transition-all duration-200 group-hover:opacity-100"
        style={{
            filter: "invert(1) contrast(1.2)",
          }}
      />
    )
  }