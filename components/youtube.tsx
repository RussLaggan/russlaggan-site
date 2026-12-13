"use client";

import { useState } from "react";

export function YouTube({ id, title, alt = "" }: { id: string; title: string; alt?: string }) {
  const [play, setPlay] = useState(false);
  if (play) {
    return (
      <div className="video-frame" style={{ borderRadius: 16 }}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }
  return (
    <button
      type="button"
      className="video-frame video-poster"
      style={{ borderRadius: 16 }}
      onClick={() => setPlay(true)}
      aria-label={`Play ${title}`}
    >
      <img src={`/images/yt/${id}.jpg`} alt={alt} />
      <span className="play" />
    </button>
  );
}
