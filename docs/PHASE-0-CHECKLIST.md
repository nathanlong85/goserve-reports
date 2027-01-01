# Phase 0 checks

The point of these checks is to find out, before building more, whether her Chromebook lets the
app install, work offline and save to a Google Drive folder.

## Set up GitHub (once)

Merge all the phase 0 pull requests first. A release only deploys what is already on `main`.

1. Open the repository's **Settings**, then **Pages**. Under **Source**, choose **GitHub Actions**.
2. Open **Settings**, then **Environments**, then **github-pages** (if it is not listed, create it
   with that exact name). Under **Deployment branches and tags**, choose **Selected branches and
   tags**, then add a rule of type **Tag** with the pattern `v*`.
3. Open **Releases**, choose **Draft a new release**, create the tag `v0.1.0` on `main` and
   publish it.
4. Open the **Actions** tab and wait for **Deploy** to finish. The page will be at
   https://nathanlong85.github.io/goserve-reports/

## On the Chromebook

The address is https://nathanlong85.github.io/goserve-reports/

| Step | What should happen | Worked? |
|---|---|---|
| Open the page | Version shows v0.1.0, and "Ready to work offline: yes" appears | |
| Press **Install this app**, or use the install icon in the address bar | It opens in its own window | |
| Press **Choose folder** and pick a Google Drive folder | "Connected to" and the folder name | |
| Press **Save a test file** | "The app read it back and it matches" | |
| Look in Google Drive on another device | The file is there | |
| Turn Wi-Fi off, close the app and open it again | It still opens | |
| Save a test file while Wi-Fi is off | It saves, and reaches Drive later | |
| Restart the Chromebook and open the app | The folder is remembered | |
| Press **Reconnect folder** if it appears, then save | It saves | |
| Press **Choose a different folder**, pick a folder you have not used before, and say no to the permission question | "No folder was chosen", and the earlier folder is still shown | |

Also try the same page on the Windows laptop and in Chrome on the Mac.

## After a later release

The installed app updates quietly. Open it, close it, then open it again. The version number at
the bottom of the page should then be the new one.

## If something does not work

Write down the exact words on the screen and what you did just before. Also note whether the
Chromebook is managed by a school, business or church account, because that can block installing
or saving.
