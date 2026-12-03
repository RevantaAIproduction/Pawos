import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MessageBody } from "./WorkspaceChat";

const render = (content: string) => renderToStaticMarkup(React.createElement(MessageBody, { content }));

describe("PawOS assistant Markdown renderer", () => {
  it("renders headings and emphasis", () => {
    const html = render("# Title\n\n**bold** and *italic*");
    expect(html).toContain("<h1");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
  });

  it("renders GFM tables and lists", () => {
    const html = render("| A | B |\n|---|---|\n| one | two |\n\n- outer\n  - inner");
    expect(html).toContain("<table");
    expect(html).toContain("overflow-x-auto");
    expect(html).toContain("<th");
    expect(html).toContain("inner");
  });

  it("renders inline and fenced code with PawOS code block controls", () => {
    const html = render("Use `x`\n\n```ts\nconst x = 1;\n```");
    expect(html).toContain("<code class=\"rounded");
    expect(html).toContain("<span>ts</span>");
    expect(html).toContain("Copy");
    expect(html).toContain("const x = 1;");
  });

  it("renders inline and block LaTeX", () => {
    const html = render("Inline $x^2$\n\n$$\ny = mx + b\n$$");
    expect(html).toContain("katex");
    expect(html).toContain("x");
    expect(html).toContain("y");
  });

  it("keeps raw HTML inert and rejects unsafe links", () => {
    const html = render('<img src=x onerror="alert(1)"> [bad](javascript:alert%281%29) [safe](https://example.com)');
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("noopener noreferrer");
    expect(html).toContain("https://example.com");
  });
});
