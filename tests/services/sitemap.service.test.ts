import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import config from "@/config/config.json";
import { getSinglePage } from "@/lib/contentParser";
import assert from "node:assert";
import { describe, it } from "vitest";

const { base_url } = config.site;
const paths = sitemap().map(({ url }) => url.replace(base_url, ""));

describe("sitemap", () => {
  it("lists public routes and content pages", () => {
    for (const path of ["/about", "/contact", "/blog", "/privacy-policy"]) {
      assert.ok(paths.includes(path), `${path} is missing`);
    }
    for (const { slug } of getSinglePage("blog")) {
      assert.ok(paths.includes(`/blog/${slug}`), `${slug} is missing`);
    }
  });

  it("leaves out pages that need a login and auth pages", () => {
    const hidden = /^\/?$|^\/(dashboard|signin|signup|forgot-password)/;
    assert.deepStrictEqual(
      paths.filter((path) => hidden.test(path)),
      [],
    );
  });

  it("is linked from robots.txt", () => {
    assert.strictEqual(robots().sitemap, `${base_url}/sitemap.xml`);
  });
});
