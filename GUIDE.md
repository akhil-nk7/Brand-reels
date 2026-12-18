# Brand Reels: the full guide

Make short vertical videos in **your** brand, with **your** character, by talking to Claude.
You approve a script and record the voice. Claude builds the rest: captions, backgrounds, character, cards, last screen.

You don't need to know any code.

## Set up (once)

**What you need**
- A Windows PC.
- **Claude Code**, for example the Code tab in the Claude desktop app.
- **Node.js** and **FFmpeg**, two free helper programs. The installer offers to get them for you.
- Optional: **DaVinci Resolve Studio**, if you like to finish your videos in an editor. Without it you get a finished MP4.

**Steps**
1. Unzip the download. (Right-click, *Extract All*.)
2. Double-click **INSTALL.cmd**. If Windows shows a warning, that is because the file comes from the internet:
   choose *More info*, then *Run anyway*, if you trust where you got it.
3. The folder **My Brand** opens. Put your logo in, and answer the questions in **BRAND FORM.txt**.
4. Open Claude Code and type: **set up my brand**

Claude checks your answers, draws your character if you asked for one, and shows you a picture to approve.

## What is what

After installing you have one folder, `Brand Reels`, in your user folder (`C:\Users\<your name>\Brand Reels`):

| Folder | What it is | Do you touch it? |
|---|---|---|
| **My Brand** | Your logo, colours, fonts, character, sounds and voice | **Yes.** This is your folder |
| **Videos** | Every video you make, one folder each (EP01, EP02 ...) | Take your finished videos from here |
| **engine** | The machine that draws the videos | No. Claude works here |

Inside **My Brand**:

| | What you put in |
|---|---|
| `BRAND FORM.txt` | Name, colours, tagline, character, voice. Type after the colon and save |
| `1 Logo` | Your logo, light coloured, see-through background |
| `2 Fonts` | Your fonts (optional) |
| `3 Character` | Pictures or sketches of your character (optional) |
| `4 Sounds` | Short sound effects (optional) |

Four things are required: **brand name, main colour, logo, and which kind of character you want.**

## Your character

Every brand gets its own. Choose one of three ways in the form:

| Write this | You get | Good for |
|---|---|---|
| **drawn** | Claude designs a new character from your description or sketch. Arms, legs and face all move, and it talks | Most people |
| **pictures** | Your existing character. It talks, walks and flies as one piece, but its arms don't move | You already have a mascot |
| **none** | No character | You only want captions and graphics |

Until your character is drawn you see a grey shape with a **?** on it. That is only a placeholder.

## Make a video

Type this in Claude Code, in your own words:

| You want | Type |
|---|---|
| A video from an idea | *Make a reel about why our bread is baked twice a day* |
| A video from your own script | *Make a reel from this script:* and paste it |
| To change something | *Make the second card red* / *The word at 12 seconds is wrong* |
| A new logo or colour | Change it in My Brand, then: *Update my brand* |
| A different character | *Redraw my character: make it older, with glasses* |

What happens:
1. Claude writes the script. **You approve it.**
2. **You record the voice**: your own voice on your phone, or an AI voice such as ElevenLabs. Give Claude the MP3 or WAV file.
3. Claude builds the video and shows you pictures. **You say what to change.**
4. You get a finished MP4, or a DaVinci Resolve project.

## Get the best results

- **Describe the pictures you imagine.** Five lines are enough: the world, who is alive in it, the first 5 seconds, the craziest moment, how it ends.
  For more control ask Claude for the *visual prompt form*. Leave it out and Claude invents everything.
- **Fill in "True facts" and "How we sound".** Your scripts can only be as specific as these answers.
- **Use a light logo.** The videos are dark.
- **Approve the character before the first video.** Changing it later means making the videos again.
- **Record in a quiet room, with a short pause after every line.** The pauses are how the captions find their place.
- **Check the preview before the final video.** Small changes are quick at that point.
- **Start a new chat for every video.** Long chats get slower and use more of your Claude limit.

## If something goes wrong

| You see | Do this |
|---|---|
| INSTALL closes or says something is missing | Let it install Node.js and FFmpeg, then double-click INSTALL.cmd again |
| "FIX ..." in the brand check | That line tells you exactly what to change in My Brand |
| Will all my videos look the same? | No. Claude invents a new place, objects and colours for each one from its script. Your logo, captions, colours and character stay the same |
| My logo is invisible or in a box | Use a light logo with a see-through background |
| Strange squares instead of letters | Your language needs its own font: put one in `2 Fonts\Text` |
| Anything else | Tell Claude what you see, or paste the message |

## Good to know

- **Getting a newer version:** unzip it and run INSTALL.cmd again. Your brand and your videos stay.
- **More than one brand:** tell Claude *add another brand*. Each brand keeps its own kit and you can switch.
- **Use only logos, fonts, characters, music and sounds you are allowed to use.** No sounds or music are included.
- The videos are drawn with [Remotion](https://remotion.dev/license). It is free for individuals and small companies; larger companies need a licence. Please check its page.
- Mac or Linux: `node install.mjs` may work, but this was only tested on Windows.
