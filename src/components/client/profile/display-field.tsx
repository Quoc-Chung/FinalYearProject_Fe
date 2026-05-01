export function DisplayField({
  label,
  value,
  multiline = false,
}: {
  label: string
  value: string
  multiline?: boolean
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-zinc-400">{label}</p>
      <div
        className={[
          "rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2.5 text-sm text-zinc-100",
          multiline ? "min-h-20 leading-relaxed" : "",
        ].join(" ")}
      >
        {value}
      </div>
    </div>
  )
}
