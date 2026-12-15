# Public repository search

A small view that searches public repositories through the GitHub Search API and lists the results.
Plain HTML, CSS and JavaScript, with no build step and no API key. Open `index.html` in a browser
(or serve the folder, for example `npx serve .`).

## Seeing the three states without editing code

Open **"See the loading, error and empty states"** under the search box and use the buttons.
Each one runs a real search and forces one state.

| State | Button | What happens |
|---|---|---|
| Loading | Show loading | Searches "react" but waits 4 seconds first, so the loading panel and placeholder cards stay visible. |
| Error | Show error | Sends the request to a host that does not exist, so the browser really fails to connect. The error panel appears with a **Try again** button. Pressing it sends a normal request and shows the results. |
| Empty | Show empty result | Searches a term nobody has used (`qzxjvkwpz2027`). GitHub answers successfully with 0 results. |

You can also reach them naturally: type any real term for results, type nonsense for the empty state,
turn your network off for the "Could not reach GitHub" error, or search more than about 10 times in a minute
to trigger GitHub's rate limit message.

## How the states differ

| | Loading | Error | Empty |
|---|---|---|---|
| Meaning | Waiting for an answer | The request failed | The request worked and found nothing |
| Look | Spinner and grey placeholder cards | Red panel with a "!" icon and a button | Dashed neutral panel with a "0" |
| Text | "Searching for ..." | What failed and what to do | "No repositories match ..." |
| Screen reader | Status message | Alert | Status message |

Colour is never the only signal: each state has its own icon, heading and wording.

## Error messages

The message depends on what went wrong, and always says what to do:

- No response (offline, blocked): "Could not reach GitHub. Check your internet connection, then try again."
- Rate limit (HTTP 403 with no requests left, or 429): wait about a minute, then search again.
- Invalid search (HTTP 422): remove special characters and search again.
- Server error (HTTP 5xx): try again in a few minutes.

## Other details

- An empty search box shows a message under the field. It is not treated as a search, so it does not appear as an error or an empty result.
- If you search again while a request is running, the old request is cancelled so an older answer cannot replace a newer one.
- Results show the first 10 repositories and the total count.
