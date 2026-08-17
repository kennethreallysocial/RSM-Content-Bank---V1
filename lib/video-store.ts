export type StoredVideo = {
  id: string;
  title: string;
  creator: string;
  handle: string;
  platform: "TikTok" | "Instagram";
  thumbnail: string;
  views: number;
  likes: number;
  comments: number;
  engagement: number;
  velocity: number;
  duration: string;
  age: string;
  tags: string[];
  collection: string;
  saved: boolean;
  sourceUrl?: string;
  embedUrl?: string;
  simulated?: boolean;
};

type SupabaseVideo = Omit<StoredVideo, "sourceUrl" | "embedUrl"> & {
  source_url?: string | null;
  embed_url?: string | null;
  created_at?: string;
};

const LOCAL_KEY = "rsm-content-bank-videos-v1";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const hasSupabase = Boolean(supabaseUrl && supabaseKey);

export const storageMode = hasSupabase ? "Shared Supabase storage" : "Saved in this browser";

function readLocal(): StoredVideo[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(LOCAL_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeLocal(video: StoredVideo) {
  if (typeof window === "undefined") return;
  const existing = readLocal();
  const next = [video, ...existing.filter((item) => item.id !== video.id)];
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
}

function fromSupabase(row: SupabaseVideo): StoredVideo {
  const { source_url, embed_url, created_at: _createdAt, ...video } = row;
  return {
    ...video,
    tags: Array.isArray(video.tags) ? video.tags : [],
    sourceUrl: source_url || undefined,
    embedUrl: embed_url || undefined,
  };
}

function toSupabase(video: StoredVideo): SupabaseVideo {
  const { sourceUrl, embedUrl, ...row } = video;
  return {
    ...row,
    source_url: sourceUrl || null,
    embed_url: embedUrl || null,
  };
}

function supabaseHeaders() {
  return {
    apikey: supabaseKey!,
    Authorization: `Bearer ${supabaseKey}`,
    "Content-Type": "application/json",
  };
}

export async function loadVideos(): Promise<StoredVideo[]> {
  const localVideos = readLocal();
  if (!hasSupabase) return localVideos;

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/videos?select=*&order=created_at.desc`, {
      headers: supabaseHeaders(),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Shared storage is unavailable");
    const sharedVideos = ((await response.json()) as SupabaseVideo[]).map(fromSupabase);
    return [
      ...sharedVideos,
      ...localVideos.filter((local) => !sharedVideos.some((shared) => shared.id === local.id)),
    ];
  } catch {
    return localVideos;
  }
}

export async function saveVideo(video: StoredVideo): Promise<StoredVideo> {
  writeLocal(video);
  if (!hasSupabase) return video;

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/videos?on_conflict=id`, {
      method: "POST",
      headers: {
        ...supabaseHeaders(),
        Prefer: "return=representation,resolution=merge-duplicates",
      },
      body: JSON.stringify(toSupabase(video)),
    });
    if (!response.ok) throw new Error("Shared save failed");
    const [saved] = (await response.json()) as SupabaseVideo[];
    return saved ? fromSupabase(saved) : video;
  } catch {
    return video;
  }
}
