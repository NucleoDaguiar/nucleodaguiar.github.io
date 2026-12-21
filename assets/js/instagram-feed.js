const storiesSection = document.querySelector(".instagram-posts");
const feed = storiesSection.querySelector(".instagram-feed");
const snapshotUrl = "https://raw.githubusercontent.com/NucleoDaguiar/nucleodaguiar.github.io/instagram-feed/stories.json";
const profileStories = "https://www.instagram.com/stories/ereniz.psi/";
let lastSnapshot = "";
let expiryTimers = [];

function storyItem(story, index) {
  const item = document.createElement("li");
  const name = "Story " + (index + 1) + " de Ereniz";
  const fallback = document.createElement("a");
  fallback.href = profileStories;
  fallback.textContent = "Ver Stories no Instagram";

  if (story.type === "VIDEO") {
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-label", name);
    video.addEventListener("error", () => video.replaceWith(fallback));
    video.src = story.media;
    item.append(video);
  } else {
    const image = document.createElement("img");
    image.alt = name;
    image.loading = "lazy";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error", () => image.replaceWith(fallback));
    image.src = story.media;
    item.append(image);
  }
  return item;
}

async function loadStories() {
  const response = await fetch(snapshotUrl, { referrerPolicy: "no-referrer" });
  if (!response.ok) return;

  const stories = await response.json();
  if (!Array.isArray(stories)) return;
  const now = Date.now();
  const active = stories.filter((story) =>
    typeof story.media === "string" && story.media.startsWith("https://") &&
    (story.type === "IMAGE" || story.type === "VIDEO") &&
    Date.parse(story.expires) > now
  ).slice(0, 3);

  const snapshot = JSON.stringify(active);
  if (snapshot === lastSnapshot) return;
  lastSnapshot = snapshot;
  expiryTimers.forEach((timer) => window.clearTimeout(timer));
  feed.replaceChildren(...active.map(storyItem));
  storiesSection.hidden = !active.length;
  expiryTimers = Array.from(feed.children).map((item, index) =>
    window.setTimeout(() => {
      item.remove();
      storiesSection.hidden = !feed.children.length;
    }, Date.parse(active[index].expires) - now)
  );
}

async function refreshStories() {
  try {
    await loadStories();
  } catch {
    // Keep any still-active Stories and the Instagram link available.
  } finally {
    window.setTimeout(refreshStories, 120_000);
  }
}

refreshStories();
