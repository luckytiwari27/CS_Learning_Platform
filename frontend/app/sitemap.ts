export default function sitemap() {
  const site = "https://cslearningplatformwebsite.vercel.app";
  return ["", "/lessons/bubble-sort", "/lessons/selection-sort", "/lessons/insertion-sort",
    "/binary-search", "/digital", "/cpu", "/visualize"].map((path) => ({ url: site + path }));
}