# One watchlist per anonymous client, kept on the server

There is no sign-in, so a watchlist belongs to an anonymous **client**: a random UUID the browser creates on first visit and keeps in local storage. The browser sends it in a header on every watchlist request and in the socket handshake, and the server keeps one ordered list per id in memory. Starring is optimistic on screen and rolled back if the server refuses, and the server tells the client's other open tabs of every change over the socket, so all tabs agree.

The id is the only credential, so it is a bearer secret: it is long and random, never put in a URL, never logged or echoed back, and anything that is not a valid UUID is refused. The consequences are that clearing site data orphans the list, it does not follow a person across devices, and it resets when the server restarts.

## Considered Options

- **Local storage only, no server:** simplest, but the brief asks for a mock backend that owns this state, and cross-tab consistency would rely on storage events instead of one source of truth.
- **Accounts and sessions:** the right long-term answer, but sign-in is out of scope and would pull in passwords, sessions and a database.
- **A cookie instead of a header:** would send the id automatically, but invites cross-site request forgery that a custom header avoids.
