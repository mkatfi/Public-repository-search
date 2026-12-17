# Public repository search (React)

A view that searches public repositories through the GitHub Search API and lists the results.
Built with React, TypeScript and Vite. No API key needed.

## Preview

![Public Repository Search Screenshot](public/Screenshot%20from%202026-12-17%2015-20-09.png)

## Run it

```bash
npm install
npm run dev      # development server
npm run build    # type check and production build in dist/
```

## Seeing the three states without editing code

Open **"See the loading, error and empty states"** under the search box and use the buttons.
Each one runs a real search and forces one state.

| State | Button | What happens |
|---|---|---|
| Loading | Show loading | Searches "react" but waits 4 seconds first, so the loading panel and placeholder cards stay visible. |
| Error | Show error | Sends the request to a host that does not exist, so the browser really fails to connect. The error panel has a **Try again** button, which sends a normal request and shows the results. |
| Empty | Show empty result | Searches a term nobody has used (`qzxjvkwpz2027`). GitHub answers successfully with 0 results. |

You can also reach them naturally: type nonsense for the empty state, turn your network off for the
"Could not reach GitHub" error, or search more than about 10 times in a minute to hit GitHub's rate limit message.

## How the states differ

| | Loading | Error | Empty |
|---|---|---|---|
| Meaning | Waiting for an answer | The request failed | The request worked and found nothing |
| Look | Spinner and grey placeholder cards | Red panel with a "!" icon and a button | Dashed neutral panel with a "0" |
| Text | "Searching for ..." | What failed and what to do | "No repositories match ..." |
| Screen reader | Status message | Alert | Status message |

Colour is never the only signal: each state has its own icon, heading and wording.

## Error messages

- No response (offline, blocked): check your internet connection, then try again.
- Rate limit (HTTP 403 with no requests left, or 429): wait about a minute, then search again.
- Invalid search (HTTP 422): remove special characters and search again.
- Server error (HTTP 5xx): try again in a few minutes.

## How it is built

- `src/useRepoSearch.ts` holds the state as one value: `idle`, `loading`, `error`, `empty` or `success`.
  Because it is one value, two states can never show at once.
- A search that returns `total_count: 0` becomes `empty`, not `error`, because the request succeeded.
- A new search aborts the previous request with `AbortController`, so an old answer cannot replace a newer one.
- `src/api.ts` talks to GitHub and turns failures into messages. Components in `src/components/` only display state.
- An empty search box shows a message under the field. It is a form mistake, so it never becomes a search state.
