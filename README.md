# Sahaba

A website of interactive apps about the Companions and the narrators, in Arabic
with an English option. It is the `public/` folder: plain files, with no build
step, database or keys. Vercel serves it as set in `vercel.json`.

- `public/apps/<id>/` holds each app's own files. `quraysh` is the map of the
  clans of Quraysh and Madinah.
- `apps.json` lists the apps in the sidebar. After changing it, run
  `python3 tools/pages.py`, which writes the public page of each app.
- `public/shell.css` and `public/shell.js` are the sidebar.

To bring in a new version of the clans map, run this and commit the result:

    python3 tools/sync.py <folder with the map's index.html, data.json and src>

To see it on your own computer: `python3 -m http.server -d public`, then open
http://localhost:8000.

The fonts, Alexandria and IBM Plex Sans Arabic, are under the SIL Open Font License.
