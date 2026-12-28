# Sahaba

A website of interactive apps about the Companions and the narrators, in Arabic
with an English option. It is the `public/` folder: plain files, with no build
step, database or keys. Vercel serves it as set in `vercel.json`.

- `public/apps/<id>/` holds each app's own files. `quraysh` is the map of the
  clans of Quraysh and Madinah. `taqrib` is Ibn Hajar's Taqrib al-Tahdhib.
- `apps.json` lists the apps in the sidebar. After changing it, run
  `python3 tools/pages.py`, which writes the public page of each app.
- `public/shell.css` and `public/shell.js` are the sidebar.

To bring in a new version of the clans map, run this and commit the result:

    python3 tools/sync.py <folder with the map's index.html, data.json and src>

To see it on your own computer: `python3 -m http.server -d public`, then open
http://localhost:8000.

The fonts, Alexandria and IBM Plex Sans Arabic, are under the SIL Open Font License.

The text of Taqrib al-Tahdhib is from the [OpenITI](https://github.com/OpenITI/0875AH)
corpus (the 1406 AH Dar al-Rashid edition). In `public/apps/taqrib/`, `people.json` holds
what a script read out of each entry and `text.json` holds the entries themselves.

Paste a hadith into the Taqrib app and `chain.js` finds each narrator. `links.json` holds
who narrated from whom, read by a script from the OpenITI copy of al-Mizzi's Tahdhib
al-Kamal. A computer matches the names, so the page shows other candidates when a name is
unclear.

`life.json` feeds the page on teachers, students and timelines. Its sentences are quoted
word for word, with volume and page, from the OpenITI copies of Tahdhib al-Kamal and of
al-Dhahabi's Siyar A'lam al-Nubala'. A script collected them; no scholar has reviewed them.
