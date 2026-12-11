import { describe, expect, it } from "vitest";
import { mediaUrl } from "../lib/media";

const asset = { url: "/__l5e/assets-v1/example/campus.png", original_filename: "campus.png" };

describe("portable media URLs", () => {
  it("preserves Lovable CDN paths when no external directory is configured", () => {
    expect(mediaUrl(asset, "")).toBe(asset.url);
  });
  it("uses the local public media directory outside Lovable", () => {
    expect(mediaUrl(asset, "/media/")).toBe("/media/campus.png");
  });
  it("supports an external HTTPS media directory", () => {
    expect(mediaUrl(asset, "https://images.example.com/academia/")).toBe(
      "https://images.example.com/academia/campus.png",
    );
  });
});
