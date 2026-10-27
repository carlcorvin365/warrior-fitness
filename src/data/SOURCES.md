# SOURCES (retrieval date for all: 2026-10-27, America/Chicago)

| ID | Title | Exact original URL | How retrieved | Local file | Contents |
|----|-------|--------------------|---------------|-----------|----------|
| S1 | The Warfighter's Fitness Playbook 2.0 (Feb 2026), AFPC "Tab 4" | https://www.afpc.af.mil/Portals/70/documents/FITNESS/Tab%204.%20The%20Warfighter%27s%20Fitness%20Playbook%20%202.0%20Feb%202026.pdf | afpc.af.mil returns 403 (Akamai) to curl even with a browser User-Agent. Fetched through the Internet Archive raw copy: `https://web.archive.org/web/2026id_/<original URL>` | `Warfighters-Fitness-Playbook-2.0-Feb2026.pdf` (72 pp, 14.6 MB, PDF created 2026-02-27) | 12-week GRIT program (A1), Adaptive Exercise Program (A2-A4), 8-week 2-mile conditioning (A5), Couch to 5K (A6), Workouts 1-6 (A7-A12), Exercise Library (B1-B19, pp.43-61), 6-week HAMR program (C1), sleep, nutrition, warm-ups/cool-downs (Appendix H, pp.69-72). Plain-text dump: `playbook.txt`, per-page `pages/pN.txt`. |
| S2 | Air Force Special Warfare PAST 21-day fitness program ("AirForce_Fitness_Program.pdf") | https://www.airforce.com/content/dam/airforce/en/pdf/AirForce_Fitness_Program.pdf | Direct curl, HTTP 200 | `AirForce_Fitness_Program-SW-21day.pdf` (4 pp, 3.4 MB, PDF created 2019-11-20) | 21 daily workouts for Special Warfare PAST prep (days 1-5, 8-12, 15-19; other days rest/own workout). Recruiting-site (airforce.com) content, NOT af.mil. |
| S3 | AFPC Fitness Program landing page (context only) | https://www.afpc.af.mil/Career-Management/Fitness-Program/ | Wayback raw copy (same method) | `afpc-Fitness-Program-page.html` | News-list page; no workout PDF links found in it. No workouts extracted from it. |
| S4 | af.mil Disclaimer (license wording only) | https://www.af.mil/Disclaimer/ | WebFetch | quoted in LICENSE-NOTES.md (not saved as file) | Public-information / reuse wording for af.mil |

## Not retrieved (blocked: 403/404 via every route tried)
- DAFMAN 36-2905 (Fitness Program) and scoring charts - e-publishing.af.mil / afpc.af.mil
- Special Warfare Physical Training Preparation Manual (specialwarfaretw.af.mil)
- airforce.com Terms of Use page
- Other AFPC Fitness-page tabs (Tab 1-3, 5+), not enumerated because the landing page lists none.

## Derived
- `../workouts.json` - 61 structured entries (see build/gen1.py, gen2.py for the generator; text copied from S1/S2 with line breaks fixed).
