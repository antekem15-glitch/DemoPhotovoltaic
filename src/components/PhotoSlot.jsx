export default function PhotoSlot({
  src,
  alt = '',
  label,
  aspect = 'aspect-[4/3]',
  tone = 'neutral',
  className = '',
}) {
  const tones = {
    neutral: 'border-slate-400 bg-slate-100 text-slate-600',
    success: 'border-emerald-500 bg-emerald-50 text-[#047857]',
    dark: 'border-slate-500 bg-slate-800 text-slate-300',
  }

  if (src) {
    return (
      <div className={`overflow-hidden rounded-sm border-2 border-[#1E293B] ${aspect} ${className}`}>
        <img
          src={src}
          alt={alt}
          width="800"
          height="600"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
    )
  }

  return (
    <div
      role="img"
      aria-label={alt || label.replace(/\s+/g, ' ')}
      className={`flex items-center justify-center rounded-sm border-2 border-dashed px-3 text-center ${aspect} ${tones[tone]} ${className}`}
    >
      <span className="whitespace-pre-line font-mono text-[11px] font-bold leading-snug">
        {label}
      </span>
    </div>
  )
}