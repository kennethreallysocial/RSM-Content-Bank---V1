"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { loadVideos, saveVideo, storageMode, type StoredVideo } from "../lib/video-store";

type Platform = "TikTok" | "Instagram";
type IconName =
  | "spark"
  | "discover"
  | "bank"
  | "folder"
  | "chart"
  | "plus"
  | "search"
  | "play"
  | "bookmark"
  | "grid"
  | "list"
  | "close"
  | "external"
  | "users"
  | "chevron"
  | "more"
  | "filter"
  | "link";

type Video = StoredVideo;

const COLLECTIONS = [
  { name: "Viral recipes", color: "#a179f2", count: 42 },
  { name: "QSR ideas", color: "#d8c4ff", count: 28 },
  { name: "Dessert watch", color: "#7451bc", count: 19 },
  { name: "Menu launches", color: "#ffffff", count: 15 },
];

const TREND_VIDEOS: Video[] = [
  {
    id: "trend-1",
    title: "Crispy smashed tacos in 15 minutes",
    creator: "Maya Cooks",
    handle: "@mayacooks",
    platform: "TikTok",
    thumbnail:
      "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=900&q=88",
    views: 2840000,
    likes: 312000,
    comments: 4800,
    engagement: 11.2,
    velocity: 87,
    duration: "0:28",
    age: "3h ago",
    tags: ["tacos", "crunch", "15-minute"],
    collection: "Viral recipes",
    saved: true,
    simulated: true,
  },
  {
    id: "trend-2",
    title: "The upside-down puff pastry hack",
    creator: "Elena Bakes",
    handle: "@elenabakes",
    platform: "Instagram",
    thumbnail:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=88",
    views: 1940000,
    likes: 188000,
    comments: 3200,
    engagement: 9.9,
    velocity: 74,
    duration: "0:34",
    age: "5h ago",
    tags: ["pastry", "hack", "brunch"],
    collection: "Dessert watch",
    saved: false,
    simulated: true,
  },
  {
    id: "trend-3",
    title: "Hot honey chicken sandwich build",
    creator: "Bite Theory",
    handle: "@bitetheory",
    platform: "TikTok",
    thumbnail:
      "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=900&q=88",
    views: 1460000,
    likes: 174000,
    comments: 2900,
    engagement: 12.1,
    velocity: 69,
    duration: "0:42",
    age: "7h ago",
    tags: ["chicken", "hot honey", "sandwich"],
    collection: "QSR ideas",
    saved: true,
    simulated: true,
  },
  {
    id: "trend-4",
    title: "Burnt butter miso ramen glow-up",
    creator: "Noodle Office",
    handle: "@noodleoffice",
    platform: "Instagram",
    thumbnail:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=88",
    views: 986000,
    likes: 108000,
    comments: 1800,
    engagement: 11.1,
    velocity: 63,
    duration: "0:31",
    age: "9h ago",
    tags: ["ramen", "miso", "butter"],
    collection: "Viral recipes",
    saved: false,
    simulated: true,
  },
  {
    id: "trend-5",
    title: "Three-layer tiramisu cookie cups",
    creator: "Sunday Sugar",
    handle: "@sundaysugar",
    platform: "TikTok",
    thumbnail:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=88",
    views: 826000,
    likes: 97000,
    comments: 1400,
    engagement: 11.9,
    velocity: 58,
    duration: "0:39",
    age: "11h ago",
    tags: ["tiramisu", "dessert", "cookies"],
    collection: "Dessert watch",
    saved: true,
    simulated: true,
  },
  {
    id: "trend-6",
    title: "Double smash burger edge technique",
    creator: "Griddle Club",
    handle: "@griddleclub",
    platform: "Instagram",
    thumbnail:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=88",
    views: 714000,
    likes: 68000,
    comments: 1200,
    engagement: 9.7,
    velocity: 54,
    duration: "0:25",
    age: "13h ago",
    tags: ["burger", "smash", "griddle"],
    collection: "QSR ideas",
    saved: false,
    simulated: true,
  },
  {
    id: "trend-7",
    title: "One-pan spicy vodka pasta",
    creator: "Table for Jules",
    handle: "@tableforjules",
    platform: "TikTok",
    thumbnail:
      "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=88",
    views: 642000,
    likes: 75000,
    comments: 980,
    engagement: 11.8,
    velocity: 49,
    duration: "0:36",
    age: "16h ago",
    tags: ["pasta", "one-pan", "spicy"],
    collection: "Viral recipes",
    saved: true,
    simulated: true,
  },
  {
    id: "trend-8",
    title: "Pizza toast with a crispy cheese crown",
    creator: "Lunch Break Lab",
    handle: "@lunchbreaklab",
    platform: "Instagram",
    thumbnail:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=88",
    views: 534000,
    likes: 49000,
    comments: 760,
    engagement: 9.3,
    velocity: 44,
    duration: "0:22",
    age: "19h ago",
    tags: ["pizza", "toast", "cheese"],
    collection: "Menu launches",
    saved: false,
    simulated: true,
  },
];

