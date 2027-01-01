<div align="center">

<img src="_icons/512x512.png" width="120" alt="白い熊 自由動画 app icon" />

# 白い熊 自由動画

**A private YouTube client — on the desktop *and* on the phone, from one repo.**

白い熊's fork of [FreeTube](https://github.com/FreeTubeApp/FreeTube) (AGPL-3.0) with the
Android layer of [FreeTubeAndroid](https://github.com/MarmadileManteater/FreeTubeAndroid)
grafted on and maintained against the current FreeTube development tip, plus **major
additions**: **videos to read** — a transcript turned by Claude into an article with a summary, every sentence playing from where it is spoken — a one-tap **language-study export** (subtitled mkv into
[shiroikuma-jisho](https://github.com/ShiroiKuma0/shiroikumanojisho) /
[shiroikuma-yosuga](https://github.com/ShiroiKuma0/shiroikuma-yosuga)), a **video download**
button that streams chapter-preserving mkv files with your pick of embedded subtitles straight
to disk, a **YouTube Music** search with its categories whose songs download as tagged
`.opus` files with cover art and lyrics, **age-restricted videos** played through your own
account's exported cookies,
original-language titles & descriptions, a
**self-teaching** channel-discovery **Similar** tab, **feed-filter pills** that carve a flooded
subscription feed into one-tap views, per-profile video **starring**, an automatic **device sync**
that keeps the watch history, subscriptions and starred videos the same on the phone and the PC,
persistent, drag-rearrangeable **tabs** on both platforms, live grid zoom with tuning sliders,
theatre mode on
Android, full-width views, a sister-repo-style
UI theming layer, and a **one-zip backup** of the whole app that a sister automation app can
trigger unattended.
Every release builds **all three** artifacts, always at the same version:

- **GNU/Linux amd64 `.deb`** (Electron; installable on Tuxedo OS / Ubuntu / Debian)
- **Windows x64 `.zip`** (the same Electron app, cross-built; extract the directory and run
  `shiroikuma-jiyudoga.exe` — no installer, and the profile lives in `%APPDATA%`)
- **Android arm64-v8a APK** (native Kotlin WebView wrapper; installs side-by-side with any
  other client as package `shiroikuma.jiyudoga`)

**📥 Latest release: [`0.26.1.1+2026-12-29.21-52.gbf262cad+2026-11-15.13-31.gdb559aa7+009`](https://github.com/ShiroiKuma0/shiroikuma-jiyudoga/releases/latest)** — [all releases & downloads »](https://github.com/ShiroiKuma0/shiroikuma-jiyudoga/releases) · [changelog »](CHANGELOG-shiroikuma.md)

</div>

---

## 📖 Read the video — transcripts and summaries by Claude

A thirteen-minute video often carries a message you could read in two. “Make transcript” sends
the captions to Claude, with your own Anthropic API key, and gets back an **article**: proper
punctuation, paragraphs, section headings, a **summary** on top — in the video’s own language,
with one tap to translate it into English (or Czech). **Every sentence is a link** that plays the
video from the word where it is spoken, so you can skim, and watch only what earns it.

The article is set like a book — single-spaced, indented paragraphs, text size and line spacing
yours to set (pinch it on the phone) — and the video keeps its place beside or above it while
the text scrolls in its own view. A transcript is made once, kept, synced to your other device,
part of the backup, and can be saved as Markdown beside a download.

---

## 🎓 One-tap language-study export

The killer feature for language learners: a graduation-cap button on every watch page turns
the video into study material. It downloads the clip and builds **two subtitle tracks** from
YouTube's caption timing — the raw auto-captions, and (when the description carries a
verbatim transcript, as Japanese news channels do) a **corrected track** where the ASR's
homophone-kanji errors are spliced away using the description text, per cue, without ever
touching the native timing. Everything is muxed into a single standard `.mkv` (SubRip
tracks, mkvmerge-grade structure) saved to your study folder — then the right study player
opens automatically: **shiroikuma-jisho** on Android (via intent), **shiroikuma-yosuga**
(our Memento fork) on the desktop. Replay line by line, tap words for dictionary lookups —
from news feed to language lesson in one tap.

## ⬇️ Download videos — as mkv, with chapters and subtitles

A download button sits beside the share icon on every watch page. It first asks which of the
video's **subtitle tracks** to embed (your last choice is ticked again), then fetches the
video the way the player does — over the player's own **SABR** session, the only route
YouTube still serves many videos by — picking the `bestvideo+bestaudio` of `yt-dlp`: the
highest resolution and frame rate, VP9 before H.264 before AV1 (which many phones decode in
software), SDR over HDR, and the original audio track rather than a dub or a description.
The streams are passthrough-remuxed into Matroska **while they arrive** and written straight
to disk, so a 2-hour film needs no more memory than a 2-minute clip and there is no size
limit. A stream that ends short of the video's length is thrown away rather than saved as
if it were complete; if SABR fails altogether, the old direct-URL ladder takes over.

The subtitles go in as real **SRT tracks** (mkvmerge-style `S_TEXT/UTF8`), named and
language-tagged, the first one default — with the rolling overlap of YouTube's
auto-generated captions removed, so each line shows once. YouTube's **chapter** markers are
written as a real Matroska `Chapters` element *ahead of the first cluster*, where mpv, VLC
and mpvEx look for them, so they list, mark the seekbar and jump.

Files land in a directory you're asked for once (the app's own file dialog on Android, the native
picker on the desktop) under a **`yt-dlp` style filename template** you can edit, previewed live in the UI
settings page:

```
%(title)s %(upload_date)s (%(channel)s).%(ext)s
→ Monster Kettlebell Workout Motivation. Lift 100kg … 2022-07-02 (WestportBattlebells).mkv
```

## 🎵 YouTube Music — search its catalogue, keep the song

Set the search filter's **Type** to **YouTube Music** and the search page becomes what
music.youtube.com shows for your query: the **top result**, then everything grouped into
**Songs, Albums, Videos, Playlists, Artists, Profiles, Podcasts and Episodes**, with YouTube
Music's own category chips to narrow it to one and page on. Every result opens where you'd
expect — a song on the watch page, an album as its playlist, an artist as a channel — and
coming back keeps your category and the pages you had loaded.

On a YouTube Music track, the download button saves **the song, not a video of its cover**:
YouTube's own Opus audio, passed through untouched into an Ogg Opus **`.opus`** file and
tagged from YouTube's release credits — title, artists, album, date — with the album's
**cover art at its original size** and the **lyrics** embedded, named after the song and the
artist:

```
Tramvaj 2017-07-26 (Tři Sestry).opus      ← cover 1400×1400 · lyrics · 25:01 · 1993
```

## 🗂️ Tabs — a drawer of folders, and they come back

Several videos open at once, on the desktop **and** on the phone. A tab is a *place in the app* —
a feed, a channel, a search, a watch page — which is exactly what a second window gave, so tabs
replace the need to open several of them, and give Android something it never had at all.

They are drawn as a drawer of manilla folders: rounded only at the top, a full-width accent edge
that the closed folders sit behind, and the open one full height, painting its own bottom border in
the page colour so it runs straight into the content below. The strip appears when a second tab is
opened, so with one tab the app looks exactly as it always did.

**Only the open folder is alive.** A background tab is a remembered route, title and scroll
position, and nothing more — one video player at a time, which is what keeps this sane on a phone
whose WebView is killed for far less. Switching back re-opens the page and it resumes from the watch
progress the app already keeps, so switching tabs and restarting the app behave identically. That is
also why **the tabs come back**: close the app, open it again, and the same set is there, on the
same page, at the same scroll position.

**Back belongs to the tab you are in.** There is one history — the window's — and every tab's pages
are in it, interleaved in the order they were actually visited, so walking it straight lands in
whatever tab was open before this one. Every entry is tied to its tab instead: back and forward
mean *the nearest page this tab left behind*, reached in one jump over any other tab's pages lying
between, which are never drawn on the way. A tab that has been nowhere — one just opened beside
another — has both arrows greyed and ignores the gesture entirely, and the list behind a long press
on either arrow names only this tab's pages. Out of a fullscreen video, back simply leaves
fullscreen. On the phone the hardware back follows the same rule, and backgrounds the app once the
tab has nowhere left to go. `Ctrl`+`T` opens a tab, `Ctrl`+`Shift`+`W` closes one, `Ctrl`+`Tab`
cycles, and middle-clicking any link — or `Ctrl`-clicking it — opens it in the background
(`Ctrl`+`Shift`-click brings the new tab to the front).

**The strip scrolls once the folders outgrow it.** A folder shrinks with its neighbours only down
to a width still worth reading, and from there the row overflows: a finger swipes it, a wheel
anywhere over it rolls it sideways, and on the desktop a chevron appears at each end — only while
there is something off that end. Whichever tab is opened is pulled into view, so `Ctrl`+`Tab` never
lands on a folder you cannot see.

**Drag a tab to move it.** With a mouse that is a drag from the first few pixels, the way a
browser's tab strip behaves; with a finger it is a press that stays still and then moves, because a
plain swipe along the strip still has to scroll it. The strip reorders live under the pointer, so
the tab is always already where it will land, and the order is remembered like everything else
about a tab.

**Each tab has its own layout.** The width of the transcript column, the heights of the video and
of Up Next, the unfolded parts and the hidden top bar belong to the tab, so every video is viewed
in its own arrangement. A new tab starts with the layout set last, and the layouts come back with
the tabs after a restart.

**The bars go where you put them.** The one beside the video, the one under it and the one between
the transcript and Up Next stay wherever they are let go, from one edge of the window to the other.
A click on the thick middle of the side bar hides the whole column, and a button at the far right
of the top bar brings it back at the width it had.

**A new tab opens at the far right**, so nothing already open moves — or immediately beside the tab
it came from, if that is what you prefer: the UI settings page offers both, and whichever you pick
governs every new tab, the right-click menu and a middle-clicked link as much as `Ctrl`+`T`.

**The strip holds still while your hand is in it.** Closing a folder used to re-lay the row out
under the pointer, so the cross you were already reaching for slid away and the click opened that
tab instead. Every folder is one width now, whatever its title, so a name arriving mid-load cannot
shuffle anything; and a close made with the pointer still in the strip pins the strip as it stands
— the widths, the chevrons and the scroll position alike — until the pointer leaves. So the next
cross is exactly where the eye already is, and closing several in a row never opens one by mistake.
The folder's own trailing padding answers to the cross, too, so a near miss still closes.

**The tab you clicked last is the one that plays.** Closing the playing tab hands over to the tab
beside it, and clicking a different tab a moment later used to leave two videos loading into one
page — the loser finished last and won, so the video you heard was the tab you had just left. Each
load now carries a number and stands down the moment it sees a newer one, so the page and the
player always agree.

**A feed opened in a new tab is fetched anew.** The subscriptions used to be fetched once per run
of the app, so a tab opened hours later showed the list the app had been started with. Opening the
page is what asks for a current feed now — a new tab, or the side nav — while a tab switched back
to, and a page returned to with the back arrow, keep the list being read and the place reached in
it.

Tabs are **local to the device** — the phone's tabs are the phone's, and are never carried over by
the device sync or a backup.

---

## 🖱️ A right-click menu that is ours — and a long-press menu on Android

Opening a tab needs somewhere to ask from, and the old right-click menu could not be it: it was a
**native** menu drawn by Chromium outside the page, which is why it never wore the app's accent
frame however hard the theming layer tried — and on Android a long press on a video did nothing
whatsoever.

Right-clicking a video, channel or playlist now raises **our own** menu — framed and rounded like
every other panel in the app — offering *Open in a New Tab*, *Open in a New Window*, the YouTube and
Invidious links, and *Save Thumbnail As…*. On Android the same menu answers a **long press**, which
is the first time the phone has had one.

It answers on **every** link into the app, not only the ones that point at a video: right-click a
side nav entry and the subscriptions feed, the history or the settings opens in a tab of its own.
A whole page has no YouTube equivalent, so those entries are simply left off its menu.

The platform keeps what only it can do: right-clicking a text field still gives you spellcheck and
paste, and a loose image still gives you Save Image As.

---

## 🈶 Original-language titles & descriptions

YouTube silently translates video titles — and descriptions — server-side into the request
language: a Japanese or Russian video shows up with a machine-translated English title and
description. This fork restores the **original text everywhere**: every visible video tile
resolves its untranslated title through YouTube's oEmbed endpoint (cached, throttled, zero
extra requests for tiles you never scroll to; where a channel blocks embedding, from the title
your history recorded or the player endpoint instead), and the watch page reads the player
response, which always carries the original — title *and* description (links and
timestamps stay clickable). Watch a trilingual feed — 日本語, русский, English — and every
word is the one its creator wrote.

## 🧭 Similar tab — discovery that learns what you don't want

Every profile groups subscriptions by topic; the **Similar** tab in Subscriptions turns that
into a discovery engine. It seeds from the profile's starred videos and the newest videos
across its channels, collects YouTube's "watch next" recommendations for each, drops every
channel you already follow, and shows the rest — related videos from **channels you don't
know yet**, matched to the profile's topic.

What makes it usable is that it **takes correction**. Suggestions are ranked by how many of
your own videos led to the same one, since agreement between seeds is a far better relevance
signal than recency; each tile says **which of your channels it came from**, so a bad
suggestion is traceable rather than mysterious. Two buttons on every tile act on it: block
the channel outright, or ask for fewer videos like this one — which hides that video, learns
the words its title was phrased with (character bigrams, so Japanese works without a
tokeniser) and holds the seed that produced it responsible; a seed that keeps producing
rejects stops seeding altogether. Nothing generalises off a single tap — a pattern has to
repeat before it filters — and every action is undone by tapping its toast. All of it is
stored per profile, so a channel that is noise for one topic stays welcome in another,
reviewable and removable item by item in the UI settings page, and it travels with your
profiles on backup and import.

## 🔻 Feed filter pills — one tap per view

Keep tens of topical profiles and one of them drowns the rest: a news profile alone can fill
the first hundreds of tiles of "All Channels", date-descending, and nothing else is visible.
Building a narrower view used to mean creating a profile and hand-deselecting channels one
by one — a second channel set to keep in sync forever.

Your profiles are already named channel sets, so the filter is **set algebra over them**. The
top bar carries a strip of named **pills**; the **+** beside it opens a panel where every
profile cycles **neutral → + → − → cap N**: `+` shows it, `−` hides it, and a **cap keeps the
group but thins it to its N newest videos per channel** — the answer to flooding that doesn't
delete the content. With no `+` anywhere the active profile is the base, so `− japan-news`
alone means "what I have active, minus the news".

The same panel carries one rule that isn't about profiles: **hide upcoming** drops the
premieres and scheduled streams a channel queues up, which otherwise sit at the top of a
date-descending feed for days before there is anything to watch. It rides along in the pill,
and it runs before the caps, so a capped channel spends its N on videos that actually play.

Name it and it becomes a pill. **Tap** to apply it (it fills with the accent colour, so which
view you're in is never a guess), tap again to leave. **Hold** to pick a pill up: move it
sideways to reorder the strip, let go without moving to delete it — with a tap-to-undo toast.
**Keep holding** — or right-click, on the desktop — and the pill opens for **editing**: it is
applied while you rework it, so the channel count and the feed below answer for every change
before you save it back over the same pill. Switching pill or profile puts the feed back at
the top, rather than stranding you in page four of a feed that no longer exists. The strip
scrolls when the pills outgrow the bar, and picking any profile clears the filter. It applies
to the feed alone: subscribing, starring and Similar tuning always land in the active profile,
never in whatever you happen to be looking at.

The "All Channels" bubble also stops reading `A`: it's whatever you set — `全` out of the box.

## 🔎 One filter head for every list you narrow

History, Your playlists, a single playlist, Channels and the search results all share one head.
The **search field is always there**, with the count inside it — how many match, bold, against
how many there are, dim — and a ✕ that clears every filter at once. Below it, one row shows
**what is on** as tokens, or else the chips you pinned; its fold button opens every group in
place, one line each, “Sort By” always last.

**Hold a chip and carry it**: up into the row to pin it, out of it to unpin, a heading to move a
whole line. Hold and let go, and the chip explains what it does. Each screen keeps its own order,
pins and fold state, and they travel with a settings backup. The search results lose their
separate filter dialog: its five groups unfold right under the field, and a chip re-runs the
search.

## 📂 Its own file dialog and share dialog, on Android

Saving a file, opening one and choosing a directory happen in the **app's own file dialog**
instead of Android's picker: almost the whole screen, five looks from columns to large tiles, four
orders, the storages and the directories you used last, and a path you can type. It **searches**
the open directory and everything below it by a part of the name, by tags, codes and years, or by
a regular expression. It needs the access to all files, which the app asks for at its start;
without it, Android's picker does the job as before.

Sharing opens a **dialog of pills**, one for every app that takes the file. Hold a pill and carry
it to change the order; hold it and let go to edit, move or hide it. “Add…” puts a single
destination *inside* another app — a paired device, a chat — beside them as a pill of its own. The
editor changes a pill's name, its icon (a glyph, any app's icon, any picture) and its colour, and
all of it travels in the backup.

## ⭐ Star videos, per profile

A star button on the watch page (in front of "+") marks any video or short as starred in
the active profile. Starred videos carry a gold star on their tile thumbnails, and the
**Starred** tab collects them per profile, newest-starred first — a lightweight favorites
layer that travels with your profiles on export and sync.

## 🔍 Live grid zoom + tuning sliders

Resize the video grid **on the fly**: `Ctrl` + mouse wheel on the desktop (laptop touchpad
pinch works too), two-finger pinch on Android. Thumbnails, titles and info lines scale
together and the column count reflows; the chosen size (0.4×–3×) persists per device. A
sliders popup next to the Subscriptions heading tunes the bases the zoom multiplies:
thumbnail width, title font size and **title max lines** (so big fonts don't make tiles
arbitrarily tall) — plus a matching slider for the Profile Select row padding, right in the
dropdown.

## 🫧 Long titles finish themselves

A tile caps its title at a few lines, so a long video name ends in an ellipsis with nowhere to read
the rest. Hover it on the desktop and the whole name floats above the tile — yellow on black behind
the accent frame every floating surface here wears. Only a title that is *actually* cut off raises
one: a name that already fits is a name you can already read.

---

## 🎭 Theatre mode everywhere

Theatre mode works on Android exactly like on the PC — pinned into the player's bottom row,
functional at every viewport width (upstream silently disabled it on scaled mobile
viewports): the video stretches across the full row and Up Next moves below.

## 🖥️ Full-width, unframed views

No wasted flanks: the browsing views — subscriptions, trending, search, channels, playlists,
history — fill the whole window instead of a bordered 85 %-wide card.

## 🎨 白い熊 自由動画 UI settings layer

A first-class Settings section in the sister-repo (denwa / messeji) style: foundation colors
(black `#000000` / yellow `#FFFF00`) with every other slot inheriting until overridden, RGBA
slider color rows with recent-color boxes, external `.ttf`/`.otf` font import with live
glyph preview, font-weight and UI-size sliders, and border / roundness / divider widths all
the way down to 0 — everything previewed live as you drag. The page itself is laid out like
the futokxkb keyboard UI page: thin hairlines between sections and headings underlined to
the width of the text, never the row. The page is a **folding accordion**: every section folds
to its heading, and a grid of small chips on top jumps to any of them — tap a chip to open its
section and scroll there, long-press it to **drag** it, the other chips sliding aside live under
your finger and the sections following on release (order and fold state come back with a
restore). Every row carries an icon coloured by what it does — connect green, share orange,
delete red, … — with bold labels over dim-gold explanations on a thin left rule, outlined-pill
switches, and action pills that hug their label (red-framed when they destroy something), its
section's main action framed thick and bold, with a › when it opens something. Every dialog
button is an outlined pill too, never a filled slab. A long press on the hamburger opens the
page directly.

Every floating surface is framed to match: the modals, the ⋯ menus, the profile selector, the
subscribe dropdown, the settings jump menu, toasts, tooltips, input suggestions and the player's
own menus all carry the accent border, so nothing hovering over the page is ever a borderless slab
on black.

And the look does not stop at that page. **Every colour in the app is a role you can set** — 106
of them, each in the section of the thing it colours: buttons, dialogs, switches, menus, lists,
bars, toasts, the player. Every button is an outlined pill, thick and bold for the one action a
block is for, red-framed when it deletes; every switch an outlined pill with a solid dot; every
action menu a column of full-width pills, each with an icon coloured by what the row does. The
side nav and the Settings menu wear the same coloured icons, and the player's own menus are pill
rows too. On the UI page each section carries an icon in one of seven colours that say what kind
of section it is, on its heading and on its chip alike. And every string the fork adds reads in
proper Japanese.

The first section of that page — and its first chip — is **App language**: 日本語 and English
pinned on top as two pills, and beneath them one framed box that scrolls by itself with “System
default” and the forty other languages the app is really translated into, each with its flag, its
country and its tag. It is the short list, not all fifty-three files upstream ships, and the
dropdown in Settings › General shows the same one. Upstream's own settings pages get the icons
too: every switch, slider, field and button there carries one, coloured by what the row does.

## 🔁 Device sync — the phone and the PC keep the same history

Watch half a video on the phone, sit down at the PC, and it resumes where you left it. The
**watch history with its resume positions**, the **subscriptions of every profile** and your
**starred videos** converge between the two devices, automatically: on opening the app, on
returning to it, and a few seconds after you leave a video. A sync button — a straight ⇄ with the word
beside it, so it is never mistaken for the feed-refresh button — sits in the Subscriptions and
History headings for when you want it now.

Each device publishes **one file** describing its own state and reads the other's — neither
ever writes the other's, so there is nothing to conflict. The **desktop is the only device
that reaches across**, over your own `ssh` (it reads `~/.ssh/config` itself; aliases, keys and
agents stay yours), which means the phone never opens a socket and nothing here can keep its
WiFi radio awake. It also means the PC can collect what the phone published **hours after the
phone's app was closed** — the two never have to be awake at the same moment.

Merging is per record, by when it was last modified, so the later watch position always wins
rather than whichever arrived last. Deletions are remembered rather than inferred: unsubscribe
a channel on one device and it **stays** unsubscribed instead of being handed back on the next
sync. Everything lands through the app's ordinary machinery, so both sides update in place —
**no restart**, unlike an import. Before the first merge, both databases are copied aside.

## 💾 One-zip backup, unattended if you want it

Export / Import sits at the top of that page, in the Kōjiki flow: pick a backup folder once,
tick what you want, and the **entire** app — every setting, sliced into ten logical groups,
plus profiles with their subscriptions, stars and Similar tuning, playlists, watch history and search
history — lands in a single timestamped `.zip`. Import merges it back and offers a restart.
The same export runs **headlessly**: sister apps can drive it directly, and 自由作業盤 backs
up every app on the phone in one run, each reporting live counts and the path and size it
wrote. The export core is native, so it works with no window open at all. There is also a
**data door** — a provider 応用管理 can call to stream this app's state straight into its
backup, and to put it back on a phone that has been wiped. It is open by default, because a
pasted secret cannot survive the wipe it exists to recover from; what guards it instead is
the caller's identity, checked by exact package name, by the uid the kernel reports, and
against a pinned signing certificate. A token can still be required — one switch — for
anyone who would rather have one.
Every item states whether it starts ticked rather than leaving the picker to guess, and a
中止 is a **real** cancel — the run unwinds at the next entry boundary and the half-written
archive is deleted, so a stopped backup leaves the folder exactly as it found it.

## 🔕 Nothing runs in the background unless you ask

The Android layer held a foreground service from the moment you first opened the app —
permanently, with a notification to match and no setting anywhere to stop it. Here it is a
switch in Settings › General, **off by default**: leave it off and the app stops when you
leave it, keep it on and playback survives being backgrounded at the cost of the
notification and of Android never letting the app doze. Flipping the switch starts or stops
the service immediately, so the notification comes and goes with it.

## 🔞 Age-restricted videos — with your own account, and only for them

YouTube plays an age-restricted video only to a signed-in, age-verified account, and the app
never signs in. Instead it can borrow one: export that account's cookies from a **private**
Firefox window (YT-DLP Cookie Exporter — the dialog walks you through it) and import the
`cookies.txt` in the UI settings. From then on, when YouTube answers *"Sign in to confirm your
age"*, just that one video page and player request are repeated as the account, and the video
plays — and downloads — like any other. Browsing, search, recommendations and every other video
stay anonymous.

The cookies are the login, so the page code never sees them: the desktop's main process and the
Android Kotlin layer keep them, send the signed requests and save the values YouTube refreshes.
They stay out of the backup zip and device sync. When YouTube stops accepting them, the video
opens the same dialog again to say so and walk you through a fresh export — as it does the
first time an age-restricted video meets no cookies at all.

## 🍪 No YouTube tracking cookies on Android

FreeTube reads the YouTube watch page directly to start a video, and YouTube answers that
single request with six `Set-Cookie` headers — `VISITOR_INFO1_LIVE`, `__Secure-YENID` and
friends, two of them dated years out. The desktop app throws them away in Electron's
response hook; the Android layer had no equivalent, so on a phone they were kept and
replayed on every request afterwards, which is exactly the tracking identity a private
client exists to avoid. Here every WebView refuses cookies outright — sending as well as
storing — and anything an older build left behind is purged at launch. The one exception is
deliberate and yours: the cookies of an account you import for age-restricted videos, kept
outside the WebView and sent only for those. Verified on-device rather than assumed: an
empty jar after a session of real playback.

## 🩹 Survives a decoder that gives up

Some phones' hardware VP9 decoders size their MediaCodec input buffers from the stream's
resolution — the Kirin one allocates exactly 777600 bytes for 1080p — and refuse any compressed
frame that will not fit. A single unusually heavy keyframe is enough to end the video: the decode
fails, the codec is rebuilt from the keyframe *before* the bad one, and playback walks straight
back into it, for as long as you let it. Nothing above MediaSource explains why.

The player watches for it — a frozen clock with data still buffered ahead, or the SourceBuffer
append failure that follows about a second later — and rebuilds itself onto h264, keeping your
place and resuming on its own. About a second and a half, once per video, and the stall is gone.

## 📋 A console you can actually read

The Android layer captures every WebView console message, then hides the viewer in release
builds — which is every build anyone actually runs, so a JS error on a real phone was
invisible: nothing reaches logcat, and remote debugging is off. Here the **Console Log**
entry stays in the sidebar, and the viewer is built for reporting rather than squinting:
tap entries to select them, then copy those or the whole log to the clipboard, timestamped
and in the order things happened. **Save all** writes the complete buffer — not merely the
entries still on screen — to a stamped `.txt`, and **Share all** hands it to the app's
own share dialog as a real file, which is how a failure on the phone reaches the desk without the clipboard
quietly truncating it. It is what found the codec bug fixed in `+017`, and the decoder stall
fixed in `+015`.

## 🔬 Diagnostics, off until you want them

The last section of the UI page holds three recorders — **Playback trace**, **Sync** and
**Console** — each behind its own switch and all **off by default**, so nothing is written unless
you are chasing something. Playback trace catches the hard ones: every time the playhead jumps
*backwards* it records what moved it, the buffer, the active quality and the last streaming
segments YouTube delivered, with every segment whose timing disagrees with what was asked for.
Files are one per kind per day (`.txt`, never `.log`, which the phone's cleaner deletes), capped
at 64 MB, kept for as many days as you choose, and exported to a dated directory, shared from the
phone, or purged behind a summary of exactly what goes. **Mark** drops a numbered line into every
running trace at the moment something happens — Ctrl+Shift+M on the desktop (a dot in the top bar
shows recording is on), the ongoing notification on the phone.

## 🔄 Own update channel

The built-in update check points at this repo's releases (with a version comparison that
understands the `<upstream>+<build>` scheme), so both the desktop app and the APK announce
new fork builds — never a stale upstream version. The build you are running is not a mystery
either: the full version — upstream base version, one commit pin per upstream, build counter —
sits in the top bar beside the app name, wrapping only between its `+` groups.

---

## What this fork is

- **Tracks both upstreams' `development` branches** — FreeTube's, always slightly ahead of the
  latest beta, and FreeTubeAndroid's, where their current work lands.
- **Dual upstream**: the desktop app comes from FreeTubeApp/FreeTube; the Android packaging
  layer comes from MarmadileManteater/FreeTubeAndroid and is adapted to the current FreeTube
  by this fork (including keeping the desktop Electron build alive, which the Android fork
  had dropped).
- **Rebranded** as 白い熊 自由動画 with a black-yellow outline-traced icon.
- Versioning: `<FORK_VERSION>+<FreeTube pin>+<FreeTubeAndroid pin>+<build>`, e.g.
  `0.25.2+2026-08-11.21-55.g86401956+2026-08-06.17-02.g4623e4a6+010`. A `+` opens each top-level
  group; a pin's own date, time and sha stay dot-joined, since all three describe one commit.

  **`FORK_VERSION` is the higher of the two upstreams' versions** — FreeTube's `package.json`
  version and FreeTubeAndroid's release tag — adopted after merging either (their fourth
  component is a packaging respin of the same FreeTube base, not a FreeTube version component).

  Because both upstreams are tracked **by branch, not by release**, neither version literal says
  which commit a build actually contains: FreeTube's `0.25.1` stands still across hundreds of
  development commits. So each upstream contributes a **base pin**,
  `+<base commit date>.<HH-MM>.g<8-char sha>` — the commit our layer sits on, from
  `git merge-base HEAD <ref>`, FreeTube first. The timestamp is the base commit's own committer
  time in **UTC**, never build time, so every build on one base shares a pin and version names
  still sort chronologically; it carries the **minute** because two syncs landing on one day would
  otherwise tie and hand the ordering to the random sha right behind it. Pins are recomputed from
  git at build time and never stored; each moves only when *its* upstream is synced, which is
  exactly the "this upstream has not moved" signal.

  The pinned string is also what the app reports about itself, so the in-app update check compares
  like with like against the release tag — but it compares only `FORK_VERSION` and the build
  counter, **stripping both pins from either side first**. Pins identify; they do not order. Their
  shape has changed twice, and rendering their timestamps in UTC moved one FreeTube commit's pin
  *backwards* by a day, which is exactly how a stale release once outranked the running build.

  All three artifacts always carry the same version, even when only one upstream moved. (One
  cosmetic exception: the `.deb`'s internal control field renders the pins' dates *and times* with
  `~` instead of `-`, because electron-builder sanitises `-` for deb/rpm targets. The `+` group
  separators pass through untouched, all three filenames keep the hyphens, and the ordering is
  unaffected.)

  The build counter is zero-padded to three digits so releases and artifacts sort in build order,
  and **resets on every `FORK_VERSION` change**; Android
  `versionCode = ((maj*10000 + min*100 + patch) * 10 + respin) * 1000 + build` is untouched by the
  pins and keeps rising across that reset (`0.25.1+039` → `25010039`,
  `0.25.1.1+…+005` → `25011005`). Tags up to `0.25.1+37` predate the padding, those up to
  `0.25.1.1+001` predate the pins, and those up to `…g4623e4a6+006` carry the earlier dot-joined
  pins without the minute; all are left exactly as published.

## Branch model

| Branch | Role |
| --- | --- |
| `master` | Mirror of `FreeTubeApp/FreeTube` `development`, fast-forward only |
| `custom` | The fork: Android-layer graft + adaptations + branding + features |

Upstream refs the version pins are measured against:

| Upstream | Ref we follow | Pin |
| --- | --- | --- |
| `FreeTubeApp/FreeTube` | `development` (via local `master`) | first |
| `MarmadileManteater/FreeTubeAndroid` | `development` | second |

## Built on FreeTube

A fork of [FreeTube](https://github.com/FreeTubeApp/FreeTube) and
[FreeTubeAndroid](https://github.com/MarmadileManteater/FreeTubeAndroid) (app id
`shiroikuma.jiyudoga`, so it coexists with the official builds). All credit for the
underlying private YouTube client — local subscriptions, no Google account, SponsorBlock,
DeArrow, Invidious support — goes to those projects. The code remains under
[AGPL-3.0-or-later](LICENSE).

## Building

```bash
_scripts/build-fork.sh   # builds ALL THREE: .deb (amd64), .zip (win-x64), signed .apk (arm64-v8a)
```

See `CLAUDE.md` for the toolchain details (pnpm + Node 24, JDK 21, Android SDK).
