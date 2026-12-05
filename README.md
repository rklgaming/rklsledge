# Frostpeak Sled Park - guide

The guide for **Frostpeak Sled Park**, a FiveM map and script: a snow island off the west coast of Los Santos, joined to the
Great Ocean Highway by a 463 m bridge, with a 2.75 km sled run, two loops and three jumps, sleds, snowboards and ice skates,
a cable car, a Christmas plaza, races, tournaments, a big screen and fireworks.

**Open the interactive guide:** https://rklgaming.github.io/rklsledge/

**Get it on Tebex:** https://rkscripts.tebex.io/package/7856702

**Watch the video:** https://youtu.be/AUFrW2J8tR0

[![Frostpeak Sled Park for FiveM - sleds, snowboards, races & fireworks](https://i.ytimg.com/vi/AUFrW2J8tR0/hqdefault.jpg)](https://youtu.be/AUFrW2J8tR0)

The guide has the map of the park with coordinates, the gear, the ways to play, the keys, install steps with a `server.cfg`
generator, the admin rules, every command, a fix-it helper and the change list.

## What is in this repository

Only the guide: the page in `docs/`, its pictures and this README. **No part of the map or the script is here.**
The map and script are sold on Tebex: https://rkscripts.tebex.io/package/7856702

## Quick install

1. Copy `rklfrostpeak_map` into your maps folder and `rklfrostpeak` into your scripts folder.
2. OneSync on, game build 3258 or newer.
3. In `server.cfg`:

   ```cfg
   ensure rklfrostpeak_map
   ensure rklfrostpeak
   add_ace group.admin rklfrostpeak.admin allow
   ```

4. Restart the server and drive to the bridge at X -3045, Y 214 on the Great Ocean Highway.

When you update, never overwrite `rklfrostpeak/data/` - it holds your live settings, places and firework shows.

The Christmas plaza in the resort yard is part of the map. Coming from 1.5.0 or older, delete the old
`rklfrostpeak_xmas` folder - otherwise the plaza shows twice.

The full steps and the framework notes are in the guide.

## Credits

Every model, texture and picture of Frostpeak was made for it.
