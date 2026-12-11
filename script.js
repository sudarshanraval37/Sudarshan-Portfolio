
// ==========================================
// 1. TIMELINE NAVIGATION
// ==========================================

const clips = document.querySelectorAll(".clip");
const playhead = document.getElementById("playhead");

const sections = [...clips].map(clip =>
  document.querySelector(clip.getAttribute("href"))
);

function updateTimeline() {
  if (!playhead || !playhead.parentElement) return;

  const scrollable =
    document.documentElement.scrollHeight - window.innerHeight;

  const progress = scrollable > 0
    ? window.scrollY / scrollable
    : 0;

  const track = playhead.parentElement;

  playhead.style.transform =
    `translateX(${progress * (track.clientWidth - 2)}px)`;

  const marker = window.scrollY + window.innerHeight * 0.35;
  let current = 0;

  sections.forEach((section, index) => {
    if (section && section.offsetTop <= marker) {
      current = index;
    }
  });

  clips.forEach((clip, index) => {
    clip.classList.toggle("is-active", index === current);
  });
}

window.addEventListener("scroll", updateTimeline, { passive: true });
window.addEventListener("resize", updateTimeline);
updateTimeline();


// ==========================================
// 2. YOUTUBE VIDEO URL CONVERTER
// ==========================================

function getYouTubeVideoId(value) {

  if (!value) return null;

  const input = value.trim();

  // Direct video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return input;
  }

  try {

    const url = new URL(input);
    const host = url.hostname.replace(/^www\./, "");

    // Short YouTube URL
    if (host === "youtu.be") {
      return url.pathname.split("/").filter(Boolean)[0] || null;
    }

    // Normal YouTube URL
    if (
      ["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)
    ) {

      const videoId = url.searchParams.get("v");

      if (videoId) return videoId;

      // Shorts / Embed / Live
      const parts = url.pathname.split("/").filter(Boolean);

      const index = parts.findIndex(part =>
        ["embed", "shorts", "live", "v"].includes(part)
      );

      if (index !== -1) {
        return parts[index + 1] || null;
      }
    }

  } catch (error) {
    return null;
  }

  return null;
}


// ==========================================
// 3. VIDEO GALLERY & PLAYER
// ==========================================

const cards = document.querySelectorAll(".card");

const player = document.getElementById("player");
const frame = document.getElementById("playerFrame");
const playerClose = document.getElementById("playerClose");

cards.forEach(card => {

  const thumb = card.querySelector(".card__thumb");

  if (!thumb) return;

  const videoId = getYouTubeVideoId(card.dataset.video);

  if (!videoId) {

    thumb.disabled = true;
    thumb.title = "Please add a valid YouTube video URL";

    return;
  }

  // Automatically load YouTube thumbnail

  thumb.style.backgroundImage =
    `url("https://i.ytimg.com/vi/${videoId}/hqdefault.jpg")`;


  // Play video on click

  thumb.addEventListener("click", () => {

    if (!player || !frame) return;

    const title =
      card.querySelector("h3")?.textContent || "Portfolio Video";

    frame.innerHTML = "";

    const iframe = document.createElement("iframe");

    iframe.src =
      `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;

    iframe.title = title;

    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

    iframe.allowFullscreen = true;

    iframe.loading = "eager";

    iframe.referrerPolicy = "strict-origin-when-cross-origin";

    frame.appendChild(iframe);

    player.showModal();

  });

});


// Close video player

function closePlayer() {

  if (player && player.open) {
    player.close();
  }

}

if (player) {

  player.addEventListener("close", () => {

    // Stop video when dialog closes
    if (frame) {
      frame.innerHTML = "";
    }

  });

  player.addEventListener("click", event => {

    if (event.target === player) {
      closePlayer();
    }

  });

}

if (playerClose) {
  playerClose.addEventListener("click", closePlayer);
}


// ==========================================
// 4. VIDEO FILTERS
// ==========================================

document.querySelectorAll(".filter").forEach(button => {

  button.addEventListener("click", () => {

    document.querySelectorAll(".filter").forEach(filter => {
      filter.classList.toggle("is-active", filter === button);
    });

    cards.forEach(card => {

      card.hidden =
        button.dataset.filter !== "all" &&
        card.dataset.category !== button.dataset.filter;

    });

  });

});


// ==========================================
// 5. FAQ ACCORDION
// ==========================================

document.querySelectorAll(".faq__item button").forEach(button => {

  button.addEventListener("click", () => {

    const item = button.closest(".faq__item");

    const isOpen = item.classList.toggle("is-open");

    button.setAttribute("aria-expanded", String(isOpen));

  });

});


// ==========================================
// 6. CONTACT FORM
// ==========================================

const form = document.getElementById("contactForm");
const note = document.getElementById("formNote");

if (form && note) {

  form.addEventListener("submit", event => {

    event.preventDefault();

    if (!form.checkValidity()) {

      note.textContent =
        "Please fill in your name, a valid email and a short message.";

      form.reportValidity();

      return;
    }

    const { name, email, message } = form.elements;

    const subject = encodeURIComponent(
      `Video editing enquiry from ${name.value}`
    );

    const body = encodeURIComponent(
      `${message.value}\n\n${name.value}\n${email.value}`
    );

    // Replace with your actual email address

    window.location.href =
      `mailto:you@example.com?subject=${subject}&body=${body}`;

    note.textContent = "Opening your email app.";

  });

}


// ==========================================
// 7. FOOTER YEAR
// ==========================================

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}
