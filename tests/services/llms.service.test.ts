import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server.js";
import assert from "node:assert";
import { describe, it } from "vitest";
import nextConfig from "../../next.config";
import {
  buildLlmsTxt,
  buildMarkdown,
  htmlToPage,
  isExcluded,
} from "../../scripts/llmsGenerator.mjs";
import config from "../../src/config/config.json";

const page = (body: string, head = "") =>
  htmlToPage(`<html><head>${head}</head><body>${body}</body></html>`);

describe("isExcluded", () => {
  it("matches the path itself and everything below it", () => {
    assert.ok(isExcluded("/dashboard", ["/dashboard"]));
    assert.ok(isExcluded("/dashboard/billing", ["/dashboard"]));
    assert.ok(!isExcluded("/dashboard-guide", ["/dashboard"]));
  });

  it("treats / as the homepage only", () => {
    assert.ok(isExcluded("/", ["/"]));
    assert.ok(!isExcluded("/about", ["/"]));
  });
});

describe("htmlToPage", () => {
  it("reads title and description, and drops the site chrome", () => {
    const result = page(
      "<header>Menu</header><main><nav>Crumbs</nav><h1>Tom &amp; Co</h1><p>Hello</p><script>x()</script></main><footer>Foot</footer>",
      '<title>Meta</title><meta name="description" content="About us">',
    );
    assert.deepStrictEqual(result, {
      title: "Tom & Co",
      description: "About us",
      content: "# Tom & Co\n\nHello",
    });
  });

  it("restores the original source of optimized images", () => {
    const { content } = page(
      '<main><img alt="Pic" src="/_next/image?url=%2Fimages%2Fa.png&amp;w=640&amp;q=75"></main>',
    );
    assert.strictEqual(content, "![Pic](/images/a.png)");
  });

  it("moves a link wrapping a card into the card heading", () => {
    const { content } = page(
      '<main><a href="/blog/a"><h3>Card</h3><p>Text</p></a></main>',
    );
    assert.strictEqual(content, "### [Card](/blog/a)\n\nText");
  });

  it("converts tables", () => {
    const { content } = page(
      "<main><table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table></main>",
    );
    assert.strictEqual(content, "| A | B |\n| --- | --- |\n| 1 | 2 |");
  });
});

describe("llms output", () => {
  const { base_url, title } = config.site;
  const about = {
    route: "/about",
    title: 'The "About" page',
    description: "Who we are",
    content: "Hello",
  };

  it("writes frontmatter with escaped values", () => {
    assert.strictEqual(
      buildMarkdown(about),
      `---\ntitle: "The \\"About\\" page"\nurl: "${base_url}/about"\ndescription: "Who we are"\n---\n\nHello\n`,
    );
  });

  it("links to .md files, or to the pages when those are disabled", () => {
    const withMd = buildLlmsTxt([about]);
    assert.ok(withMd.startsWith(`# ${title}\n`));
    assert.ok(withMd.includes("## About\n"));
    assert.ok(withMd.includes(`(${base_url}/about.md): Who we are`));
    assert.ok(buildLlmsTxt([about], false).includes(`(${base_url}/about):`));
  });
});

describe("markdown rewrites", () => {
  const request = async (path: string, accept: string) => {
    const response = await unstable_getResponseFromNextConfig({
      url: `https://authplate.test${path}`,
      nextConfig,
      headers: { accept },
    });
    const target = response.headers.get("x-middleware-rewrite");
    return target && new URL(target).pathname;
  };

  it("serves the .md version only when markdown is requested", async () => {
    assert.strictEqual(await request("/about", "text/html,*/*"), null);
    assert.strictEqual(await request("/about", "text/markdown"), "/about.md");
    assert.strictEqual(
      await request("/blog/post-1", "text/markdown, text/html;q=0.9"),
      "/blog/post-1.md",
    );
  });

  it("agrees with the generator on excluded pages", async () => {
    const paths = [
      ...config.llms.exclude,
      "/dashboard/billing",
      "/checkout/success",
      "/dashboard-guide",
    ];
    for (const path of paths) {
      const rewritten = (await request(path, "text/markdown")) !== null;
      assert.strictEqual(
        rewritten,
        !isExcluded(path, config.llms.exclude),
        path,
      );
    }
  });

  it("ignores api routes, next internals and files", async () => {
    for (const path of ["/api/auth/session", "/_next/x", "/images/a.png"]) {
      assert.strictEqual(await request(path, "text/markdown"), null, path);
    }
  });
});
