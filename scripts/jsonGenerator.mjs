import { slug as slugify } from "github-slugger";
import matter from "gray-matter";
import fs from "node:fs";
import path from "node:path";
import config from "../src/config/config.json" with { type: "json" };

const { blog_folder } = config.settings;
const jsonDir = "./.json";

// get data from markdown
const getData = (folder) => {
  const getPath = fs.readdirSync(path.join(folder));
  const sanitizeData = getPath.filter(
    (item) => item.endsWith(".md") || item.endsWith(".mdx"),
  );
  const filterData = sanitizeData.filter((item) => item.match(/^(?!_)/));
  const allData = filterData.map((filename) => {
    const file = fs.readFileSync(path.join(folder, filename), "utf-8");
    const { data, content } = matter(file);
    const slug = data.slug || slugify(filename.replace(/\.[^/.]+$/, ""));

    return {
      frontmatter: data,
      content,
      slug,
    };
  });
  const publishedPages = allData.filter(
    (page) => !page.frontmatter?.draft && page,
  );
  return publishedPages;
};

// get post data
const posts = getData(`src/content/${blog_folder}`);

try {
  // creare folder if it doesn't exist
  if (!fs.existsSync(jsonDir)) {
    fs.mkdirSync(jsonDir);
  }

  // create posts.json file
  fs.writeFileSync(`${jsonDir}/posts.json`, JSON.stringify(posts));
} catch (err) {
  console.error(err);
}
