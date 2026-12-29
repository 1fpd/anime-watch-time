MYANIMELIST SETUP (AniList needs none)
1. On myanimelist.net: profile settings > API > Create ID. Copy the Client ID.
2. Right-click the "mal" folder in VS Code > Open in Integrated Terminal:
     npx.cmd wrangler deploy
     npx.cmd wrangler secret put MAL_CLIENT_ID     (paste the Client ID)
3. Paste the workers.dev link into MAL_WORKER near the bottom of anime-time.html.
