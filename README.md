<h1 align="center">Voya</h1>

<p align="center">
  A Chrome new tab that opens somewhere else every time.<br>
  Hand-cut cartoon places, lit by your own sun and your own weather.
</p>

<p align="center">
  <img src="docs/day.webp" width="100%" alt="The city rooftops from dawn to night: the sun crosses the sky, the windows light up at dusk and the moon rises">
</p>

A small van, a black cat and a campfire, parked somewhere new in every tab. The sun rises when it rises where you are. If it is raining outside, it rains there too. Your day floats past on hot air balloons, and the sites you use are a letter or two away.

There is no account and nothing to build: it is plain JavaScript drawing on one canvas.

## Thirteen places

A new tab is never one of the last six places you saw.

<table>
  <tr>
    <td width="50%"><img src="docs/lake.webp" alt="A snowy lake with a village across the water, a snowman and a passing fox"><br><b>The snowy lake.</b> A village across the water, a pier, a snowman.</td>
    <td width="50%"><img src="docs/sea.webp" alt="A beach at night with a lighthouse beam, beach huts and paper lanterns"><br><b>The seaside.</b> Waves run up the sand, and the lighthouse turns at night.</td>
  </tr>
  <tr>
    <td><img src="docs/hill.webp" alt="A windmill on a green hill with tulip fields and sheep"><br><b>The windmill hill.</b> The sails turn faster when it is windy outside.</td>
    <td><img src="docs/station.webp" alt="A steam train leaving a small autumn station and curving off towards the hills at dusk"><br><b>The country station.</b> The train comes, waits, and leaves for the hills. The clock is right.</td>
  </tr>
  <tr>
    <td><img src="docs/river.webp" alt="A watermill by a river at night, with a stone bridge far off, a willow and fireflies"><br><b>The riverside.</b> The mill wheel turns with the river, and fireflies come out after dark.</td>
    <td><img src="docs/roofs.webp" alt="City rooftops at dusk with a greenhouse, washing and lit windows"><br><b>The city rooftops.</b> The windows light up one by one at dusk.</td>
  </tr>
  <tr>
    <td><img src="docs/canyon.webp" alt="A red stone arch at sunset with a road winding under it, cacti and a roadrunner"><br><b>The red canyon.</b> A road winds away under a stone arch, and a tumbleweed rolls by.</td>
    <td><img src="docs/fair.webp" alt="A lit big wheel, a carousel and a striped circus tent after sunset"><br><b>The fairground.</b> The big wheel stops to let people on. After dark, it lights up.</td>
  </tr>
  <tr>
    <td><img src="docs/pass.webp" alt="A mountain ledge above a sea of clouds, with a cable car to a snowy summit and an ibex on a rock"><br><b>The mountain pass.</b> A sea of clouds, and a cable car to the summit.</td>
    <td><img src="docs/falls.webp" alt="A tall waterfall behind a rope bridge in a green wood, with a deer by the stream"><br><b>The waterfall.</b> A deer comes to drink, and a kingfisher dives for its supper.</td>
  </tr>
  <tr>
    <td><img src="docs/harbour.webp" alt="A stack of bright houses under a bell tower at dusk, with a fishing boat tied up at the quay and gulls over it"><br><b>The fishing harbour.</b> A boat comes home with the gulls behind it, and the tower rings it in.</td>
    <td><img src="docs/savanna.webp" alt="An enormous baobab by a waterhole, with an elephant and her calf drinking and giraffes on the plain"><br><b>The savanna.</b> Elephants come to drink under an old baobab, and giraffes wade the stream.</td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="docs/ice.webp" width="50%" alt="A huge blue iceberg with an arch through it, and a line of penguins walking past the cat"><br><b>The polar coast.</b> Penguins shoot out of the sea on to a floe, and now and then a block of ice falls from the arch.</td>
  </tr>
</table>

Something passes through every tab: a fox, a kite, paper lanterns, an otter on its back. The first tab of the day, the van drives in and sets up camp. And about one tab in forty, something rare happens. There are six rare sights, and a sightings book (the star, top right) that remembers the ones you caught.

Click the cat. Click the van.

## Your day on balloons

<p align="center"><img src="docs/dates.webp" width="80%" alt="Hot air balloons carrying signs: Coffee with Mia in 50 minutes, Swimming at 4 PM, Dentist tomorrow"></p>

- **Big balloons are today.** Each one floats about where the sun will be at that time, so the left of the window is morning and the right is evening. When something is happening now, its burner is lit.
- **Small balloons are later,** further off.
- **The button at the top right** says what is next, and opens the full list.

Add a deadline by starting with its date: `Jan 13 Send the form`, `Fri Water the plants`, `12/29 Dentist`, `tomorrow Pay the ticket`. It drops off the day after it passes.

**To show Google Calendar:** on the web, open Google Calendar's Settings, pick your calendar under "Settings for my calendars", copy **Secret address in iCal format**, and paste it into Voya's settings (the gear). Separate several with commas. If a check fails, the button gets a red ring; open it to see why and try again.

> That address works like a password for reading your calendar. Voya keeps it only in Chrome on your computer. Don't share it.

## Getting somewhere

Click the search box and type. Your shortcuts come first, then a web address if that is what you typed, then a Google search. The arrow keys choose and Enter opens. Up to 12 shortcuts sit under the box; the + or the gear edits them.

