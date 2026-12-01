export default function ViewportVideo({ className, src, children }) {
  return (
    <div className={className}>
      <video src={src} autoPlay muted loop playsInline preload="none" />
      {children}
    </div>
  );
}
