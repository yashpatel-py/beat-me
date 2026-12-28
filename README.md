# Beat Me

**Claude studied how I play, then built a game to beat me.**

This is the game from my YouTube video **"Claude Studied How I Play, Then Built a Game to Beat Me"** on [No Bluff Builds](https://www.youtube.com/@nobluffbuilds).

It's a troll platform game with 3 levels. After each level, Claude read a log of how I played, then built the next level around my habits. I didn't write any code.

**[Play it in your browser](https://yashpatel-py.github.io/beat-me/)**

![The first screen of level 1](images/level1.png)

## Play it

You need a computer with a keyboard. **[Play it here](https://yashpatel-py.github.io/beat-me/)**, or download it:

1. Click the green **Code** button at the top of this page, then **Download ZIP**.
2. Unzip the folder.
3. Double-click `level1.html`. It opens in your browser and works offline.
4. Then try `level2.html` and `level3.html`.

| Key | What it does |
|---|---|
| Left and right arrows | Run |
| Space | Jump |
| R | Restart the level |
| M | Sound on or off |

You get 10 minutes per level. The clock starts when you press an arrow key or Space, and it keeps running when you die. Don't refresh the page, because that wipes your clock, your deaths and your play log.

Levels 2 and 3 were built to trick me, so your worst traps may be different from mine. Tell me in the video comments how many times you died.

## The rules

1. I get 10 minutes per level. If I reach the door, I get 1 point. If the time runs out, Claude gets it.
2. Every level must be possible. Claude has to build a bot that beats it with the same keys I have.
3. Every trap works the same way every time. Nothing is random.

## Make your own

### What I used

- **Model:** Claude Opus 5.6
- **App:** Claude desktop app, **Code** tab, in a new empty folder
- **Effort:** Medium
- **Permission mode:** Auto
- **Fast mode:** Off

Each level took Claude between 5 and 9 minutes to build.

**Look away while Claude builds.** The traps are written in the code, and the code shows up in the chat.

### Prompt 1: build level 1

```text
Build me a troll platform game that runs in my browser. I'm playing it for a YouTube video, and your goal is to beat me.

The game:
- 1 HTML file called level1.html. Draw everything in code and make the sounds in code. Download nothing.
- Side view, 1 screen. I start on the left and have to reach the door on the right.
- Arrow keys to run, Space to jump, R to restart.
- It looks easy, but it's full of traps that trick me. Make the deaths funny, and make it look polished.
- Show the level number, my deaths and a 10-minute countdown, big enough to read in a video. The countdown keeps running when I die or restart. If it reaches 0, you win.

Fair rules:
- Every level must be possible. Write a bot that beats it with the same keys I have, and check that it wins before you give me the level.
- Every trap works the same way every time, so I can learn it.
- When I win or run out of time, show a "Watch the bot win" button. It plays the bot's run on the same level and shows which keys it presses.

Learn from me:
- Record where I jump, where I stop, and where and how I die.
- When I win or run out of time, show a "Copy play log" button. I'll paste the log to you, and you'll use it to build the next level.

Build only level 1 now. Don't tell me where the traps are. When it's ready, tell me the bot's time and how to open the game.
```

### Prompt 2: after every level

Play the level, press **Copy play log**, and paste the log into this prompt.

```text
[I beat / I ran out of time on] level [NUMBER]. Here's my play log:

[PASTE THE LOG]

First, tell me in 3 short sentences what you learned about how I play. I'll read them aloud.

Then build level [NEXT NUMBER] as a new file, level[NEXT NUMBER].html. Use my habits against me, and make it harder than the last level. Keep the look, the buttons and all the fair rules. Test it with the bot, and don't tell me where the traps are.
```

### Prompt 3: when the game is over

Paste your last play log first, then this.

```text
Now you can tell me everything. Which of my habits did you use against me, and which trap used each one? Give me a short list in plain words. Then tell me 1 thing you got wrong about me.
```

### If something breaks

I didn't need this one, but here it is.

```text
Something is broken in level [NUMBER]: [WHAT HAPPENED].

Fix only that. Don't make the level easier or harder. Test it again with the bot, and tell me in 1 sentence what was wrong, without telling me where the traps are.
```

## How it learns about you

Claude didn't train itself on me. It read a list of my moves and planned around it.

The game writes down every try: where you jump and how long you hold the key, where you stop, where you turn around, and where and how you die. The log stays on your computer. It only goes somewhere if you press **Copy play log** and paste it.

## Did Claude cheat?

You can check. When you win or run out of time, press **Watch the bot win**. The bot plays the same level, and you can see which keys it presses.

You can also test every level without playing it, if you have [Node.js](https://nodejs.org):

```text
node bot/level1-bot.js
node bot/level2-bot.js
node bot/level3-bot.js
```

Each one should say `BOT WINS`.

## What's in this repo

| File | What it is |
|---|---|
| `index.html` | The page where you pick a level |
| `level1.html` | Level 1: Claude knows nothing about me yet |
| `level2.html` | Level 2: built from my level 1 log |
| `level3.html` | Level 3: built after my level 2 log |
| `bot/` | The bots that prove each level is possible. **Spoilers: they know where every trap is** |

## My results

<details>
<summary><b>Spoilers: watch the video first</b></summary>

<br>

| Level | Who got the point | My deaths | My time | Bot's time |
|---|---|---|---|---|
| 1 | Claude | 444 | Out of time 3 times, then 3:36 | 11.7 seconds |
| 2 | Me | 131 | 8:05 | 7.0 seconds |
| 3 | Claude | 191 | Out of time | 8.0 seconds |

**Final score: 2 to Claude, 1 to me. 766 deaths.**

I beat level 1 on my 4th try, after 129, 134, 131 and then 50 deaths. The rule says 10 minutes, so Claude keeps that point. The plan was 5 levels, but I gave up on level 3.

**What Claude said after level 1** (it only saw the log of my 4th try)

> You died 50 times, and 44 of those were on the same little spikes.
> You run flat out, and even your quickest tap jump is a bit too big.
> But when something scares you, you stop, back up and think, and that's how you beat me.

**What Claude said after level 2**

> Out of 131 deaths, 117 came in the opening sprint.
> Once you get past the fast part, you slow down, stand still and work it out, and you only needed seven visits up there to win.
> And your taps got shorter, so now you do tiny jumps on autopilot.

**What Claude got wrong**

It thought I would keep doing tiny jumps, so it built the first gap in level 3 to punish that. The gap killed me 84 times, but Claude counted only about 3 of those as short jumps. In its words: "Your real problem was when you jumped, not how big the jump was."

</details>

## About No Bluff Builds

I build things with AI on camera and show what really happens, including the parts that fail. Expect AI tips, trading algos and backtests, websites, new tools and new AI models.

- **Channel:** [youtube.com/@nobluffbuilds](https://www.youtube.com/@nobluffbuilds)
- [I Asked AI to Build a Trading Algo. Here's the Backtest.](https://www.youtube.com/watch?v=sAMXkJdG7oQ)
- [Claude Opus 5.6: Worth It for Coding? My Honest Test](https://www.youtube.com/watch?v=uV8kS6MI2yI)

**What should Claude build to beat me next?** Tell me in the comments on the video.

---

Nobody paid me for this. Claude wrote the game, and it helped write the video script and this page. The dying was all me.
