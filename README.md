# The Town Club Travel Program website

The member travel site for The Town Club, Portland. It will live at travel.thetownclub.org.

## What is here

| File | What it is |
| --- | --- |
| `index.html` | The landing page with every potential trip, Express Interest and Suggest a Trip |
| `forms.html` | The Forms page |
| `peru.html`, `hawaii.html` and the other trip pages | One Learn More page per trip |
| `images/` | Trip photos and the logo |
| `images/maps/` | The route or area map for each trip page |
| `dc.js` | The small script that draws each page and sends form entries to Netlify |

## How to make changes

The easiest way is to ask Claude. Open Claude, connect GitHub, and describe the change. Claude edits the files and saves them here. Netlify publishes the change in about a minute.

Where things live, if you edit by hand:

- **Trips on the landing page:** in `index.html`, near the bottom, in the list that starts `const base = [`. Each trip has a name, dates, photo and page.
- **Trip stage:** each trip has a `stage`. Use `interest` for Express Interest, or `posted` once it is open for sign up.
- **A trip page:** open that trip's file, for example `peru.html`. The words are near the bottom, after `return {`.
- **Photos:** add the file to `images/`, then use its name, for example `images/new-photo.jpg`.

## Forms

Netlify Forms receives every entry. There are two forms:

- **express-interest** holds the trip, name, email, phone and all other answers.
- **suggest-a-trip** holds the name, email, phone and the trip idea.

To choose who gets the emails, go to Netlify, then **Forms**, then **Form notifications**, then **Add notification**, then **Email notification**. Add one notification per person. Every entry is also kept in Netlify, and you can download them as a spreadsheet.

## Web address

The site uses travel.thetownclub.org. Clubessential manages thetownclub.org. A CNAME record there points `travel` to this Netlify site. If the site ever moves, update that record.

## Handing off

Everything belongs to the Town-Club-Travel-Portland organization on GitHub. To hand off, add the new chair as an owner of the organization and give them the Netlify login. Then remove yourself.
