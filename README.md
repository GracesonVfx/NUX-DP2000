# DP-2000 Sample Player v2

An 8-pad sample player with a saved patch library. Install it on your phone or laptop and it works offline.

## 1. Put it online (free, about 2 minutes)

Upload this whole folder (all files together) to any static host. Easiest options:

- **Netlify Drop**: go to https://app.netlify.com/drop and drag the folder in. You get a link right away. Rename the site in Site settings.
- **Cloudflare Pages**: Workers & Pages > Create > Pages > Upload assets, drop the folder.
- **GitHub Pages**: put the files in a repo, then Settings > Pages > deploy from the main branch.

It must be served over **https** (all three do this). Opening `index.html` straight from a folder still plays and saves patches, but "install on phone" and offline mode need the https link.

Your sample files are NOT uploaded anywhere. Patches are stored inside the browser on each device.

## 2. Install on your phone

- **Android (Chrome)**: open the link > menu (three dots) > *Install app* / *Add to Home screen*.
- **iPhone (Safari)**: open the link > Share button > *Add to Home Screen*.

Open it once while online so everything is saved for offline use.

## 3. Get your sounds in as patches

Prepare one folder per patch on your computer. The folder name becomes the patch name:

```
My Sounds/
  Tabla Patch/        01 Na.wav  02 Tin.wav ... (8 sounds)
  Mridhangam Patch/   Thom.wav  Nam.wav ...
```

Then open the app, tap the patch bar (top), and choose:

- **IMPORT FOLDER**: pick `My Sounds` (desktop Chrome/Edge). Every sub-folder becomes a patch.
- **IMPORT ZIP**: zip the same folders and import the zip. This also works on phones. Put the zip on the phone through Google Drive, WhatsApp, USB, etc.
- **FILES -> PATCH**: pick any audio files, name the patch.
- If a folder has more than 8 sounds, the extra ones become "Name 2", "Name 3", ...

Sounds are sorted by file name, so number them (`01`, `02` ...) to control which pad gets which sound.

## 4. Switching patches while playing

- Tap the arrows or the patch name on screen.
- Keyboard: Left / Right arrow (or `[` and `]`).
- NUX pad: open **PAD EDIT**, scroll to the MIDI panel, tap **LEARN NEXT** or **LEARN PREV**, then hit a MIDI note on your hardware. If your hardware sends Program Change messages, program 0 loads patch 1, program 1 loads patch 2, and so on.

## 5. Backups and moving between devices

- **EXPORT ALL** downloads one zip with every patch (sounds + settings). Import that zip on another device to copy everything.
- Each patch row also has an export button for a single patch.
- Keep a backup zip: browsers can clear stored data if the phone runs very low on space.

## Notes

- Hardware MIDI: works in Chrome/Edge on desktop and Chrome on Android (USB OTG cable). iPhone/Safari has no Web MIDI, so on iPhone you play by touch.
- Pad settings (volume, pitch, reverb, delay, filter, pan, sound layers) are saved per patch automatically.
- When you replace `index.html` on your host, also change `VERSION` in `sw.js` (for example to `dp2000-v5`) so phones update.

## 6. Cloud Sync + Hosting on GitHub & Vercel

1. **Create a free Supabase project** at https://supabase.com
   - Open **SQL Editor** and run the contents of `supabase_schema.sql` (creates the `patches` table, Row-Level Security policies, and private `dp2000-samples` bucket).
   - Copy your **Project URL** and **Anon / Publishable Key** from **Project Settings -> API**.
   - *(Optional)* Under **Authentication -> Providers -> Email**, turn off *Confirm email* if you want instant sign-up without email verification.
2. **Push this folder to GitHub**:
   - Initialize git inside this folder, commit the files, and push to a GitHub repository.
3. **Host on Vercel**:
   - Go to https://vercel.com -> **Add New Project** -> import your GitHub repo (leave Build Command empty, Output Directory `.`).
   - Add two **Environment Variables** in Vercel:
     - `SUPABASE_URL` = your Supabase Project URL
     - `SUPABASE_ANON_KEY` = your Supabase Anon Key
   - Deploy! Open your Vercel URL on any device, click **CLOUD**, sign in, and tap any cloud patch to save it to local storage and play immediately.
