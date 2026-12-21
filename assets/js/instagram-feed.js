const postsSection = document.querySelector(".instagram-posts");
const feed = postsSection.querySelector(".instagram-feed");
const snapshotUrl = "https://raw.githubusercontent.com/NucleoDaguiar/nucleodaguiar.github.io/refs/heads/instagram-feed/posts.json";
let lastSnapshot = "";

function postItem(post, index) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  const image = document.createElement("img");
  link.href = post.url;
  link.setAttribute("aria-label", post.caption || "Publicação " + (index + 1) + " no Instagram");
  image.alt = "";
  image.loading = "lazy";
  image.referrerPolicy = "no-referrer";
  image.addEventListener("error", () => {
    image.replaceWith(document.createTextNode("Ver publicação"));
  });
  image.src = post.image;
  link.append(image);
  item.append(link);
  return item;
}

async function loadPosts() {
  const response = await fetch(snapshotUrl, { cache: "no-cache", referrerPolicy: "no-referrer" });
  if (!response.ok) return;

  const posts = await response.json();
  if (!Array.isArray(posts)) return;
  const recent = posts.filter((post) =>
    typeof post?.url === "string" && post.url.startsWith("https://www.instagram.com/") &&
    typeof post.image === "string" && post.image.startsWith("https://")
  ).slice(0, 3);
  const snapshot = JSON.stringify(recent);
  if (snapshot === lastSnapshot) return;

  lastSnapshot = snapshot;
  feed.replaceChildren(...recent.map(postItem));
  postsSection.hidden = !recent.length;
}

async function refreshPosts() {
  try {
    await loadPosts();
  } catch {
    // Leave the last loaded posts and Instagram link available.
  } finally {
    window.setTimeout(refreshPosts, 120_000);
  }
}

refreshPosts();
