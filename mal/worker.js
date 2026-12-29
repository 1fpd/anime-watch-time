const API = "https://api.myanimelist.net/v2";
const reply = (body, status = 200) => new Response(JSON.stringify(body),
  { status, headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" } });
const entry = (a, progress = 0) => ({ progress, media: {
  title: { romaji: a.title }, episodes: a.num_episodes, duration: Math.round((a.average_episode_duration || 1380) / 60),
  coverImage: { medium: a.main_picture?.medium || "" } } });

export default {
  async fetch(request, env) {
    const p = new URL(request.url).searchParams, user = p.get("user"), q = p.get("q");
    const fields = "num_episodes,average_episode_duration";
    let url;
    if (user && /^[\w-]{2,16}$/.test(user)) url = `${API}/users/${user}/animelist?limit=1000&fields=list_status,${fields}`;
    else if (q && q.length >= 3) url = `${API}/anime?limit=8&q=${encodeURIComponent(q.slice(0, 64))}&fields=${fields}`;
    else return reply({ error: "Enter a valid username, or at least 3 letters to search" }, 400);

    const data = [];
    for (let page = 0; url && page < 5; page++) {
      const r = await fetch(url, { headers: { "X-MAL-CLIENT-ID": env.MAL_CLIENT_ID } });
      if (!r.ok) return reply({ error: r.status === 404 ? "User not found" : r.status === 403 ? "That list is private" : "MyAnimeList error " + r.status }, r.status);
      const j = await r.json();
      data.push(...j.data);
      url = user ? j.paging?.next : null;
    }
    const wanted = user ? data.filter(d => ["watching", "plan_to_watch"].includes(d.list_status.status)) : data;
    return reply({ entries: wanted.map(d => entry(d.node, d.list_status?.num_episodes_watched)) });
  }
};
