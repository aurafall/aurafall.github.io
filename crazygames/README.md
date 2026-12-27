# Aurafall for CrazyGames

Builds the CrazyGames version from the website's own files. The website isn't changed.

After a game update, bring this branch up to date and rebuild:

```bash
git merge main
cd crazygames && npm install
node build.mjs .. out
cd out && zip -r ../aurafall_crazygames.zip .
```

The build also makes `out_single/index.html`: the same game as one file, for uploading from a phone.

If an edit no longer matches the game's code, the build stops and says which one.

What's different from the website:

- No accounts, leaderboard, player goal or outside links. CrazyGames doesn't allow outside sign-in.
- Saves go to the player's CrazyGames account (the SDK's data module), or the browser if they're signed out.
- No fullscreen button, because CrazyGames has its own.
- No Jackpot aura, because its slot reels could break the age-12 rule.
- Text is never under 11 px, with a tighter layout for small windows.