const FALLBACK_IMAGES = {
  TikTok:
    "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=88",
  Instagram:
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=88",
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    spark: <path d="m12 2 1.5 5.3L19 9l-5.5 1.7L12 16l-1.5-5.3L5 9l5.5-1.7L12 2Zm-7 11 .8 2.2L8 16l-2.2.8L5 19l-.8-2.2L2 16l2.2-.8L5 13Z" />,
    discover: <><circle cx="12" cy="12" r="8"/><path d="m15 9-2 4-4 2 2-4 4-2Z"/></>,
    bank: <><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 5V3h8v2M9 10h6M9 14h4"/></>,
    folder: <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H9l2 2h7.5A2.5 2.5 0 0 1 21 8.5v8A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5v-10Z"/>,
    chart: <><path d="M4 19V9M10 19V4M16 19v-7M22 19H2"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    play: <path d="m9 7 9 5-9 5V7Z"/>,
    bookmark: <path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-3.8L6 21V4.8Z"/>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
    list: <><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".5"/><circle cx="4.5" cy="12" r=".5"/><circle cx="4.5" cy="18" r=".5"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    external: <><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
    filter: <path d="M4 6h16M7 12h10M10 18h4"/>,
    link: <><path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1"/></>,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function compact(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return value.toString();
}

