# Team Photos

Drop each member's photo into this folder using the **exact filename** below.
The website references these paths; until a file exists, the UI shows the
member's initials automatically (no broken images).

Recommended: square images, ~600×600px, JPG or PNG, named exactly as shown.

| Member | Filename |
|--------|----------|
| K. Raghava Ramana (Founder) | `raghava-ramana.jpg` |
| T. Shyam Kumar | `shyam-kumar.jpg` |
| Vishal Porandla | `vishal-porandla.jpg` |
| Ashwini Limaye | `ashwini-limaye.jpg` |
| Vakiti Shiva Shankar | `vakiti-shiva-shankar.jpg` |
| A. Deepika Thrilochani | `deepika-thrilochani.jpg` |
| Donthineni Dixit | `donthineni-dixit.jpg` |
| Sushanth Sreeram | `sushanth-sreeram.jpg` |
| Vijay Janga | `vijay-janga.jpg` |
| B. Vijay Prakash | `vijay-prakash.jpg` |
| Ambadipudi Ramanika | `ambadipudi-ramanika.jpg` |

Files placed here are served at the site root, e.g. `raghava-ramana.jpg`
becomes available at `/team/raghava-ramana.jpg` — which is exactly what the
database `photo` field points to. No code changes needed; just add the files
and refresh.

If you save a photo as `.png` instead of `.jpg`, either rename it to `.jpg`
or update that member's `photo` path (Admin → Team → Edit, or in the seeder).
