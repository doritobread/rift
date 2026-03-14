# rift! — Game Overview

> "Race your friends through your own dungeon. Same start. Same finish. Everything in between is yours."

---

## The Core Idea

rift! is a browser-based ARPG where you race friends through dungeon runs in real time. Each player gets their own private instance of the same dungeon, generated from a shared seed so the layout, enemies, and bosses are identical for everyone. A live sidebar — borrowed from osu!'s multiplayer — shows kill progress, boss health, and elapsed time for all players simultaneously. First to kill the Final Guardian wins.

It's not co-op and it's not PvP. Players never interact directly. The competition is parallel: same dungeon, same start time, fastest clear wins.

---

## How a Run Works

**Lobby:** Host invites friends (up to 12 players), sets the rift tier, and everyone picks their build. More players in the lobby means better loot for everyone — the bonus scales up to 12 players with diminishing returns past 4.

**The run:** WASD movement, mouse aim, 4 active skills, a dash ability, and one passive. Dungeons are built dense — there's always something to kill. The map uses a spine-and-ribs layout: a main path from spawn to the end boss, with branches off the sides for extra mob density and elite packs.

**Two bosses:** At roughly the halfway point (50% mob count), a Lesser Guardian spawns in a dedicated boss room on the main path. It has its own health bar, spawn animation, and a meaningful item drop. When any player kills it, the sidebar notifies all other players. At 100% mob count, the Final Guardian spawns — this is the race's finish line.

**Results:** After someone wins, a results screen shows everyone's clear time, rank, and loot highlights from the run.

---

## Loot and Gear

Gear rarity goes: **Grey → Blue → Yellow → Legendary → Set Piece**

Each tier feeds the next. Grey items give crafting materials. Blues can be upgraded. Yellows have multiple random affixes. Legendaries have unique effects that change how builds work. Set Pieces are endgame — coordinated bonuses across multiple slots that define complete playstyles.

Stats are rolled randomly within a range. Two Legendaries of the same type can have very different numbers. Finding a higher roll of something you already have is always meaningful.

**Loot sources:**
- Competitive lobby: base loot + bonus scaling with party size (2x at 4 players, up to 2.5x at 12)
- Solo: same dungeons, base loot — no bonus, but no competition either
- Mat Rift: a 2-3 minute timed run with no Final Guardian, built for crafting material farming. Dense mobs, ends with a Lesser Guardian, material drop rate scales with kill percentage at the timer

---

## The Passive System

Before each run, you pick one passive ability from a random draft of 3. New players get pure RNG. As you play more, you unlock keepsakes for specific passives — equip one before a run and that passive is guaranteed to appear in your draft pool.

During the run, rare mobs drop passive upgrade fragments and elite pack kills offer upgrade choices. Upgrades add new behaviors to your passive, not just stat increases.

When you kill the Lesser Guardian, you get a choice:

- **Path A:** Upgrade your current passive (choose which upgrade tier)
- **Path B:** Swap to any passive in the game, but it starts at weak base stats

Path B exists as a recovery option for bad RNG at the draft. The second half of the run has upgrade drops that can bring a Path B passive up to a competitive level — but it requires killing elites to find them.

---

## Classes

Classes are designed around a specific fantasy, not around balance. There will be strong classes and weak ones. Weak classes become community challenge content. Every class has at least one mechanic unique to it.

Launch classes are Mage and Barbarian.

### Mage

High damage, low survivability. Uses mana for both abilities and the dash — the dash is a teleport, not a free roll, so every escape costs resources.

Pick 4 skills from a pool of 8:

| Skill | Description |
|-------|-------------|
| Fireball | Projectile with a small AoE explosion on impact. Low mana cost, fast cast. Primary clear tool. |
| Frost Nova | AoE burst centered on the player. Slows all nearby enemies. |
| Chain Lightning | Projectile that bounces between up to 3 enemies. Strong in dense packs. |
| Meteor | Delayed ground-target AoE with a visible telegraph. High damage on a slow cooldown. |
| Arcane Bolt | High single-target damage projectile. Slow cooldown, high mana cost. Good for boss phases. |
| Blizzard | Channeled AoE at a target location. Hold to sustain damage on a patch of ground. |
| Flame Wave | Forward fire cone. Mid-range, good for corridor-shaped mob packs. |
| Static Field | 360 burst that reduces all nearby enemies' current HP by 15%. Scales off enemy HP, not spell power — disproportionately strong on elites and bosses. |

Passives: Arcane Surge (every 5th cast deals 50% bonus damage) / Frost Armor (enemies that hit you are slowed for 2s) / Mana Void (kills restore 5 mana)

---

### Barbarian

Melee only. Free dash with no resource cost. Designed to stay in the middle of a pack.

Pick 4 skills from a pool of 8:

| Skill | Description |
|-------|-------------|
| Cleave | Fast cone swing in front of the player. Short cooldown. Main mob clear. |
| Whirlwind | Channeled AoE around the player while held. Drains mana. |
| Ground Stomp | AoE knockback with a brief stun. Creates space when surrounded. |
| War Cry | Self-buff: increases damage and attack speed for 4 seconds. |
| Rend | Cone attack that applies a bleed DoT. Low immediate damage, good sustained damage on elites. |
| Frenzy | Self-buff: large attack speed increase for 5 seconds. Pairs with Cleave. |
| Seismic Slam | Wide cone ground slam. Slower and harder-hitting than Cleave. |
| Battle Shout | Self-buff: grants a temporary absorb shield (overhealth). Only defensive active in the kit. |

Passives: Blood Rage (kills grant stacking move speed for 3s) / Iron Skin (taking damage grants damage reduction stacks, max 5) / Battle Momentum (hitting 5 enemies consecutively reduces all cooldowns by 1s)

---

## Account Progression

Seasons follow a full reset model similar to Diablo 3. New season means fresh characters and a fresh economy. Previous season characters move to an Eternal realm that stays active but doesn't get seasonal content.

Three account-wide systems persist across seasons and all characters:

**Shared material stash:** Crafting materials are not character-bound. Any character on the account can access them. Seasonal materials are seasonal; Eternal materials stay permanently.

**Account bonuses:** After hitting the level cap, playing any character earns account XP. Account XP unlocks bonuses like +% material find rate and +% crafting success rate. These bonuses carry into new seasons at 50% of their Eternal value. No damage or health bonuses — the intent is to make the game easier to engage with, not to create permanent power gaps.

**Shared unlock library:** Every gear identity (item type + affix combination) you've ever found or crafted is permanently registered to the account. Re-crafting a registered identity costs significantly fewer materials. The item still has to be crafted — the library lowers the material cost, not the requirement.

The goal with these systems: a player returning for a second season should be able to gear an alt character in a few hours rather than a full weekend.

---

## Competitive Features

**Daily seed:** A shared dungeon seed that resets every 24 hours. All players worldwide play the same map. Personal best is tracked with a global leaderboard.

**Weekly featured seed:** A curated seed selected for interesting layout properties. Community leaderboard. Top % finishers get seasonal cosmetic rewards.

Every run tracks detailed performance data in the background: damage dealt, kill speed, elite clear times. This data is the foundation for a score attack mode (ULTRAKILL-style letter grades per run) planned for a future season.

---

## Business Model

Free to play.

**Season Pass** (~$10 per 90-day season): Cosmetic rewards track — skins, portraits, visual effects. A paid tier adds QoL features like auto-sort and expanded shared material storage cap. No gameplay power at any tier.

**Bank Space Subscription** ($5/month): Additional inventory and bank tabs. The base game ships with enough storage to play normally. This is for players who want to hoard more aggressively.

No pay-to-win.