function parseSocialUrl(url: string) {
  const parsed = new URL(url);
  const host = parsed.hostname.toLowerCase();
  const isHost = (domain: string) => host === domain || host.endsWith(`.${domain}`);
  if (isHost("tiktok.com")) {
    const id = parsed.pathname.match(/\/video\/(\d+)/)?.[1];
    const handle = parsed.pathname.match(/\/@([^/]+)/)?.[1];
    return {
      platform: "TikTok" as Platform,
      postId: id,
      handle: handle ? `@${handle}` : "@savedfromlink",
      embedUrl: id ? `https://www.tiktok.com/player/v1/${id}?autoplay=1&music_info=1&description=1` : undefined,
    };
  }
  if (isHost("instagram.com")) {
    const code = parsed.pathname.match(/\/(?:reel|reels|p)\/([^/?#]+)/)?.[1];
    const type = parsed.pathname.includes("/p/") ? "p" : "reel";
    return {
      platform: "Instagram" as Platform,
      postId: code,
      handle: "@savedfromlink",
      embedUrl: code ? `https://www.instagram.com/${type}/${code}/embed/` : undefined,
    };
  }
  throw new Error("Use a TikTok or Instagram link");
}

export default function Home() {
  const [section, setSection] = useState<"discover" | "bank">("discover");
  const [platform, setPlatform] = useState<"All" | Platform>("All");
  const [timeframe, setTimeframe] = useState("24h");
  const [videos, setVideos] = useState<Video[]>(TREND_VIDEOS);
  const [query, setQuery] = useState("");
  const [searchedQuery, setSearchedQuery] = useState("");
  const [scanning, setScanning] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [collection, setCollection] = useState("All content");
  const [selected, setSelected] = useState<Video | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [link, setLink] = useState("");
  const [linkTitle, setLinkTitle] = useState("");
  const [linkTags, setLinkTags] = useState("");
  const [linkCollection, setLinkCollection] = useState("Viral recipes");
  const [savingLink, setSavingLink] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    loadVideos()
      .then((savedVideos) => {
        if (savedVideos.length) {
          setVideos((current) => [
            ...savedVideos,
            ...current.filter((video) => !savedVideos.some((saved) => saved.id === video.id)),
          ]);
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const savedCount = videos.filter((video) => video.saved).length;

  const visibleVideos = useMemo(() => {
    let result = section === "bank" ? videos.filter((video) => video.saved) : videos;
    if (platform !== "All") result = result.filter((video) => video.platform === platform);
    if (collection !== "All content") result = result.filter((video) => video.collection === collection);
    if (searchedQuery) {
      const needle = searchedQuery.toLowerCase();
      result = result.filter((video) =>
        [video.title, video.creator, video.handle, video.collection, ...video.tags]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      );
    }
    return result;
  }, [collection, platform, searchedQuery, section, videos]);

  function runSearch(event: FormEvent) {
    event.preventDefault();
    setScanning(true);
    window.setTimeout(() => {
      setSearchedQuery(query.trim());
      setCollection("All content");
      setSection("discover");
      setScanning(false);
      setToast(query.trim() ? `Refreshed results for “${query.trim()}”` : "Trend previews refreshed");
    }, 850);
  }

  function toggleSaved(id: string) {
    const currentVideo = videos.find((video) => video.id === id);
    if (!currentVideo) return;
    const updatedVideo = { ...currentVideo, saved: !currentVideo.saved };
    setVideos((current) =>
      current.map((video) => (video.id === id ? updatedVideo : video)),
    );
    void saveVideo(updatedVideo);
    setToast(currentVideo.saved ? "Removed from your bank" : "Saved to Content Bank");
  }

  async function addFromLink(event: FormEvent) {
    event.preventDefault();
    setLinkError("");
    let parsed: ReturnType<typeof parseSocialUrl>;
    try {
      parsed = parseSocialUrl(link.trim());
    } catch (error) {
      setLinkError(error instanceof Error ? error.message : "Enter a valid social link");
      return;
    }
    setSavingLink(true);

    let preview: Partial<Video> = {};
    try {
      const response = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: link.trim() }),
      });
      if (response.ok) preview = (await response.json()) as Partial<Video>;
    } catch {
      // The link can still be stored with the safe client-side preview fallback.
    }

    const tags = linkTags
      .split(",")
      .map((tag) => tag.trim().replace(/^#/, ""))
      .filter(Boolean)
      .slice(0, 5);
    const payload: Video = {
      id: `saved-${Date.now()}`,
      title: linkTitle.trim() || preview.title || `${parsed.platform} food inspiration`,
      creator: preview.creator || (parsed.handle === "@savedfromlink" ? "Saved by you" : parsed.handle.replace("@", "")),
      handle: preview.handle || parsed.handle,
      platform: parsed.platform,
      thumbnail: preview.thumbnail || FALLBACK_IMAGES[parsed.platform],
      views: 0,
      likes: 0,
      comments: 0,
      engagement: 0,
      velocity: 0,
      duration: "New",
      age: "Just now",
      tags: tags.length ? tags : ["saved link", "needs review"],
      collection: linkCollection,
      saved: true,
      sourceUrl: link.trim(),
      embedUrl: preview.embedUrl || parsed.embedUrl,
      simulated: false,
    };

    const storedVideo = await saveVideo(payload);
    payload.id = storedVideo.id;

    setVideos((current) => [payload, ...current]);
    setSavingLink(false);
    setAddOpen(false);
    setLink("");
    setLinkTitle("");
    setLinkTags("");
    setSection("bank");
    setCollection("All content");
    setSearchedQuery("");
    setToast(parsed.embedUrl ? "Link scanned and added" : "Link added — open the original to play");
  }

  function selectCollection(name: string) {
    setCollection(name);
    setSection("bank");
    setSearchedQuery("");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <img className="brand-logo" src="https://images.squarespace-cdn.com/content/v1/68da801af72b577d3edc9e15/d649b3e7-506b-4784-ac1f-11133e2144eb/RS_Logo_Primary+White.png?format=1500w" alt="Really Social" />
          <span className="product-name">Content Bank</span>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">RS</div>
          <div><strong>Really Social</strong><span>Food trends team</span></div>
          <Icon name="chevron" size={16} />
        </div>

        <nav className="main-nav" aria-label="Main navigation">
          <button className={section === "discover" ? "active" : ""} onClick={() => { setSection("discover"); setCollection("All content"); }}>
            <Icon name="discover" /><span>Discover</span><kbd>⌘ K</kbd>
          </button>
          <button className={section === "bank" && collection === "All content" ? "active" : ""} onClick={() => { setSection("bank"); setCollection("All content"); }}>
            <Icon name="bank" /><span>Content bank</span><em>{savedCount}</em>
          </button>
          <button onClick={() => setToast("Engagement report is ready to explore") }>
            <Icon name="chart" /><span>Analytics</span><span className="beta">BETA</span>
          </button>
        </nav>

        <div className="side-section-heading"><span>Collections</span><button aria-label="Add collection"><Icon name="plus" size={15} /></button></div>
        <nav className="collection-nav" aria-label="Collections">
          {COLLECTIONS.map((item) => (
            <button key={item.name} className={collection === item.name ? "active" : ""} onClick={() => selectCollection(item.name)}>
              <span className="collection-dot" style={{ background: item.color }} />
              <span>{item.name}</span><em>{item.count}</em>
            </button>
          ))}
        </nav>

        <div className="team-card">
          <div className="team-card-icon"><Icon name="users" /></div>
          <div><strong>4 teammates active</strong><span>12 saves today</span></div>
          <div className="mini-avatars"><i>KA</i><i>MJ</i><i>+</i></div>
        </div>
        <button className="profile-row">
          <span className="profile-avatar">KA</span><span><strong>Kenneth</strong><small>Workspace admin</small></span><Icon name="more" />
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">REALLY SOCIAL · CONTENT INTELLIGENCE</p>
            <h1>{section === "discover" ? "Discover what’s cooking" : collection === "All content" ? "Your content bank" : collection}</h1>
          </div>
          <div className="header-actions">
            <div className="avatar-stack" aria-label="Workspace members"><span>KA</span><span>MJ</span><span>LS</span><span>+1</span></div>
            <button className="add-link-button" onClick={() => setAddOpen(true)}><Icon name="plus" size={18} /> Add link</button>
          </div>
        </header>

        <section className="stats-grid" aria-label="Workspace snapshot">
          <article><div className="stat-icon orange"><Icon name="bank" /></div><div><span>Saved content</span><strong>{savedCount}</strong><small>Stored as links, not video files</small></div></article>
          <article><div className="stat-icon purple"><Icon name="chart" /></div><div><span>Weekly views</span><strong>42.8M</strong><small><b>+24%</b> vs last week</small></div><div className="mini-bars"><i/><i/><i/><i/><i/><i/><i/></div></article>
          <article><div className="stat-icon green"><Icon name="spark" /></div><div><span>Avg. engagement</span><strong>8.6%</strong><small><b>+1.2%</b> this month</small></div></article>
          <article><div className="stat-icon yellow"><span>🔥</span></div><div><span>Hot trends</span><strong>18</strong><small>Moving fast now</small></div><span className="live-pulse">LIVE</span></article>
        </section>

        <section className="search-panel">
          <div className="search-copy">
            <span className="scan-orb"><Icon name="spark" /></span>
            <div><h2>Search the food trend bank</h2><p>Explore curated TikTok and Instagram ideas—no account connection required.</p></div>
          </div>
          <form className="search-form" onSubmit={runSearch}>
            <Icon name="search" size={22} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “hot honey”, “ramen” or “dessert hack”" aria-label="Search food trends" />
            {query && <button type="button" className="clear-search" onClick={() => { setQuery(""); setSearchedQuery(""); }} aria-label="Clear search"><Icon name="close" size={16} /></button>}
            <button className="scan-button" disabled={scanning}>{scanning ? <><span className="spinner" />Searching…</> : <><Icon name="spark" size={17} />Search trends</>}</button>
          </form>
          <div className="quick-searches"><span>Try:</span>{["hot honey", "ramen", "pasta", "tiramisu"].map((term) => <button key={term} onClick={() => { setQuery(term); setSearchedQuery(term); }}>#{term.replace(" ", "")}</button>)}</div>
          <div className="source-status" aria-label="Data source status">
            <span><i /> TikTok links ready</span>
            <span><i /> Instagram links ready</span>
            <span><i /> No social login</span>
            <strong>{storageMode}</strong>
          </div>
        </section>

        <section className="content-section">
          <div className="content-heading">
            <div>
              <div className="title-row"><h2>{searchedQuery ? `Results for “${searchedQuery}”` : section === "bank" ? "Saved by your team" : "Trending right now"}</h2><span>{visibleVideos.length} videos</span></div>
              <p>{section === "bank" ? "Ideas your team can turn into content." : "Ranked by momentum, engagement and freshness."}</p>
            </div>
            <div className="content-controls">
              <div className="platform-tabs" role="group" aria-label="Filter by platform">
                {(["All", "TikTok", "Instagram"] as const).map((item) => <button key={item} className={platform === item ? "active" : ""} onClick={() => setPlatform(item)}>{item === "TikTok" && <span className="tiktok-note">♪</span>}{item === "Instagram" && <span className="insta-glyph">◎</span>}{item}</button>)}
              </div>
              <div className="time-tabs">{["24h", "7d", "30d"].map((item) => <button key={item} className={timeframe === item ? "active" : ""} onClick={() => setTimeframe(item)}>{item}</button>)}</div>
              <button className="filter-button" aria-label="More filters"><Icon name="filter" size={18} /></button>
              <div className="view-toggle"><button className={view === "grid" ? "active" : ""} onClick={() => setView("grid")} aria-label="Grid view"><Icon name="grid" size={17} /></button><button className={view === "list" ? "active" : ""} onClick={() => setView("list")} aria-label="List view"><Icon name="list" size={17} /></button></div>
            </div>
          </div>

          {visibleVideos.length ? (
            <div className={`video-grid ${view === "list" ? "list-view" : ""}`}>
              {visibleVideos.map((video, index) => (
                <article className="video-card" key={video.id}>
                  <button className="video-poster" onClick={() => setSelected(video)} aria-label={`Play ${video.title}`}>
                    <img src={video.thumbnail} alt="" />
                    <span className={`platform-badge ${video.platform.toLowerCase()}`}>{video.platform === "TikTok" ? "♪" : "◎"} {video.platform}</span>
                    {index < 3 && !video.sourceUrl && <span className="rank-badge">#{index + 1}</span>}
                    <span className="play-button"><Icon name="play" size={23} /></span>
                    <span className="duration">{video.duration}</span>
                    <span className="poster-gradient" />
                  </button>
                  <div className="card-body">
                    <div className="creator-row"><span className={`creator-avatar avatar-${(index % 4) + 1}`}>{video.creator.split(" ").map((word) => word[0]).join("").slice(0, 2)}</span><div><strong>{video.creator}</strong><span>{video.handle} · {video.age}</span></div><button className={`save-button ${video.saved ? "saved" : ""}`} onClick={() => toggleSaved(video.id)} aria-label={video.saved ? "Remove from bank" : "Save to bank"}><Icon name="bookmark" size={19} /></button></div>
                    <button className="video-title" onClick={() => setSelected(video)}>{video.title}</button>
                    <div className="tag-row">{video.tags.slice(0, 3).map((tag) => <span key={tag}>#{tag.replace(" ", "")}</span>)}</div>
                    <div className="metrics-row"><span><b>{compact(video.views)}</b> views</span><span><b>{compact(video.likes)}</b> likes</span><span><b>{video.engagement || "—"}{video.engagement ? "%" : ""}</b> eng.</span></div>
                    <div className="momentum"><span>Momentum</span><div><i style={{ width: `${Math.max(video.velocity, 4)}%` }} /></div><b>{video.velocity ? `${video.velocity}/100` : "Not available"}</b></div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state"><span><Icon name="search" size={28} /></span><h3>No exact matches yet</h3><p>Try a broader dish, ingredient, or technique—or add a link your team already found.</p><button onClick={() => { setQuery(""); setSearchedQuery(""); }}>Clear search</button></div>
          )}
        </section>
      </main>

      {addOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setAddOpen(false)}>
          <div className="add-modal" role="dialog" aria-modal="true" aria-labelledby="add-modal-title">
            <button className="modal-close" onClick={() => setAddOpen(false)} aria-label="Close"><Icon name="close" /></button>
            <span className="modal-kicker"><Icon name="link" /> ADD TO CONTENT BANK</span>
            <h2 id="add-modal-title">Save a video from a link</h2>
            <p>Paste a TikTok or Instagram post. RSM Content Bank reads the platform and video ID, then adds a playable preview to your team bank.</p>
            <form onSubmit={addFromLink}>
              <label>Social video link<input autoFocus type="url" value={link} onChange={(event) => setLink(event.target.value)} placeholder="https://www.tiktok.com/@creator/video/…" required /></label>
              {linkError && <div className="form-error">{linkError}</div>}
              <div className="field-grid"><label>Title <span>optional</span><input value={linkTitle} onChange={(event) => setLinkTitle(event.target.value)} placeholder="Give this idea a name" /></label><label>Collection<select value={linkCollection} onChange={(event) => setLinkCollection(event.target.value)}>{COLLECTIONS.map((item) => <option key={item.name}>{item.name}</option>)}</select></label></div>
              <label>Tags <span>comma separated</span><input value={linkTags} onChange={(event) => setLinkTags(event.target.value)} placeholder="burger, sauce, menu idea" /></label>
              <div className="scan-note"><Icon name="spark" /><div><strong>Smart link scan</strong><span>Detects the source, creator handle and playable post ID when available.</span></div></div>
              <div className="modal-actions"><button type="button" onClick={() => setAddOpen(false)}>Cancel</button><button className="primary" disabled={savingLink}>{savingLink ? <><span className="spinner" />Scanning link…</> : <><Icon name="plus" size={17} />Scan & add</>}</button></div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div className="modal-backdrop player-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}>
          <div className="player-modal" role="dialog" aria-modal="true" aria-label={selected.title}>
            <button className="player-close" onClick={() => setSelected(null)} aria-label="Close player"><Icon name="close" /></button>
            <div className="player-stage">
              {selected.embedUrl ? <iframe src={selected.embedUrl} title={selected.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /> : <div className="demo-player"><img src={selected.thumbnail} alt=""/><div className="demo-play"><span><Icon name="play" size={30} /></span><strong>Trend preview</strong><small>Simulated search result</small></div><div className="fake-progress"><i /></div></div>}
            </div>
            <div className="player-details">
              <span className={`platform-label ${selected.platform.toLowerCase()}`}>{selected.platform === "TikTok" ? "♪" : "◎"} {selected.platform}</span>
              <h2>{selected.title}</h2><p>{selected.creator} <span>{selected.handle}</span></p>
              <div className="player-metrics"><div><span>Views</span><strong>{compact(selected.views)}</strong></div><div><span>Engagement</span><strong>{selected.engagement ? `${selected.engagement}%` : "Not available"}</strong></div><div><span>Momentum</span><strong>{selected.velocity ? `${selected.velocity}/100` : "New"}</strong></div></div>
              <div className="player-tags">{selected.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div>
              <div className="player-actions"><button className={selected.saved ? "saved" : ""} onClick={() => toggleSaved(selected.id)}><Icon name="bookmark" />{selected.saved ? "Saved to bank" : "Save to bank"}</button>{selected.sourceUrl ? <a href={selected.sourceUrl} target="_blank" rel="noreferrer">Open original <Icon name="external" size={17} /></a> : <span className="demo-label"><span /> Curated demo signal</span>}</div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast"><span>✓</span>{toast}</div>}
    </div>
  );
}
