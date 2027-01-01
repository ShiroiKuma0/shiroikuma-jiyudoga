# 白い熊 自由動画 — changelog

The releases of 白い熊 自由動画, newest first. Neither upstream,
[FreeTube](https://github.com/FreeTubeApp/FreeTube) nor
[FreeTubeAndroid](https://github.com/MarmadileManteater/FreeTubeAndroid), keeps a changelog file;
their history is in their GitHub releases.

From 2026-12-08 every release has the section `## <version> — <yyyy-MM-dd>`, with
`### 白い熊 自由動画` for our changes and `### Upstream FreeTube <range>` /
`### Upstream FreeTubeAndroid <range>` for what each upstream newly brings. Between releases the
top section is `## Unreleased`. The sections below it are left exactly as published: releases up
to `0.25.1.1+001` predate the base pins, those up to `0.25.1+37` the zero-padded counter.

---

## 0.26.1.1+2026-12-31.19-52.gf228fa8d+2026-11-15.13-31.gdb559aa7+000 — 2027-01-01

Built on FreeTube `f228fa8d4` (2026-12-31) + FreeTubeAndroid `db559aa7` (2026-11-15); builds `+010` and `+011` of the previous base were not released (Android version code 26001062). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- **The sign for information is 解 in a box**, as in the sister apps, instead of an “i”: at “About” in the side bar and in the phone's menu, on the About page, on the badge of videos made with AI, and in the 白い熊 UI settings.

### Upstream FreeTube bf262cad3..f228fa8d4

The base moves from FreeTube `bf262cad3` (2026-12-29) to `f228fa8d4` (2026-12-31): 9 commits. FreeTubeAndroid did not move (`db559aa7`).

- **Player shortcuts after a language change:** switching the app language no longer repeats the keyboard shortcut in the labels of the player's buttons (#10260).
- **Picture carousel in community posts:** its arrows and dots take the app's primary colour instead of the library's blue (#10338).
- **Translations:** Breton, Estonian, Icelandic, Italian, Portuguese and Swedish updates. Upstream's Japanese text for “Video Moved” is not taken, since ours was already there.

## 0.26.1.1+2026-12-29.21-52.gbf262cad+2026-11-15.13-31.gdb559aa7+009 — 2027-01-01

Built on FreeTube `bf262cad3` (2026-12-29) + FreeTubeAndroid `db559aa7` (2026-11-15), the same base as `+006`; builds `+007` and `+008` were not released (Android version code 26001059). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- **The column beside the video can be hidden:** a click on the thick middle of its bar hides the transcript and Up Next entirely, and the video takes the whole width. A button at the far right of the top bar brings the column back at the width it had, and hides it too. Each tab remembers its own state.
- **A tall video stays in its column:** with a large height set by the bar under it, the video no longer reaches over the column beside it and covers that column's bar.
- **The bars of the video page stay wherever they are let go:** the one beside the video goes from one edge of the page to the other, the one under the video from the top of the window to the bottom, the one between the transcript and Up Next until either has nothing left. None of them closes anything or jumps when let go. In a lower window the video is made smaller, so that the bar under it stays in view.

### Upstream

FreeTube: nothing new since `bf262cad3` (see the `+000` release below); FreeTubeAndroid did not move (`db559aa7`).

## 0.26.1.1+2026-12-29.21-52.gbf262cad+2026-11-15.13-31.gdb559aa7+006 — 2027-01-01

Built on FreeTube `bf262cad3` (2026-12-29) + FreeTubeAndroid `db559aa7` (2026-11-15), the same base as `+005` (Android version code 26001056). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- **The Android APK is less than half the size:** 5.5 MB instead of 12.3 MB. Stylesheets and scripts left over from earlier builds were packed into it; the build now empties its directory first. Nothing changes in the app.

### Upstream

FreeTube: nothing new since `bf262cad3` (see the `+000` release below); FreeTubeAndroid did not move (`db559aa7`).

## 0.26.1.1+2026-12-29.21-52.gbf262cad+2026-11-15.13-31.gdb559aa7+005 — 2027-01-01

Built on FreeTube `bf262cad3` (2026-12-29) + FreeTubeAndroid `db559aa7` (2026-11-15), the same base as `+002`; builds `+003` and `+004` were not released (Android version code 26001055). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- **One file dialog (Android):** saving a file, opening one and choosing a directory now happen in the app's own dialog, the same one as in the sister apps, instead of Android's picker — for the download, study, backup, diagnostics and data directories, the backups, subscriptions, playlists and history to import or export, the screenshots, the console log, the font file and the YouTube cookies. It takes almost the whole screen and has five looks (columns, one column, compact, tiles, large tiles), four orders, the storages and the directories used last, and a typed path. Without the access to all files Android's picker is used as before.
- **Search in the file dialog:** by a part of the name, by tags, codes and years (`name -- tags`), or by a regular expression, in the open directory and everything below it, with filters by kind, code, year and tag. The tag list, an Org file, is chosen in the 白い熊 UI settings under “File dialog”, where all colours of the dialog are too.
- **Our own share dialog (Android):** sharing the console log or the Diagnostics files opens the app's own dialog instead of Android's share sheet. Every app that takes the files is a pill with its icon, in two columns on a wide screen. Holding a pill and moving it changes the order; holding it and letting go opens a menu to edit it, move it to the top or bottom, or hide it.
- **Direct targets:** “Add…” puts one destination inside another app, such as a paired device of 白い熊 魔法絨毯 or a chat of 白い熊 GNU Jami, into the share dialog as a pill of its own.
- **Editor of the share pills:** name, icon and colour of every pill can be changed. The icon is the app's own, one of 25 glyphs, the icon of any app or any picture; the colour comes from swatches or a picker with RGB sliders, a hex field and the pill as a live preview, and can be used for the frame and the text too. Order, targets and changes are part of the backup.
- **The access to all files is asked for at the start (Android):** while it is not granted, the app asks for it once at every start, in a dialog of its own; “Grant” opens Android's page for this app. After “Not now” Android's picker is used in place of the file dialog. The 白い熊 UI settings show the present state under “File dialog”.
- **Settings on a narrow screen:** the button back to the settings menu is drawn in the theme instead of white.
- **Importing a font file works again on Android:** the native part had been lost in the merge of FreeTubeAndroid 0.25.1.1.

### Upstream

FreeTube: nothing new since `bf262cad3` (see the `+000` release below); FreeTubeAndroid did not move (`db559aa7`).

## 0.26.1.1+2026-12-29.21-52.gbf262cad+2026-11-15.13-31.gdb559aa7+002 — 2026-12-31

Built on FreeTube `bf262cad3` (2026-12-29) + FreeTubeAndroid `db559aa7` (2026-11-15). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- **SponsorBlock skips self-promotion and interaction reminders by default:** “Self-Promotion” and “Interaction” (“like and subscribe”) segments used to be only marked in the seek bar unless their action was changed in Settings › SponsorBlock. An action or a colour set there by hand stays as it is.

### Upstream

FreeTube: nothing new since `bf262cad3` (see the `+000` release below); FreeTubeAndroid did not move (`db559aa7`).

## 0.26.1.1+2026-12-29.21-52.gbf262cad+2026-11-15.13-31.gdb559aa7+001 — 2026-12-30

Built on FreeTube `bf262cad3` (2026-12-29) + FreeTubeAndroid `db559aa7` (2026-11-15). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- **Each tab has its own watch page layout:** the width of the side column, the heights of the video and of Up Next, the unfolded parts (transcript, Up Next, description and comments) and the hidden top bar belong to the tab. Changing them in one tab leaves the others as they are. A new tab starts with the layout set last, a tab keeps its layout from video to video, and the layouts survive a restart.

### Upstream

FreeTube: nothing new since `bf262cad3` (see the `+000` release below); FreeTubeAndroid did not move (`db559aa7`).

## 0.26.1.1+2026-12-29.21-52.gbf262cad+2026-11-15.13-31.gdb559aa7+000 — 2026-12-30

Built on FreeTube `bf262cad3` (2026-12-29) + FreeTubeAndroid `db559aa7` (2026-11-15). This is the first release since `+007` (2026-12-27). The builds `+000` on `d84507cc` and `+003` on `a4dd4ab9` were not released; everything they contain is in this release. Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- **Screenshot hand-off (Android):** the automation provider answers `screen_state`. While a video is on the screen it returns `kind` `video`, its title and channel, and a `https://youtu.be/<id>?t=<seconds>` link that opens it at that position. Nothing is started and nothing is changed.
- **SponsorBlock sponsor segments on the seek bar:** red by default, solid and a little taller than the bar, so the whole segment reads at a glance.
- **SponsorBlock diagnostics:** the player logs to the console how many segments it fetched for the video, and when it drops them because the player is gone. No change to skipping.

### Upstream FreeTube b46e26f1..bf262cad3

The base moves from FreeTube `b46e26f1` (2026-12-20) to `bf262cad3` (2026-12-29): 35 commits. FreeTubeAndroid did not move (`db559aa7`).

- **Security-relevant libraries updated:** dompurify 3.5.2 (HTML sanitising of descriptions and comments), marked 18.4.4 (Markdown), js-yaml 5.6.1, vue 3.5.48, vue-i18n 11.5.3, vue-router 5.7.6; undici and brace-expansion for development only.
- **Electron 45.7.0 → 45.8.2:** the desktop runtime takes its upstream fixes.
- **Drag and drop to reorder videos in playlists** on the watch page, in custom sort order (#10133).
- **Shorts in search results** show again (#10336).
- **Long profile names** are cut with an ellipsis in the profile manager (#10183).
- **Search from a new window** clears the old suggestions and fetches new ones for the text handed over (#10285).
- **The subscribed mark** on the subscribe button is a check icon, not the ✓ character (#10316).
- **Translations:** Malayalam added (not in our Settings language list, so it stays hidden there); Breton, Chinese (Simplified), Turkish, German, Basque, Polish, French, Hungarian, Azerbaijani and Slovak updates. New string “Video Moved” for playlist moves, translated into Japanese and Czech.
- **Lint and CI tooling:** eslint, stylelint 18.3.0, related eslint plugins, globals, the Rust toolchain action. Nothing changes in the app.

---

## 0.26.1.1+2026-12-29.14-51.ga4dd4ab9+2026-11-15.13-31.gdb559aa7+003 — 2026-12-29

Built on FreeTube `a4dd4ab9` (2026-12-29) + FreeTubeAndroid `db559aa7` (2026-11-15). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run). Builds `+000` to `+002` of this base were not released.

### 白い熊 自由動画

- **Screenshot hand-off (Android):** the automation provider answers `screen_state`. While a video is on the screen it returns `kind` `video`, its title and channel, and a `https://youtu.be/<id>?t=<seconds>` link that opens it at that position. Nothing is started and nothing is changed.
- **SponsorBlock sponsor segments on the seek bar:** red by default, solid and a little taller than the bar, so the whole segment reads at a glance.
- **SponsorBlock diagnostics:** the player logs to the console how many segments it fetched for the video, and when it drops them because the player is gone. No change to skipping.

### Upstream FreeTube d84507cc..a4dd4ab9

The base moves from FreeTube `d84507cc` (2026-12-27) to `a4dd4ab9` (2026-12-29): 7 commits. FreeTubeAndroid did not move (`db559aa7`).

- **Drag and drop to reorder videos in playlists** on the watch page, in custom sort order (#10133). Our playlist view is merged onto upstream’s new code; our filter head stays.
- **Shorts in search results** show again (#10336).
- **Long profile names** are cut with an ellipsis in the profile manager (#10183).
- **Translations:** Breton, Chinese (Simplified), Turkish. New string “Video Moved” for playlist moves, translated into Japanese and Czech.

---

## 0.26.1.1+2026-12-27.10-51.gd84507cc+2026-11-15.13-31.gdb559aa7+000 — 2026-12-29

Built on FreeTube `d84507cc` (2026-12-27) + FreeTubeAndroid `db559aa7` (2026-11-15). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### Upstream FreeTube b46e26f1..d84507cc

The base moves from FreeTube `b46e26f1` (2026-12-20) to `d84507cc` (2026-12-27): 23 commits. FreeTubeAndroid did not move (`db559aa7`).

- **Security-relevant libraries updated:** dompurify 3.5.2 (HTML sanitising of descriptions and comments), marked 18.4.4 (Markdown), js-yaml 5.6.1, vue 3.5.48, vue-i18n 11.5.3, vue-router 5.7.6; undici and brace-expansion for development only.
- **Electron 45.7.0 → 45.8.2:** the desktop runtime takes its upstream fixes.
- **Search from a new window** clears the old suggestions and fetches new ones for the text handed over (#10285).
- **The subscribed mark** on the subscribe button is a check icon, not the ✓ character (#10316).
- **Translations:** Malayalam added (not in our Settings language list, so it stays hidden there); German wording (a theme name, the subscriptions label); Basque and Polish updates.
- **Lint and CI tooling:** eslint, stylelint 18.3.0, related eslint plugins, globals, the Rust toolchain action. Nothing changes in the app.

---

## 0.26.1.1+2026-12-20.13-51.gb46e26f1+2026-11-15.13-31.gdb559aa7+007 — 2026-12-27

Built on FreeTube `b46e26f1` (2026-12-20) + FreeTubeAndroid `db559aa7` (2026-11-15), the same base as `+004`; builds `+005` and `+006` were not released (Android version code 26001044). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- **The bar under the video goes all the way down.** The video area takes whatever height it is dragged to; where its column is too narrow for a picture that tall, the picture is letterboxed in black. Before, the bar stopped where the picture filled the column’s width.
- **Dragged up, the bar pushes the top bar off the screen.** The top bar and the gap above the video leave the screen first, until the video touches the top; only past that point does the video get smaller. Dragged down, the top bar comes back first. On release it is either there or gone; a double-click on the bar restores the top bar and the video’s original size. Every other page keeps its top bar.
- **The video spans the full width of the window.** The watch page has no margins left and right any more; the title, description, transcript and Up Next keep 10 px from the edges themselves, and where the whole page scrolls under the video it does so without a scroll bar, which used to take a strip off the video’s right edge.
- **The handle between the video and the side column** has the thick grip of the other bars.
- **The transcript’s notes, buttons and footer** keep normal line spacing; the line-spacing setting applies to the article alone (at 90 % the two-line notes overlapped).

---

## 0.26.1.1+2026-12-20.13-51.gb46e26f1+2026-11-15.13-31.gdb559aa7+004 — 2026-12-27

Built on FreeTube `b46e26f1` (2026-12-20) + FreeTubeAndroid `db559aa7` (2026-11-15), the same base as `+000`; builds `+001` – `+003` were not released (Android version code 26001041). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- **Transcripts and summaries by Claude.** The watch page’s side column has a “Transcript” fold above “Up Next”. On request (“Make transcript”) the video’s caption track is sent to Claude with your own Anthropic API key, and comes back as an article in the video’s own language: punctuation and capitals, obvious mishearings corrected, filler dropped, paragraphs and section headings (following the chapters where the video has them), and a summary of 3–8 points on top. Every sentence is a link that plays the video from the exact word where it is spoken; the sentence being spoken is underlined as the video plays. Long videos go in parts. Requests in flight survive leaving the video; Cancel and “Make again” are there.
- **Translate** — a second request translates the article and the summary into English, or into Czech when the app is in Czech; the sentences keep their times. Original and translation switch with two pills.
- **Saved, synced, backed up.** A transcript is stored once (new datastore `transcripts`) and never requested again; it travels with the device sync between the phone and the PC and is a category of Export/Import (“Transcripts & summaries”).
- **With a download.** The download options dialog has a tick, off every time, that writes `<video name>.md` beside the video — summary, article with `youtu.be/…?t=` links, translations — making the transcript first if needed; a failure there is a line in the done dialog, never a failed download.
- **Set like a book.** Single-spaced and indented paragraphs. 白い熊 UI › Transcripts: the API key (in the backup), the model (Claude Opus 5.5 by default; Sonnet 5.5, Haiku 5.5), text size (12–40 px), line spacing (60–180 %, 90 % by default) with a live sample of both, and a switch for a ▶ time pill before every paragraph (off by default). A two-finger pinch on the phone, or Ctrl+wheel on the desktop, over a transcript sets its text size. On the phone the WebView’s font boosting no longer enlarges the text and spreads its lines apart.
- **The video stays in place.** The watch page fills the window and the window no longer scrolls. Where the page has two columns, and in the theatre layout, the info, description and comments scroll in their own view under the video, and the transcript and Up Next scroll in theirs beside it; the video takes at most three fifths of the height. Narrower, the page scrolls under a video that stays at the top.
- **Bars to drag.** A bar under the video sets its size (double-click: the original size); a bar between the transcript and Up Next shows more or less of Up Next (dragged down to its heading, Up Next folds away); on the desktop a handle on the side column’s inner edge sets its width. Description and comments are one fold, “Description and comments”.
- **The side nav’s divider.** Drag it to set the nav’s width; a click on its thicker middle, or a drag almost to the edge, hides the nav entirely — no line left beside the video — and ☰ brings it back, minimized.
- **The 白い熊 UI page opens in a new tab**, in front, from every way in: the transcript’s settings button, the filters’ help, a long press on ☰ or on Settings.
- **Full Czech translation** of the whole app: our own strings and upstream’s gaps (`static/locales/cs.yaml`), the Android layer (`static/locales-android/cs.yaml`) and the native strings (`values-cs/strings.xml`).

---

## 0.26.1.1+2026-12-20.13-51.gb46e26f1+2026-11-15.13-31.gdb559aa7+000 — 2026-12-20

Built on FreeTube `b46e26f1` (2026-12-20) + FreeTubeAndroid `db559aa7` (2026-11-15). `FORK_VERSION` stays `0.26.1.1`; the FreeTube pin moved, so the counter restarts at `+000` (Android version code 26001037). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- No changes of ours in this release: it is a sync onto FreeTube’s newest development tip.

### Upstream FreeTube `5159c1ff..b46e26f1` (development, 2 commits; version still 0.26.1)

- **Translations** (Weblate): French and Slovak gain a name for the “Valyrian” base theme.

---

## 0.26.1.1+2026-12-20.04-51.g5159c1ff+2026-11-15.13-31.gdb559aa7+000 — 2026-12-20

Built on FreeTube `5159c1ff` (2026-12-20) + FreeTubeAndroid `db559aa7` (2026-11-15). `FORK_VERSION` rises `0.26.1` → `0.26.1.1`, FreeTubeAndroid’s new release, and the FreeTube pin moved, so the counter restarts at `+000` (Android version code 26001036). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- **Filter heads: one look for every list that is narrowed** (the black-yellow-theme rule “Filters”). `SkuiFilterHead` is the shared head:
  - the search field is always visible, with the count inside (found bold, total dim) and a clear-all ✕ while a filter is on;
  - the filter row shows what is on as tokens, else the pinned chips, and a fold button with a badge;
  - the fold-under opens in place under the row, one line per group, “Sort By” fixed last, with “All” / “Less” sizes, a help line and Clear;
  - chips are held and carried within their group — up into the row to pin, out of it to unpin, headings move whole lines; held and released, a chip explains itself, with a way to the UI page;
  - order, pins and fold state are kept per screen in two transferable settings (`skuiFilterLayout`, `skuiFilterFold`); Maintenance gains “Reset filter order”.
- It replaces the search field and sort dropdown on **History**, **Your playlists** and a **user playlist** (whose video search leaves the info bar), gives **Channels** its count in the field, and turns the **search results**’ filter dialog into a fold-under of five groups with upstream’s rules (a chip re-runs the search). The top bar’s funnel is gone.
- The UI settings page gains a green **Filters** section: 7 colour roles and 5 measures.
- Left out where they mean nothing here: the share bar, 族, ⋮, and a count on search results. Every new string is in Japanese.
- The phone gives no haptic tick while dragging a chip yet (the manifest lacks the VIBRATE permission).

### Upstream FreeTube `9e6b3267..5159c1ff` (development, 46 commits; version still 0.26.1)

- **The side bar remembers whether it is expanded** (#10301): expanding or compacting it is kept across restarts. The setting “Expand Side Bar by Default” is gone, since the last state is now the default.
- **Movie trailers play again, and movies appear in Up Next** (#10271).
- **The YouTube Movies & TV channel loads again** (#10275).
- **Descriptions show @mentions** instead of channel URLs (#10182).
- **The player overlay shows again when a video is paused** (#10272).
- **New base theme “Valyrian”** (#10219), a dark one. Our black-yellow roles still colour the app.
- The Channel About tab has a tidier layout (#10274).
- SABR playback can print debug messages to the console, only when asked through `sessionStorage` (#10160).
- Dependencies: Electron 45.6.1 → 45.7.0, shaka-player 5.3.7 → 5.3.8, vue-router 5.6.1 → 5.7.1, vue-i18n 11.4.27 → 11.5.1, marked 18.4.2, js-yaml 5.6.0, the webpack, eslint and stylelint groups, lefthook 2.3.3.
- Translations (Weblate): Azerbaijani, Awadhi, Basque, Chinese (Simplified), Czech, Esperanto, Estonian, French, Hungarian, Italian, Japanese, Portuguese (Brazil), Romanian, Swedish and Toki Pona.

### Upstream FreeTubeAndroid

- `development` has not moved (`db559aa7`). Their release **0.26.1.1** (2026-12-18) brings their app up to FreeTube 0.26.1, which this build already contains, so it is adopted as `FORK_VERSION` only.

## 0.26.1+2026-12-14.10-51.g9e6b3267+2026-11-15.13-31.gdb559aa7+000 — 2026-12-14

Built on FreeTube `9e6b3267` (2026-12-14) + FreeTubeAndroid `db559aa7` (2026-11-15). `FORK_VERSION` stays `0.26.1`; the FreeTube pin moved, so the counter restarts at `+000` (Android version code 26001033). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- No changes of ours: this release only carries the upstream sync below.

### Upstream FreeTube `0f98ca10..9e6b3267` (development, 4 commits; version still 0.26.1)

- **SABR playback works with googlevideo 5.2.0** (#10256): every SABR request now carries the `partialSegments` field the 5.2.0 library expects, which the player already installs.
- **Quick bookmark follows “Hide Playlists”** (#10269): with playlists hidden, the quick-bookmark button no longer appears on video tiles or on the watch page.
- French translation (Weblate): one string updated.
- Romanian translation (Weblate): updated throughout.

FreeTubeAndroid has not moved (`db559aa7`, release 0.26.0.1).

## 0.26.1+2026-12-12.18-51.g0f98ca10+2026-11-15.13-31.gdb559aa7+000 — 2026-12-13

Built on FreeTube `0f98ca10` (2026-12-12) + FreeTubeAndroid `db559aa7` (2026-11-15). `FORK_VERSION` stays `0.26.1`; the FreeTube pin moved, so the counter restarts at `+000` (Android version code 26001032). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- No changes of ours: this release only carries the upstream sync below.

### Upstream FreeTube `2f156c64..0f98ca10` (development, 1 commit; version still 0.26.1)

- Polish translation (Weblate): the button that reveals a community-post quiz’s answers now reads “Ujawnij odpowiedzi”.

FreeTubeAndroid has not moved (`db559aa7`, release 0.26.0.1).

## 0.26.1+2026-12-12.13-53.g2f156c64+2026-11-15.13-31.gdb559aa7+006 — 2026-12-13

Built on FreeTube `2f156c64` (2026-12-12) + FreeTubeAndroid `db559aa7` (2026-11-15) — neither upstream moved since the previous release except for one Romanian translation commit. `FORK_VERSION` stays `0.26.1`; the base is the one of the `+000` build, so this is its seventh build (counter `+006`, Android version code 26001031). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- **One dialog before every download**, replacing the subtitle picker (Android and desktop):
  - **Quality**: “Maximum” is offered and preselected, then every height the video has, each with its codec (“720p · VP9”, “480p · H.264”, “AV1”). A choice means that exact height and codec; the direct sources, which name no codec, are capped by height.
  - **Audio language**: the track names where the video carries several (the original preselected, chosen through the SABR session); otherwise the language the auto-generated captions say is spoken, or a note that the video does not say.
  - **Subtitles**: the same ticks as before, with last time’s choice remembered, and “This video has no subtitles.” where there are none.
  - **Save directory** at the bottom with a Change button: the phone’s directory picker, and on the desktop a new main-process dialog (`CHOOSE_DOWNLOAD_DIRECTORY`). A music track shows only the directory.
  - The “Fetch through Invidious” retry keeps the choices. Japanese translation included.
- **Android download directory**: when the stored directory can no longer be used (access revoked, moved or deleted), the app forgets it and opens the directory picker once, then continues the same download, instead of ending in a dead-end “Download failed” dialog. The native side now reports why a file could not be created (directory not writable, file refused, file could not be opened, or the exception); it shows under the dialog text and in the `download` diagnostics.
- **Fixed**: the Android bridge had no `treeUriToPath`, which the download dialog, the UI settings page’s directory lines and the study export all call. Without it the dialog never appeared and those lines could not show a path.
- **VP9 stays the preferred codec** (the smaller files). A VP9 file played on the Mate XT as a small picture on a green plane although the file is sound (all 8,616 frames decode at 960×720 in ffmpeg); the cause was the direct hardware decoder path of the player, which MPV Kakuchō `1.3.1+2026-09-25.12-07.g2afbe2fd+001` now avoids for VP9. Older MPV Kakuchō builds still show the green plane.
- The `download` diagnostics list every video format the video offers (itag, height, frame rate, codec), so a choice that was not honoured can be told from a format that did not exist.

### Upstream

FreeTube: nothing new since `2f156c64` (see the `+000` release above); FreeTubeAndroid did not move (`db559aa7`).

---

## 0.26.1+2026-12-12.13-53.g2f156c64+2026-11-15.13-31.gdb559aa7+000 — 2026-12-12

Built on FreeTube `2f156c64` (2026-12-12) + FreeTubeAndroid `db559aa7` (2026-11-15) — **FreeTube moved** (1 commit, a Romanian translation update), FreeTubeAndroid did not. `FORK_VERSION` stays `0.26.1`; the new FreeTube pin restarts the counter at `+000` (Android version code 26001025). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- No changes of our own. The Romanian locale keeps its 白い熊 自由動画 branding after the merge.

### Upstream FreeTube c8d1a452..2f156c64

| # | Change | Kind | What it means in the app |
| --- | --- | --- | --- |
| 1 | Romanian translation update | UI | Some Romanian strings are reworded. |

FreeTubeAndroid did not move (`db559aa7`).

---

## 0.26.1+2026-12-12.11-51.gc8d1a452+2026-11-15.13-31.gdb559aa7+000 — 2026-12-12

Built on FreeTube `c8d1a452` (2026-12-12) + FreeTubeAndroid `db559aa7` (2026-11-15) — **FreeTube
moved** (22 commits, dependency updates and translations), FreeTubeAndroid did not. `FORK_VERSION`
stays `0.26.1`; the new FreeTube pin restarts the counter at `+000` (Android version code
26001024, an upgrade from 26001023). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux
package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on
the first run).

### 白い熊 自由動画

- No changes of our own: this release carries upstream’s dependency updates below. The Romanian
  locale keeps its 白い熊 自由動画 branding after the merge.

### Upstream FreeTube 34dfa609..c8d1a452

22 commits, 2026-12-11 – 2026-12-12; `package.json` stays at `0.26.1`.

- Dependency: googlevideo 5.1.0 → 5.2.0 (#10252), shaka-player 5.3.6 → 5.3.7 (#10249), electron
  45.6.0 → 45.6.1 (#10247), vue 3.5.47 (#10251), vue-i18n 11.4.27 (#10254), vue-router 5.6.1
  (#10253), marked 18.4.1 (#10250), dompurify 3.5.1 (#10248), js-yaml 5.5.1 (#10246).
- Internal: lefthook 2.3.2 (#10255), eslint and stylelint groups (#10244, #10245),
  actions/setup-node 7.2.0 (#10242).
- UI: Weblate translations for Romanian, Portuguese and Traditional Chinese.

## 0.26.1+2026-12-10.22-47.g34dfa609+2026-11-15.13-31.gdb559aa7+000 — 2026-12-11

Built on FreeTube `34dfa609` (2026-12-10) + FreeTubeAndroid `db559aa7` (2026-11-15) — **FreeTube
moved** (one commit, a build-tool dependency), FreeTubeAndroid did not. `FORK_VERSION` stays
`0.26.1`; the new FreeTube pin restarts the counter at `+000` (Android version code 26001023, an
upgrade from 26001022). Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux package
(`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on the first
run).

### 白い熊 自由動画

- No changes of our own: this release carries upstream’s dependency bump below.

### Upstream FreeTube 8d31db60..34dfa609

- **Dependency — unzipper 0.12.3 → 0.12.5** (#10238): an indirect dependency of electron-builder,
  used only when the desktop packages are made. Nothing in the app changes.

FreeTubeAndroid did not move (still `db559aa7`, 2026-11-15).

---

## 0.26.1+2026-12-10.16-44.g8d31db60+2026-11-15.13-31.gdb559aa7+000 — 2026-12-10

Built on FreeTube `8d31db60` (2026-12-10) + FreeTubeAndroid `db559aa7` (2026-11-15) — **FreeTube
moved** (one commit, its version bump to 0.26.1), FreeTubeAndroid did not. 0.26.1 overtakes
FreeTubeAndroid’s 0.26.0.1, so `FORK_VERSION` becomes `0.26.1` and the counter restarts at `+000`
(Android version code 26001022, an upgrade from 26001021). Files: the Android APK
(`_arm64-v8a.apk`), the GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`,
unsigned, so SmartScreen asks on the first run).

### 白い熊 自由動画

- No changes of our own: this release carries upstream’s version bump below. FreeTube’s 0.26.1
  overtakes FreeTubeAndroid’s 0.26.0.1, so `FORK_VERSION` rises to `0.26.1` and the counter
  restarts at `+000`.

### Upstream FreeTube de104278..8d31db60

- **Internal — the version is now 0.26.1** (#10234): upstream’s `package.json` moves from 0.26.0
  to 0.26.1 ahead of its next release. Nothing in the app’s behaviour changes. Both platforms.

FreeTubeAndroid did not move (still `db559aa7`, 2026-11-15).

---

## 0.26.0.1+2026-12-10.11-19.gde104278+2026-11-15.13-31.gdb559aa7+000 — 2026-12-10

Built on FreeTube `de104278` (2026-12-10) + FreeTubeAndroid `db559aa7` (2026-11-15) — **FreeTube
moved** (two commits), FreeTubeAndroid did not. Neither upstream raised its version, so
`FORK_VERSION` stays `0.26.0.1`; the new FreeTube base restarts the counter at `+000` (Android
version code 26001021, an upgrade from 26001020). Files: the Android APK (`_arm64-v8a.apk`), the
GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so
SmartScreen asks on the first run).

### 白い熊 自由動画

- No changes of our own: this release exists to carry the upstream changes below.

### Upstream FreeTube 73a5d8e0..de104278

- **Fix — a video whose page lacks the block below the player still plays** (#10236): when
  YouTube answers without `secondary_info` (owner, licence, subscriber count, description runs),
  the watch page no longer fails; the video plays and the channel thumbnail and subscriber count
  stay empty. Upstream calls the fix partial. Both platforms.
- **Internal — the player’s own buttons follow a language change through shaka** (#10233): the
  custom controls (audio tracks, autoplay, full window, legacy quality, screenshot, skip, stats,
  theatre mode) now implement shaka’s `updateLocalizedStrings` instead of listening for a
  `localeChanged` event of the player component. Nothing visible changes. Both platforms.

FreeTubeAndroid did not move (still `db559aa7`, 2026-11-15).

---

## 0.26.0.1+2026-12-10.10-36.g73a5d8e0+2026-11-15.13-31.gdb559aa7+000 — 2026-12-10

Built on FreeTube `73a5d8e0` (2026-12-10) + FreeTubeAndroid `db559aa7` (2026-11-15) — **FreeTube
moved** (one commit), FreeTubeAndroid did not. Neither upstream raised its version, so
`FORK_VERSION` stays `0.26.0.1`; the new FreeTube base restarts the counter at `+000` (Android
version code 26001020, an upgrade from 26001019). Files: the Android APK (`_arm64-v8a.apk`), the
GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so
SmartScreen asks on the first run).

### 白い熊 自由動画

- No changes of our own: this release exists to carry the upstream change below.

### Upstream FreeTube b6de8d21..73a5d8e0

- **Internal — the player’s own buttons are set up once** (#10232): each of the player’s custom
  controls (audio tracks, autoplay, theatre mode, full window, legacy quality, screenshot, skip
  to the next and the previous video) now registers one shared factory for the control bar and
  the overflow menu instead of creating two. Nothing visible changes. Both platforms.

FreeTubeAndroid did not move (still `db559aa7`, 2026-11-15).

---

## 0.26.0.1+2026-12-10.00-06.gb6de8d21+2026-11-15.13-31.gdb559aa7+000 — 2026-12-10

Built on FreeTube `b6de8d21` (2026-12-10) + FreeTubeAndroid `db559aa7` (2026-11-15) — **FreeTube
moved** (one commit), FreeTubeAndroid did not. Neither upstream raised its version, so
`FORK_VERSION` stays `0.26.0.1`; the new FreeTube base restarts the counter at `+000` (Android
version code 26001019, an upgrade from 26001018). Files: the Android APK (`_arm64-v8a.apk`), the
GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so
SmartScreen asks on the first run).

### 白い熊 自由動画

- No changes of our own: this release exists to carry the upstream fix below.

### Upstream FreeTube b9c6381f..b6de8d21

- **Fix — videos no longer fail with 403 at the start of playback** (#10230, closes #10114): the
  player response embedded in the watch page’s HTML is no longer used. YouTube refused the
  streams set up from it — the first audio and video request answered “403 Forbidden”, shown as
  “[BAD_HTTP_STATUS: 403] Potential causes: IP block or streaming URL deciphering failed” — so
  the response is now fetched from the `/player` endpoint instead. Both platforms.

FreeTubeAndroid did not move (still `db559aa7`, 2026-11-15).

---

## 0.26.0.1+2026-12-09.22-27.gb9c6381f+2026-11-15.13-31.gdb559aa7+000 — 2026-12-10

Built on FreeTube `b9c6381f` (2026-12-09) + FreeTubeAndroid `db559aa7` (2026-11-15) — **FreeTube
moved** (one commit), FreeTubeAndroid did not. Neither upstream raised its version, so
`FORK_VERSION` stays `0.26.0.1`; the new FreeTube base restarts the counter at `+000` (Android
version code 26001018, an upgrade from 26001017). Files: the Android APK (`_arm64-v8a.apk`), the
GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so
SmartScreen asks on the first run).

### 白い熊 自由動画

- The desktop user agent keeps our filter that drops the halves of the app name and every
  non-ASCII part, now without dropping “Electron” (merged with the upstream fix below).

### Upstream FreeTube 02a19b01..b9c6381f

- **Fix — the token minter no longer returns invalid PO tokens** (#10192, closes #10090 and
  #10024): the desktop app keeps “Electron” in its user agent instead of hiding it. With it
  removed, YouTube’s integrity check saw a Chrome user agent in an environment that is not
  Chrome and rejected about half of the minted tokens, so playback and downloads failed at
  random; with it kept, every token in upstream’s tests was valid. Desktop only — the Android
  WebView is not affected.

FreeTubeAndroid did not move (still `db559aa7`, 2026-11-15).

---

## 0.26.0.1+2026-12-08.09-35.g02a19b01+2026-11-15.13-31.gdb559aa7+000 — 2026-12-08

Built on FreeTube `02a19b01` (2026-12-08) + FreeTubeAndroid `db559aa7` (2026-11-15) — **FreeTube
moved** (one commit), FreeTubeAndroid did not. Neither upstream raised its version, so
`FORK_VERSION` stays `0.26.0.1`; the new FreeTube base restarts the counter at `+000` (Android
version code 26001017, an upgrade from 26001016). Files: the Android APK (`_arm64-v8a.apk`), the
GNU/Linux package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so
SmartScreen asks on the first run).

### 白い熊 自由動画

- No changes of ours since `+016`; this release carries the upstream fix below.

### Upstream FreeTube 8d875cb3..02a19b01

- **Fix — SABR reload toast no longer one second off** (#10220): when YouTube asks the player to
  back off, the “reloading in N s” countdown toast now appears at once with the right number,
  instead of a second late. The listener is throttled rather than debounced.

FreeTubeAndroid did not move (still `db559aa7`, 2026-11-15).

---

## 0.26.0.1+2026-12-07.23-51.g8d875cb3+2026-11-15.13-31.gdb559aa7+016 — 2026-12-08

Built on the same upstream commits as `+013` — FreeTube `8d875cb3` (2026-12-07) and
FreeTubeAndroid `db559aa7` (2026-11-15); neither upstream moved. Builds `+014` and `+015` were
test builds and were never released. Files: the Android APK (`_arm64-v8a.apk`), the GNU/Linux
package (`_amd64.deb`) and the Windows archive (`_win-x64.zip`, unsigned, so SmartScreen asks on
the first run).

### 白い熊 自由動画

- **Saving a video asks Invidious only when “Fallback to Non-Preferred Backend” is on** (or
  Invidious is the chosen backend), for the video and for its subtitle tracks. With the setting
  off, a download YouTube refuses fails with a message that names the setting, in English and
  Japanese. Subtitles inside the player follow the same rule; the YouTube client that needs no
  token is still tried first.
- **“Fetch through Invidious” on that failure dialog** (Invidious 経由で取得) runs the same
  download once more, ticked subtitle tracks included, through Invidious — for that one download,
  leaving the setting off. It is the dialog's main pill, beside OK.
- **The update check orders versions by the upstream pins' times before the build counter**:
  `FORK_VERSION`, then the FreeTube pin, then the FreeTubeAndroid pin, then the counter — so a
  build on a newer base is newer even when its counter has started again. Pins in an older shape
  are not compared.
- **The build counter restarts at `+000` on every new base** — a new `FORK_VERSION`, or either
  upstream pin moving — and the Android version code is a plain number, one higher with every
  build (26001016 for this release, an upgrade from 26001013).
- The changelog moved to `CHANGELOG-shiroikuma.md`; sync, commit and release now follow the
  global fork skills, and the repository's own skills are gone.

---

## 白い熊 自由動画 `0.26.0.1+2026-12-07.23-51.g8d875cb3+2026-11-15.13-31.gdb559aa7+013` — 2026-12-08

Built on FreeTube `8d875cb3` (2026-12-07) + FreeTubeAndroid `db559aa7` (2026-11-15) — **FreeTube
moved** (22 commits), FreeTubeAndroid did not. Neither upstream raised its version, so
`FORK_VERSION` stays `0.26.0.1` and the counter runs on (Android versionCode 26001013). Builds
`+007` to `+012` were test builds and were never released.

### Downloads

- **Android** (arm64-v8a): `shiroikuma-jiyudoga_0.26.0.1+2026-12-07.23-51.g8d875cb3+2026-11-15.13-31.gdb559aa7+013_arm64-v8a.apk`
- **GNU/Linux** (amd64): `shiroikuma-jiyudoga_0.26.0.1+2026-12-07.23-51.g8d875cb3+2026-11-15.13-31.gdb559aa7+013_amd64.deb`
- **Windows** (x64): `shiroikuma-jiyudoga_0.26.0.1+2026-12-07.23-51.g8d875cb3+2026-11-15.13-31.gdb559aa7+013_win-x64.zip` — unsigned, so SmartScreen asks on the
  first run.

### From FreeTube (22 commits)

- **The side navigation marks the page one is on.** Its colours come from the theme's roles.
- **A private video's watch page no longer shows elements that have no data.**
- **Player errors keep their original message** in the console instead of a generic one.
- googlevideo 5.1.0, Electron 45.6.0, vue-router 5.6.0, vue-i18n 11.4.24, marked 18.4.0,
  swiper 14.5.0; translation updates in Slovak, Indonesian, Ukrainian, Swedish and Croatian.

### Saving videos and music

- **The progress dialog shows what it is doing before the first byte arrives**: fetching the
  subtitles, opening the stream, fetching the video directly or through Invidious — with a moving
  bar while nothing can be counted yet. It used to show a bare dash for as long as that took.
- **Subtitles are saved even when YouTube answers the caption request with nothing.** YouTube
  returns an empty body when it does not accept the proof-of-origin token; such a track is now
  fetched from a YouTube client that needs no token, and after that from the Invidious instance.
- **The same holds inside the player**: a subtitle track that came back empty is fetched over
  those two routes, instead of being listed and showing nothing.
- **Invidious is named whenever it is used**: while the video is being fetched through it, and in
  the finished dialog for the video and for each subtitle track that came that way.
- **The stream session renews its proof-of-origin token** when YouTube asks for a new one (up to
  three times), stops waiting after 45 seconds without data, and gives a refused session three
  retries instead of ten — the next source starts after a few seconds, not after 38.
- **The audio track's language is no longer guessed from the caption list**, which tagged an
  English film as Japanese. It comes from the auto-generated track or from the audio format, and
  is written as undetermined otherwise.
- **The subtitle picker and the progress dialog fit the window**: the track list scrolls, the
  buttons stay reachable.

### Diagnostics

- **New kind “Download trace”** (保存の記録), off by default, on both platforms: every step of a
  video or music download — the session, each refused request with its HTTP status, the
  subtitle routes tried, the sources in order, what was written and how long it took.
- Empty and refused caption answers are recorded with their HTTP status.

### Fixes

- **Desktop: a window saved as large as the screen reopens maximized.** Under KWin on Wayland it
  came back taller than the screen by the title bar, and dialogs lost their bottom buttons.
- **Android: scrolling boxes keep scrolling on an older WebView.** Upstream's stylesheets now use
  `overflow-block` / `overflow-inline`, which Chromium knows from version 135; the Android bundle
  writes them as `overflow-y` / `overflow-x`.

---

## 白い熊 自由動画 `0.26.0.1+2026-11-28.23-51.g623f0380+2026-11-15.13-31.gdb559aa7+006` — 2026-11-29

Built on FreeTube `623f0380` (2026-11-28) + FreeTubeAndroid `db559aa7` (2026-11-15) — **FreeTube
moved** (38 commits), FreeTubeAndroid did not. Neither upstream raised its version, so
`FORK_VERSION` stays `0.26.0.1` and the counter runs on (Android versionCode 26001006). Builds
`+002` to `+005` were test builds and were never released.

### Downloads

- **Android** (arm64-v8a): `shiroikuma-jiyudoga_0.26.0.1+2026-11-28.23-51.g623f0380+2026-11-15.13-31.gdb559aa7+006_arm64-v8a.apk`
- **GNU/Linux** (amd64): `shiroikuma-jiyudoga_0.26.0.1+2026-11-28.23-51.g623f0380+2026-11-15.13-31.gdb559aa7+006_amd64.deb`
- **Windows** (x64): `shiroikuma-jiyudoga_0.26.0.1+2026-11-28.23-51.g623f0380+2026-11-15.13-31.gdb559aa7+006_win-x64.zip` — unsigned, so SmartScreen asks on the
  first run.

### From FreeTube (38 commits)

- **Comment threads deeper than one level work again.**
- **A full-page captcha shows the IP-block message** instead of a parsing error.
- **Community posts show @mentions** instead of raw channel URLs.
- **The profile-assignment dropdown on the subscribe button is no longer cramped**: wider, taller,
  and long profile names wrap on narrow screens.
- The preload script is registered on the session with a URL filter instead of on each window.
- shaka-player 5.3.6, Electron 45.4.1, Vue 3.5.46, vue-i18n 11.4.23, marked 18.3.0,
  DOMPurify 3.5.0; translation updates in some twenty languages.

### App language

- **“App language” is the first section of the 白い熊 UI page, and its first chip** — also in a
  section order stored before the section existed; an order in which it was dragged is left alone.
- **The picker**: 日本語 and English as two pinned pills that never scroll; one framed box that
  scrolls by itself, with “System default” first and every other listed language by its own name;
  the current language's row a thick pill; a Cancel pill below. Each row shows a selection mark,
  the flag, the language in its own words over its country, and the tag.
- **The short list**: Japanese, English, and the forty languages translated to four fifths or
  more of upstream's 1,067 strings — one row per language. `en-GB`, upstream's `pt` (Brazil's) and
  `pt-BR` are dropped as regional variants (Portuguese is Portugal's, `pt-PT`); af, nn, es-MX, ko,
  lt, es-AR, sl and ca are below four fifths. Every translation stays in the package, “System
  default” still finds them, and a language chosen earlier stays in force and is shown.
- **The dropdown in Settings › General shows the same list**, and sets the same one value.
- **Flags are bundled images** (38, from Noto Color Emoji), never emoji text.
- **Android: the app's own notifications follow the app's language.** The keep-alive, Diagnostics
  and automation notifications and the “Mark” toast were Japanese whatever the language; they are
  English by default now, Japanese in Japanese, and follow the language chosen in the app.

### Theme

- **Icons on upstream's own settings rows**: every switch, slider, labelled field and button in
  the Settings sections carries an icon, coloured by what the row does — connect green, share
  orange, block rose, delete red, a person light blue, everything else in the accent.
- **Row icons of the UI page are centred on the label's first line**, not on the whole row, so
  the icon of a row with a long explanation stays beside its label.
- **The last pinned colours are roles now**: the search text in the top bar, disabled sliders,
  poll marks and the right answer of a quiz, the premiere and error panels over the video, chapter
  marks, the full-screen title, the LIVE badge, the tick over a chosen channel bubble, the banner
  of a channel without one.

### Fixes

- **`Ctrl`-click on a link opens a background tab** instead of a whole new window, as a middle
  click already did; `Ctrl`+`Shift`-click brings the new tab to the front (⌘ on a Mac).

---

## 白い熊 自由動画 `0.26.0.1+2026-11-23.14-51.g7f6baa8b+2026-11-15.13-31.gdb559aa7+001` — 2026-11-24

Built on FreeTube `7f6baa8b` (2026-11-23) + FreeTubeAndroid `db559aa7` (2026-11-15) — **both
upstreams moved**. FreeTubeAndroid's `0.26.0.1` release is the higher of the two versions, so it
is adopted and the build counter starts again at `+001` (Android versionCode 26001001).

### Downloads

- **Android** (arm64-v8a): `shiroikuma-jiyudoga_0.26.0.1+2026-11-23.14-51.g7f6baa8b+2026-11-15.13-31.gdb559aa7+001_arm64-v8a.apk`
- **GNU/Linux** (amd64): `shiroikuma-jiyudoga_0.26.0.1+2026-11-23.14-51.g7f6baa8b+2026-11-15.13-31.gdb559aa7+001_amd64.deb`
- **Windows** (x64): `shiroikuma-jiyudoga_0.26.0.1+2026-11-23.14-51.g7f6baa8b+2026-11-15.13-31.gdb559aa7+001_win-x64.zip`

### From FreeTube (95 commits)

- **Settings search**: a search box over the Settings page (Ctrl+F there) that lists the matching
  settings and jumps to them. The 白い熊 UI page's own rows are not indexed yet.
- **A text when a search finds nothing**, and the “fetch more results” button no longer shows
  once nothing is left to fetch.
- **Playlist import** reworked.
- **Reloading the video view no longer loads twice.** We keep our own hand-over for this — the
  newest of two reloads wins — instead of upstream's guard, which drops the newer one.
- **Much faster with very large channel blocklists.**
- **Fixes**: the UI-scale shortcuts now update the setting; no errors when the language is
  changed; dropdown labels in Settings no longer overlap; dropdown items start-aligned.
- **Under the hood**: Electron 44.10 → 45.3.3, shaka-player 5.3.3 → 5.3.5, googlevideo 4 → 5,
  Vue 3.5.45, vue-router 5.5.1; the player component rewritten as one `<script setup>` file —
  our player layer (diagnostics, decoder-stall recovery, media session, the pinned theatre
  button) is ported onto it, and our SABR diagnostics and video downloader onto googlevideo 5.
- 66 translation updates, Japanese among them.

### From FreeTubeAndroid

- Their Android webpack build adapted to FreeTube 0.26.0. No change to the Kotlin side.

### The black-yellow theme, on every surface

Until now the theme covered the 白い熊 UI page and the dialog buttons. This build takes it through
the whole app.

- **Every colour is a role of its own, settable on the UI page**: 106 colour roles, each in the
  section of the thing it colours — Text, Buttons, Dialogs, Switches, Check boxes and radio
  buttons, Text fields and pickers, Menus, Lists and tiles, Top bar (with the search bar and the
  tab strip), Side nav, Cards & links, Toasts and tooltips, Player, and the page's own notes,
  lines and icons. A role follows another one until it is set, so changing a foundation colour
  still reaches everything that has no value of its own. Each row resets by itself, and
  **Maintenance › Reset all colours** resets them all.
- **Every button is an outlined pill, never a filled slab**: thick and bold where upstream marked
  the one emphasised action of a block (Subscribe, for one), red-framed where it deletes, thin
  for every other — the bare-text buttons included. Round icon buttons lose their filled disc.
- **Every switch is the outlined pill with a solid dot**, right and accent when on, left and the
  darker yellow when off — on upstream's own settings pages too, not only on ours.
- **Menus are full-width icon pills**: the ⋯ menu of a video tile, the format menu of the watch
  page and our right-click / long-press menu. Each row carries an icon coloured by what the row
  does, a › when it opens something, and a clear line between groups. Lists of pure choices
  (the navigation history) keep their check marks.
- **The player's own menus** — quality, speed, captions, the overflow — are pill rows too.
- **Coloured icons in the side nav and the Settings menu**, by what each entry is about.
- **Dialogs, toasts, tooltips, banners, text fields, pickers, sliders, check boxes and radio
  buttons** all draw from their own roles; the notification banner and the proxy warning are
  framed notices instead of filled blocks.
- **The 白い熊 UI page**: every section heading and every chip of the index now carries the
  section's icon, in one of **seven colours that say what kind of section it is** — yellow for
  the app and its settings, green for controls, light blue for words, heavy blue for the frame
  and its boxes, orange where the app asks, offers or hands over, red for warning and
  diagnostics, rose for brief notices. The seven are settable. In the default order no two
  neighbouring sections share a colour (an order you dragged is left alone). **Chips are as wide
  as their content** instead of all one width, and row icons grow with the label's text size.
- **Menu icon colours changed** to ones that are easier to tell apart: connect is a heavy green
  `#00A550`, message a heavy blue `#0066FF`, contact a light blue `#00B0FF`, block a rose
  `#FF3D7F`. A colour you had already set yourself is kept.
- **Not in this build**: per-row icons on upstream's own settings sections.

### Japanese, everywhere

- **Every string the fork adds is now translated** — 291 were English-only: the whole UI page
  (Export / Import, device sync, video download, the Similar tab, the feed filter, diagnostics,
  maintenance and every colour role), the Similar tab's actions and the download button.
- **The Android layer's own strings** (data directory, tap highlight, UI scale, …) have a
  Japanese translation for the first time.
- **The backup categories** in the Export / Import panel are translated.

---

## 白い熊 自由動画 `0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+012` — 2026-11-20

Built on FreeTube `c45940fa` (2026-11-10) + FreeTubeAndroid `af0ab865` (2026-09-13) — neither
upstream moved.

### Downloads

- **Android** (arm64-v8a): `shiroikuma-jiyudoga_0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+012_arm64-v8a.apk`
- **GNU/Linux** (amd64): `shiroikuma-jiyudoga_0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+012_amd64.deb`
- **Windows** (x64): `shiroikuma-jiyudoga_0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+012_win-x64.zip`

### “Directory”, not “folder”, inside the code too

- **Two saved settings renamed**: `studyFolderPath` → `studyDirectoryPath` (desktop study-export
  directory) and `downloadFolderPath` → `downloadDirectoryPath` (desktop download directory). A
  **one-time migration** on first start moves a value saved under the old key to the new one and
  removes the old key, so a directory already chosen is not asked for again.
- **The code around them follows**: the IPC channel `WRITE_TO_STUDY_FOLDER` →
  `WRITE_TO_STUDY_DIRECTORY`, and `writeToStudyFolder`, `resolveChosenFolder`,
  `writeToChosenFolder` → `…Directory`.
- **Our translation keys** for the sync and backup rows renamed (their visible text already read
  “directory” since `+011`), and every “folder” in our own comments, JS and Kotlin alike.
- Upstream FreeTube’s own identifiers (`screenshotFolderPath`, `chooseDefaultFolder`, …) are left
  as they are, so upstream syncs stay conflict-free.

---

## 白い熊 自由動画 `0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+011` — 2026-11-20

Built on FreeTube `c45940fa` (2026-11-10) + FreeTubeAndroid `af0ab865` (2026-09-13) — neither
upstream moved. Builds `+005`–`+010` were test builds and were never released.

### Downloads

- **Android** (arm64-v8a): `shiroikuma-jiyudoga_0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+011_arm64-v8a.apk`
- **GNU/Linux** (amd64): `shiroikuma-jiyudoga_0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+011_amd64.deb`
- **Windows** (x64): `shiroikuma-jiyudoga_0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+011_win-x64.zip`

### Diagnostics section (both platforms)

- **A new last section of the 白い熊 UI page**, with three recorders behind their own switches,
  all **off by default**: **Playback trace**, **Sync** and **Console**. Turning one on writes
  “`diag <kind> on, <version>`” so every file says what was recorded.
- **Playback trace** records every **backward jump of the playhead** — the cause of the
  “déjà vu” rewinds (e.g. back to 2:10 ten seconds after passing it) — with the stack of whatever
  set `currentTime`, the buffered ranges, the active variant, the recent media events and the last
  SABR segments delivered. It also logs every SABR segment with requested vs. actual start, a
  warning when they differ by more than a second, PO-token refreshes, redirects, player reloads,
  a `[load]` line per video and (Android) decoder stalls.
- **Sync** traces every step of a device sync: run, pull, peer snapshot, merge counts with the
  video IDs, publish, push, result.
- **Console** captures every renderer / WebView warning and error. It replaces the always-on
  `logs/renderer.log`, whose entries are migrated into per-day console files on first start.
- **Files:** `jiyudoga-<kind>_<yyyy-MM-dd>.txt` — never `.log`, which EMUI's nightly clean-up
  deletes — local time per line, capped at 64 MB a day, in `<userData>/diag/` on the desktop and
  `Android/data/shiroikuma.jiyudoga/files/diag/` on the phone.
- **Recorded data:** Stored (files, size, day span), Keep for N days (0 = everything), Export into
  a new `yyyy-MM-dd_HH-mm-ss_jiyudoga-diag` subdirectory of a directory picked each time (the phone
  offers `/sdcard/tmp` first), Share (phone) / Open the diag directory (desktop), and Purge behind a
  warning that lists every kind and day it will delete.
- **Mark:** Ctrl+Shift+M or the Mark row on the desktop, with a dot in the top bar while anything
  records; on the phone an ongoing notification with **Mark** and **Turn all off**.

### UI settings page per the black-yellow theme

- **Folding accordion with a chip index.** Every section folds to its heading (› folded, ⌄ open;
  folded by default; the divider stays). A grid of chips on top: tap one to open its section and
  smooth-scroll to it; long-press to drag it — a lifted copy follows the finger, the other chips
  reorder live, and the sections follow on release. Order and fold state are transferable
  settings; **Maintenance › Reset section order** puts them back.
- **Role-coloured icons on every row**: connect green, message blue, contact cyan, share orange,
  view accent, block magenta, delete red.
- **Outlined-pill switches** (dot right and bright when on, left and dim when off — never filled),
  bold accent labels, dim-gold explanations with a 2 px left rule, 2 px row padding, action pills
  that hug their label, and red-framed destructive pills (Purge, the Similar tab's Reset, Forget
  the cookies).
- **All of these colours are settable** in the theme's new **Roles and row icons** section
  (explanation, switch-off, divider, warning and the seven icon roles). The fixed `#f66` warning
  colour is gone.

### Dialogs

- **Every dialog button is an outlined pill**, never filled: the first option the main pill
  (3 px frame, bold), the rest 1.25 px, a destructive option red-framed — and always fully round,
  whatever the theme's roundness.

### Wording

- **“Folder” is “directory” everywhere it is shown** — the sync, download, backup and study rows
  and the screenshot settings, in English and Japanese (フォルダ → ディレクトリ).

## 白い熊 自由動画 `0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+004` — 2026-11-11

Built on FreeTube `c45940fa` (2026-11-10) + FreeTubeAndroid `af0ab865` (2026-09-13). **The FreeTube
pin moved** — two fixes from FreeTube `development` merged; `FORK_VERSION` stays `0.26.0` and the
counter runs on. FreeTubeAndroid had nothing new.

### Downloads

- **Android** (arm64-v8a): `shiroikuma-jiyudoga_0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+004_arm64-v8a.apk`
- **GNU/Linux** (amd64): `shiroikuma-jiyudoga_0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+004_amd64.deb`
- **Windows** (x64): `shiroikuma-jiyudoga_0.26.0+2026-11-10.10-09.gc45940fa+2026-09-13.13-31.gaf0ab865+004_win-x64.zip`

### From FreeTube `development`

- **Private videos are recognised in every case** (#10079). YouTube sometimes reports “Private
  video” in the playability status's own `reason` field rather than on its error screen; that form
  was missed, so the watch page fell through to the other backends and ended on a generic error.
  It now shows the private-video message straight away.
- **“N min ago” upload times parse correctly** (#10080). YouTube began abbreviating minutes as
  `min`, which the relative-date parser did not know, so the newest feed entries got wrong
  publish dates and sorted out of place. The `… ago` pattern is tightened at the same time.

---

## 白い熊 自由動画 `0.26.0+2026-11-10.05-51.g24da9326+2026-09-13.13-31.gaf0ab865+003` — 2026-11-10

Built on FreeTube `24da9326` (2026-11-10) + FreeTubeAndroid `af0ab865` (2026-09-13). **The FreeTube
pin moved and FreeTube released 0.26.0** — 271 commits of FreeTube `development` merged, so
`FORK_VERSION` rises from `0.25.3.1` to `0.26.0` (above FreeTubeAndroid's `0.25.3.1`) and the
counter restarts. Builds `+001` and `+002` were test builds and were never released.
FreeTubeAndroid had nothing new.

### Fixes

- **No more “Reloading player according to SABR request” every minute.** YouTube now grades the
  proof-of-origin token in every streaming response. A session whose token comes back *pending*
  (`STREAM_PROTECTION_STATUS` 2) is served exactly the **first 60 seconds** of the video and then
  only control messages — the player stalled at 0:59–1:01, retried, and was rebuilt, often several
  times per video (FreeTube issue #10024, still open upstream). The player now notices the pending
  answer within the first few seconds, mints a fresh token for the video and switches the running
  session to it — no reload, no stall. Up to three replacements per session; acceptance is logged.
- **Every player reload names its cause.** The toast reads “Reloading player according to SABR
  request (*cause*)” — `retry-loop`, `backoff-loop` or `server-request` — and the log records the
  session age, request count, host, protection status, token replacements and the cause's own
  details, so the next stall says what happened.
- **A decoder-stall recovery no longer claims to be a SABR request.** It rebuilds the player
  silently, as it always meant to.

### From FreeTube 0.26.0

- **Shows tab on channels**, with a message when a channel has none.
- **Channel About page:** a links section, keyboard access for Invidious, and *About* selectable
  as the channel landing tab.
- **Caption settings** — the player's captions menu becomes shaka-player's caption-settings menu,
  with display options beside the track choice.
- **Live and post-live DVR playback fixed** — seeking back in a running or just-ended stream.
- **The watch page asks YouTube's `/get_watch`** endpoint (with an API fallback), as does the
  home page.
- **“How this was made” disclosures and AI labels** on the watch page.
- **A reload-player button** in the video info bar, to recover after the player crashes — beside
  our own download button.
- **Shortened view counts** (K, M, B), no false precision on additional counts, approximate reply
  counts on comments.
- **Icons** for music videos, courses, releases and podcasts.
- **Tooltips position themselves** so they are never cut off and never add a scroll bar.
- **Playlists:** a specific message for an unviewable playlist; unavailable videos hidden
  (Invidious); filtered members-only videos handled; copy and channel name fixed.
- **Fixes:** community posts view; chapter markers matching the seek-bar preview; live-chat
  auto-scroll; “Hide videos from channels” for collaboration videos; community-protected videos no
  longer reported as IP-blocked; a channel name no longer misread as a view count; durations over
  1000 hours; long words in comments; search-history selection; the default playback rate's
  decimals; settings blank space with the side bar expanded; external-player default mode no
  longer scrolls to the top; a clearer message when every channel video is filtered out.
- **Runtime:** Electron 44.3.0 → 44.10.0 (desktop builds), shaka-player 5.1.12 → 5.3.3,
  youtubei.js 18.1.0 → 18.3.0, electron-builder 26.18.0; minimum macOS 13 (not built here).
- **Translations:** 155 Weblate updates; newly active locales.

### Downloads

| Platform | File |
| --- | --- |
| Android (arm64-v8a) | `shiroikuma-jiyudoga_0.26.0+2026-11-10.05-51.g24da9326+2026-09-13.13-31.gaf0ab865+003_arm64-v8a.apk` |
| GNU/Linux (amd64 deb) | `shiroikuma-jiyudoga_0.26.0+2026-11-10.05-51.g24da9326+2026-09-13.13-31.gaf0ab865+003_amd64.deb` |
| Windows x64 (zip) | `shiroikuma-jiyudoga_0.26.0+2026-11-10.05-51.g24da9326+2026-09-13.13-31.gaf0ab865+003_win-x64.zip` |

---

## 白い熊 自由動画 `0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+030` — 2026-11-09

Built on FreeTube `39efd49f` (2026-10-04) + FreeTubeAndroid `af0ab865` (2026-09-13) — the same two
upstream commits as `+029`. Neither upstream moved; this release is fork-side work.

### UI & theming

- **The Similar tab's Reset asks before it clears.** The *Reset* pill in the UI settings page's
  Similar section used to wipe the profile's whole Similar-tab training in one tap. It now opens the
  app's usual confirmation prompt, naming what goes — blocked channels, rejected videos, learned
  words and suggestion sources — and that it cannot be undone, with **Yes, clear it** (in the
  destructive colour) and **Cancel**. Only *Yes* runs the reset.

## 白い熊 自由動画 `0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+029` — 2026-11-08

Built on FreeTube `39efd49f` (2026-10-04) + FreeTubeAndroid `af0ab865` (2026-09-13) — the same two
upstream commits as `+028`. Neither upstream moved; this release is fork-side work.

### Fixes

- **Original titles on videos that block embedding.** Video tiles look up the untranslated title
  through YouTube's oEmbed endpoint, but oEmbed refuses (`401`) any video whose uploader disabled
  embedding — so such a channel's tiles fell back to YouTube's machine-translated title (a Japanese
  sumo channel's uploads showed up in English, for one). Now, when oEmbed refuses, a tile uses
  the title your **history** recorded for that video (the watch page stores the untranslated one),
  and for a video you have not watched it fetches the untranslated `videoDetails` title from the
  **player endpoint** — a bare request with no player script and no poToken, on one reused
  session, throttled and cached like the oEmbed lookups. Deleted or private videos are unchanged.

### UI & theming

- **Every pressable row on the UI settings page is an outlined pill** — the rule now shared by all
  白い熊 apps, so an action can never pass for a heading or a note. *Export / Import…* (Android) and
  the Android *Download directory* row are their sections' main actions: a full-width pill with a
  thick frame, a bold label and a **›**, since each opens something (the backup panel, the
  directory picker; the separate *Choose…* chip is gone). The Similar section's *Reset* is a thin
  pill with no ›, since it acts in place. The explanation — the chosen directory, or the red
  *not set* warning — sits beneath the pill, aligned with its label, outside the touch target.
  Rows that end in their own control (switches, *Sync now*, *Import*, *Forget*, *Remove*) stay
  plain rows.
- The download row's label reads *Download directory* (was *Download folder*).

## 白い熊 自由動画 `0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+028` — 2026-10-23

Built on FreeTube `39efd49f` (2026-10-04) + FreeTubeAndroid `af0ab865` (2026-09-13) — the same two
upstream commits as `+024`. Neither upstream moved; this release is fork-side work. (`+025`–`+027`
were test builds and were never published, so their changes are all listed here.)

### Major features

- **YouTube Music search.** A new **Type** in the search filters, *YouTube Music*, turns the search
  page into what music.youtube.com shows for the query — fetched through the same InnerTube
  endpoint as every other request, only as the YTMUSIC client.
  - **YouTube Music's category chips** — Songs, Albums, Videos, Community / Featured playlists,
    Episodes, Artists, Profiles, Podcasts — plus *All*; translated (English, Japanese) where known,
    YouTube's own text otherwise. A chip runs that category's own search and pages on, 20 results a
    page, with *Fetch more results* and automatic loading.
  - **All** shows the top result card (song, album or artist), then the mixed list grouped into its
    categories in the order YouTube Music sends them; each category heading opens its chip.
  - **Every result is an ordinary tile**: songs, videos and episodes open the watch page, albums
    open as their own `OLAK5uy_…` playlist (with the release year beside the artist), community
    playlists and podcasts as playlists, artists and profiles as channels.
  - The chosen chip is part of the page address and results are kept for the session, so coming
    back from a song restores the chip and every page already loaded.
- **A YouTube Music track downloads as the song alone — tagged, with cover art and lyrics.** A track
  YouTube Music publishes (an *Art Track*: the audio over one still image, from an
  *"<artist> - Topic"* channel) is recognised from the player response's `musicVideoType`
  (`MUSIC_VIDEO_TYPE_ATV`), with the Topic channel and YouTube's *"Provided to YouTube by …"*
  description as the fallback on the Invidious path. Official music videos still download as mkv.
  For such a track the download button skips the subtitle picker and:
  - fetches **only the audio** — over SABR in audio-only mode (the video stream is never
    requested), Opus preferred, then the direct audio URL;
  - passes YouTube's **Opus stream through into Ogg Opus without re-encoding**, saved as **`.opus`**
    (the standard extension for Ogg Opus) — KDE treats any `.ogg` as Ogg Vorbis, so Elisa and Dolphin
    read no tags at all from an Opus file named `.ogg`; only a track that has no Opus stream is saved
    as AAC in `.m4a`;
  - **tags it from YouTube's release credits**: title, artists, album and release date (a `℗` year
    alone is written as just the year, not as 1 January);
  - embeds YouTube Music's **square album cover at its original size** (e.g. 1400×1400) as the front
    cover — falling back to the centre square of the video thumbnail, which on these tracks is the
    cover between two bars — and the **lyrics** (LyricFind, as YouTube Music shows them) as `LYRICS`;
    a missing cover or lyrics, or a failed request for them, never stops the download;
  - names the file after the song and its artist rather than the Topic channel, e.g.
    `Tramvaj 2017-07-26 (Tři Sestry).opus`.

### Artifacts

- `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+028_amd64.deb` — GNU/Linux amd64
- `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+028_win-x64.zip` — Windows x64 (extract the folder, run `shiroikuma-jiyudoga.exe`)
- `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+028_arm64-v8a.apk` — Android arm64-v8a

---

## 白い熊 自由動画 `0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+024` — 2026-10-19

Built on FreeTube `39efd49f` (2026-10-04) + FreeTubeAndroid `af0ab865` (2026-09-13) — the same two
upstream commits as `+019`. Neither upstream moved; this release is fork-side work. (`+020`–`+023`
were test builds and were never published, so their changes are all listed here.)

### Major features

- **Age-restricted videos play — through your own account, for those videos only.** Import the
  `cookies.txt` of a signed-in, age-verified YouTube account (UI settings › YouTube account). When
  YouTube answers *"Sign in to confirm your age"* and the embedded-player retry fails as well, the
  watch page fetches that video page and repeats the player request signed in as the account, then
  plays and downloads from the answer. Browsing, search, recommendations and every other request
  stay anonymous.
  - The cookies never reach the page code: the desktop main process and the Android Kotlin layer
    store them (desktop: owner-only `youtube-account.json` in the profile; Android: the no-backup
    storage), send the signed requests (`SAPISIDHASH` authorization, the account's own InnerTube
    context) and save the values YouTube refreshes. They are not part of Export / Import or device
    sync.
  - **A dialog explains how to get cookies that last**: they must come from a **private** Firefox
    window, exported with YT-DLP Cookie Exporter (allowed to run in private windows), and the window
    closed without signing out — a normal window's copy dies within minutes as Firefox refreshes the
    session. It opens from the settings' import button, by itself when an age-restricted video meets
    no imported cookies, and when YouTube has signed the imported session out. Importing from the
    dialog reloads the video.
  - Clear messages on the video when YouTube signs the session out, refuses the account (likely not
    age-verified) or the request fails; the settings section shows when the cookies were imported
    and turns red once YouTube has signed them out.
- **Download with embedded subtitles.** The download button first lists the video's subtitle tracks
  (the last choice is ticked again); the ticked ones go into the mkv as named, language-tagged SRT
  tracks (`S_TEXT/UTF8`), the first one default. Auto-generated captions have their rolling overlap
  removed so each line shows once. Tracks that cannot be fetched are named in the finished message.
- **Downloads stream over SABR and straight to disk — no size limit.** Many videos are now served
  only over SABR, which left the download with nothing it could fetch ("No downloadable format
  available"). It now reuses the player's own SABR session, picks the highest resolution and frame
  rate (VP9 before H.264 before AV1, SDR over HDR, the original audio track — no dubs, audio
  descriptions or compressed-range copies), and remuxes the streams **while they arrive**, writing
  the file as it goes: a hidden `.part` file renamed on completion on the desktop, positional writes
  into the SAF folder on Android. Memory stays flat for any length (an 853 MB, 52-minute film in about
  three minutes), and progress counts up live. A stream that ends short of the video's length is
  discarded instead of saved as complete. If SABR fails, the previous direct-URL ladder runs, with
  its 700 MB in-memory cap.

### Fixes

- **Android download and study export work again.** The FreeTubeAndroid merge of 2026-08-01
  silently dropped two Kotlin bridge methods both features call; they are restored.
- **The app no longer announces itself to YouTube.** The user-agent cleanup that should strip the
  app's name compared against `白い熊 自由動画` as a whole, but the agent is split at spaces and the
  name contains one — so `白い熊 自由動画/<version>` went out with every desktop request. The app now
  identifies as plain Chrome.
- **Downloaded audio is tagged with the spoken language**, from the SABR format or the
  auto-generated track — no longer from the first subtitle track, which could be an auto-translation.
- **Chapters are written by the muxer itself**, ahead of the first cluster, instead of being spliced
  into the finished file in memory.

### Downloads

| Platform | File |
| --- | --- |
| Android (arm64-v8a) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+024_arm64-v8a.apk` |
| GNU/Linux (amd64 deb) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+024_amd64.deb` |
| Windows x64 (zip) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+024_win-x64.zip` |

---

## 白い熊 自由動画 `0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+019` — 2026-10-11

Built on FreeTube `39efd49f` (2026-10-04) + FreeTubeAndroid `af0ab865` (2026-09-13) — the same two
upstream commits as `+018`. Neither upstream moved; this release is a fork-side fix.

### Fixes

- **No more white-on-yellow buttons on a fresh install (seen on Windows).** The skui theme filled
  the subscribe / unsubscribe button and the watch page's secondary icon buttons (study export,
  share) with its accent colour, but the text and icons drawn on them still took their colour
  from FreeTube's own *Main Color* / *Secondary Color* settings. Those default to Red and Blue,
  both of which mean white text — so an install that never touched them showed white on yellow.
  The theme now sets the on-accent text colour itself: black or white, whichever reads better on
  the accent (WCAG relative luminance), on every platform and regardless of those two settings.
  This covers every place FreeTube draws text on an accent fill — the subscribe button, primary
  and secondary icon buttons, the notification banner, chapter and live-chat highlights, the
  proxy-settings test result and our feed-filter chips.

### Downloads

| Platform | File |
| --- | --- |
| Android (arm64-v8a) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+019_arm64-v8a.apk` |
| GNU/Linux (amd64 deb) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+019_amd64.deb` |
| Windows x64 (zip) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+019_win-x64.zip` |

---

## 白い熊 自由動画 `0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+018` — 2026-10-05

Built on FreeTube `39efd49f` (2026-10-04) + FreeTubeAndroid `af0ab865` (2026-09-13). **The FreeTube
pin moved** — 8 commits of FreeTube `development` merged, no new FreeTube release (its
`package.json` still reads `0.25.3`), so `FORK_VERSION` and the counter both carry on.
FreeTubeAndroid had nothing new.

### From FreeTube

- **Electron 43.4.0 → 44.3.0** — a major runtime upgrade for the desktop builds (the `.deb` and the
  Windows `.zip`), bringing a newer Chromium. The Android APK runs on the system WebView and is
  unaffected.
- **Context menu “Copy Link” / “Copy YouTube Link” / “Copy Invidious Link”** now write through
  Electron 44's new clipboard API (`ClipboardItem`), still carrying the link text as a bookmark
  alongside the plain URL; `electron-context-menu` moves to 5.x.
- **armv7l (32-bit ARM) desktop builds dropped upstream.** This fork never built them, so nothing
  changes here.
- **electron-builder 26.16.1 → 26.17.0** (it packs our `.deb` and Windows build), plus the webpack
  group, cssnano, sass, swiper and lefthook.
- **Translations:** Weblate update for Icelandic.

### Downloads

| Platform | File |
| --- | --- |
| Android (arm64-v8a) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+018_arm64-v8a.apk` |
| GNU/Linux (amd64 deb) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+018_amd64.deb` |
| Windows x64 (zip) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-04.17-51.g39efd49f+2026-09-13.13-31.gaf0ab865+018_win-x64.zip` |

---

## 白い熊 自由動画 `0.25.3.1+2026-10-02.12-13.g60e9d7fa+2026-09-13.13-31.gaf0ab865+017` — 2026-10-02

Built on FreeTube `60e9d7fa` (2026-10-02) + FreeTubeAndroid `af0ab865` (2026-09-13). **The FreeTube
pin moved** — 30 commits of FreeTube `development` merged, no new FreeTube release (its
`package.json` still reads `0.25.3`), so `FORK_VERSION` and the counter both carry on.
FreeTubeAndroid had nothing new.

### From FreeTube

- **Channel Playlists tab:** empty entries are filtered out instead of showing as blank tiles.
- **Player:** the shaka-player CSS patch that swaps its Google-Fonts Roboto for the bundled font
  was silently not being applied; it is now. The player's error link points at shaka's current
  documentation URL and prints error objects in full.
- **Community posts with several images:** Swiper's stylesheets are now bundled as ordinary asset
  files rather than a hand-concatenated `swiper-<version>.css`.
- **youtubei.js 18.0.0 → 18.1.0**, plus dompurify, fast-uri, sass, webpack-dev-middleware and the
  ESLint plugins.
- **Translations:** Weblate updates for Japanese, German, French, Spanish, Czech, Italian,
  Hungarian, Turkish, Norwegian Nynorsk, Portuguese (Brazil), Azerbaijani, Esperanto and Chinese
  (Traditional). The retranslated Spanish strings keep the 白い熊 自由動画 name.

### Android build

- **The Android bundle follows FreeTube's new build tooling.** Upstream replaced
  `copy-webpack-plugin` with webpack's built-in `output.copy` and the separate CSS/JSON minimizers
  with the single `minimizer-webpack-plugin`, and dropped the old packages — which our own
  Android webpack config still required, so the APK would no longer have built. Ported by hand:
  static files and the shaka-player locales are copied by `output.copy` (the locales now minified),
  one minimizer handles CSS, JSON and JS, Swiper's CSS loads as asset files, and the Android CSS
  gets the same Roboto fix as the desktop — it had the same silently-skipped patch.

### Downloads

| Platform | File |
| --- | --- |
| Android (arm64-v8a) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-02.12-13.g60e9d7fa+2026-09-13.13-31.gaf0ab865+017_arm64-v8a.apk` |
| GNU/Linux (amd64 deb) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-02.12-13.g60e9d7fa+2026-09-13.13-31.gaf0ab865+017_amd64.deb` |
| Windows x64 (zip) | `shiroikuma-jiyudoga_0.25.3.1+2026-10-02.12-13.g60e9d7fa+2026-09-13.13-31.gaf0ab865+017_win-x64.zip` |

---

## 白い熊 自由動画 `0.25.3.1+2026-09-26.12-18.g6afd60f1+2026-09-13.13-31.gaf0ab865+016` — 2026-09-28

Built on FreeTube `6afd60f1` (2026-09-26) + FreeTubeAndroid `af0ab865` (2026-09-13). **Neither pin
moved** — a pure fork release, and a single fix: opening the subscriptions in a new tab showed the
feed the app had been started with.

### Subscriptions

- **A feed opened anew is fetched anew.** Opening the subscriptions in a new tab, hours into a
  session, listed videos from 14 hours earlier — the page's own banner said so (白い熊,
  2026-09-28). Upstream fetches each subscription feed **once per window**: the first mount sets a
  flag that is never cleared, and every mount after it reads the cache. That is sound while a
  window is one page at a time, and wrong the moment a tab is a place in the app — a tab is opened
  in order to *see* something, and what it landed on had been assembled before the session. The
  flag becomes a **visit**: every history entry carries an id for the visit to the page it holds,
  and a feed fetches unless the id it recorded is this one. A new tab, and a page reached from the
  side nav, are new visits; a tab switched back to, and a page returned to with the back arrow, are
  the visit you left — and there the list being read, and the place reached in it, survive, which
  is the whole reason not to refetch. The id lives in the entry's own history state, the one thing
  that survives all three ways of arriving: the browser hands it back on a traversal, a tab switch
  carries it in the route it asks for, and an entry that has none is one just navigated to, so it
  is given one the first time anything asks — which is also how the entry the app boots on is
  covered, the page on screen reaching it before the tabs are hydrated. **Videos**, **Shorts**,
  **Live** and **Posts** each keep their own record, so clicking through them inside one visit
  fetches each once rather than once per click. The **Similar** tab is left as it was: its session
  cache is assembled from seeds only as fresh as the Videos feed, so refetching it per visit would
  buy little for a great deal of network.

---

## 白い熊 自由動画 `0.25.3.1+2026-09-26.12-18.g6afd60f1+2026-09-13.13-31.gaf0ab865+015` — 2026-09-27

Built on FreeTube `6afd60f1` (2026-09-26) + FreeTubeAndroid `af0ab865` (2026-09-13). A
**FreeTube-only sync release**, and the largest since `+001`: 40 new FreeTube commits carrying one
real feature, two fixes, a build-system change, eleven dependency bumps and seventeen Weblate
updates. **FreeTubeAndroid has not moved at all** — its `development` tip *is* our merge-base, so
that pin is byte-identical to `+014`'s. No fork work of our own in this one; the interesting part
is what upstream's refactors did to our layer.

### Version

- **`FORK_VERSION` stays `0.25.3.1` and the counter runs on to `+015`** (versionCode `25031015`).
  FreeTube's `package.json` still reads `0.25.3` — `v0.25.3-beta` of 2026-08-28 is still their
  newest tag — and FreeTubeAndroid's newest tag is still `0.25.3.1`, so the higher of the two is
  unchanged.
- **Only the FreeTube pin moved**, `a744ad4b` → `6afd60f1`. The FreeTubeAndroid pin is unchanged,
  which is the "that upstream has not moved" signal the two pins exist to give.

### From upstream FreeTube

- **SponsorBlock can be turned off per channel** (#9508). Any video tile's ⋮ menu gains *Disable
  SponsorBlock on Channel* (and *Enable* again afterwards) whenever SponsorBlock is on, in the
  subscription feed as well as everywhere else — the hide-channel block was restructured to make
  room for it, so the option appears in places *Hide Channel* never did. The excluded channels are
  a list in **Settings → SponsorBlock**, editable by channel ID (exact, case-sensitive match), and
  exclusion **does not blind the player**: segments are still fetched and still drawn on the
  seek bar, they are simply not skipped. A notice appears while newly added IDs are still being
  resolved.
- **The 'Hide text' setting no longer throws on Invidious results** (#9806). `FtListLazyWrapper`
  reached for fields the Invidious shape does not carry, breaking the wrapper in several places at
  once rather than hiding a single item.
- **Babel is gone from the build** (#9829). `.babelrc`, `@babel/core`, `@babel/preset-env` and
  `babel-loader` are deleted outright, and with them the `/\.js$/` transpile rule in the main,
  renderer and web webpack configs — Electron 43 and today's browsers need none of it. 1271 lines
  leave the lockfile.
- **The local API's session factory was split in two** (#9826). `createInnertube` becomes
  `createSession`, returning a bare youtubei.js `Session`, with a thin `createInnertube` wrapper
  left on top for the callers that want a full `Innertube`; `parseLockupView` now parses each
  view-count string inside the loop that finds it instead of carrying it out in a temporary, and
  the channel and trending parsers allocate less. Along with it, `getRegions.mjs` got tidier.
- **Playlists wear the `list` icon instead of `bookmark`** (#9797) — in the side nav and on the
  Playlists page itself.
- **The Matrix address became a space address** (`#freetube:` → `#freetubeapp:`, #9838). Invisible
  here: our About page carries our own links and none of upstream's community rows.
- **Dependency bumps**: vue 3.5.43, vue-i18n 11.4.12, marked 18.0.14, webpack 5.111.1, sass
  1.104.1, js-yaml 5.4.2, lefthook 2.1.14, eslint 10.11.0 with eslint-plugin-unicorn **74 → 76**
  and eslint-plugin-jsdoc 64.5.4, `@double-great/stylelint-a11y` 3.5.4. On the CI side, `cache-mode`
  is set on all fifteen workflows, plus codeql-action, `pnpm/action-setup` 6.1.0 and
  `setup-rust-toolchain` 2.0.0.
- **Seventeen Weblate commits**: Breton, Turkish, Estonian, Chinese (Simplified and Traditional),
  Swedish, Spanish, Norwegian Nynorsk, Polish, Portuguese, Ukrainian, Esperanto and Basque.
  Swedish got a **full retranslation pass** — 316 lines — rather than a handful of new strings.

### What it meant for our layer

- **The babel removal had to be mirrored by hand.** Upstream deleted the `babel-loader` rule from
  its own three webpack configs, but `_scripts/webpack.android.config.js` is **ours** — a copy the
  FreeTubeAndroid graft brought in — so nothing upstream did could reach it, and the android bundle
  would have failed on a loader that no longer exists. The rule is now gone there too, and
  `pnpm run pack:android` compiles without babel.
- **`FtListVideo.vue` keeps both sides' menu.** Upstream's two new cases sit beside our
  *Stop seeding* entry from the Similar tab, and their restructured `dropdownOptions` merged with
  our Similar block intact after theirs.
- **Our `parseLockupView` hardening was re-applied on upstream's new shape.** The rewritten
  view-count block landed exactly between our two optional-chaining patches; without them the
  Similar tab throws on watch-next lockups, which carry neither `badges` nor a full
  `metadata_rows`. `getLocalVideoRecommendations` is otherwise untouched by the session split — it
  calls `createInnertube`, which survives as the wrapper.
- **The new SponsorBlock settings needed no Export/Import work.** `sponsorBlockExcludedChannels`
  and `sponsorBlockShowExcludedChannels` both match the `sponsorBlock` prefix in
  `StateCategories`, so they file themselves into the SponsorBlock backup slice — the
  "unknown keys can never silently drop" design paying for itself.
- **The Spanish, Basque and Swedish conflicts were Weblate rewording our rebrand had touched**
  (eleven hunks, seven of them Swedish). Upstream's new wording was taken and the value-side
  `FreeTube` → `白い熊 自由動画` replacement re-applied on top, keys untouched — including the
  declined forms Basque and Swedish need.
- **`About.vue`, `README.md` and the issue template kept our versions**; `package.json` and
  `pnpm-lock.yaml` keep `mediabunny`, `core-js` and the MarmadileManteater `@seald-io/nedb` git dep
  beside the bumps.
- **The eslint majors changed nothing for us**: unicorn 76 reports no new findings, and the only
  errors in the tree are the nine pre-existing ones in grafted FreeTubeAndroid files, none of them
  in anything this merge touched. Both bundles compile clean: `pnpm run pack` and
  `pnpm run pack:android`.

## 白い熊 自由動画 `0.25.3.1+2026-09-15.22-51.ga744ad4b+2026-09-13.13-31.gaf0ab865+014` — 2026-09-26

Built on FreeTube `a744ad4b` (2026-09-15) + FreeTubeAndroid `af0ab865` (2026-09-13). **Neither pin
moved** — a pure fork release. `+013` was built and delivered while this was tested; everything it
carried is here, plus the last of the three fixes below.

Three things 白い熊 asked for about tabs, all of them about what happens between one click and the
next.

### Tabs

- **A new tab opens at the far right.** Every new tab used to land immediately after the tab it was
  opened from, the way a browser treats a link. At the far right nothing already open moves, which
  is the point: the tab being read, and the folders either side of the one about to be closed, stay
  where the hand left them. Both behaviours are available — a new **Where a new tab opens** setting
  in the UI settings page, *At the far right* by default, *Beside the current tab* for what it used
  to do — and whichever is chosen governs **every** new tab: the right-click menu, a middle-clicked
  link, the `+` button and `Ctrl`+`T` alike, so there is no exception to remember.
- **The strip holds still while your hand is in it.** Reaching for the next cross after closing a
  tab kept opening that tab instead, because the strip re-laid itself out between the aim and the
  click — and a fifth of a folder is all it takes. Three things were moving. A folder was as wide as
  its own **title**, capped at 220 px, and a title arrives late (a tab opened on a video is called
  `/watch/…` until the page loads), so the row shuffled while a page loaded; every folder is one
  width now, so a label cannot move anything at all. Closing a folder in a crowded row made every
  other one **wider**, since a row divides the room it has; a close made with the pointer in the
  strip now pins the width the folders had and takes their give away with it, until the pointer
  leaves or a tab arrives. And the one that survived the first attempt, found only by measuring at
  白い熊's own window width: closing a folder can take the row from overflowing to fitting, which
  retires **both chevrons** — and the one at the start had been holding every folder 30 px to the
  right, so each cross jumped a quarter of a folder leftwards and the click landed in the body of
  the next tab. A row scrolled near its end likewise gets its scroll clamped as the content
  shortens, sliding the folders the other way. The pin now holds the chevrons as they were and puts
  the scroll back too, so the strip is frozen whole rather than in part. Measured at 1366, 1500,
  1700, 2100 and 2600 px, and with the row parked at its far end, every cross stays within half a
  pixel of where it was and the pointer lands on the cross of the folder that moved in. The 14 px of
  folder between a cross and its trailing edge answers to the cross as well, so a near miss closes
  rather than opens.
- **The tab you clicked last is the one that plays.** Closing the playing tab hands over to the tab
  beside it, so the safe way out was to click the tab you wanted first and close the finished one
  afterwards — and even that lost races: the video that ended up playing was often the tab the
  *close* had activated, inside the page of the tab clicked afterwards. Loading a video is a long
  walk of awaits and both loads walk it in the one watch page, which owns one player, one media
  session and one set of page state; the loser finished last and won. Every reload now takes the
  next number and carries it through its awaits, standing down the moment it sees the number has
  moved on — including on the backend-fallback paths, which would otherwise have fetched the video
  now on screen a second time. Caught on video: before, the page read *Rick Astley* while the
  stream actually playing was 252 seconds long (Gangnam Style, the tab the close had activated);
  after, page and player agree and the other player is never built at all. The orphan was audible
  because a player component unmounted **without** being destroyed leaves its `<video>` detached
  and still playing, which is also why two teardowns asked for at once now share one. Closing a tab
  that is not the open one moves nothing else — no navigation, no page load — so 白い熊's order is
  safe rather than merely lucky, and a tab switch refused because a later click superseded it no
  longer drags the strip back to where it thought it was.

---

## 白い熊 自由動画 `0.25.3.1+2026-09-15.22-51.ga744ad4b+2026-09-13.13-31.gaf0ab865+012` — 2026-09-22

Built on FreeTube `a744ad4b` (2026-09-15) + FreeTubeAndroid `af0ab865` (2026-09-13). **Neither pin
moved** — a pure fork release. `+010` and `+011` were built and delivered while this work was
tested; everything they carried is here.

Three more things living with the tab strip turned up, and one colour.

### Tabs

- **The strip scrolls.** With enough tabs open, the ones off the end were simply out of reach on
  the desktop. The fix is a **floor**, not the buttons: flex shrink happens before overflow, so
  with no minimum a folder just squashed — twelve tabs in a 900 px strip measured 70 px apiece and
  the row never outgrew itself, which left nothing to scroll and no title left either. A tab stops
  shrinking at 120 px, below which it is padding and a close button, and the strip overflows from
  there. A **wheel** anywhere over the strip then rolls it sideways (a mouse only says up and down,
  and over a row that can only go sideways that is what it means; at either end the gesture is
  handed back to the page), and a **chevron** appears at each end on the desktop — only while there
  is something off that end, greyed once it is reached. A finger keeps its swipe and gets no
  chevrons: the phone's strip has far less room to give. Whichever tab becomes the open one is
  pulled into view, so `Ctrl`+`Tab`, and a tab opened beside one near the end, no longer land out
  of sight.
- **Back belongs to the tab you are in.** Opening a video in a new tab and pressing back jumped to
  the tab it had been opened *from*, and out of a fullscreen video it did that instead of simply
  leaving fullscreen. There is one history — the window's — and every tab's pages are in it,
  interleaved in the order they were actually visited, so the entry behind a tab's first page is
  not that tab's previous page at all. Every entry is now **tied to its tab**, and back and forward
  mean *the nearest entry this tab left behind*, reached in **one** traversal over any other tab's
  entries lying between, which are never rendered on the way. A tab that has been nowhere has both
  arrows disabled and ignores the gesture entirely, rather than being a doorway into the tab beside
  it. Out of a fullscreen video, any back gesture only leaves fullscreen.
- **The list behind the arrows is the tab's own.** A long press or right-click on either arrow used
  to offer the window's whole entry list — with tabs open that named other tabs' pages and jumped
  to them when picked. It lists this tab's pages now, by the name each carried while it was on
  screen.
- **The phone's hardware back follows the same rule**, and at the bottom of a tab's own history it
  backgrounds the app, the way back has always ended there. `MainActivity.onBack` can no longer
  decide that alone — the WebView still having entries behind it says nothing about whether *this*
  tab does — so the page calls a new `moveAppToBack` on the JS interface instead of leaving the
  button dead.

Two findings are worth recording, since both cost a rebuild to learn. Every back the window itself
can make — `Alt`+`Left` through Electron's menu, the phone's hardware back — reaches the page as a
**cancelable** traverse *before* the history moves, so one listener covers them all and no gesture
needed a special case; the redirect it then asks for has to leave the event's own task or it is
dropped while the cancellation is still happening. And the obvious home for the per-entry tab
stamp, the entry's own Navigation API state, **does not survive**: vue-router calls
`history.replaceState` on the page it is *leaving* to record its scroll position, and that wipes
the navigation state of the slot it rewrites — every page lost its stamp the moment it was left,
which is exactly the set back has to recognise. It hangs off the entry's `key` instead, the
identifier of its slot, which survives the rewrite. A browser build without the Navigation API
(Firefox, Safari) stands the whole thing down and keeps the arrows as they were; the desktop app
and the phone's WebView are both Chromium.

### UI

- **The title over a fullscreen video wears the app's yellow** instead of upstream's flat white. It
  is the theme's accent, so it follows the theme rather than pinning one colour into the player,
  and the black wash behind it is untouched — that is what carries the contrast whatever the accent
  is.

---

## 白い熊 自由動画 `0.25.3.1+2026-09-15.22-51.ga744ad4b+2026-09-13.13-31.gaf0ab865+009` — 2026-09-19

Built on FreeTube `a744ad4b` (2026-09-15) + FreeTubeAndroid `af0ab865` (2026-09-13). **Neither pin
moved** — a pure fork release. `+006` through `+008` were built and delivered while this work was
tested; everything they carried is here.

Living with the tab strip that shipped in `+005` turned up four things it had broken or never
had; the hover bubble for clamped titles is the one piece here that has nothing to do with it.

### Tabs

- **Drag a tab to move it.** The two pointers are told apart deliberately: a **mouse** drag is a
  drag from the first few pixels, the way every browser's tab strip behaves, while a **finger** has
  to press and stay still first — a swipe along the strip scrolls it once the tabs outgrow the row,
  and that gesture had to keep working. Once the finger is held, a non-passive `touchmove` handler
  is what stops the scroller claiming the moves that follow; `touch-action` is read when a gesture
  begins, long before it is clear which gesture it is. The strip reorders **live** under the
  pointer — past a neighbour's *middle*, never its edge, so a tab resting on a boundary does not
  flicker between two places — which means there is no floating ghost to animate back and the
  folder never leaves the drawer. The click that ends a drag is swallowed, so rearranging never
  switches tabs. The new order is persisted with the rest of the session.
- **A tab is named by the page it holds.** A video's information arrives seconds after its page is
  opened; switch to a video tab and back before it loads, and that late write landed with the feed
  on screen and renamed the **active** tab — and the window — after a video nobody was watching.
  Fixed at both ends: the watch page writes a title only while it is still the page on screen
  (which mends the plain window title too, wrong the same way long before tabs existed), and a page
  that names itself — a feed, the history, the settings — is named from its own route the moment
  the navigation lands, so a foreign title arriving afterwards is refused. Which routes name
  themselves is now one list, shared by the window title and the strip.

### Fixes

- **The feed's refresh button came back.** It is fixed directly under the top bar, and the strip
  took that band: z-index 4 against its 3, opaque — not merely hidden but unclickable, which is
  exactly how it looked (“the refresh icon top-right is gone”). It starts below the strip now, at
  every width.
- **The top bar's own panels came back too.** The profile list, the feed filter panel and Android's
  expanded search all live inside the bar's stacking context, which tied with the strip's and lost
  on document order — each was clipped by the strip's first ~30 px. The bar is lifted above it; the
  two never overlap themselves, so nothing else changes.
- **Right-clicking a side nav entry no longer kills the app.** The main process decided whether a
  right-clicked link was an in-app one by reading `event.sender.getURL()`, and a WebContents
  `context-menu` event carries no `sender` — so the read threw *in main*, and Electron put up “A
  JavaScript error occurred in the main process”. It fired for every in-app link the renderer's own
  menu did not claim, which is precisely the side nav. The page's URL now comes from the event's
  own `pageURL`.

### The context menu

- **Every link into the app is a target now**, not only the ones naming a video, a channel, a
  playlist, a hashtag or a post. Right-click a side nav entry — Subscriptions, Trending, History,
  Playlists, Settings — and it opens in a tab of its own. A whole page carries no id and has no
  YouTube or Invidious equivalent, so its menu offers *Open in a new tab* and *Open in a new
  window* and nothing else; the new tab takes the link's own text, falling back to the route's
  translated name when the nav labels are hidden.
- With the renderer claiming every in-app link, the main process refuses every in-app link: the
  route list the two sides had to keep in step is gone, and they cannot drift apart any more.

### Titles

- **A clamped title finishes itself on hover.** A grid tile caps its title at
  `--sk-grid-title-lines` lines, so a long name ends in an ellipsis with no way to read the rest
  short of opening the video. Hovering it floats the whole string above the tile — yellow text and
  border on black, the accent frame every floating surface in the fork wears — flipping below only
  when there is no room above. Driven from one pair of document-level listeners, like the context
  menu: every title in the app is already an `<h3 class="h3Title">`, so no tile, row or view knows
  this exists. It appears only for a title that is **actually** truncated, and it is desktop- and
  mouse-only: Android has no hover, and a finger on a desktop touchscreen would raise a bubble
  nothing would ever dismiss.

---

## 白い熊 自由動画 `0.25.3.1+2026-09-15.22-51.ga744ad4b+2026-09-13.13-31.gaf0ab865+005` — 2026-09-18

Built on FreeTube `a744ad4b` (2026-09-15) + FreeTubeAndroid `af0ab865` (2026-09-13). **Neither pin
moved** — this is a pure fork release, and a large one: **tabs**, on both platforms and persistent
across restarts, and the in-app context menu that opens them. `+004` was the same work before the
tab strip was restyled as folders; it was built and delivered but never published.

### Tabs

- **A tab is a place in the app** — a feed, a channel, a search, a watch page — which is exactly
  what a second window gave, so tabs replace the need to open several, and give Android something
  it never had at all. New component `SkuiTabStrip.vue`, model in `helpers/skuiTabs.js`.
- **Only the active tab is alive.** A background tab is a remembered route, title and scroll
  position, nothing more. That is deliberate rather than lazy: a live watch page owns a Shaka
  player, a comment section, the media session, the Android media notification and a pile of
  document-level listeners, every one of which assumes it is the only one. Keeping several would
  mean guarding all of those singletons and buffering several videos in a WebView that gets killed
  for far less. Switching back re-opens the page, which resumes from the watch progress the app
  already stores — so switching tabs and restarting the app behave identically, which is what makes
  the persistence exact rather than approximate.
- **The set survives a restart.** It is stored in a new `skuiTabs` setting (a JSON string, the
  convention `skuiTheme` and `skuiFeedFilter` already follow) and written with the debounced
  commit-then-persist pattern the grid sliders use. It is in `NON_TRANSFERABLE_SETTINGS`: which
  pages this device happens to have open is session state, not a setting, and must not travel to
  the other device with a backup or the sync.
- **Only one window owns the list.** A satellite window opened by *Open in a New Window* asks main
  over a new `IS_MAIN_WINDOW` channel whether it is the main window and, told no, shows no strip
  and keeps its single tab out of the saved session — otherwise closing it would overwrite the
  strip it was opened from.
- **No per-tab history stacks.** A tab switch is an ordinary `router.push` carrying the tab's id in
  the history entry's state; `afterEach` reads it back, and its absence means the user navigated
  *inside* the tab that was already active. The existing back/forward arrows and the Android
  hardware back button then walk tab switches and in-tab navigation together, in the order things
  actually happened, with no second navigation implementation to keep in step with the first.
- **Scroll is restored by waiting for the page**, not by the router's 500 ms `scrollBehavior`,
  which fires while a watch page is still a loader a few hundred pixels tall and silently clamps
  the seek to 0. The restore retries until the document is tall enough to hold the position, and
  abandons the attempt the moment the reader scrolls themselves.
- **The look is a drawer of manilla folders**: 14 px rounding on the top corners only, a 2 px accent
  edge drawn full-width behind the tabs, closed folders held 2 px clear of it, and the open one at
  full height painting its own bottom border in the page colour so it runs into the content below.
  Closed folders carry a wash of the accent rather than a flat card colour, which in the default
  theme resolves to the same black as the page and would leave them invisible. Neighbours overlap
  by 2 px so they share one edge.
- **The strip appears at the second tab**, so with one tab the app looks exactly as it always did; a
  new `skuiTabsAlwaysShow` switch in the 白い熊 UI settings page pins it open. It takes its own
  38 px row between the top bar and everything below, with the side nav's sticky offset and the
  content's top margins doing arithmetic on a single `--sk-tabstrip-height` variable — every rule
  gated on the strip actually being there, so a single-tab window's layout is untouched.
- **Keyboard and mouse**: `Ctrl`+`T` opens a tab, `Ctrl`+`Shift`+`W` closes one, `Ctrl`+`Tab` and
  `Ctrl`+`Shift`+`Tab` cycle, all listed in the keyboard-shortcut prompt. `Ctrl`+`W` is
  deliberately absent — it is the Electron menu's own *Close Window* accelerator, which the browser
  process acts on before the page ever sees the key. Middle-clicking an in-app link opens a
  background tab.

### The in-app context menu

- **The right-click menu is ours now** (`SkuiContextMenu.vue`). The old one was a **native** Electron
  menu drawn by Chromium's views toolkit outside the web contents, which is why the accent-frame
  pass (`acae4ba0f`) had to record it as the one floating surface CSS could never reach. It now
  wears the same frame as every other panel — 2 px of the accent colour, 16 px radius — and carries
  *Open in a New Tab*, *Open in a New Window*, the YouTube and Invidious links, and, over a
  thumbnail, *Save Thumbnail As…* and *Copy Thumbnail Address*.
- **Android has a context menu for the first time.** A long press on a video tile previously ran no
  app code whatsoever — no Kotlin `setOnLongClickListener`, no JS handler. It now raises the same
  menu, driven from `pointerdown` and a timer and never from `contextmenu`, which the WebView fires
  mid-hold and would use to steal the gesture: the lesson the feed-filter pills and the hamburger
  long-press already record. The press target gets `touch-action`/`user-select`/
  `-webkit-touch-callout` guards under an Android-only rule, so Chromium does not start a text
  selection halfway through the hold.
- **One pair of document-level listeners serves every surface.** Each target is already an
  `<a href="#/…">`, so tiles, recommendations, search results, playlist rows and description links
  are all covered without a single one of those components knowing the menu exists.
- **The native menu keeps what only the platform can do** — spellcheck and the editing entries in
  text fields, Save Image As on loose images. `shouldShowMenu` refuses in-app links in main, with
  the same predicate the renderer uses, so exactly one menu ever appears. Upstream's
  now-unreachable in-app-link entries are left exactly as they are rather than deleted: keeping the
  upstream diff small is worth more than pruning dead code. Because our menu wins over a tile's
  thumbnail it provides the two image entries itself, *Save Thumbnail As…* going through a new
  `SAVE_IMAGE_AS` channel that hands the URL to `webContents.downloadURL` with no save path, which
  is what makes Electron raise its own save dialog.

### Fixes found by running it

- **A watch page's title no longer lands on the tab you switched to.** Leaving a watch page awaits
  the player's destruction in `beforeRouteLeave`, and the view keeps setting the app title
  throughout that wait — long after the strip has moved on. Titles arriving mid-navigation are now
  ignored.
- **`Open in a New Window` from the menu no longer fails silently.** The menu reads its target back
  out of reactive state, so it was handing a Vue `Proxy` to IPC, where it cannot be
  structured-cloned; the send threw with nothing watching. The target is `markRaw`'d — it is
  read-only data, and there was nothing there worth making reactive.
- **Switching between two tabs holding the same page** now stamps the history entry directly rather
  than asking the router for a navigation it refuses as a duplicate, which used to leave the entry
  naming the tab being left and snap the strip back to it.

### Version

- **`FORK_VERSION` stays `0.25.3.1`**, the counter runs on to `+005` (versionCode `25031005`).
  Neither upstream has moved since `+003`, so **both pins are byte-identical to that release** —
  the "this upstream has not moved" signal the pins exist to give.

---

## 白い熊 自由動画 `0.25.3.1+2026-09-15.22-51.ga744ad4b+2026-09-13.13-31.gaf0ab865+003` — 2026-09-16

Built on FreeTube `a744ad4b` (2026-09-15) + FreeTubeAndroid `af0ab865` (2026-09-13). A
**FreeTube-only sync release, and a small one**: two new FreeTube commits — one toolchain change
and one Weblate update. FreeTubeAndroid's `development` has not moved since `+001`, so its pin
stays where it was. No fork work of our own, and **no change to the app's behaviour**: apart from a
single added German string, the shipped code is identical to `+002`. Published for the pin move and
as a regression check on the rebuilt dependency tree.

### Version

- **`FORK_VERSION` stays `0.25.3.1` and the counter runs on to `+003`** (versionCode `25031003`).
  FreeTube's `package.json` still reads `0.25.3` and FreeTubeAndroid's newest tag is still
  `0.25.3.1`, so the higher of the two is unchanged; there is no new release tag on either side.
- **Only the FreeTube pin moved**, `2aec8baa` → `a744ad4b`. The FreeTubeAndroid pin is byte-identical
  to `+002`'s — the "that upstream has not moved" signal the two pins exist to give.

### From upstream FreeTube

- **pnpm 11, with `dedupePeers` enabled** (#9766). Upstream's CI moves `pnpm/action-setup` from
  pnpm 10 to 11 across all four workflows, and `pnpm-workspace.yaml` uncomments `dedupePeers: true`
  — it had been held back only until GitHub's dependabot shipped pnpm >= 10.33.0. The lockfile is
  rewritten to the deduplicated peer-key form throughout (106 insertions, 105 deletions), collapsing
  keys such as `vue@3.5.42(typescript@6.0.3)` to `vue@3.5.42` and
  `eslint@10.10.0(jiti@2.7.0)(supports-color@10.2.2)` to `eslint@10.10.0`. **Not a single package
  version changes** — this is purely how peers are keyed and hoisted. The `ci` script
  (`pnpm install --frozen-lockfile`) is deleted from `package.json`, the workflows now calling that
  command directly.
- **German translation** brought back to 100 per cent (1003 of 1003 strings) by one added string in
  `static/locales/de-DE.yaml`.

### What it meant for our layer

- **`package.json` was the only merge conflict**, and a mechanical one: the deleted `ci` script sat
  directly beneath our `pack:android*` block, so upstream's context lines no longer matched.
  Resolved by keeping our block and dropping `ci` with upstream.
- **`pnpm-lock.yaml` merged cleanly and needed no regeneration** — `pnpm install` reported
  "Lockfile is up to date, resolution step is skipped". Our fork entries came through the peer-key
  rewrite untouched: the git-hosted `@seald-io/nedb`, `core-js`, the `mediabunny` patch and
  `minimumReleaseAgeExclude`. Only `node_modules` restructured (+53 / -39 packages) under
  `dedupePeers`, so all three artifacts are built against a deduplicated dependency tree.
- **The local toolchain already satisfied the bump** — pnpm 11.15.1 and Node 24 — so nothing had to
  be installed, and `pnpm-workspace.yaml` merged without conflict despite our four fork-only blocks
  sitting below the line upstream touched.
- Both bundles compile clean: `pnpm run pack` and `pnpm run pack:android`.

## 白い熊 自由動画 `0.25.3.1+2026-09-15.18-20.g2aec8baa+2026-09-13.13-31.gaf0ab865+002` — 2026-09-15

Built on FreeTube `2aec8baa` (2026-09-15) + FreeTubeAndroid `af0ab865` (2026-09-13). A
**FreeTube-only sync release**: twenty-two new FreeTube commits — eight of substance, fourteen
Weblate updates. FreeTubeAndroid's `development` has not moved since `+001`, so its pin stays where
it was. No fork work of our own.

### Version

- **`FORK_VERSION` stays `0.25.3.1` and the counter runs on to `+002`** (versionCode `25031002`).
  FreeTube's `package.json` still reads `0.25.3` and FreeTubeAndroid's newest tag is still
  `0.25.3.1`, so the higher of the two is unchanged; there is no new release tag on either side.
- **Only the FreeTube pin moved**, `dddbe8cd` → `2aec8baa`. The FreeTubeAndroid pin is byte-identical
  to `+001`'s — which is exactly the "that upstream has not moved" signal the two pins exist to give.

### From upstream FreeTube

- **YouTube clip links open** (#9532, "initial support"). A `youtube.com/clip/<id>` URL — pasted
  into the search box, passed on the command line, or arriving through the Android share intent —
  is now recognised as its own URL type. The clip id is resolved to its video through YouTube's
  `resolveURL` endpoint, and the clip's `ClipParams` protobuf (decoded with YouTube.js in a new
  `helpers/api/shared.js`) yields its start and end time, title and metadata; the video then opens
  **at the clip's start time**. The end is not yet enforced — playback simply continues past it,
  which is why upstream calls it initial. The local API resolves it on both platforms (our Android
  bundle compiles with `SUPPORTS_LOCAL_API` on); with Invidious preferred, the instance's `/clips`
  endpoint is used instead, and each side falls back to the other under "Fallback to Non-Preferred
  Backend on Failure".
- **`youtube.com/show/VL<id>` links** (#9788) resolve to the playlist they name — a "show" is a
  playlist under another path.
- **Premieres are labelled "Premiere", not "Live"** (#9795): on subscription, channel and search
  tiles the badge reads プレミア / Premiere for a video whose `is_premiere` flag is set — from the
  local API's video objects, and from the `PREMIERE` badge in search results — under the same
  broadcast-tower icon. New locale key `Video.Premiere`.
- **Dates in Azerbaijani** (#9786): Chromium claims `Intl` support for `az` but ships no
  translations, so relative times rendered as "-1 d". A new `getLocalesWithFallback()` in
  `helpers/utils.js` sends such locales straight to `en`, and every `Intl.DateTimeFormat` /
  `RelativeTimeFormat` call in `Watch.js`, `WatchVideoInfo.vue` and `ChannelAbout.vue` goes through
  it, so all locales now share one fallback rule.
- **The playlist header image is no longer stretched to 16:9** (#9805) — `object-fit: contain` on
  `PlaylistInfo`'s thumbnail.
- **Linux desktop-entry categories** (#9524): the `.desktop` file's `Categories=` grew from `Network`
  to `AudioVideo;Video;Player;Feed;Network` — **this reaches our `.deb`**, whose
  `build-fork-deb.mjs` spreads upstream's `linux` block, so on Tuxedo OS the app now files under
  Multimedia / Video as well as Internet (verified in the built package's desktop file). The same
  commit adds a commented-out flatpak target to `ebuilder.config.mjs` for unofficial local builds;
  we do not use it.
- **CI**: a workflow that optimises PNG and SVG files on push (#9719). It runs in their repository;
  our own icons in `_icons/` are untouched.
- **Locales.** Weblate updates for Indonesian, Slovak, Italian, Azerbaijani, Japanese, Hungarian,
  Estonian, Turkish, Czech, Portuguese (Brazil), French and Chinese (Simplified). The Japanese
  change is exactly the new `Premiere: プレミア` key.
- **Dependencies.** `stylelint` 17.14.1 → 17.15.0, `postcss` 8.5.26 → 8.5.28,
  `@double-great/stylelint-a11y` 3.5.2 → 3.5.3; `at-rule-prelude-no-invalid` now ignores `@mixin`.
  Dev-only — nothing shipped changes.

### What it cost our layer

- **Two conflicts, both trivial.** `App.vue`: our `tapHighlight` computed sits exactly where
  upstream inserted the `backendPreference` / `backendFallback` computeds its clip resolver needs —
  both kept. `id.yaml`: Weblate reworded lines our **"FreeTube → 白い熊 自由動画" rebrand**
  touches; upstream's text was taken and the rebrand re-applied by script (translation values
  only, keys untouched), the script first being checked to reproduce the previous file from the
  previous upstream one. The same sweep over the other 78 locale files found nothing to change.
- **Nothing was adapted.** `TopNav.vue` gained the clip resolver on separate hunks from our top-bar
  version and collapsed Android search; `FtListVideo.vue`'s new Premiere branch sits beside the
  original-title resolution and the star badge; `local.js` took `getLocalClip` and the
  `isPremiere` flag beside `getLocalVideoRecommendations`; `helpers/utils.js`, `Watch.js`,
  `WatchVideoInfo.vue` and `store/modules/utils.js` each merged on separate hunks from our study
  export, original titles, star toggle and log-viewer state. `package.json` / `pnpm-lock.yaml`
  auto-merged with `core-js`, the pinned `mediabunny` and the MarmadileManteater `nedb` git
  dependency intact. `pnpm run pack` and `pnpm run pack:android` both compile with only the
  pre-existing asset-size warnings, and lefthook's stylelint / eslint pass on the merge commit.
- The customization table was walked after the merge: app id, label, signing, the android stub
  alias and `IS_ANDROID` defines, the guarded datastore require, original titles, grid zoom, theatre
  mode, Similar and Starred tabs, study export, the Kotlin backup core, the top-bar version, the
  update checker, device sync and the channel refresh bar are all in place.

### Downloads

- `shiroikuma-jiyudoga_0.25.3.1+2026-09-15.18-20.g2aec8baa+2026-09-13.13-31.gaf0ab865+002_arm64-v8a.apk` — Android (arm64-v8a, side-by-side install)
- `shiroikuma-jiyudoga_0.25.3.1+2026-09-15.18-20.g2aec8baa+2026-09-13.13-31.gaf0ab865+002_amd64.deb` — GNU/Linux amd64 (Tuxedo OS / Ubuntu / Debian)
- `shiroikuma-jiyudoga_0.25.3.1+2026-09-15.18-20.g2aec8baa+2026-09-13.13-31.gaf0ab865+002_win-x64.zip` — Windows x64 (extract, run `shiroikuma-jiyudoga.exe`)

---

## 白い熊 自由動画 `0.25.3.1+2026-09-13.14-42.gdddbe8cd+2026-09-13.13-31.gaf0ab865+001` — 2026-09-13

Built on FreeTube `dddbe8cd` (2026-09-13) + FreeTubeAndroid `af0ab865` (2026-09-13). A
**dual-upstream sync release**: sixty-nine new FreeTube commits, a FreeTubeAndroid `development`
that moved only by merging FreeTube into itself, and a new FreeTubeAndroid release tag,
`0.25.3.1`, that changes our version. No fork work of our own; the fork's first `0.25.3.1` build.

### Version

- **`FORK_VERSION` is `0.25.3.1` again, and the counter restarts at `+001`.** FreeTubeAndroid cut
  `0.25.3.1` from its `release` branch on 2026-09-13 — their packaging respin of the FreeTube
  `0.25.3` base we already sit on. Its Android content is the integrity-token / bgwebview refactor
  (`d279666e6`), which `custom` has carried since the `1ab6541d6` merge of 2026-08-12, so nothing
  of theirs is new in this build; what changes is the label. `FORK_VERSION` is the higher of the two
  upstreams' versions, and `0.25.3.1 > 0.25.3` for dpkg and for the versionCode formula alike —
  `25031001` against `+020`'s `25030021` — so the counter reset is a rise, not the phantom downgrade
  the respin component exists to prevent. The in-app checker strips the pins and orders by
  `FORK_VERSION` then counter, so it sees the same rise.
- **Both pins moved.** FreeTube's to `dddbe8cd` (their development tip, the drag-and-drop commit);
  FreeTubeAndroid's to `af0ab865`, their development tip, which is two merge commits of FreeTube's
  development and nothing of their own — the pin records that we contain it, not that anything
  changed. We keep following their `development`; `release` is never merged.

### From upstream FreeTube

- **Drag-and-drop reordering in playlists is easier to use** (#9591). Dragging near the top or
  bottom edge scrolls three times faster than before, the auto-scroll zone is sized from the window
  height rather than a fixed band, the grab bar is restyled with its icon centred, and a grid tile
  that carries a grab bar drops its top padding so the spacing above and below the thumbnail reads
  the same.
- **"Disable Hardware Acceleration" in Experimental Settings** (#9571), desktop only. Toggling it
  prompts for a restart, writes a marker file `experiment-disable-hardware-acceleration` into the
  user-data directory, and the next launch passes `--disable-gpu`. The Replace-HTTP-Cache prompt was
  generalised to serve both toggles and to revert *both* to their running state on Cancel.
  Everything is behind `process.env.IS_ELECTRON`, so the WebView never sees it.
- **Playlists say when unavailable videos are hidden** (#9608): a "1 unavailable video is hidden" /
  "N unavailable videos are hidden" notice at the top and at the end of the list, so a playlist that
  looks shorter than its count is explained rather than silently trimmed.
- **Comments that are turned off say so** (#9752) — the comment section shows "Comments are turned
  off" instead of the generic empty state — and **"Hide Comments" now applies to community posts**
  as well as videos (#9725).
- **`SabrSchemePlugin` is more defensive** (#9753): the stream-protection branch bails out when the
  status is absent, and a SABR redirect without a URL is ignored instead of followed. Our own
  redirect-loop guard and 401 diagnostics in that file are untouched and sit beside it.
- **Fixes.** Tooltips line up with the dropdown arrow they belong to (#9714, `FtSelect`); opening an
  invalid playlist now updates the window title (#9765); a channel home page with an unavailable clip
  no longer trips on a grid video with no id (#9762); and the station author fallback is
  optional-chained end to end (#9769) — **this is the very line our `+018` shipped as a fork fix**,
  byte-identical, so the merge collapsed the two and our layer no longer carries it.
- **A `v-if` hoisting refactor** across a dozen components (#9768) — `v-if` chains rewritten as
  `v-if` / `v-else-if` / `v-else` under a hoisted parent: `SubscriptionsTabUi`, `App`,
  `CommentSection`, `FtCommunityPost`, `FtShareButton`, `FtPlaylistAddVideoPrompt`, `PlaylistInfo`,
  `ExternalPlayerSettings`, `WatchVideoPlaylist`, `History`, `UserPlaylists`, `Post`. No behaviour
  change; see below for what it touched of ours.
- **Locales.** Azerbaijani is now an enabled language (#9757) and Thai is added. Weblate updates for
  Azerbaijani (many), Icelandic, French, Japanese, Turkish, Slovak, Czech, German, Hungarian, Italian,
  Breton, Chinese (Simplified), Estonian, Portuguese (Brazil), Polish and Esperanto.
- **Dependencies.** `dompurify` 3.4.14 → 3.4.15, `marked` 18.0.11 → 18.0.12, `vue-router` 5.3.0 →
  5.3.1, **`electron-builder` 26.15.7 → 26.16.1** (the deb and the Windows zip build on it — both
  came out the usual size and shape), `eslint` 10.9.1 → 10.10.0, `eslint-plugin-jsdoc` 64.3.3 →
  64.3.6, `eslint-plugin-vue` 10.10.0 → 10.11.0, `globals` 17.11.0 → 17.12.0, `sass` 1.103.1 →
  1.104.0, `webpack` 5.110.2 → 5.110.3. Electron itself stays at 43.4.0. A leftover of their removed
  workflow was cleaned out of CI.

### What it cost our layer

- **Four conflicts on the FreeTube merge, none in code.** `package.json` and `pnpm-lock.yaml`
  collided where the `dompurify` / `marked` bumps sit between our `core-js` and patched `mediabunny`
  entries — the bumps were taken and our entries kept, along with the MarmadileManteater `nedb` git
  dependency. The other two were `eo.yaml` and `is.yaml`: Weblate had reworded exactly the lines our
  **"FreeTube → 白い熊 自由動画" rebrand** touches. Upstream's new text was taken and the rebrand
  re-applied by script across **all** locale files — translation *values* only, keys untouched, the
  invariant `320bcb898` set on 2026-07-21 — which also caught nineteen mentions in `az.yaml` and one
  in `br.yaml` that earlier merges had let through unbranded. All 63 locale files still parse.
- **Nothing was adapted.** The `v-if` refactor rewrote `SubscriptionsTabUi.vue`'s template while our
  feed-filter caps live in its `<script setup>`; `App.vue` lost a redundant inner
  `v-if="showUpdatesBanner"` that our copy also had; the new IPC channels landed beside our
  study-folder, Yosuga and sync channels in `constants.js`, `preload/interface.js` and
  `main/index.js`; `local.js`, `SabrSchemePlugin.js`, `History.vue`, `Playlist.scss` and
  `FtPlaylistAddVideoPrompt.vue` each merged on separate hunks. Both `pnpm run pack` and
  `pnpm run pack:android` compile with only the pre-existing asset-size warnings.
- **The FreeTubeAndroid merge conflicted only on `README.md`** — their tree restores upstream's
  README; the fork's own stays. No Android code moved.
- The customization table was walked after both merges: app id, label, signing, the android stub
  alias and `IS_ANDROID` defines, the guarded datastore require, original titles, grid zoom, theatre
  mode, Similar and Starred tabs, study export, the Kotlin backup core, the top-bar version, the
  update checker, device sync, the channel refresh bar and the integrity-token refactor are all in
  place.

### Downloads

- `shiroikuma-jiyudoga_0.25.3.1+2026-09-13.14-42.gdddbe8cd+2026-09-13.13-31.gaf0ab865+001_arm64-v8a.apk` — Android (arm64-v8a, side-by-side install)
- `shiroikuma-jiyudoga_0.25.3.1+2026-09-13.14-42.gdddbe8cd+2026-09-13.13-31.gaf0ab865+001_amd64.deb` — GNU/Linux amd64 (Tuxedo OS / Ubuntu / Debian)
- `shiroikuma-jiyudoga_0.25.3.1+2026-09-13.14-42.gdddbe8cd+2026-09-13.13-31.gaf0ab865+001_win-x64.zip` — Windows x64 (extract, run `shiroikuma-jiyudoga.exe`)

---

## 白い熊 自由動画 `0.25.3+2026-09-05.12-32.g0f20fef8+2026-08-12.20-35.gc42fee2c+020` — 2026-09-13

Built on FreeTube `0f20fef8` (2026-09-05) + FreeTubeAndroid `c42fee2c` (2026-08-12) — the same two
upstream commits as `+017` and `+018`; neither upstream was synced, so both pins stand still and
only the counter moves. One fork feature, on the channel page. (`+019` was the same feature on the
Videos tab alone; it was superseded on the phone before publishing and never released.)

### Channel page

- **A refresh bar on the Videos, Shorts and Live tabs.** A channel's lists are fetched once, when
  the page opens, and nothing refetched them until a sort change — a channel left open never showed
  what it had posted since. The channel page now carries the same floating bar the Subscriptions
  and Trending pages have (`FtRefreshWidget`, fixed under the top bar's filter pills): a
  "<tab> feed last updated: …" stamp on the left, the refresh button on the right, and the
  **F5 / `r`** shortcut the button's tooltip advertises. It follows the current tab across
  Videos, Shorts and Live — one button, one shortcut, refreshing whichever of the three is open —
  and is absent from the other tabs (playlists, posts, about, …), whose lists do not grow the
  same way. Disabled while the list is loading; the refreshed list is written into the
  subscription feed cache exactly as the initial load is, so the Subscriptions page benefits too.
- **Refreshing is what a sort change does, minus the sort change** — the list and its continuation
  are cleared and the tab's own loader runs again, on either backend. Two things needed more:
  - With the **local API**, youtubei.js hands back the page it already holds when the tab asked for
    is the one the channel *landed* on (a channel without a home tab lands on its videos), so a
    plain re-call refreshed such a channel to the same stale list. The refresh drops the cached
    channel instance so the channel itself is refetched — one extra request on channels with a
    home tab, in exchange for a refresh that refreshes on every channel.
  - The **Shorts** tab's dates come from the channel's shorts feed, which `helpers/shortsPublished.js`
    caches for the session; a short posted since the feed was read is not in that copy and would
    have come back undated. A new `forgetShortsPublishedDates()` evicts the channel's entry before
    the loader runs, so the feed is re-read and the new short gets its date.
- Each of the three lists records its own fetch time in both the local and the Invidious path;
  all three reset on navigation to another channel.

### Notes

- Files: `src/renderer/views/Channel/Channel.vue`, `src/renderer/helpers/shortsPublished.js`.
- All three artifacts are rebuilt at `+020` so the deb, the Windows zip and the APK stay in
  lockstep; the desktop builds carry the identical change.

---

## 白い熊 自由動画 `0.25.3+2026-09-05.12-32.g0f20fef8+2026-08-12.20-35.gc42fee2c+018` — 2026-09-10

Built on FreeTube `0f20fef8` (2026-09-05) + FreeTubeAndroid `c42fee2c` (2026-08-12) — the same two
upstream commits as `+017`; neither upstream was synced, so both pins stand still and only the
counter moves. A **single-line fix release**: the station support that arrived with `+017` turned
out to crash the watch page, and this is the guard that stops it.

### Fixes

- **The watch page no longer dies with `Cannot read properties of null (reading 'text')`.**
  Upstream's stations work (#9620, `0f20fef83`) added a fallback that recovers a lockup's author
  from its avatar stack when the usual metadata row yields nothing —
  `metadata_rows[0].metadata_parts?.[0].avatar_stack.text?.text` — but `avatar_stack` is
  `Parser.parseItem(part.avatarStack, AvatarStackView)`, which youtubei.js sets to **`null`** for
  every lockup that is not a station. The last hop therefore threw a `TypeError` on ordinary
  videos, and the guard is simply the optional chaining the rest of that function already uses.
  Stations keep their author; everything else falls back to an undefined one, exactly as before
  the merge.
- **What actually triggered it, since the fallback was supposed to be station-only.** The author is
  `null` far more often than that comment assumes: `VIEWS_OR_WATCHING_REGEX`
  (`/views?|watching|waiting/i`) is **unanchored**, so it matches inside a channel *name* and any
  such name is mistaken for a view-count line. The crash reproduces on any recommendation from a
  channel called `…Review`, `Interview…`, or — the one that caught it here — the sumo channel
  `ラグ相撲ch【sumo watching】`. That misclassification is upstream's and is left alone: it now
  costs nothing worse than a blank author, and anchoring the regex on a leading digit would
  misread YouTube's real `No views` string as a channel name.
- **Scope.** `parseLockupView` also backs search results and playlist listings, so a single bad
  tile took those down too, not just the watch page — and identically on Android, since it is the
  same JS. On a profile with `backendFallback` **off** (as ours is) the raw `TypeError` is what the
  watch page renders instead of the video; with it on, the local API silently falls back to
  Invidious and the failure only shows up as a slower, degraded load.

### Notes

- Upstream has not fixed this: as of this build their `development` carries one newer commit on
  `helpers/api/local.js` (`e2dfc55f4`, an unrelated null-id guard) and the null dereference is
  still there.
- Nothing else changed — no upstream sync, no fork work. All three artifacts are rebuilt at `+018`
  so the deb, the Windows zip and the APK stay in lockstep.

---

## 白い熊 自由動画 `0.25.3+2026-09-05.12-32.g0f20fef8+2026-08-12.20-35.gc42fee2c+017` — 2026-09-05

Built on FreeTube `0f20fef8` (2026-09-05) + FreeTubeAndroid `c42fee2c` (2026-08-12). An
**upstream-sync release**: sixteen new FreeTube commits, no fork work of our own. The merge was
textually clean end to end — no conflict, and nothing in our layer needed adapting — so what
follows is upstream's news, plus what it cost us to verify. `FORK_VERSION` stays `0.25.3` (their
`package.json` is unchanged and no new release tag landed in the range), so the counter simply
runs on to `+017`.

### From upstream FreeTube

- **Stations are recognised and rendered** (#9620). YouTube's auto-generated station lockups used
  to fall through the parser and vanish; `parseLockupView` now accepts `content_type: 'STATION'`,
  finds the badge under `primary_thumbnail.overlays` when it is not at the top level, and recovers
  the author from the avatar-stack text when the usual metadata row is empty. A station tile shows a
  broadcast-tower glyph and the word "Station" where a duration would be, drops the upload time and
  the view count in favour of a watching count, and is admitted to the watch page's Up Next feed.
  They appear on channel home pages, in search results and in recommendations.
- **Buttons that were unlabelled now say what they do** (#9699). Labels for the channel-details,
  profile-manager, input and input-tags buttons, an `aria-label` and tooltip on the search toggle,
  and a label on the search field's action button. `FtIconButton`'s `title` prop is now
  **`required`** rather than defaulting to an empty string — a small API tightening with teeth,
  since a call site that forgot one now warns at runtime.
- **Dependencies.** `vue` 3.5.41 → 3.5.42, `vue-router` 5.2.0 → 5.3.0, `vue-i18n` 11.4.9 → 11.4.10,
  `swiper` 14.1.0 → 14.2.0, `js-yaml` 5.4.0 → 5.4.1, `terser` 5.50.0 → 5.51.2, `lefthook` 2.1.10 →
  2.1.12, and the webpack group — `webpack` 5.109.2 → 5.110.2, `webpack-cli` 7.2.2 → 7.2.3,
  `css-loader` 7.1.4 → 7.1.5, `sass-loader` 17.0.0 → 17.0.1. Both bundles rebuild on the new
  webpack, the android layer's `externals` mapping and `IS_ANDROID` pruning included.
- **Translations.** Weblate: Azerbaijani (twice) and Romanian.

### What it cost our layer

- **Nothing was conflicted, and nothing was adapted.** The stations work lands in three files we
  patch heavily — `FtListVideo.vue` (original titles via oEmbed, the gold star badge),
  `helpers/api/local.js` (the Similar tab's `getLocalVideoRecommendations`) and `Watch.js` — and the
  labels work in two more, `TopNav.vue` (our version string and the Android collapsed search) and
  `FtProfileSelector.vue` (our row padding). Every one merged clean, and both `pnpm run pack` and
  `pnpm run pack:android` compile with only the pre-existing asset-size warnings.
- **The `required` title prop was checked rather than assumed.** All six of our own and patched
  components that mount an `FtIconButton` — `SkuiGridControls.vue`, `WatchVideoInfo.vue` (star,
  playlist, quick bookmark, watch progress, study export, external player, formats, download),
  `FtListVideo.vue`, `FtProfileSelector.vue` and `TopNav.vue` — already pass a `:title`;
  `SkuiSyncButton.vue` is a plain `<button>` and never touched the component. No warnings, no edits.
- **`tower-broadcast` was already in the icon set**, registered in `main.js` for the Subscriptions
  view, so the new station badge draws rather than leaving a gap — worth confirming, since the
  upstream commit adds the glyph without adding the icon.

### Downloads

- `shiroikuma-jiyudoga_0.25.3+2026-09-05.12-32.g0f20fef8+2026-08-12.20-35.gc42fee2c+017_arm64-v8a.apk` — Android (arm64-v8a, side-by-side install)
- `shiroikuma-jiyudoga_0.25.3+2026-09-05.12-32.g0f20fef8+2026-08-12.20-35.gc42fee2c+017_amd64.deb` — GNU/Linux amd64 (Tuxedo OS / Ubuntu / Debian)
- `shiroikuma-jiyudoga_0.25.3+2026-09-05.12-32.g0f20fef8+2026-08-12.20-35.gc42fee2c+017_win-x64.zip` — Windows x64 (extract, run `shiroikuma-jiyudoga.exe`)

---

## 白い熊 自由動画 `0.25.3+2026-09-02.10-51.g0997260b+2026-08-12.20-35.gc42fee2c+016` — 2026-09-04

Built on FreeTube `0997260b` (2026-09-02) + FreeTubeAndroid `c42fee2c` (2026-08-12) — neither
upstream moved since `+015`, so both pins stand and `FORK_VERSION` stays `0.25.3`. **Android-side
work only**: nothing under the desktop half changed, but all three artifacts are published as
usual, because one build produces the set and a release here has never carried a subset.

### The automation door can now restore a wiped phone

- **The gate opens by default, and the token became optional.** `automation_enabled` now defaults
  ON and a new `automation_require_token` defaults OFF, both behind one `AutomationAuth.refuse()`.
  The old 48-character secret was pasted by hand from this app's settings into the caller's — and
  a pasted secret cannot survive a wipe, which is precisely the case 応用管理 exists to recover
  from. A gate that only works once the phone is already set up is no gate for setting the phone
  up. **A token sent to an app that does not require one is ignored, never refused**, because
  tokens outlive the settings they were pasted for.
- **A data door, guarded by who is calling rather than by a shared secret.** A `ContentProvider`
  at `shiroikuma.jiyudoga.automation` answering `describe` / `export` / `import` / `cancel`. A
  broadcast cannot tell you who sent it — that is what the secret was compensating for — so the
  provider takes the caller's identity from the framework and checks three things: an **exact**
  package name (never a `shiroikuma.*` prefix: any sideloaded app can call itself `shiroikuma.evil`,
  and since the caller supplies the descriptor we write into, a prefix check would be strictly
  weaker than the token it replaced), the uid the kernel reports, and a **pinned signing
  certificate**. `import` exists only here — the older broadcast receiver is exported with no
  permission, so an import there would let any app on the phone wipe this one's history and
  profiles.
- **The payload travels as a file descriptor the caller opens**, never a path. 応用管理 renames its
  backup into place on commit and encrypts and checksums per file it knows about, so a file dropped
  into that directory would be renamed out from under it, would sit in plaintext inside an
  encrypted backup, and would be unverified rather than verified-and-failing.
- **Progress and cancellation reach the new door too**, with the job id as the correlation id in
  both `job_id` and `reply_id`, a 500 ms throttle and a 25-second heartbeat — an app silent for two
  minutes is presumed dead and its slot failed. A cancel unwinds the same write loop the broadcast
  door already used.

### Two faults found in review, both live

- **A retry with a stale job id would have killed the app mid-backup.** Once the provider calls
  `startForegroundService`, the platform requires a matching `startForeground` whatever happens
  next — so giving up early when the job id names nothing, which is the obvious shape and was the
  shape shipped by the reference implementation, terminates the very app being backed up. Going
  foreground is now the first thing the service does, before any early return, with every extra
  read defensively; a stale id stops silently, since a reply would carry the id of a run already
  over.
- **The gate could fail open.** All four preference writes used `apply()`, which is asynchronous.
  That was survivable while the gate defaulted to CLOSED — a lost write left automation off, the
  safe direction. With v2 defaulting it OPEN, a lost write of `false` falls back to ON: the switch
  reads off and the door stands open. All four now `commit()`.

### Also

- `<queries>` names **both** callers. Without the entry a reply's `setPackage` fails **silently**
  on Android 11+ — the export runs, writes correctly, and is never heard of.
- Capability discovery through three integer `<meta-data>` values, readable without waking the app,
  because 白い熊 freezes apps aggressively and a frozen app cannot be asked anything.

---

## 白い熊 自由動画 `0.25.3+2026-09-02.10-51.g0997260b+2026-08-12.20-35.gc42fee2c+015` — 2026-09-04

Built on FreeTube `0997260b` (2026-09-02) + FreeTubeAndroid `c42fee2c` (2026-08-12) — **neither
upstream moved since `+006`**, so both pins stand and `FORK_VERSION` stays `0.25.3`. Entirely the
fork's own work: one playback fault that made certain videos unwatchable on the phone, and the
tooling that finally made it diagnosable.

### Playback survives a hardware decoder that gives up

- **A VP9 keyframe too big for the decoder no longer ends the video.** Some Android hardware
  decoders size their MediaCodec input buffers linearly from the stream's resolution — the Kirin
  VP9 decoder allocates `width * height * 3 / 8`, exactly 777600 bytes for 1080p — and reject
  outright any compressed frame that will not fit:

  ```
  [ERROR:media_codec_bridge_impl.cc(723)] Input buffer size 810850
  exceeds MediaCodec input buffer capacity: 777600
  ```

  One heavy keyframe overruns that by a few percent and the video is stuck there for good:
  Chromium cannot split a compressed frame across input buffers, so it fails the decode, tears the
  codec down, rebuilds it from the keyframe *before* the offending one, and walks straight back
  into it.

- **Detected two ways, because the fault hides.** It ZEROES the playback clock rather than
  rewinding it a second or two, and reaches shaka about a second later as
  `MEDIA_SOURCE_OPERATION_FAILED` (3014) on the media request, carrying the failing itag in its
  data. That error is the trigger; a backwards jump while the player is still loaded is the
  fallback, `hasLoaded` being the honest discriminator since a genuine reload clears it first. The
  frozen-clock case is **polled** rather than hung off `timeupdate` — an element fires that only
  while its clock is moving, and a wedged decoder is precisely when it is not.

- **Recovery is a rebuild, not a switch.** shaka settles on a single video codec family while
  filtering the manifest, so `getVariantTracks()` never offers a second codec to switch to,
  whatever the variant count says — 528, on the video that prompted this, and not one of them
  h264. The codec is only choosable at load time, so the dead one is noted in `sessionStorage` and
  the player is rebuilt with `preferredVideo` steering the fresh manifest onto h264. About a second
  and a half, once per video (a rebuild that fails again reports rather than loops), and playback
  resumes by itself rather than honouring the Autoplay Videos setting — it was running when the
  decoder died.

### Fixes

- **A reload no longer throws away your place.** `getWatchedProgress` reads the position through
  `hasLoaded` and returns 0 the moment that goes false — which is the state the player is always in
  when a reload is requested, since falling over is what provokes it. The timestamp was therefore
  dropped, and `startTimeSeconds` fell back to the stored watch progress, resuming the video
  potentially minutes from where it had actually been playing. The Watch view now remembers the
  last position reported while the player was healthy and reloads from that.

### The console log can leave the phone

- **Save all** and **Share all**, in the Console Log window. The WebView console never reaches
  logcat and remote debugging is off, so the in-app viewer is the only way to read a failure after
  the fact — and copying through the clipboard silently loses everything past its size limit.
  **Save all** writes the full buffer to `jiyudoga-console-log_<yyyy-MM-dd_HH-mm-ss>.txt`;
  **Share all** hands it to the system share sheet as a real file attachment, through a
  non-exported `FileProvider` scoped to a single cache directory. Both re-read from the source
  buffer rather than the capped set kept on screen, so what has already scrolled off the top is
  still in the file. Android only for Share — desktop has no share sheet — and desktop's Save goes
  through the ordinary file picker.

---

## 白い熊 自由動画 `0.25.3+2026-09-02.10-51.g0997260b+2026-08-12.20-35.gc42fee2c+006` — 2026-09-03

Built on FreeTube `0997260b` (2026-09-02) + FreeTubeAndroid `c42fee2c` (2026-08-12). A FreeTube
sync of three commits, **all of them Weblate translations** — no code changed on either side. For
anyone running the app in English or Japanese nothing behaves differently from `+004`; the build
exists so the FreeTube base pin names the commit the fork actually sits on. FreeTubeAndroid did not
move, and neither upstream released, so `FORK_VERSION` stays `0.25.3`.

### From upstream FreeTube

- **Norwegian Nynorsk** gains 74 strings — by far the largest of the three, and structural rather
  than incremental. Whole sections that had been falling back to English are now translated: the
  search filters (duration bands, and the entire Features block — HD, subtitles, Creative Commons,
  3D, live, 4K, 360, HDR, VR180, location), the complete Playlists vocabulary (creating, copying,
  renaming, reordering, the add/remove-from-favourites pair, the de-duplicate and
  remove-watched confirmations with their plural forms, total-duration), every playlist sort order,
  the single-playlist view's toasts, the Posts tab's empty and load-more strings, the feed
  last-updated line, and the search character-limit warning.
- **Norwegian Bokmål** gains 24 strings from the 0.25.3 cycle: the settings import/export
  vocabulary (the settings-file picker, the "unknown setting key" and "non-transferable setting
  key" diagnostics, and the tooltip warning that OS-specific and experimental settings do not
  travel), the screenshot-to-clipboard mode with its success and failure toasts, `Full Window
  (Always On)` together with the tooltip explaining which default view modes persist across
  videos, `Disable Channel Links`, the Posts tab's RSS explanation, the pluralised
  `Replies Remaining` counter, `Loading replies`, the channel `View All` link, the two
  playlist-panel strings, the `Video.Private` explanation, and a rewritten Invidious-instance
  tooltip — now saying a changed instance applies to the current window only unless you make it
  the default.
- **Polish** gains 4 strings: the Posts tab's RSS explanation and the two playlist-panel strings
  (`Collapse Playlist` / `Expand Playlist`).

### Fork adaptations

- **Our branding survived both conflicts.** The rebrand of the locale *values* from `FreeTube` to
  `白い熊 自由動画` collided twice. In `nb-NO.yaml` upstream rewrote the Invidious-instance tooltip
  we had rebranded — resolved by taking their new second sentence and re-applying the
  substitution. In `pl.yaml` upstream appended `Collapse Playlist` / `Expand Playlist` directly
  under the `Video.Private` line we rebrand, exactly as it did to Traditional Chinese in `+004` —
  resolved by keeping our line and their two new keys.
- **One newly arrived string was rebranded to match.** `nb-NO.yaml`'s `Video.Private` came in with
  this sync still reading `FreeTube`, which would have left it the only un-rebranded locale value
  across the three files. It now reads 白い熊 自由動画 like every other value; the English keys are
  untouched, as they must be.

### Version identity

- **`FORK_VERSION` stays `0.25.3`** — FreeTube's `package.json` still reads 0.25.3 and
  FreeTubeAndroid's newest tag is still `0.25.1.1`, so the counter runs on. Android `versionCode`
  `25030006`.
- **The FreeTube pin moves** `a7ee9f93` (2026-09-01 04:52 UTC) → `0997260b` (2026-09-02 10:51 UTC).
  **The FreeTubeAndroid pin does not**: their `development` tip is still `c42fee2c`, already our
  merge-base and still outside `master`'s history, so the shared-history guard leaves it emitted.
- **The counter skips `005`.** That build was made from this same merge and was complete, but its
  `.deb` and Windows `.zip` were removed from the staging directory before the release was cut, so
  the set could no longer be published at one aligned version. `006` is the same tree rebuilt whole.

### Downloads

- `shiroikuma-jiyudoga_0.25.3+2026-09-02.10-51.g0997260b+2026-08-12.20-35.gc42fee2c+006_arm64-v8a.apk` — Android (arm64-v8a, side-by-side install)
- `shiroikuma-jiyudoga_0.25.3+2026-09-02.10-51.g0997260b+2026-08-12.20-35.gc42fee2c+006_amd64.deb` — GNU/Linux amd64 (Tuxedo OS / Ubuntu / Debian)
- `shiroikuma-jiyudoga_0.25.3+2026-09-02.10-51.g0997260b+2026-08-12.20-35.gc42fee2c+006_win-x64.zip` — Windows x64 (extract, run `shiroikuma-jiyudoga.exe`)

---

## 白い熊 自由動画 `0.25.3+2026-09-01.04-52.ga7ee9f93+2026-08-12.20-35.gc42fee2c+004` — 2026-09-01

Built on FreeTube `a7ee9f93` (2026-09-01) + FreeTubeAndroid `c42fee2c` (2026-08-12). A small
FreeTube sync: two UI fixes and one translation. FreeTubeAndroid did not move, and neither
upstream released, so `FORK_VERSION` stays `0.25.3`.

### From upstream FreeTube

- **The playlist index column stops clipping at three digits.** It was a hard 30 px everywhere, so
  position `100.` onwards collided with the thumbnail beside it. The watch-page panel is now
  `fit-content(50px)`, the playlist view `40px`, and the number itself keeps a 30 px floor — long
  playlists number cleanly and short ones lose no space. (#9720)
- **Long entries in a tag input truncate instead of overflowing their chip.** The plain-text branch
  of the chip template never got the `name` class its styling targets, so a wordy entry ran past
  the chip's edge. Visible in the “hide videos with these words in the title” list and in the
  external-player argument list. (#9715)
- **Traditional Chinese** gains the Posts tab's RSS explanation and the two playlist-panel strings
  from the 0.25.3 cycle.

### Fork adaptations

- **Our branding survived the zh-TW conflict.** Upstream appended `Collapse Playlist` /
  `Expand Playlist` directly under `Video.Private`, which the fork rebrands — one conflict,
  resolved by taking upstream's new keys with the `FreeTube` → `白い熊 自由動画` substitution kept.
  The file's twenty-five rebranded strings are unchanged.
- **The full-width playlist patch merged clear of upstream's grid change.** Our two
  `inline-size: 85%` removals in `Playlist.scss` sit about thirty lines above the
  `grid-template-columns` line upstream edited, so both survive with no hand-resolution — the
  playlist card still spans the full width *and* numbers its items with the new column.

### Version identity

- **`FORK_VERSION` stays `0.25.3`** — FreeTube's `package.json` is still 0.25.3 and
  FreeTubeAndroid's newest tag is still `0.25.1.1`, so the counter runs on to `004`. Android
  `versionCode` `25030004`.
- **The FreeTube pin moves** `3363ea72` (2026-08-31 17:00 UTC) → `a7ee9f93` (2026-09-01 04:52 UTC).
  **The FreeTubeAndroid pin does not**: their `development` tip is still `c42fee2c`, already our
  merge-base and still outside `master`'s history, so the shared-history guard leaves it emitted.

### Downloads

- `shiroikuma-jiyudoga_0.25.3+2026-09-01.04-52.ga7ee9f93+2026-08-12.20-35.gc42fee2c+004_arm64-v8a.apk` — Android (arm64-v8a, side-by-side install)
- `shiroikuma-jiyudoga_0.25.3+2026-09-01.04-52.ga7ee9f93+2026-08-12.20-35.gc42fee2c+004_amd64.deb` — GNU/Linux amd64 (Tuxedo OS / Ubuntu / Debian)
- `shiroikuma-jiyudoga_0.25.3+2026-09-01.04-52.ga7ee9f93+2026-08-12.20-35.gc42fee2c+004_win-x64.zip` — Windows x64 (extract, run `shiroikuma-jiyudoga.exe`)

---

## 白い熊 自由動画 `0.25.3+2026-08-31.17-00.g3363ea72+2026-08-12.20-35.gc42fee2c+003` — 2026-08-31

Built on FreeTube `3363ea72` (2026-08-31) + FreeTubeAndroid `c42fee2c` (2026-08-12). A FreeTube
sync of three commits, **all of them Weblate translations** — no code changed on either side. The
build exists so the FreeTube base pin names the commit the fork actually sits on; for anyone
running the app in English or Japanese nothing behaves differently from `+002` — only the version
string itself is new.
FreeTubeAndroid did not move, and neither upstream released, so `FORK_VERSION` stays `0.25.3`.

### From upstream FreeTube

- **Czech** gains the two playlist-panel strings from the 0.25.3 cycle (`Collapse Playlist` /
  `Expand Playlist`) and the Posts tab's RSS explanation.
- **Slovak** gains the same three, plus the pluralised `Replies Remaining` counter, a reworded
  `Show More Replies`, and the Invidious-instance tooltip's new second sentence — the one saying a
  changed instance applies to the current window only unless you make it the default.
- **Vietnamese** retitles the thumbnail-preference setting from the bare English `Thumbnail` to a
  proper Vietnamese label.

### Fork adaptations

- **Our branding survived all three conflicting hunks.** Upstream edited lines adjacent to the
  `FreeTube` → `白い熊 自由動画` rebrand in `cs.yaml` and `sk.yaml`, so the merge conflicted in
  three places: the Czech and Slovak `Video.Private` notice (upstream appended the two playlist
  keys under it) and the Slovak general-settings tooltip block. Each was resolved by taking
  upstream's newer text and re-applying the rebrand on top, so the fork picks up their *reworded*
  strings rather than freezing older copies — the same rule the `+002` sync followed.

### Version identity

- **`FORK_VERSION` stays `0.25.3`** — FreeTube's `package.json` is still 0.25.3 and
  FreeTubeAndroid's newest tag is still `0.25.1.1`, so the counter runs on to `003` rather than
  resetting. Android `versionCode` `25030003`.
- **The FreeTube pin moves** `37d7b682` (2026-08-29 15:51 UTC) → `3363ea72` (2026-08-31 17:00 UTC).
  **The FreeTubeAndroid pin does not**: their `development` tip is still `c42fee2c`, already our
  merge-base, and still outside `master`'s history, so the shared-history guard leaves it emitted.

### Downloads

- `shiroikuma-jiyudoga_0.25.3+2026-08-31.17-00.g3363ea72+2026-08-12.20-35.gc42fee2c+003_arm64-v8a.apk` — Android (arm64-v8a, side-by-side install)
- `shiroikuma-jiyudoga_0.25.3+2026-08-31.17-00.g3363ea72+2026-08-12.20-35.gc42fee2c+003_amd64.deb` — GNU/Linux amd64 (Tuxedo OS / Ubuntu / Debian)
- `shiroikuma-jiyudoga_0.25.3+2026-08-31.17-00.g3363ea72+2026-08-12.20-35.gc42fee2c+003_win-x64.zip` — Windows x64 (extract, run `shiroikuma-jiyudoga.exe`)

---

## 白い熊 自由動画 `0.25.3+2026-08-29.15-51.g37d7b682+2026-08-12.20-35.gc42fee2c+002` — 2026-08-29

Built on FreeTube `37d7b682` (2026-08-29) + FreeTubeAndroid `c42fee2c` (2026-08-12). A FreeTube
sync: thirty-six commits, of which six carry real behaviour, eleven are dependency and CI bumps and
nineteen are Weblate translations. This is the first build with actual 0.25.3-cycle code in it —
`+001` was the bare version bump. FreeTubeAndroid did not move (we already sit on their development
tip), so their pin stands where `+038` left it, and neither upstream released, so `FORK_VERSION`
stays `0.25.3`.

### From upstream FreeTube

- **The playlist panel on the watch page collapses now.** A header toggle folds the queue away when
  you want the description and the recommendations instead of forty thumbnails, and the panel's
  single-column breakpoint widened from 768 px to 1050 px, so it stops being a tall sidebar much
  earlier.
- **Removing a video from a playlist no longer leaves it tied to that playlist in your history.**
  The association used to survive the removal, so the history entry kept offering to resume a
  playlist the video was no longer in. Deleting a whole playlist clears it for every video at once.
- **Navigating back to a video that has since left the playlist behaves.** Router history could
  still carry the old `playlistId`; the watch page now checks the playlist actually contains the
  video and drops the playlist context instead of showing a phantom queue.
- **The Posts tab explains itself under RSS instead of vanishing.** YouTube publishes no RSS feed
  for community posts, so the tab used to disappear silently when RSS feeds were enabled — it now
  stays put and says why it is empty, naming the two settings that control it.
- **The per-channel video limit caps at 15 while RSS is enabled**, matching what RSS can actually
  return rather than letting the slider promise more.
- **The playlist grab bar shows itself disabled while items are being deleted**, and hides entirely
  below two items, the way the sort dropdown already did.
- **Invidious playlists are no longer cut off at 200 videos** — the Invidious path now follows
  continuations the way the local API does.
- **Copying a YouTube URL from a playlist item produces a valid link.** The playlist parameter was
  appended with `&` where the URL had no query string yet; it is `?` now.
- **Dependency and toolchain bumps**: `vue-i18n` 11.4.9, `dompurify` 3.4.14, `marked` 18.0.11,
  `js-yaml` 5.4.0, `sass` 1.103.1, `eslint` 10.9.1, plus stylelint-a11y, eslint-plugin-jsonc and
  the CodeQL action group.
- **Translations** refreshed in eleven languages — Breton, German, Estonian, French, Hungarian,
  Italian, **Japanese**, Brazilian Portuguese, Turkish, and both Chinese scripts.

### Fork adaptations

- **The two new history handlers now stamp `syncUpdatedAt`.** Upstream's
  `unsetLastViewedPlaylistForVideos` / `unsetLastViewedPlaylists` write history rows without going
  through `updateWatchProgress`, so they arrived unstamped — and in this fork every mutation
  restamps, or a locally edited record looks *older* than the peer's stale copy and loses the next
  device-sync comparison it should win.
- **`DBActions.HISTORY.FIND_FOR_SYNC` moved 22 → 24.** Upstream claimed 22 and 23 for its new unset
  actions. The constant is referenced by name everywhere, and the codes are transient IPC values, so
  nothing else changed.
- **Our branding survived upstream's image and translation passes.** Upstream re-compressed 47
  `_icons/` files; ours are the black-and-yellow 白い熊 自由動画 set and were kept. In the eleven
  translated locales the newer upstream text was taken and the `FreeTube` → `白い熊 自由動画`
  rebrand re-applied on top, so the fork picks up their *reworded* strings — the Invidious-instance
  note, the French RSS wording — rather than freezing older copies of them.
- **The Similar and Starred subscription tabs came through upstream's tab-bar rework**, which
  dropped the RSS term from the visible-tab computation and moved `SubscriptionsPosts.vue` into its
  own directory.

### Version identity

- **`FORK_VERSION` stays `0.25.3`** — neither upstream's version moved (FreeTube's `package.json`
  is still 0.25.3, FreeTubeAndroid's newest tag is still `0.25.1.1`), so the counter runs on to
  `002` rather than resetting. Android `versionCode` `25030002`.
- **The FreeTube pin moves** `e6f16c45` (2026-08-26 10:19 UTC) → `37d7b682` (2026-08-29 15:51 UTC).
  **The FreeTubeAndroid pin does not**: their `development` tip is still `c42fee2c`, already our
  merge-base, and it remains outside `master`'s history, so the pin is emitted rather than
  suppressed by the shared-history guard.

### Downloads

- `shiroikuma-jiyudoga_0.25.3+2026-08-29.15-51.g37d7b682+2026-08-12.20-35.gc42fee2c+002_arm64-v8a.apk` — Android (arm64-v8a, side-by-side install)
- `shiroikuma-jiyudoga_0.25.3+2026-08-29.15-51.g37d7b682+2026-08-12.20-35.gc42fee2c+002_amd64.deb` — GNU/Linux amd64 (Tuxedo OS / Ubuntu / Debian)
- `shiroikuma-jiyudoga_0.25.3+2026-08-29.15-51.g37d7b682+2026-08-12.20-35.gc42fee2c+002_win-x64.zip` — Windows x64 (extract, run `shiroikuma-jiyudoga.exe`)

---

## 白い熊 自由動画 `0.25.3+2026-08-26.10-19.ge6f16c45+2026-08-12.20-35.gc42fee2c+001` — 2026-08-26

Built on FreeTube `e6f16c45` (2026-08-26) + FreeTubeAndroid `c42fee2c` (2026-08-12). A
version-only sync: FreeTube's `development` opened the 0.25.3 cycle with a single commit that
rewrites one line of `package.json` and touches nothing else, so **this build is functionally
identical to `+041`**. It is published because `FORK_VERSION` tracks the higher of our two
upstreams' versions, and that number moved.

### Version identity

- **`FORK_VERSION` 0.25.2 → 0.25.3**, following upstream commit `e6f16c45c` ("Bump package version
  from 0.25.2 to 0.25.3"). No 0.25.3 build exists on FreeTube's side yet — their newest release is
  still `v0.25.2-beta` (2026-08-11); this is the routine post-release bump that opens the next
  development cycle.
- **The build counter resets to `001`**, as it does on every `FORK_VERSION` change. The Android
  `versionCode` still rises across that reset — `25020042` → `25030001` — because the formula gives
  the respin component a digit of its own.
- **FreeTubeAndroid did not move.** Their `development` tip is still `c42fee2c`, which is already
  our merge-base, so their pin stands where `+038` left it. Their `0.25.1.1` respin tag now sits two
  FreeTube patch levels behind, so the respin component stays dropped from `FORK_VERSION` — and
  `25030001` > `25011021`, so this remains a rise rather than the phantom downgrade the respin
  component exists to prevent.

### Downloads

- `shiroikuma-jiyudoga_0.25.3+2026-08-26.10-19.ge6f16c45+2026-08-12.20-35.gc42fee2c+001_arm64-v8a.apk` — Android (arm64-v8a, side-by-side install)
- `shiroikuma-jiyudoga_0.25.3+2026-08-26.10-19.ge6f16c45+2026-08-12.20-35.gc42fee2c+001_amd64.deb` — GNU/Linux amd64 (Tuxedo OS / Ubuntu / Debian)
- `shiroikuma-jiyudoga_0.25.3+2026-08-26.10-19.ge6f16c45+2026-08-12.20-35.gc42fee2c+001_win-x64.zip` — Windows x64 (extract, run `shiroikuma-jiyudoga.exe`)

---

## 白い熊 自由動画 `0.25.2+2026-08-26.07-51.ge7b555a9+2026-08-12.20-35.gc42fee2c+041` — 2026-08-26

Built on FreeTube `e7b555a9` (2026-08-26) + FreeTubeAndroid `c42fee2c` (2026-08-12). A FreeTube
sync: seventeen commits, of which the substance is threaded comment replies on a new YouTube.js
major. FreeTubeAndroid did not move — we already sit on their development tip — so their pin
stands where `+038` left it, and neither upstream released, so `FORK_VERSION` stays `0.25.2`.

### From upstream FreeTube

- **Comment replies are properly threaded now.** Replies nest recursively instead of flattening
  into one list, so a conversation under a comment reads as a conversation. The comment section was
  rebuilt around a new per-comment component, and reply counts, the "liked by the creator" heart
  and the member badges were all reworked with it.
- **YouTube.js 17.2.0 → 18.0.0.** The library FreeTube extracts YouTube with; the threaded-reply
  work needed it. This is the change most worth an eye during normal use, since our **Similar** tab
  and the **study export** both read YouTube through the same library.
- **The Invidious instance setting explains itself.** Its tooltip now says that changing the
  instance applies only to the current window unless you set it as the default — which is what it
  always did, silently.
- **Translation updates** for Japanese, German, Portuguese (Brazil), French, Czech, Estonian,
  Polish, Italian, Hungarian and Turkish.

### Fixes

- **Japanese comment and like counts pluralise again.** Upstream's Japanese translation had a
  fullwidth `｜` where the plural syntax needs an ASCII `|`, so "1 コメント｜{count} コメント" was
  being shown literally rather than resolved. Fixed upstream this round and taken with the sync.
- **The SABR redirect fix landed upstream.** FreeTube corrected the redirect writing its new URL to
  a dead property — the same bug this fork fixed in `+037` after the streaming refusals of
  2026-08-16, -20 and -22. Our version stays, since it also caps redirect loops and logs what
  googlevideo actually said when it refuses; nothing changes in behaviour here.

### Fork maintenance

- **Our YouTube.js patch is gone, because upstream adopted it.** The fork carried a patch teaching
  the comment parser to survive YouTube dropping the avatar entity from its responses; YouTube.js
  18.0.0 ships that code verbatim, so the patch was deleted rather than rewritten. The mediabunny
  patch that the study export's muxer depends on is unaffected.

### Downloads

- `shiroikuma-jiyudoga_0.25.2+2026-08-26.07-51.ge7b555a9+2026-08-12.20-35.gc42fee2c+041_arm64-v8a.apk` — Android (arm64-v8a, side-by-side install)
- `shiroikuma-jiyudoga_0.25.2+2026-08-26.07-51.ge7b555a9+2026-08-12.20-35.gc42fee2c+041_amd64.deb` — GNU/Linux amd64 (Tuxedo OS / Ubuntu / Debian)
- `shiroikuma-jiyudoga_0.25.2+2026-08-26.07-51.ge7b555a9+2026-08-12.20-35.gc42fee2c+041_win-x64.zip` — Windows x64 (extract, run `shiroikuma-jiyudoga.exe`)

---

## 白い熊 自由動画 `0.25.2+2026-08-21.16-53.g9591c177+2026-08-12.20-35.gc42fee2c+040` — 2026-08-22

Built on FreeTube `9591c177` (2026-08-21) + FreeTubeAndroid `c42fee2c` (2026-08-12). Neither
upstream moved this round, so both pins stand where `+038` left them — this release is packaging
work of our own.

### Packaging

- **A Windows x64 `.zip` joins the `.deb` and the APK — every release now carries all three, always
  at one version.** The same Electron app the deb ships, cross-built from GNU/Linux; nothing in the
  tree is a native module, so the only thing that changes is which Electron dist gets packaged. The
  versionName comes from the same `_scripts/fork-version.js` the deb and the APK use, so the three
  filenames, the exe's VERSIONINFO and the version in the app's top bar can never disagree.
- **`zip` is the only Windows target, deliberately.** There is no `electron-updater` in this fork —
  the in-app check just links to the releases page — and `freetube://` is claimed at runtime by
  `app.setAsDefaultProtocolClient`, not by an installer's registry keys, so an NSIS installer would
  buy nothing. It would also drag in Wine, because electron-builder builds the uninstaller by
  *running* the installer under it. The zip path needs none: the exe's icon and version resources
  are patched in pure JS.
- **The archive holds one top-level directory named after the artifact.** Extracting it can never
  scatter its 76 entries into whatever folder you happened to be in. electron-builder cannot do
  this for Windows — its `ArchiveTarget` hardcodes the opposite — so the build packs the unpacked
  tree itself, with electron-builder's own compression settings.
- **The exe wears our icon and our name.** `shiroikuma-jiyudoga.exe`, with a freshly generated
  `_icons/icon.ico` built from the fork's own black-and-yellow mark; upstream's `.ico` had been
  deleted from this branch by the FreeTubeAndroid merge, and restoring it would have put FreeTube's
  face on our build. The profile still lands in `%APPDATA%\shiroikuma-jiyudoga`.

### Known behaviour on Windows

- The build is **unsigned**, so Windows 11 shows a SmartScreen prompt on first run — "More info" →
  "Run anyway".
- **Study export** builds the subtitled `.mkv` exactly as it does on GNU/Linux, but the hand-off
  reports "Yosuga Missing": `shiroikuma-yosuga` is a GNU/Linux binary. The file is still written to
  the study folder.
- **Device sync** needs an `ssh` client and keys set up on the Windows PC before it can reach the
  phone.

### Downloads

- `shiroikuma-jiyudoga_0.25.2+2026-08-21.16-53.g9591c177+2026-08-12.20-35.gc42fee2c+040_arm64-v8a.apk` — Android (arm64-v8a, side-by-side install)
- `shiroikuma-jiyudoga_0.25.2+2026-08-21.16-53.g9591c177+2026-08-12.20-35.gc42fee2c+040_amd64.deb` — GNU/Linux amd64 (Tuxedo OS / Ubuntu / Debian)
- `shiroikuma-jiyudoga_0.25.2+2026-08-21.16-53.g9591c177+2026-08-12.20-35.gc42fee2c+040_win-x64.zip` — Windows x64 (extract, run `shiroikuma-jiyudoga.exe`)

---

## 白い熊 自由動画 `0.25.2+2026-08-21.16-53.g9591c177+2026-08-12.20-35.gc42fee2c+038` — 2026-08-22

Built on FreeTube `9591c177` (2026-08-21) + FreeTubeAndroid `c42fee2c` (2026-08-12). A FreeTube sync
— FreeTubeAndroid brought nothing this round, so only the first pin moves.

### Upstream

- **The player falls back when legacy is the default format but the video has none.** Live streams,
  post-live DVR and videos with an empty `legacyFormats` left the player sitting there instead of
  reverting to DASH or audio (FreeTube #9644). The fallback cycle at the end of `handlePlayerError`
  becomes a method of its own, `handleActiveFormatUnavailable`, and is now called after loading as
  well as on an error. Our own 401 handling sits above that cycle and returns before it, so the two
  do not interact — but the fix does strengthen what `+037`'s redirect cap falls back to.
- **The channel tab accent colour no longer sticks on hover** (FreeTube #9507): it is applied in
  `ChannelDetails.css` rather than on `Channel.vue`.
- **Electron 43.3.0 → 43.4.0**, plus js-yaml 5.3.0 and terser 5.50.0 on the build side, and a
  Romanian locale update.

### Fork

- Nothing of our own beyond the merge: the rebranded Romanian strings kept their names while the
  eight new keys from the Weblate update came in, and the lockfile was rebuilt on upstream's with
  our nedb git dependency, core-js, mediabunny and both patches intact.

---

## 白い熊 自由動画 `0.25.2+2026-08-21.11-03.g8388d0ce+2026-08-12.20-35.gc42fee2c+037` — 2026-08-22

Built on FreeTube `8388d0ce` (2026-08-21) + FreeTubeAndroid `c42fee2c` (2026-08-12). One fix, for a
refusal that had left certain videos permanently unplayable.

### Fixes

- **YouTube stops refusing the streaming session.** Some videos — always the same ones — died on
  their first segment with `[BAD_HTTP_STATUS: 401] YouTube refused this streaming session`, and
  rebuilding the session, which `+031` added for exactly this error, was refused too. Neither the
  proof-of-origin token nor an expired URL was at fault: the log's expiry line showed 5 h 59 m left,
  and a rejected token takes a different path entirely. The tell was the request counter the same
  release started printing — 241, 102 and 103 requests on sessions a second and a half old. The
  player was hammering googlevideo about a hundred times before being cut off. googlevideo answers a
  SABR request with a redirect when the media lives on another host, and `SabrSchemePlugin` assigned
  that redirect to `currentState.sabrUrl` — a property that does not exist, since the URL every
  request reads lives on `currentState.sabrStreamState`. The redirect was therefore dropped and each
  retry went back to the host that had just issued it, unbounded, because only the NextRequestPolicy
  retry is capped. A video whose media sits elsewhere is redirected every single time, which is why
  the same ones failed on 2026-08-16, -20 and -22 and had never once reached the history. Following
  the redirect for real is a one-word fix, and it comes with two guards: every redirect followed is
  logged — the host only, since the URL carries the session's signature — and five redirects for one
  request is a loop, past which the player reports it and throws recoverable, so shaka-player may
  still land the segment on its own retry and, failing that, the watch page's format cycle reaches
  the legacy URLs, which are plain googlevideo requests and owe SABR nothing. The bug is upstream
  FreeTube's, present since SABR arrived (#8047) and still live at `8388d0ce`.

---

## 白い熊 自由動画 `0.25.2+2026-08-21.11-03.g8388d0ce+2026-08-12.20-35.gc42fee2c+036` — 2026-08-21

Built on FreeTube `8388d0ce` (2026-08-21) + FreeTubeAndroid `c42fee2c` (2026-08-12). The first
release since `+031`, so it gathers everything built in between: comments load again, the desktop
stops writing its profile into the wrong directory, every popup gains the fork's accent frame, and
two upstream syncs land.

### Fixes

- **Comments load again.** Every comment fetch had been failing with `TypeError: Cannot read
  properties of undefined (reading 'endpoint')`, leaving the watch page stuck on an empty "Click to
  View Comments". YouTube dropped the `avatar` object from `commentEntityPayload` — the keys are now
  key, properties, author, toolbar, readMoreLogging and loggingDirectives — while youtubei.js 17.2.0
  still read `comment.avatar.endpoint` unguarded in `CommentView.applyMutations`. Because the throw
  landed while mutations were being applied, it took out the whole fetch rather than one comment's
  picture. Both pieces survive elsewhere in the payload: the channel link as `author.channelCommand`,
  the picture as `author.avatarThumbnailUrl`, whose size the response no longer states at all.
  youtubei.js 18.0.0 fixes precisely this, so the repair is that release's few lines backported as a
  pnpm patch — including its hardcoded 88×88 — rather than a workaround of our own. Bumping to 18
  instead would drag in its one breaking change, threaded comments, which upstream FreeTube has not
  adapted to; it still pins `^17.2.0`. The patch key carries the version, so it drops out by itself
  the day upstream moves off 17.2.0 rather than silently outliving its purpose.
- **The desktop no longer starts from an empty subscription list.** Electron appends the app name to
  the per-user config directory only when that name is ASCII, and ours is `白い熊 自由動画`. From
  Electron 43 — which upstream reached in `9b4a94a1f` — `app.getPath('userData')` therefore returned
  the config root *itself*: on 2026-08-19 a release build wrote all six nedb stores and the whole
  Chromium profile straight into `~/.config` and opened on an empty subscription list, while the real
  profile sat untouched one directory below. `app.getName()` was correct throughout; only the default
  path derivation dropped it. The path is now repaired in a module imported before anything else in
  the main process, which it has to be — the datastores read `app.getPath('userData')` at
  module-evaluation time, and `setPath` must land before the app is ready. The repair is a no-op
  unless the collapse has actually happened, and the path it restores is byte-identical to the one
  older Electron produced, so an existing profile is picked up with no migration and nothing to
  export or import.

### UI & theming

- **Every floating surface carries the fork's accent frame.** A thing that hovers over the page
  should always be outlined, never a borderless slab on black. One rule now frames the modals, the
  tile / watch / playlist ⋯ menus, the profile selector, the subscribe dropdown, the side-nav
  overflow, the settings jump menu, toasts, tooltips, input suggestions, the feed-filter and
  grid-controls panels, and the player's settings and overflow menus. The width and colour are fixed
  at 2 px of the primary colour rather than following the UI layer's configurable border,
  deliberately: that is the same modal language the Export / Import dialog and the download-progress
  box already hardcode, and letting half the popups track a slider while the other half did not was
  exactly the drift the rule exists to remove. Two things stay bare on purpose — the transient HUD
  overlays inside the player (the volume/seek indicator, stats-for-nerds), which are readouts rather
  than surfaces you act on, and the right-click context menu, which is a native Electron menu drawn
  outside the web contents where CSS cannot reach it at all.

### Upstream

- **Two FreeTube syncs, neither touching a line of fork code.** Between them upstream shipped a
  Flathub icon (`_icons/iconFlathub.svg`, their packaging asset), a French pass that swaps
  "liste de lecture" for "playlist" throughout `fr-FR.yaml` — 92 lines each way and not one new
  string — one new Romanian string (`Compact side navigation`), and three dependency bumps: `marked`
  `^18.0.9` → `^18.0.10` plus the dependabot eslint group (`eslint-plugin-jsdoc` `^64.1.0` →
  `^64.2.1`, `globals` `^17.9.0` → `^17.11.0`), the latter two being lint-only and never entering
  either bundle. `package.json` conflicted only where our `mediabunny` line sits directly after
  `marked`; `pnpm-lock.yaml` was regenerated from upstream's rather than hand-merged, and both
  patched dependencies and the git-hosted nedb fork resolve unchanged.
- **The FreeTube pin moves twice; the FreeTubeAndroid pin does not move at all.** `2f22917e` →
  `3dc52db4` → `8388d0ce` on their side, while MarmadileManteater's `development` has not advanced
  since `c42fee2c` on 2026-08-12 — we already sit on its tip, and a standing pin is exactly how that
  side reports "unchanged". Neither upstream released, so `FORK_VERSION` stays `0.25.2` and the
  counter runs on rather than resetting.

---

## 白い熊 自由動画 `0.25.2+2026-08-16.17-51.g2f22917e+2026-08-12.20-35.gc42fee2c+031` — 2026-08-17

Built on FreeTube `2f22917e` (2026-08-16) + FreeTubeAndroid `c42fee2c` (2026-08-12). An upstream
sync and nothing else: **no fork code changed**, and for anyone running the app in English or
Japanese this build behaves exactly like `+030`.

- **FreeTube's Romanian translation, and only that.** The entire payload upstream had for us is one
  Weblate commit — thirteen lines added and five removed in `static/locales/ro.yaml`, carrying
  Romanian to 94.5 % (933 of 987 strings). It fills in the playlist toast, the two new
  move-video-to-top/bottom commands, the URL-list export and the Catppuccin Latte theme names, and
  rewords the playlist and history sort labels into the fuller "Data la care a fost creat (Cel mai
  nou)" form. The merge into our layer was clean, as a locale file we never touch always will be.
- **The FreeTube pin moves; the FreeTubeAndroid pin does not.** `1e195258` → `2f22917e` on their
  side, while MarmadileManteater's `development` has not advanced since `c42fee2c` on 2026-08-12 —
  a standing pin is exactly how that side reports "unchanged". `FORK_VERSION` stays `0.25.2`, so
  the counter runs on rather than resetting, and both artifacts are rebuilt at the new version to
  keep the deb and the APK in lockstep even though the deb is functionally untouched.

---

## 白い熊 自由動画 `0.25.2+2026-08-15.10-22.g1e195258+2026-08-12.20-35.gc42fee2c+030` — 2026-08-16

Built on FreeTube `1e195258` (2026-08-15) + FreeTubeAndroid `c42fee2c` (2026-08-12) — neither
upstream has moved since `+029`.

### Playback

- **A refused streaming session rebuilds itself instead of ending the video.** YouTube sometimes
  answers 401 on the media host, and the renderer log that arrived in `+029` earned its keep within
  a day: it caught four of them, and every one was the *init* segment of the first SABR request, at
  mount time, on a session seconds old that had never served a byte. Nothing had expired, whatever
  the old message said — the session was refused outright. The first refusal on a video now takes
  the same path SABR's own reload signal already used: the watch page is fetched again, a fresh
  proof-of-origin token minted, the session rebuilt, and playback resumed where it stood, announced
  by a toast instead of a dead player. Once per video, since a video YouTube keeps refusing would
  otherwise reload forever, and re-armed by a successful load, so a refusal half an hour into
  playback still earns a rebuild of its own.
- **The message left when even that fails describes what happened.** No more “YouTube watch session
  expired. Please reopen this video.” under a clock icon on a session two seconds old, and no more
  asking 白い熊 to do by hand what the app has already tried: it now says that YouTube refused the
  streaming session and refused the rebuilt one too, and it appears only once that is true.

### Diagnostics

- **A refused SABR request records what it was refused for.** A bare status cannot separate a
  rejected proof-of-origin token from a session that genuinely ran out, and a bare status was all
  four 401s left behind. The plugin now logs, before it throws: the URI, the status and status text,
  the content type, whether it was the init segment, the request number, the streaming URL's own
  expiry as an absolute time plus how much is left or how long ago it passed — and up to 500
  characters of the response body, which is where googlevideo tends to name its reason. The body has
  to be caught as the read loop goes, since a response body cannot be read twice.

### Device sync

- **Two windows publishing at once no longer trip over each other's temp file.** A snapshot write
  failed on 2026-08-16 with ENOENT renaming `sync/jiyudoga-pc.json.part` onto a directory that
  plainly exists — the source was what had gone missing, because every writer shared the one `.part`
  path and the first rename moved the file out from under the second. The overlap is real: each
  window runs its own copy of the sync module, so the guard that stops a second run is per-window.
  Each write now gets a temp file of its own, removed again if it fails, and writes to the same path
  queue behind one another.

## 白い熊 自由動画 `0.25.2+2026-08-15.10-22.g1e195258+2026-08-12.20-35.gc42fee2c+029` — 2026-08-15

Built on FreeTube `1e195258` (2026-08-15) + FreeTubeAndroid `c42fee2c` (2026-08-12) — the FreeTube
pin moves for the first time since `+017`; FreeTubeAndroid has not moved. This entry also carries
`+027` and `+028`, which were built and tested but never published.

### Playback

- **An error early in a video no longer silences every error after it.** The player raises an
  “ignore errors” latch before it reports a failure, so that a burst cannot outrun the format
  fallback the first error sets off — but only a format switch ever lowered it again. The
  connection-lost path never switches formats: it returns and trusts shaka to retry, which leaves
  the player mounted with the latch still up for the rest of the video. Every later error was
  swallowed from then on, including the fatal one that would have explained why playback never
  came back. The latch now drops on the video element's `playing` event — playback running again
  is proof the burst is over and that the next error is news.

### Diagnostics

- **The desktop build keeps its renderer console now, on disk and in the app.** Warnings and errors
  go to `<userData>/logs/renderer.log`, batched on a short timer, flushed on quit, capped at 2 MB
  with one generation kept behind it; info and debug are dropped as third-party chatter. Until now
  nothing survived a reload, let alone a restart, so a failure noticed minutes later had to be
  caught red-handed to be diagnosed — which is exactly why the 401 that strands playback went
  unseen for so many occurrences.
- **Capture happens in the main process, not by wrapping `console` in the renderer.** `webContents`'
  own `console-message` also carries what Chromium reports on the renderer's behalf, and “Failed to
  load resource: the server responded with a status of 401” is one of those — the very line that
  names an invalidated streaming session. No `console.*` wrapper would ever have seen it.
- **The log viewer is no longer Android-only.** The most recent 250 entries stay in memory and feed
  `FtaLogViewer` on desktop too, which also shows the file path so the rest of the log can be found
  later. Its nav entry had been rendering the raw key `Log Viewer.Console Log` on Android all along —
  there was no matching string in any locale file — so that string now exists.

### Upstream

- **FreeTube's poToken extraction falls back to the YouTube home page.** The watch-page HTML scrape
  that seeds BotGuard is now a reusable helper, and when the watch page answers with a captcha the
  session switches to scraping `https://www.youtube.com` instead, latching that choice for the rest
  of the run on the assumption that one captcha means more will follow. Failure messages name which
  page they came from.
- **A fix to that fallback on our side.** Upstream gates the new home-page request on
  `urlObj.origin === 'www.youtube.com'`, but `URL.origin` carries the scheme, so the test can never
  be true and the request went out without the navigate-style headers (`Sec-Fetch-Dest: document`,
  `Sec-Fetch-Mode: navigate`, `Sec-Fetch-Site: none`, stripped `Referer`/`Origin`, timezone `PREF`
  cookie) its watch-page counterpart has always had. We supply the scheme rather than compare the
  bare host, which keeps the check https-only like the watch-page test beside it. Desktop only —
  Android has no Electron main process — so the APK is functionally identical to `+028` and is
  rebuilt only to keep the pair in lockstep.
- Development-time lint dependencies bumped (`eslint-plugin-jsdoc` 64.1.0, `eslint-plugin-n`
  18.3.0, `eslint-plugin-vuejs-accessibility` 2.6.0); no runtime effect.

## 白い熊 自由動画 `0.25.2+2026-08-12.19-51.g3fff3fd3+2026-08-12.20-35.gc42fee2c+026` — 2026-08-15

Built on FreeTube `3fff3fd3` (2026-08-12) + FreeTubeAndroid `c42fee2c` (2026-08-12) — neither
upstream moved since `+017`. One fix, on both platforms: the stall that swallowed whole videos.

### Playback

- **A video that stops part-way now says why, instead of leaving a play button that does
  nothing.** YouTube answers **401** on the media host when it invalidates a streaming session
  mid-playback — session enforcement rather than a clean timeout, which is why it arrives well
  before the streaming data's own expiry time and never looked like an expiry. FreeTube's error
  handling recognised 429 and 403 and no other status, so a 401 fell straight through it into the
  format fallback, which walked DASH → legacy → audio across formats that are every one of them
  served from the session that had just been invalidated. Three dead formats later the player
  simply sat there: controls intact, play button inert, not a word about what had happened, and
  shaka no longer even retrying.
- **401 is now handled where it belongs.** Watch progress is saved and the player reports
  “YouTube watch session expired. Please reopen this video.” under the clock icon — the same
  treatment a 403 past its expiry already received. Reopening the video fetches fresh streaming
  data and picks up from where it stopped.
- **The format cycle is skipped entirely for a 401**, because it could never have helped: all
  three formats draw on the one session that just died, so falling back only spent them in turn
  and buried the cause.

## 白い熊 自由動画 `0.25.2+2026-08-12.19-51.g3fff3fd3+2026-08-12.20-35.gc42fee2c+025` — 2026-08-15

Built on FreeTube `3fff3fd3` (2026-08-12) + FreeTubeAndroid `c42fee2c` (2026-08-12) — neither
upstream moved since `+017`. One correction: an icon that said the wrong thing.

### Device sync

- **The sync control no longer wears the refresh button's glyph.** It was drawn with the same
  circle of arrows FreeTube's feed-refresh button uses — which floats a few centimetres away on
  the same screen, so two identical icons stood for two different actions: one merges state with
  the other device, the other fetches new videos from YouTube. The circle of arrows is the
  universal "reload" and belongs to the refresh button, so the sync control is the one that
  moved: a straight **⇄** with the word **Sync** (同期 in Japanese) beside it, behind a hairline
  that separates it from the grid sliders it shares the heading with.
- **The glyph and the word are one button** — a single hit target, a single hover, so the word
  is not a decoration you can click at and miss.
- **The working state is a pulse rather than a spin.** A straight double arrow that rotates
  reads as broken rather than as busy. The red mark for a sync that did not land is unchanged,
  as is the motionless fallback when the system asks for reduced motion.

## 白い熊 自由動画 `0.25.2+2026-08-12.19-51.g3fff3fd3+2026-08-12.20-35.gc42fee2c+024` — 2026-08-14

Built on FreeTube `3fff3fd3` (2026-08-12) + FreeTubeAndroid `c42fee2c` (2026-08-12) — neither
upstream moved since `+017`. One feature: the phone and the PC now keep the same watch history,
subscriptions and starred videos, without anyone exporting a zip.

### Device sync

- **History with watch progress, subscriptions across every profile, and starred videos now
  converge between the phone and the PC.** A video begun on one device resumes at the right
  position on the other; a channel subscribed on the PC appears on the phone. Playlists and
  search history are deliberately out of scope for this pass.
- **Each device publishes one snapshot of its own state and absorbs the other's** —
  `jiyudoga-phone.json` and `jiyudoga-pc.json`, in `/sdcard/jiyudoga-sync` on the phone and the
  app's own data folder on the PC. Neither device ever writes the other's file, so there is no
  file-level conflict to resolve.
- **The desktop is the only device that reaches across**, using the system `ssh` — one connection
  per direction, with an atomic rename on the far side so the phone can never read a half-written
  snapshot, and no dependency on `sftp-server`, which Termux does not always install. The phone
  opens no network connection at all, so syncing cannot hold its WiFi radio awake.
- **The two apps never have to be awake at the same moment.** Because the phone's snapshot is an
  ordinary file on shared storage, the PC can collect what the phone published hours after the
  phone's app was closed — the property that makes this converge in real use.
- **Merging is last-writer-wins per record**, decided by a new modification stamp rather than by
  which snapshot arrived last. The stamp had to be added because upstream's watch-progress write
  never touched `timeWatched`, so a video watched *further* on one device looked *older* than the
  same video on the other, and the stale position would have won.
- **Deletions are remembered rather than inferred.** Unsubscribing a channel, unstarring a video
  or clearing a history entry leaves a tombstone, so the removal propagates instead of the entry
  being handed back by the other device on the next sync. Tombstones are pruned after 180 days and
  ride along with profile export.
- **Nothing is written unless it would actually change something.** Comparing content rather than
  timestamps is what stops the two devices trading identical records back and forth forever, and
  it means a settled pair syncs silently.
- **No restart on either side** — the specific failing of the Export / Import route this replaces.
  Everything is applied through the app's ordinary machinery, so the open window updates in place.
- **Both databases are copied aside before the first merge**, once per device. Unioning two
  databases that have never met is the one step that syncing again cannot undo.
- **Triggers**: opening the app, returning to it, and about five seconds after the last
  watch-progress write. No background polling and no timer.
- **A sync button sits in the Subscriptions and History headings** — the two pages the sync is
  actually about — spinning while it runs, reddening if the last attempt did not land, and
  reporting what it merged. It is hidden entirely while the sync is switched off.
- **Settings**: a 同期 section in the 白い熊 UI page. Every value that names a machine is empty or
  generic by default and is excluded from backups, so nothing about one particular setup travels.
  `ssh` reads `~/.ssh/config` itself, so host aliases, keys and agents remain the user's own; a
  port is passed only when one is deliberately set, because forcing one overrides that config and
  makes an already-trusted phone look like an unknown host.

## 白い熊 自由動画 `0.25.2+2026-08-12.19-51.g3fff3fd3+2026-08-12.20-35.gc42fee2c+017` — 2026-08-14

Built on FreeTube `3fff3fd3` (2026-08-12) + FreeTubeAndroid `c42fee2c` (2026-08-12) — **both**
upstreams synced. The headline is that Android video playback works again.

- **Videos play on Android again.** Opening a subscription video left the watch page at `0:00`
  with no duration and a Play button that did nothing; the console said `Unable to play DASH
  formats. Reverting to legacy formats…`, and a video published that day has no legacy formats to
  revert to. Underneath was shaka error 3015 (`MEDIA_SOURCE_OPERATION_THREW`) — its wrapper for an
  exception thrown out of `addSourceBuffer` while the MediaSource was healthy, i.e. the WebView
  refusing a codec. Measured on-device, every `video/mp4; codecs="av01.*"` comes back false from
  `MediaSource.isTypeSupported` while avc1, vp9, opus and mp4a all come back true, and the device
  carries no AV1 decoder. Those variants survived shaka's own filtering anyway, because that asks
  MediaCapabilities, which reports AV1 as decodable in software — and `addSourceBuffer` is the one
  that decides. FreeTube 0.25.2's SABR path made it certain to bite: `av01` is first in
  `VIDEO_CODEC_PRIORITIES`, so AV1 was not merely offered but preferred. Both manifest builders now
  ask MediaSource directly and drop what it refuses — but only while a playable format of the same
  kind survives, since stripping a track type to nothing would trade a recoverable error for an
  empty manifest. Older uploads were unaffected throughout, because they still carry a progressive
  itag and quietly played on the fallback path, which is what made this look video-specific rather
  than app-wide.
- **The console log is readable, and shipped.** Every WebView console message was already captured,
  but the viewer was gated behind `!IS_RELEASE` — which every build we ship is — so a JS error on a
  real phone could not be seen at all: `ConsoleLogChromeClient` keeps the messages out of logcat,
  and remote debugging is off. The gate was in three places (the sidebar entry, the "More" entry,
  and the component's own root `v-if`, which would have rendered nothing even had the action been
  reachable); all three are gone. Entries are now tappable to select, with **Copy selected** and
  **Copy all** beside Close, copying through the native clipboard bridge — the shared helper needs
  a secure context and `file://` is not one, so it could only ever report that it cannot reach the
  clipboard. Copied text is the untouched original, oldest-first, each entry stamped with its time,
  level and source. Retention went 50 → 250 entries, since one shaka stack trace is a single entry
  and the cause sits well above it.
- **Both upstreams synced.** FreeTube brings a Tamil translation update. FreeTubeAndroid brings
  their own fix for the same 0.25.2 integrity-token breakage this fork had already fixed on
  2026-08-12, so the merge keeps the stronger half of each: their `Promise`-based BotGuard
  interface with a real reject path, their proper attestation document, and their
  `spoofDesktopUserAgent` as the home for our desktop agent — against our 15-second timeout (now
  guarding their reject path too, since `rejectToken` covers scripts that throw, not a WebView that
  never runs one), our fetch shim, and our agent composed from the WebView's own Chrome version
  with a fallback, so a user-agent that fails to match cannot silently leave the session on MWEB.
  `src/botGuardScript.js` deliberately stays at FreeTube's version: it is shared with the desktop
  build, and their rewrite swaps the interpreter fetch for a `<script>` tag with no error listener,
  which would hang the deb's poToken path. Keeping it also means keeping `BotGuardWebView`'s
  body-queueing, because that script still POSTs `/att/get` through fetch when the interpreter URL
  is absent and `shouldInterceptRequest` cannot see a request body.
- **The version carries both pins again.** FreeTubeAndroid merged FreeTube's `development` into
  their branch, which moved our merge-base onto a FreeTube commit and tripped the shared-history
  guard — a build made then would have dropped the FreeTubeAndroid pin entirely and sorted *below*
  `+011` for an upstream-tracking updater, reading as a downgrade. Syncing their branch restores it.
- **Two sources of console noise removed.** The Android soft file read is documented as returning
  `''` when a file does not exist, but warned with the exception anyway — and `data-location.json`
  only exists once the data directory has been moved, so every launch logged several screens of
  Java `FileNotFoundException` stack trace, burying whatever the log was open for. That one outcome
  is now silent; every other failure still warns. Separately, shaka 5's deprecated
  `preferredVideoCodecs` warned on every load, and is migrated to `preferredVideo` using the exact
  entries shaka's own compatibility shim builds, so the VR codec path is unchanged.

---

## 白い熊 自由動画 `0.25.2+2026-08-11.21-55.g86401956+2026-08-06.17-02.g4623e4a6+011` — 2026-08-12

Built on FreeTube `86401956` (2026-08-11) + FreeTubeAndroid `4623e4a6` (2026-08-06) — the same two
upstream commits as `+010`. **Neither artifact changes functionally**: this release brings the
fork's own documentation back in line with the version it has been building since `+008`.

- **The versioning is now described as it is actually built.** Version strings moved to `+`-grouped,
  minute-resolution UTC pins in `+008`, and every description of them stayed on the previous
  dot-joined `.<date>.g<sha>` form: the README's versioning section, complete with an old-form
  example; the headers of two of the three build entry points; and both project build skills, which
  are what a fresh session reads before it builds or syncs anything. Two of those also still named
  FreeTubeAndroid's `release` branch, abandoned for `development` on 2026-08-02.
- **The README no longer describes the update check backwards.** It said the check sorts the
  upstream pins ahead of the build counter — the rule `+010` inverted, and had to: pins identify the
  commits a build sits on and cannot order builds, so both are now stripped from either side and the
  verdict comes from the version and the `+NNN` counter alone.

Earlier entries are left as published; each describes the form that shipped at its own version.

---

## 白い熊 自由動画 `0.25.2+2026-08-11.21-55.g86401956+2026-08-06.17-02.g4623e4a6+010` — 2026-08-12

Built on FreeTube `86401956` (2026-08-11) + FreeTubeAndroid `4623e4a6` (2026-08-06) — the same two
upstream commits as `+009`. The in-app update check stops offering builds older than the one
running. Both artifacts are affected: the checker is shared code.

- **The update banner no longer offers a stale release.** On startup, `+010` was told that `+006` —
  a release from that same morning — was "now available". The version comparison split both strings
  on every `.`, `+` and `-` and aligned the segments positionally, so the verdict was reached inside
  an **upstream-base pin** and never got as far as the build counter. Pins identify the upstream
  commits a build sits on; they were never meant to order builds, and they cannot: their shape has
  changed twice, and rendering their timestamps in UTC in `+008` moved the same FreeTube commit's
  pin *backwards* from `2026-08-12` to `2026-08-11` — precisely the segment being compared. Builds
  are now ordered by the two fields that actually order them, the version and the `+NNN` counter,
  with the pins stripped from both sides first (in the current `+`-grouped shape, the legacy
  dot-joined one that older tags still carry, and the degraded `+g<sha>` form).
- **The newest release is now identified, not assumed.** The checker asked GitHub for one release
  and trusted it to be the latest. That list is documented as reverse chronological but does not
  arrive that way — ours returns `+006` ahead of both `+009` and `+008`, ordered by neither date nor
  id — so even a correct comparison was being handed the wrong release. A page of ten is fetched
  instead, drafts and prereleases dropped, and the newest picked by the same comparison.

---

## 白い熊 自由動画 `0.25.2+2026-08-11.21-55.g86401956+2026-08-06.17-02.g4623e4a6+009` — 2026-08-12

Built on FreeTube `86401956` (2026-08-11) + FreeTubeAndroid `4623e4a6` (2026-08-06) — the same two
upstream commits as `+008`. A single follow-up fix to the collapsed Android search box that shipped
there; the desktop build is functionally unchanged, since the new code is compiled out of it.

- **A link opened with the app no longer lands under the search panel.** The collapsed search is a
  fixed overlay drawn **on top** of the page, and the only things that ever took it down were the
  magnifying glass itself and a submitted search — so a single tap kept it up for the whole life of
  the WebView, across every navigation. `MainActivity` is `singleTask`: a YouTube link opened with
  the app resumes that same page instead of reloading it, so the watch view was simply drawn
  underneath a panel opened at some earlier point, covering the top of the content and the side
  nav's Subscriptions row. Any navigation now closes the panel, watched on the route's full path so
  the desktop pays nothing for it, and the incoming link closes it directly as well — a link can
  resolve to the page already on screen, where nothing navigates and the watcher would never fire.

---

## 白い熊 自由動画 `0.25.2+2026-08-11.21-55.g86401956+2026-08-06.17-02.g4623e4a6+008` — 2026-08-12

Built on FreeTube `86401956` (2026-08-11) + FreeTubeAndroid `4623e4a6` (2026-08-06) — the same two
upstream commits `+006` sits on. Only their rendering changed, along with the top bar finally
saying which build is running.

- **The running version is on the main page.** The top bar never showed it. It now sits to the
  **right** of 白い熊 自由動画 — beside the name, not under it — at a fixed 12 px, split on the `+`
  group separators into unbreakable spans so a line break can only ever fall between groups, which
  lands the 62-character string on two lines. Two things had to be dealt with to get there. The
  WebView loads the page scaled down, so Chrome's font boosting inflated the block to roughly 1.5×
  the size asked for — four lines, hanging out of the 60 px bar — until `text-size-adjust: none`
  made 12 px mean 12 px. And our `_icons/text*Small.svg` set `白い熊` / `自由動画` at `x=0` in 15 px
  type on a 100 px canvas, so ~40 px of the logo's text box is empty: the box is cut to the glyph
  run and drawn from the left, and the logo's trailing padding drops from 25 px to 8 px, leaving
  the version flush against the name. The desktop hides it below 1250 px, where the bar's fixed
  440 px search column would start pushing the profile selector off the edge.
- **Android's search bar is a magnifying glass.** Upstream collapses the search box only below
  680 px and the WebView viewport is far wider, so the phone permanently carried a 440 px search
  field — exactly the room the version needed. The bar now shows a single glass button, ordered
  **after** the app name and version rather than before them; tapping it drops the search field
  full-width under the bar with the caret already in it, so the keyboard comes straight up, and
  submitting a search closes it again. The desktop keeps its search bar untouched.
- **Version strings group with `+` and pin to the minute.** Two upstream syncs in one day left two
  builds sharing a pin date, and the next field the sort reaches is the random sha — so the newer
  artifact landed wherever its hex happened to fall, even when the build counters differed
  (`g6c6f1aab+002` sorts before `g6d6f1aab+001`). Each pin now carries `HH-MM`, and `+` opens each
  top-level group — each pin, then the counter — while a pin's own date, time and sha stay
  dot-joined, since all three describe one commit. Both timestamps are now built from the raw epoch
  in **UTC** instead of each commit's own timezone, which is why FreeTube's pin reads
  `2026-08-11.21-55` here and `2026-08-12` in `+006`: the same commit `86401956`, rendered
  honestly. `~` was rejected as the group separator on three counts — `git check-ref-format`
  refuses it in a refname, so no release could ever be tagged; at `0x7E` it sorts above every
  digit; and dpkg reads it as the pre-release marker, ranking every fork build below bare upstream.
  `_` is not a legal character in a Debian version at all. All three entry points —
  `_scripts/fork-version.js`, `_scripts/build-fork.sh` and `android/app/build.gradle.kts` — were
  changed together and verified to emit identical strings.

---

## 白い熊 自由動画 `0.25.2.2026-08-12.g86401956.2026-08-06.g4623e4a6+006` — 2026-08-12

Built on FreeTube `86401956` (2026-08-12) + FreeTubeAndroid `4623e4a6` (2026-08-06).
FreeTube's `0.25.2` hotfix reworks how a video is started, and that one change broke playback on
Android outright and quietly turned the phone into a cookie-bearing client. Both are fixed here,
along with a third fault the rework merely exposed.

- **No YouTube tracking cookies on Android.** Since FreeTube's #9607 the local API fetches
  `youtube.com/watch` itself, and YouTube answers with **six `Set-Cookie` headers** —
  `VISITOR_INFO1_LIVE`, `__Secure-YENID`, `__Secure-YEC`, `VISITOR_PRIVACY_METADATA`, `YSC`, two
  of them expiring in 2027. Upstream deletes them in Electron's `onHeadersReceived`, which has no
  Android counterpart, so on the phone they were stored in the WebView jar and replayed on every
  later request. Every WebView the app creates now refuses cookies outright — `setAcceptCookie`
  blocks sending as well as accepting — third-party cookies are blocked per WebView, and whatever
  earlier builds persisted is purged once at launch. Nothing in the app logs in or reads
  `document.cookie`, so nothing is given up. Confirmed on-device, not inferred: `acceptCookie=false`
  and an empty jar across a session with working playback, against a request proven to carry all
  six headers.
- **Playback no longer hangs on the loading spinner.** BotGuard's fetch shim appends its
  interpreter `<script>` to `document.body`, but that document is two inline `<script>`s, so the
  shim runs while the parser is still inside `<head>` and `document.body` is `null`. It had always
  been wrong and never mattered: BotGuard used to fetch its challenge from `/att/get` first, and
  that round trip gave parsing time to reach `<body>`. #9607 passes the challenge in as an argument
  instead, so the fetch now lands immediately and throws. The script is appended to a node that
  exists, and its `load` listener is attached **before** the append, so a cached script can no
  longer fire the event with nothing listening — the same class of silent hang.
- **A failed poToken degrades instead of hanging.** BotGuard only ever reports success, so when its
  script died the Kotlin promise had no way to settle and the awaiting watch page waited for ever —
  an error that presented as an endless spinner rather than a message. It now times out after 15 s
  and rejects, which the caller already handles by playing untokenised.
- **YouTube serves the desktop client again.** YouTube picks what it serves from the user agent,
  and the stock WebView agent says `Mobile`, so `youtube.com/watch` returned the **MWEB** page.
  Harmless until #9607 built the whole Innertube session out of that page's `ytcfg` — leaving the
  session `MWEB` while the player, the poToken flow and the rest of upstream assume `WEB`. The main
  WebView now presents a desktop agent built around its **own** Chromium version, so it stays
  truthful about the engine and ages with the system WebView. The BotGuard WebView deliberately
  keeps the stock agent: claiming desktop Linux from inside an Android WebView is precisely the
  inconsistency it fingerprints for.
- **Adapted our Android poToken path to the new BotGuard contract.** `botGuardScript` grew from
  `(videoId, context)` to `(videoId, context, initialAttestationData, ytConfig)`; the widening runs
  the whole length of the chain — `local.js`, `potokens.js`, the `@JavascriptInterface` and the
  runtime script-baking in `FreeTubeJavaScriptInterface.kt`. The branch also had to be re-plumbed
  off the `webInnertube` session the rework deletes, onto the HTML-derived session and the
  standalone player.
- **From upstream** (FreeTube `0.25.2`, a hotfix for the `Reloading player according to SABR
  request` errors): the poToken challenge and `ytcfg` are now read out of the watch-page HTML, with
  `/player` and `/next` taken from it too when present (#9607, with `bgutils-js` `4.0.2` → `4.0.3`);
  the fabricated session sets a screen width rather than a time zone (#9627); **Disable channel
  links** now also covers the subscription avatars in the side nav and on Subscribed Channels
  (#9395); Norwegian Bokmål translations. Our long-press-Settings deep link and upstream's new
  channel-link guard now sit side by side in `SideNav.vue`.
- **Housekeeping**: `runDecipherScript` no longer wraps an async Promise executor — the repo's own
  pre-commit `eslint` gate rejected the file as soon as this sync touched it — and its timeout is
  cleared on both paths instead of leaking.
- FreeTube released `0.25.2`, which outranks FreeTubeAndroid's `0.25.1.1` respin, so `FORK_VERSION`
  becomes `0.25.2` and the counter resets to `1`; this is the sixth build at that version. The
  respin component drops without a phantom downgrade — `0.25.2` sorts above `0.25.1.1` for `dpkg`
  and the `versionCode` rises across the reset all the same (`25011021` → `25020006`).
  FreeTubeAndroid did not move, so its pin holds at `2026-08-06.g4623e4a6`.

## 白い熊 自由動画 `0.25.1.1.2026-08-11.g1cec704e.2026-08-06.g4623e4a6+021` — 2026-08-11

Built on FreeTube `1cec704e` (2026-08-11) + FreeTubeAndroid `4623e4a6` (2026-08-06).
A **pure upstream-sync release** — no fork work, and no patch needed re-porting. It carries the two
FreeTube syncs made since `+019`, because the `+020` build was never published.

- **Quiz posts whose options wrap no longer stretch the radio circle** (FreeTube #9609). The marker
  is barred from shrinking as a flex child, so an option running to a second line leaves it round
  instead of squashing it into an ellipse; two now-unused classes leave `FtCommunityPoll`'s CSS
  with it.
- **Runtime dependencies**: Electron `43.2.0` → `43.3.0` (#9613) and Vue `3.5.40` → `3.5.41`
  (#9614), both patch-level. The Electron bump reaches the `.deb` alone — the Android build is a
  native WebView wrapper, not an Electron one. swiper `14.0.7` → `14.1.0` (#9615) rides along,
  unused by our layer.
- **Build tooling only**, with no runtime effect: terser `5.49.1` → `5.49.2` (#9616), postcss
  `8.5.25` → `8.5.26` (#9612), eslint `10.8.0` → `10.8.1` with eslint-plugin-yml `3.8.0` → `3.8.1`
  (#9611), and `globals` joining upstream's eslint dependabot group (#9610).
- FreeTubeAndroid did not move, so its pin holds at `2026-08-06.g4623e4a6`. Neither upstream
  released, so `FORK_VERSION` stays `0.25.1.1` and the counter continues. Android `versionCode`
  `25011021`.

## 白い熊 自由動画 `0.25.1.1.2026-08-10.g3b675980.2026-08-06.g4623e4a6+019` — 2026-08-10

Built on FreeTube `3b675980` (2026-08-10) + FreeTubeAndroid `4623e4a6` (2026-08-06).
A **pure upstream-sync release** — no fork work, and no patch needed re-porting.

- **Opening a playlist from a user playlist no longer loads the view twice** (FreeTube #9525). The
  route watcher resets the view state before the debounced fetch, and the three
  `selectedUserPlaylist` watchers are gated behind `isUserPlaylistRequested`, so user-playlist store
  churn stops re-firing `getPlaylistInfo` for a remote playlist. The flicker goes with it.
- **Translations**: English (United Kingdom) back to 100 % (987 strings — the always-on viewing
  modes, the settings-file import/export block, "Move Video to the Top/Bottom", "Loading replies"),
  and Bulgarian now names itself `Български` in the language picker. Both files are ones this fork
  rebrands; the incoming lines sit elsewhere in each, so all 25 白い熊 自由動画 strings survived
  untouched on both sides.
- FreeTubeAndroid did not move, so its pin holds at `2026-08-06.g4623e4a6`. Neither upstream
  released, so `FORK_VERSION` stays `0.25.1.1` and the counter continues. Android `versionCode`
  `25011019`.

## 白い熊 自由動画 `0.25.1.1.2026-08-08.g6bd8b322.2026-08-06.g4623e4a6+018` — 2026-08-09

Built on FreeTube `6bd8b322` (2026-08-08) + FreeTubeAndroid `4623e4a6` (2026-08-06) — unchanged
since `+014`, so this is fork work only.

- **Hide upcoming**, a feed-filter rule that is not about profiles: premieres and scheduled streams
  can be thinned out of the feed, saved into a pill like every other rule. It filters videos rather
  than channels, so applying it never refetches the feed or disturbs the Similar tab's seeds, and it
  runs before the per-channel caps so a capped group spends its slots on videos that actually play.
  Upcoming means the backend's `isUpcoming`/premiere flag **plus** a premiere date still in the
  future — the date alone would wrongly hide videos Invidious still stamps with an old
  `premiereTimestamp`.
- **Editing a saved pill**: right-click on the desktop, or keep holding past the delete window on
  Android, opens it in the panel prefilled and outlined dashed; the edit applies live and saving
  rewrites the pill in place, keeping its position and staying applied. Touch deliberately avoids
  `contextmenu` (Android raises it mid-hold, where it would steal the drag and the delete) and uses
  a second press timer instead.
- **A new view starts at the top**: switching profile or pill returns the Subscriptions view to the
  top and drops the extra pages it had loaded. Scoped to that view, so applying a pill while
  watching a video does not yank the page around.

## 白い熊 自由動画 `0.25.1.1.2026-08-08.g6bd8b322.2026-08-06.g4623e4a6+017` — 2026-08-08

Built on FreeTube `6bd8b322` (2026-08-08) + FreeTubeAndroid `4623e4a6` (2026-08-06).

- **Feed filter pills** — set algebra over the profiles, saved as named pills in the top bar. Each
  profile cycles **neutral → + → − → cap N**: `+` contributes its channels, `−` removes them, and
  `cap N` keeps a flooding group in the feed at its N newest videos per channel (composing with
  "only show latest from channel" — the tighter limit wins). A cap implies inclusion, membership
  grants no exemption from a cap, and where two capped groups share a channel the more permissive
  cap wins. Tap to apply, hold to drag-reorder, hold and release to delete with tap-to-undo. The
  panel edits a live draft with a mandatory name, so what is applied is always either nothing or
  exactly one named pill — never an invisible filter. It is a **view mask, not a profile**: only the
  Subscriptions feed tabs and the Similar tab's seeds read it, so subscribing, starring and the
  channel lists never depend on what is being viewed.
- **全 — a settable name for the "All Channels" bubble**, applied everywhere the profile is shown.
- **Publication dates on a channel's Shorts tab**, which neither backend provides directly.

## 白い熊 自由動画 `0.25.1.1.2026-08-08.g6bd8b322.2026-08-06.g4623e4a6+014` — 2026-08-08

Built on FreeTube `6bd8b322` (2026-08-08) + FreeTubeAndroid `4623e4a6` (2026-08-06).

- **The Similar tab now takes correction.** Two always-visible buttons on every tile (no hover gate,
  so they work on the phone): **⊘ never show this channel here** and **👎 fewer videos like this**.
  "Fewer like this" hides the video, learns the words its title was phrased with, and blames the
  seed that produced it — seeds only when provenance is narrow (at most two seed channels), and a
  seed retires after three rejections. Learning is conservative: CJK bigrams plus Latin words (so
  Japanese needs no tokeniser), and a candidate hides only on two matching terms with combined
  weight three.
- **Ranking by agreement**: candidates keep their seeds and how many distinct seeds agreed on them,
  and the tab ranks by that first, date second, with a minimum-agreement threshold and a plain
  newest-first mode available.
- **Provenance on every tile** — a "Because of `<channel>`" line, plus "Stop basing suggestions on
  `<channel>`" in the ⋮ menu.
- **Starred videos now seed**, up to six of the twenty — the profile's only explicit "more of this".
- Everything is **undoable** from its toast, scoped **per profile** (All Channels read alongside),
  and **reviewable** in a new *Similar tab* section of the UI settings page.
- **Export / import now really carries everything.**
- Upstream sync: FreeTube `f70dac7a` → `6bd8b322`.

## 白い熊 自由動画 `0.25.1.1.2026-08-06.gf70dac7a.2026-08-06.g4623e4a6+011` — 2026-08-06

Built on FreeTube `f70dac7a` (2026-08-06) + FreeTubeAndroid `4623e4a6` (2026-08-06).
A **pure upstream-sync release**, and unlike `+010` not Android-only — both fixes are
renderer-side, so the `.deb` and the APK each gain them.

- **Tag inputs no longer duplicate a tag** when click or Enter is spammed: `FtInputTags` awaited its
  async add without guarding re-entry, so a fast second press re-ran the handler before the list had
  updated. An `isUpdating` ref gates it and disables the input, released in a `finally` so a failed
  add cannot wedge the field (FreeTube #9511).
- **Playlists holding only some of the videos being copied are selectable again**: the predicate is
  split, so only playlists already holding **every** video are disabled (FreeTube #9560).
- Welsh, Chinese (Traditional), Russian, Slovak and Basque translation updates. Two touched lines
  this fork rebrands and were resolved to keep 白い熊 自由動画 while taking upstream's improvement —
  Slovak's real translation of *Popout Live Chat*, and zh-TW's CJK/Latin spacing.

## 白い熊 自由動画 `0.25.1.1.2026-08-03.gf6991367.2026-08-03.gc5f69328+010` — 2026-08-04

Built on FreeTube `f6991367` (2026-08-03) + FreeTubeAndroid `c5f69328` (2026-08-03). Android-only.

- **The launcher icon draws at 85.5 % of its former size** — it sat noticeably larger than its
  neighbours. Both adaptive-icon layers (`<foreground>` and `<monochrome>`) wrap the artwork in an
  `<inset>` of 7.25 % per side inside the same 108 dp canvas. The vector
  `drawable/ic_launcher_foreground.xml` is deliberately untouched, because `values-night-v31` and
  `values-night-v33` reuse it as `windowSplashScreenAnimatedIcon` — scaling its paths would have
  shrunk the Android 12+ splash icon too.

## 白い熊 自由動画 `0.25.1.1.2026-08-03.gf6991367.2026-08-03.gc5f69328+008` — 2026-08-03

Built on FreeTube `f6991367` (2026-08-03) + FreeTubeAndroid `c5f69328` (2026-08-03).
A **pure upstream-sync build** — both upstreams moved, nothing in the fork's own layer changed, and
both merges applied without a conflict.

- **The BotGuard WebView starts with a cold cache** (FreeTubeAndroid `c5f69328`): it clears its
  cache in its `init` block, so every PO-token generation begins clean instead of inheriting stale
  BotGuard assets that yield a token YouTube rejects. Not free — `WebView.clearCache()` is
  documented as per-application, so the main WebView's resource cache is dropped with it and
  thumbnails and API responses are re-fetched more often. Android-only; desktop is untouched.
- FreeTube contributed two Weblate commits (Azerbaijani 49.8 % → 50.7 %), no code.

## 白い熊 自由動画 `0.25.1.1.2026-08-02.gdc7c4e2e.2026-07-30.gfea7a050+007` — 2026-08-03

Built on FreeTube `dc7c4e2e` (2026-08-02) + FreeTubeAndroid `fea7a050` (2026-07-30). Neither
upstream moved; fork work only.

- **Running in the background is now opt-in, and off by default.** The Android layer started its
  keep-alive **foreground service** unconditionally from `MainActivity.onCreate`, holding it (and
  its mandatory notification) from first launch with no way to stop it — inherited upstream
  behaviour. It is now a switch in Settings › General that starts and stops the service
  immediately. The flag lives in its own `SharedPreferences` file, because `onCreate` must answer
  "start it?" long before the WebView and the nedb settings database have loaded. Trade-off, stated
  in the tooltip: that service is what stopped Android killing the backgrounded app, so playback
  after leaving the app may now be cut short. The media-controls notification is separate.
- **The notification says which app it belongs to** — it read "FreeTube is running in the
  background.", the last user-visible `FreeTube` string in the app. It now interpolates `app_name`
  from string resources, so it cannot drift from the launcher label; its channel is
  「バックグラウンド実行」.
- **Fixed: the Show Tap Highlight row printed its own key** — the Android-only toggle asked for
  `General Settings.Show Tap Highlight`, one level above where its neighbours live and undefined in
  every locale. Repointed and defined in `en-US` and `ja`.

## 白い熊 自由動画 `0.25.1.1.2026-08-02.gdc7c4e2e.2026-07-30.gfea7a050+005` — 2026-08-02

Built on FreeTube `dc7c4e2e` (2026-08-02, up from `435ac348`) + FreeTubeAndroid `fea7a050`
(2026-07-30).

- **Fixed: every release looked like an update.** `+003` and `+004` showed a permanent "Version … is
  now available!" banner advertising a release *older* than the one running. The update check
  splits on `.`/`+`/`-` and compares segments positionally — and the version compiled into the app
  lacked the pins, because the commit that introduced them taught the three artifact build entry
  points and missed the module feeding `process.env.FORK_VERSION` into the webpack bundles. So the
  pin's **year** was compared against the **build counter** (`2026 > 4`) and the comparison returned
  "newer" every time, in perpetuity, for any published release. The version string is now computed
  in one place for both the bundles and the `.deb`, so the pins sort ahead of the counter: newer
  upstream wins with a lower counter, older loses with a higher one. Side effect: the About page
  matches the artifact filenames again.
- FreeTube brought Azerbaijani translation updates only.

## 白い熊 自由動画 `0.25.1.1.2026-08-02.g435ac348.2026-07-30.gfea7a050+003` — 2026-08-02

Built on FreeTube `435ac348` (2026-08-02) + FreeTubeAndroid `fea7a050` (2026-07-30).

- **The version now names both upstream base commits.** Both upstreams are tracked by branch, not by
  release, so no version literal said which commit a build contained — FreeTube's `0.25.1` stands
  still across hundreds of development commits. The versionName carries one **base pin** per
  upstream, `.<base commit date>.g<8-char sha>` from `git merge-base HEAD <ref>`, FreeTube first.
  The date is the base commit's own committer date, never build time, so builds on one base share a
  pin and names still sort chronologically. Pins are recomputed from git by every build entry point
  and never stored, degrading independently (no date → `.g<sha>`, no ref → that pin dropped, no git
  → none), so a build never fails over a missing sha. `versionCode` is untouched.
- **A shared-history guard** suppresses the FreeTubeAndroid pin while its merge-base is an ancestor
  of `master`: their `development` merges FreeTube's into itself, so before their branch is merged
  the newest shared commit is a *FreeTube* one, and pinning it would name the wrong upstream.
- **Upstream tracking switched to FreeTubeAndroid's `development`** branch, where their current work
  lands, instead of `release`.

## 白い熊 自由動画 `0.25.1.1+001` — 2026-08-02

- **A versioning release: no functional change.** The same code as `0.25.1+039`, rebuilt and
  republished under a version that says what it contains — `FORK_VERSION` adopts FreeTubeAndroid's
  `0.25.1.1` release tag, the higher of the two upstreams' versions, so the updater sees no phantom
  update. The counter resets to `001`, and the `versionCode` respin digit keeps the code rising
  across that reset.

## 白い熊 自由動画 `0.25.1+039` — 2026-08-01

- **A dual-upstream sync release**: 72 FreeTube `development` commits, plus FreeTubeAndroid's
  `0.25.1.1` — their **Kotlin refactor** of the Android wrapper — merged and adapted to the current
  FreeTube, keeping the desktop Electron build alive alongside it.
- Packaging work to match.

## 白い熊 自由動画 `0.25.1+37` — 2026-07-30

- **The 保存復元 backup contract gains two things**: every category now states whether it starts
  ticked (`id⇥label⇥parent⇥on|off`) instead of leaving the picker to assume, and an export can be
  **cancelled for real** — a token-gated `CANCEL_EXPORT` raises a volatile flag the write loop
  checks between entries, and the half-written archive is deleted on every non-success path.

## 白い熊 自由動画 `0.25.1+36` — 2026-07-30

- **A channel's tab survives Back.** Watching a video from a channel's Shorts tab and pressing Back
  dropped you on the channel's *first* tab — Home, or Videos where there is no home data — and the
  same went for Live, Playlists and Posts. The selected tab now lives in the history entry itself,
  so Back returns exactly where you left.

## 白い熊 自由動画 `0.25.1+35` — 2026-07-26

- **A video download button** on the watch page, writing a Matroska file with YouTube's **chapters
  embedded** as a real `Chapters` element ahead of the first cluster (every shifted byte offset
  corrected), so mpv, VLC and mpvEx list and seek them. Filenames come from an editable `yt-dlp`
  style template with a live preview, into a folder asked for once.

## 白い熊 自由動画 `0.25.1+34` — 2026-07-25

- **The UI settings page gets the futokxkb page look**: thin full-width accent hairlines between
  sections, headings underlined to the text width, a 1 / 1.5 / 2 / 2.5 em indent ladder.
- **Export / Import** as its first section: a SAF backup folder, the newest backup queried on open,
  a category checklist (`settings` as a parent over ten slices, plus profiles, playlists, history
  and search history) and an ArcaneChat-style action row. The core is **Kotlin, not JS** — it folds
  the append-only nedb `.db` files into one timestamped zip (`manifest.json` + `<category-id>.json`),
  so the export works headlessly with no Activity; the panel is a thin client of the same core.
  Import appends nedb lines (upsert per `_id`) and asks for a restart. `subscription-cache` is
  deliberately not exportable.
- **The 保存復元 automation contract** so a sister automation app can trigger that backup
  unattended: token-gated `EXPORT_STATE` / `LIST_CATEGORIES` broadcasts, with the token and backup
  folder in their own prefs file, never in the zip.
- **A long press on the hamburger** opens the UI settings page directly; **black system bars**.

## 白い熊 自由動画 `0.25.1+29` — 2026-07-25

- **Starring works again on every profile** — it silently died after the first starred video.
- **The launch splash is black** instead of grey, on both the light and the dark system theme.

## 白い熊 自由動画 `0.25.1+27` — 2026-07-22

- **The language-study export**: one tap turns a video into a subtitled `.mkv` and opens it in the
  study player — shiroikuma-jisho on Android (SAF folder + explicit intent), shiroikuma-yosuga on
  the desktop (folder asked once through the main process, then spawned on the file). The subtitle
  engine builds study SRTs from the caption track's own timing (`fmt=json3` word timing, `fmt=srt`
  fallback) on an **ASR-skeleton** architecture: native cue timing is never repositioned, while a
  verbatim transcript in the description is DP-aligned and text-spliced per cue over its covered
  region, so homophone-kanji errors are corrected (陰安 → 円安) and nothing spoken is dropped. Cues
  split at 。！？「」・ with times interpolated from real token timestamps, gap extension is
  speech-rate-capped so music and silence stay bare, `[音楽]`-style tags are filtered, and the
  output is one `<date> <title>.mkv` — the progressive stream remuxed without re-encoding through a
  patched `mediabunny` at mkvmerge parity — carrying an `aligned` and an `asr` track.
- **Android local-API repairs**: n/sig evaluation and poToken.
- **Grid tuning sliders** next to the Subscriptions heading — thumbnail width, title font size,
  title max lines (the bases the zoom multiplies) — plus a Profile Select row-padding slider.
- **Theatre mode on Android**, pinned into the player's bottom row in the compact layout and applied
  at every viewport width (upstream gated it at ≥1051 px, so it silently no-opped on the scaled
  WebView viewport).

## 白い熊 自由動画 `0.25.1+9` — 2026-07-22

- **The Similar tab** — per-profile channel discovery: a date-descending feed of watch-next
  recommendations from channels the profile does not follow, seeded from the newest ~20 cached
  subscription videos (max 2 per channel, so seeds cost no extra requests), fetched 6-way
  concurrently, session-cached per seed and per profile, deduplicated and filtered of subscribed
  channels. Local API through a next-endpoint-only helper (no player setup, no poToken) with
  Invidious fallback.
- **Starred videos + the Starred tab**: a ☆/★ toggle on the watch page, per profile, mirroring
  subscription semantics (star → active profile **and** All Channels; unstar in All Channels removes
  everywhere). Stored on the profile documents, so it rides along with profile export and sync. Gold
  badge bottom-left on every tile; the tab lists videos and shorts together, newest-starred first.
- **Original-language video descriptions**: the same next-endpoint machinery auto-translates
  descriptions. When the player title and the next-endpoint title differ — the reliable signal that
  translation is active — the watch page shows the untranslated player description instead, still
  autolinked. Local API path only.

## 白い熊 自由動画 `0.25.1+7` — 2026-07-21

The first fork release: FreeTube `0.25.1` (development tip) with the FreeTubeAndroid `0.24.1.1`
Android layer grafted on, both artifacts built from one repo.

- **Original-language video titles.** YouTube auto-translates titles server-side by request
  language with no opt-out. Every visible tile — search, subscriptions, channel pages, playlists,
  trending, recommendations, community posts — resolves its untranslated title through oEmbed
  (session-cached, max 6 concurrent, fetched only for tiles that become visible, silent fallback for
  deleted/private/no-embed videos), and the watch page prefers the player response's
  `basic_info.title` over the auto-translated `next`-endpoint title. The Invidious watch path is
  restored the same way. Side effect: history and playlist entries save original titles.
- **Live grid zoom.** `Ctrl` + wheel on the desktop (Chromium reports laptop-touchpad pinch as a
  Ctrl-wheel, so pinch works too) and two-finger pinch on Android, applied live during the gesture.
  One 0.4×–3× scale drives tile minimum width, title and info line, with the column count reflowing;
  persisted per device with a debounced write, and ignored over the player, which keeps Ctrl-wheel
  for playback rate.
- **The 白い熊 自由動画 UI settings layer (skui)** as the first Settings section, in the sister-repo
  ThemeActivity style: Section → Group → Slot over Foundation, Typography, Top bar, Side nav, Cards
  & links, Shape & lines. Defaults inherit from the foundation colours (background `#000000`,
  text/accent/border `#FFFF00`) — secondary text = text @ 60 %, hover = text @ 12 % — and only
  explicit overrides persist, each with a reset and an overridden marker. Colour rows carry four
  RGBA sliders over a checkerboard, an old/new preview pair and app-wide recent-colour boxes; fonts
  can be imported as external `.ttf`/`.otf` and render in their own glyphs (Android gained a
  `readFileBase64` JS-interface method so binary fonts survive the transfer); border, roundness and
  divider sliders go down to 0. Everything previews live and persists on release.
- **Dual-artifact packaging**: a GNU/Linux amd64 `.deb` and a signed Android arm64-v8a APK from one
  repo, at one version, with the app id `shiroikuma.jiyudoga` so it installs side-by-side.