Chrome keeps the cursor in its own address bar on a new tab, so the first click is yours.

## Install

1. On this page, choose **Code**, then **Download ZIP**, and unzip it somewhere you'll keep it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the folder that has `manifest.json` in it.
4. Open a new tab. If Chrome asks whether to keep the change, choose **Keep it**.

To update, replace the files in that folder and press the reload arrow on the Voya card. Your shortcuts, dates and sightings stay.

## Privacy

Voya has no server, no account and no tracking. Your settings, dates and sightings stay in Chrome on your computer.

| It asks for | Because |
| --- | --- |
| Location | To work out sunrise and sunset on your computer, and to ask for the weather. It is rounded to about 10 km first, and looked up at most once every three days |
| `calendar.google.com` | To read the calendar address you paste in, if you do |
| Site icons | To show the icons of your shortcuts |
| Storage | To remember all of the above |

On its own, Voya contacts two places at most: [Open-Meteo](https://open-meteo.com/), which gets that rounded location and may keep it in its logs for up to 90 days, and Google Calendar, if you added one. Without a location, the sun rises at 6, sets at 18, and the sky is clear.

## If the picture stands still

After a minute without the mouse or the keyboard, the scene comes to rest, so a tab left open costs next to nothing. Move the mouse over it and it goes on.

It also stops when "Animate the scene" is off, when your system asks for reduced motion, or when the computer was drawing it too slowly (the settings say so). Everything else keeps working.

It is drawn about 30 times a second. The settings can make that 60, which is smoother and takes about twice the work; a computer that can't keep up 60 goes back to 30.

## Building on it

There is no build step. Edit a file, press the reload arrow on the Voya card, open a new tab. Tests: `node --test test/*.test.js`. Layout: `npx prettier --write .`, which leaves the drawings in `places/` alone.

**To add a place,** copy one from `places/`, give it a season, its own colours and visitors, and add its line to `newtab.html`. It joins the rotation by itself.

<details>
<summary><b>What each file does</b></summary>

| Folder | What is in it |
| --- | --- |
| `places/` | One file per place: its season, its colours, what is there and who comes by |
| `scene/` | Everything else that is drawn, and the drawing loop |
| `data/` | The time, the weather, the calendar and what is saved. Nothing here touches the page |
| `page/` | Search, shortcuts, dates, settings, the sightings book, and the styles |

| File | What it does |
| --- | --- |
| `scene/paper.js` | Hand-cut shapes, used by everything that draws |
| `scene/palette.js` | The colours that go with the time of day |
| `scene/place.js` | Chooses the place for this tab |
| `scene/props.js` | What more than one place has: trees, houses, boats, a fire, reflections in water, and tools for visitors |
| `scene/sky.js`, `scene/balloons.js`, `scene/camp.js` | Sun, clouds and weather; the dates on balloons; the van and the cat |
| `scene/scene.js` | The drawing loop: puts all of that together |
| `scene/visitors.js`, `scene/rares.js`, `scene/surprises.js` | The visitors, the rare sights, and when they appear |
| `data/sun.js`, `data/weather.js` | The clock, sunrise and sunset; the weather |
| `data/ical.js`, `data/calendar.js`, `data/agenda.js` | Reads calendar files; fetches and keeps yours; puts events and deadlines in order |
| `data/store.js` | What is saved in Chrome |
| `page/start.js` | The clock and greeting, and what is looked up again every minute |

Each file gives the others one name, such as `Weather` or `Settings`. `newtab.html` loads them in order: a file comes after the ones it uses.

</details>

<details>
<summary><b>See any place, hour or weather (spoils the rare sights)</b></summary>

<br>

Add what you want to the address of a new tab, for example `newtab.html#place=lake&at=23:00&wx=snow&v=fox`, and press F5. Previews don't count toward the sightings book.

| Part | Choices |
| --- | --- |
| `place` | `lake`, `sea`, `hill`, `station`, `river`, `roofs`, `canyon`, `fair`, `pass`, `falls`, `harbour`, `savanna`, `ice` |
| `at` | A time, such as `17:30` |
| `wx` | `clear`, `rain`, `snow`, `fog`, `petals` |
| `v` | Anywhere: `birds`, `plane`, `kite`, `fox`, `owl`, `lanterns`. At home in one place: `dolphins`, `crab`, `rabbit`, `butterflies`, `hedgehog`, `squirrel`, `frog`, `otter`, `tabby`, `pigeons`, `roadrunner`, `armadillo`, `duckparade`, `freeballoon`, `marmot`, `ibex`, `deer`, `kingfisher`, `pelican`, `seal`, `elephants`, `meerkats`, `parade` |
| `rare` | `whale`, `rainbow`, `aurora`, `meteors`, `fireworks`, `ufo`, `none` |
| `van` | `arrive` |

</details>

## Credits

Weather data by [Open-Meteo.com](https://open-meteo.com/), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The lettering is [Mali](https://github.com/cadsondemak/Mali), under the [SIL Open Font License](fonts/Mali-LICENSE.txt).

## License

Copyright (C) 2026 Huajie Zhong. Voya is free software under the [GNU General Public License, version 3](LICENSE): you may use, change and share it, and if you share a changed version, you share its source under the same license. The Mali font keeps its own license.
