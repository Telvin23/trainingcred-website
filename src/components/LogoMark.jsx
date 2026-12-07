// WeSkill Training Institute mark: a golden graduation cap on a stack of three books
// (slate, red and cream with gold bands). Rendered artwork, transparent background.
export default function LogoMark({ size = 44, className = '' }) {
  // The artwork is wider than the old square tile, so it is shown a little larger than `size`.
  const px = Math.round(size * 1.35)
  return (
    <img
      src="/brand/weskill-mark-160.png"
      srcSet="/brand/weskill-mark-160.png 1x, /brand/weskill-mark-320.png 2x"
      width={px}
      height={px}
      style={{ width: px, height: px }}
      alt="WeSkill Training Institute logo"
      decoding="async"
      draggable="false"
      className={`logo-mark object-contain select-none ${className}`}
    />
  )
}
