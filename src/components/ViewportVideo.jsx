import { useEffect, useRef } from "react";

export default function ViewportVideo({ className, src, children }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const video = container?.querySelector("video");
    if (!container || !video) return;

    let observer;

    const playVideo = () => {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay can be blocked until the browser allows media playback.
          // Muted inline playback remains the preferred fallback.
        });
      }
    };

    const pauseVideo = () => {
      video.pause();
    };

    const resetAndPlay = () => {
      video.currentTime = 0;
      playVideo();
    };

    video.muted = true;
    video.setAttribute("muted", "");
    video.setAttribute("autoplay", "");

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            playVideo();
          } else {
            pauseVideo();
          }
        },
        { threshold: 0.15 },
      );
      observer.observe(container);
    } else {
      playVideo();
    }

    video.addEventListener("ended", resetAndPlay);
    video.addEventListener("canplay", playVideo);

    playVideo();

    return () => {
      observer?.disconnect();
      video.removeEventListener("ended", resetAndPlay);
      video.removeEventListener("canplay", playVideo);
    };
  }, [src]);

  return (
    <div ref={containerRef} className={className}>
      <video
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />
      {children}
    </div>
  );
}
