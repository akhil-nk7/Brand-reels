# Brand Reels

**Make short vertical videos in your own brand, with your own character, by talking to Claude.**
You approve a script and record the voice. Claude makes the captions, backgrounds, character and last screen, and gives you a finished MP4.
No coding needed.

![Three frames from one test video](docs/example-video.jpg)

*Example made for an invented bakery. Your videos use your logo, colours and character, and every video gets its own pictures from its own topic.*

## Before you start

| You need | Notes |
|---|---|
| A Windows PC | Only tested on Windows |
| Claude Code | For example the Code tab in the Claude desktop app. Your Claude plan must include it |
| Node.js and FFmpeg | Free. The installer offers to get them if they are missing |
| Your logo | Light coloured, with a see-through background |

## Install

1. On this page click the green **Code** button, then **Download ZIP**.
2. Right-click the downloaded file and choose **Extract All**. Don't start anything from inside the zip.
3. Open the new folder until you see **INSTALL.cmd**, and double-click it. It can take a few minutes.
   Windows may show a warning because the file comes from the internet: *More info*, then *Run anyway*, if you trust this page.
4. A folder called **My Brand** opens. Put your logo in `1 Logo`, then fill in `BRAND FORM.txt` and save it.
5. Open Claude Code and type: **set up my brand**

Claude tells you if something is missing and shows you the result to approve.

## Make your first video

Type in Claude Code: **make a reel about** and your topic. Then:

1. Claude writes a script. You approve it.
2. You record the voice and give Claude the MP3 or WAV file.
3. Claude shows you pictures of the video. You say what to change.
4. You get the finished MP4 in `Brand Reels\Videos`.

**The full guide is in [GUIDE.md](GUIDE.md):** characters, fonts, sounds, several brands, tips, and what to do when something goes wrong.

## What it puts on your PC

| Place | What |
|---|---|
| `C:\Users\<your name>\Brand Reels` | Your brand folder, your videos, and the engine that draws them |
| `C:\Users\<your name>\.claude\skills\brand-reels` | The instructions that teach Claude how to use it |

**Update:** download the new version and run INSTALL.cmd again. Your brand and videos stay.
**Remove:** delete those two folders. Save the videos you want to keep first.

## What is in this repository

| File or folder | For whom |
|---|---|
| `INSTALL.cmd`, `START HERE.txt` | You. This is where you begin |
| `GUIDE.md` | You. The full guide |
| `SKILL.md`, `CLAUDE.md`, `references/` | Claude. You don't need to open these |
| `engine/`, `install.mjs` | The program. You don't need to open these |

## Please note

- Use only logos, fonts, characters, music and sounds you are allowed to use. No sounds or music are included.
- The videos are drawn with [Remotion](https://remotion.dev/license). It is free for individuals and small companies; larger companies need their own licence.
- This is an independent project. It is not made by Anthropic or Remotion.

-Brand Reels: how to install (Windows)

1. Get Claude Code. Install the Claude desktop app from claude.ai/download and sign in. Your plan must include Claude Code.

2. Download Brand Reels. Open https://github.com/akhil-nk7/Brand-reels, click the green Code button, then Download ZIP.

3. Unzip it. Right-click the file → Extract All.

4. Install. Open the new folder until you see INSTALL.cmd, then double-click it.

If Windows shows a warning: More info → Run anyway.
If it asks to install Node.js or FFmpeg, press Y. When that finishes, close the window and double-click INSTALL.cmd again. You may have to do this twice, once for each.
Wait until it says Done.

5. Add your brand. A folder called My Brand opens. Put your logo in 1 Logo, then fill in BRAND FORM.txt and save. You need at least your brand name, main colour, logo and character type.

6. Start. Open the Claude app, go to the Code tab, choose the folder Brand Reels (in C:\Users\<your name>) and type: set up my brand

7. Make a video. After you approve your brand, type: make a reel about and your topic.
