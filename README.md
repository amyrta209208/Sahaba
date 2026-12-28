# Clans of Quraysh and Madinah

An interactive map of the clans, in Arabic with an English option. The website is
the `public/` folder: plain files, with no build step, database or keys. Vercel
serves it as set in `vercel.json`.

To bring in a new version of the map, run this and commit the result:

    python3 tools/sync.py <folder with the map's index.html, data.json and src>

To see it on your own computer: `python3 -m http.server -d public`, then open
http://localhost:8000.

The fonts, Alexandria and IBM Plex Sans Arabic, are under the SIL Open Font License.
