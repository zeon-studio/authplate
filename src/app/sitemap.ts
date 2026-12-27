import config from "@/config/config.json";
import { getSinglePage } from "@/lib/contentParser";
import type { MetadataRoute } from "next";

const { base_url } = config.site;
const { blog_folder } = config.settings;

// Public pages only. Add new public routes here, and "/" once the homepage no
// longer requires a login. Pages in src/content/ are added automatically.
const publicRoutes = ["/about", "/contact", `/${blog_folder}`];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...publicRoutes.map((route) => ({ url: `${base_url}${route}` })),
    ...getSinglePage("pages").map(({ slug }) => ({
      url: `${base_url}/${slug}`,
    })),
    ...getSinglePage(blog_folder).map(({ slug, frontmatter }) => ({
      url: `${base_url}/${blog_folder}/${slug}`,
      lastModified: frontmatter.date,
    })),
  ];
}
