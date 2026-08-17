import { NextResponse } from "next/server";

type Platform = "TikTok" | "Instagram";

function isHost(host: string, domain: string) {
  return host === domain || host.endsWith(`.${domain}`);
}

function inspectSocialUrl(rawUrl: string) {
  const parsed = new URL(rawUrl);
  const host = parsed.hostname.toLowerCase();

  if (isHost(host, "tiktok.com")) {
    const postId = parsed.pathname.match(/\/video\/(\d+)/)?.[1];
    const username = parsed.pathname.match(/\/@([^/]+)/)?.[1];
    return {
      platform: "TikTok" as Platform,
      postId,
      handle: username ? `@${username}` : "@savedfromlink",
      embedUrl: postId
        ? `https://www.tiktok.com/player/v1/${postId}?autoplay=1&music_info=1&description=1`
        : undefined,
    };
  }

  if (isHost(host, "instagram.com")) {
    const match = parsed.pathname.match(/\/(reel|reels|p)\/([^/?#]+)/);
    const postId = match?.[2];
    const type = match?.[1] === "p" ? "p" : "reel";
    return {
      platform: "Instagram" as Platform,
      postId,
      handle: "@savedfromlink",
      embedUrl: postId ? `https://www.instagram.com/${type}/${postId}/embed/` : undefined,
    };
  }

  throw new Error("Use a TikTok or Instagram post link");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { url?: string };
    if (!body.url) return NextResponse.json({ error: "A link is required" }, { status: 400 });

    const inspected = inspectSocialUrl(body.url);
    const fallback = {
      ...inspected,
      title: `${inspected.platform} food inspiration`,
      creator: inspected.handle === "@savedfromlink" ? "Saved by you" : inspected.handle.slice(1),
    };

    if (inspected.platform !== "TikTok") return NextResponse.json(fallback);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const response = await fetch(
        `https://www.tiktok.com/oembed?url=${encodeURIComponent(body.url)}`,
        { signal: controller.signal, next: { revalidate: 3600 } },
      );
      clearTimeout(timeout);
      if (!response.ok) return NextResponse.json(fallback);

      const metadata = (await response.json()) as {
        title?: string;
        author_name?: string;
        author_unique_id?: string;
        thumbnail_url?: string;
      };

      return NextResponse.json({
        ...fallback,
        title: metadata.title || fallback.title,
        creator: metadata.author_name || fallback.creator,
        handle: metadata.author_unique_id ? `@${metadata.author_unique_id}` : fallback.handle,
        thumbnail: metadata.thumbnail_url,
      });
    } catch {
      return NextResponse.json(fallback);
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not inspect that link" },
      { status: 400 },
    );
  }
}
