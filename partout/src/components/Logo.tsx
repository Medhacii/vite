export function Logo({ size = 28, withText = true }: { size?: number; withText?: boolean }) {
  return (
    <span className="logo" style={{ fontSize: size * 0.72 }}>
      <img src="./icons/icon.svg" width={size} height={size} alt="" />
      {withText && <span className="logo-text">PARTOUT</span>}
    </span>
  )
}
