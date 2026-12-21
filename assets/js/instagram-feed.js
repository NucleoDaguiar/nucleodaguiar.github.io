const postsSection = document.querySelector(".instagram-posts");
const feed = postsSection.querySelector(".instagram-feed");
const snapshotUrl = "https://raw.githubusercontent.com/NucleoDaguiar/nucleodaguiar.github.io/instagram-feed/posts.json";

async function loadPosts() {
  const response = await fetch(snapshotUrl, { referrerPolicy: "no-referrer" });
  if (!response.ok) return;

  const posts = await response.json();
  if (!Array.isArray(posts) || !posts.length) return;

  const items = posts.slice(0, 3).map((post, index) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    const image = document.createElement("img");
    link.href = post.url;
    link.setAttribute("aria-label", post.caption || "Publicação no Instagram " + (index + 1));
    image.src = post.image;
    image.alt = "";
    image.loading = "lazy";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error", () => {
      image.replaceWith(document.createTextNode("Ver publicação"));
    });
    link.append(image);
    item.append(link);
    return item;
  });
  feed.replaceChildren(...items);
  postsSection.hidden = false;
}

loadPosts().catch(() => {
  // The profile link remains available if the feed cannot be loaded.
});
