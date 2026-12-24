import { secHead } from "../views/parts.mjs";
import { el } from "../core/dom.mjs";

/* The story film on YouTube, so it streams from there; set once here. */
var STORY_YT = "dUThArL9RoY";

export function storyVideo() {
  return '' +
    '<section data-scene class="yt-sec">' +
      secHead("Watch", "My story, in five minutes",
        "An animated short on how I got here: the work, the teams, and the trip in between.") +
      '<div class="rv">' +
        '<div class="yt" id="ytBox">' +
          '<button class="yt-play" type="button" id="ytPlay" aria-label="Play the video: My story, in five minutes">' +
            /* the film's own poster, so nothing loads from YouTube until play */
            '<img src="images/story/film-poster.webp" alt="" ' +
              'width="1280" height="720" loading="lazy" decoding="async">' +
            '<span class="yt-btn" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15L20 12z"/></svg></span>' +
          '</button>' +
        '</div>' +
        '<p class="yt-meta">5 min · plays right here</p>' +
      '</div>' +
    '</section>';
}

export function bindStoryVideo() {
  var play = el("ytPlay");
  if (!play) return;
  play.addEventListener("click", function () {
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + STORY_YT + "?autoplay=1&rel=0&playsinline=1";
    f.title = "My story, in five minutes";
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    el("ytBox").replaceChild(f, play);
    f.focus();
  });
}
