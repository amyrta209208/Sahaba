# Sahaba

A website of interactive apps about the Companions and the narrators, in Arabic
with an English option. It is the `public/` folder: plain files, with no build
step. Vercel serves it as set in `vercel.json`.

- `public/apps/<id>/` holds each app's own files. `quraysh` is the map of the
  clans of Quraysh and Madinah. `taqrib` is Ibn Hajar's Taqrib al-Tahdhib.
  `madaris` is the map of the cities of fiqh and the four madhahib.
- `apps.json` lists the apps in the sidebar. After changing it, run
  `python3 tools/pages.py`, which writes the public page of each app.
- `public/shell.css` and `public/shell.js` are the sidebar, and the note at the bottom
  with its "Report a mistake" form. Reports go to the `mistake_reports` table of the
  Supabase project "sahaba". The key in `shell.js` is public: it can add a report, not
  read any. `supabase/mistake_reports.sql` is how the table was made.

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

`books.json` in the Taqrib app adds four books: Ibn Hajar's Ta'rif Ahl al-Taqdis and
al-'Ijli's Ma'rifat al-Thiqat (OpenITI copies), and al-Rawd al-Basim and al-Salsabil
al-Naqi by Nayif al-Mansuri (Dar al-'Asimah, 1432 AH). The last two are in copyright: only
names, death years, short verdicts and page references are kept, with a link to each entry at
al-Maktaba al-Shamela. A script matched the names; no scholar has reviewed it.

`siyar/` and `siyar.json` in the Taqrib app hold al-Dhahabi's Siyar A'lam al-Nubala' (ed. under
Shu'ayb al-Arna'ut, OpenITI copy of Shamela book 10906): the entries, fetched only when a reader
opens one, and which entry belongs to which person. On generations Ibn Hajar's Taqrib is put
first and al-Dhahabi's own order is shown beside it. The 4,055 people who are in no other book
of the app have a tab of their own. A script matched them; no scholar has reviewed them.

`mizzi/` in the Taqrib app holds the entries of al-Mizzi's Tahdhib al-Kamal (ed. Bashar 'Awwad
Ma'ruf, OpenITI copy of al-Maktaba al-Shamela book 3722), 25 people to a file, fetched when a
reader opens one. Where al-Mizzi, the Taqrib and al-'Ijli differ, al-Mizzi's own word is put
first; `mzd` in `people.json` keeps what the Taqrib has. Critics he only quotes are not counted
as his verdict. A script matched the books; no scholar has reviewed it.

In `public/apps/madaris/`, `fiqh.json` holds the cities, their teachers and students, the
steps of each madhhab and the quotes. The quotes are word for word, with the page, from
OpenITI copies of al-Shirazi's Tabaqat al-Fuqaha, Ibn al-Qayyim's I'lam al-Muwaqqi'in,
Ibn al-Madini's al-'Ilal, Qadi 'Iyad's Tartib al-Madarik, al-Saymari's Akhbar Abi Hanifah,
al-Bayhaqi's Manaqib al-Shafi'i, Ibn al-Jawzi's Manaqib Ahmad, Ibn Khaldun's Muqaddimah
and al-Dhahabi's Siyar. Each teacher line is in al-Mizzi's lists or in one of these books.
The summaries were written by a computer; no scholar has reviewed them. The relief in
`fiqh.webp` is drawn from the [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)
elevation data and [Natural Earth](https://www.naturalearthdata.com/) coastlines.
