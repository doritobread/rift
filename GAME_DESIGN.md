# Game Design Document: ARPG Roguelite with osu-style Multiplayer

## Context

This is a concept-phase design document for an ARPG/roguelite that blends Diablo 3-style Greater Rift gameplay with osu!'s real-time multiplayer spectating model. The core innovation is taking a solo-by-design activity (the rift) and making it simultaneously social and competitive without forcing co-op. Players compete *in parallel*, not together.

---

## Core Identity Statement

> "Race your friends through your own rift. Same start. Same end. Everything in between is yours."

This game is for ARPG players who love the grind, care about their build, and want a social reason to play — without the friction of co-op balance or carry dynamics.

---

## Core Game Loop

### Competitive Loop (Primary)
1. Friends form a lobby (osu-style room, host sets rift tier)
2. Countdown — all players enter their own private rift instance simultaneously, same map seed
3. Each player plays solo in their instance; a live sidebar shows all players' progress (kill %, boss HP, time)
4. Two bosses per run: Lesser Guardian at ~50% mob count, Final Guardian at 100%
5. First player to kill the Final Guardian wins
6. Results screen: times, scores, loot highlights

### Solo Loop
1. Same rift content as competitive, no lobby, no loot bonus
2. Good for build experimentation, learning mechanics, playing at own pace
3. No competitive pressure — valid choice, not a consolation mode

### Mat Rift Loop (Chill Grind)
1. Short timed run (2-3 min), dense mob spawns, pure AoE throughput
2. Ends with a Lesser Guardian as the finale (reward moment, not a wall)
3. No Final Guardian — pure mob clearing
4. Mat drop rate scales with kill % at timer end
5. Repeatable, fast, designed for AoE build optimization

---

## The osu-Style Sidebar

**What it shows during a run (live, visible to all players):**
- Kill progress bar per player (% of rift cleared)
- Boss health when boss phase begins (both Lesser and Final Guardian)
- Elapsed time
- Character portrait + class icon
- Event notification when any player kills the Lesser Guardian (icon flash + timestamp)

**What it does NOT show:**
- Exact build, stats, or abilities (preserve competitive opacity)
- Loot drops (post-game reveal is more satisfying)

**Loot bonus curve (multiplayer incentive):**
- Solo:      baseline (1.0x)
- 4 players: +100% loot quality (2.0x)
- 8 players: +125% loot quality (2.25x)
- 12 players: +150% loot quality (2.5x)
- Diminishing returns past 4, no hard cap — larger lobbies are always strictly better loot

**Score attack data (background-tracked from day 1, not displayed yet):**
- Damage dealt, kills, time-to-kill on elite packs, style score
- Designed now so future "score attack" mode can be toggled in without rework
- Think ULTRAKILL rank system: track SSS through D grades per run, expose Season 2+

---

## Gear & Rarity System

### Tiers
`Grey → Blue → Yellow → Legendary → Set Piece`

Tiers serve three functions:
1. **Visual/tactile feedback:** Loot explosions feel better as you progress
2. **Crafting economy:** Higher tiers require materials from lower tiers (no dead-end drops)
3. **Seasonal freshness:** Season 1 players start at grey; returning players can craft into blue faster via legacy mats

### The Stat Roll System (Hybrid — To Be Finalized)

**Core principle:** A piece of gear has an *item identity* (slot + affixes) and a *roll quality* (numeric ranges). The bank stores the best physical copy per identity.

**Design direction to validate:**
- **Option A (Physical):** You equip the best physical copy. Vendor it = gone. Simple, no abstraction layer.
- **Option B (Memory unlock):** First time a gear identity drops, it's "registered." You can re-craft it at reduced cost using mats. The physical item you equip is just the carrier of your best-registered roll.

**Recommendation:** Start with Option A (physical) for Season 1 — it's simpler to implement and creates natural tension around hoarding vs. vendoring. Layer in Option B as a crafting station upgrade in Season 2 or later ("the Codex of Items").

**ASSUMPTION:** Players will find Option A frustrating if bank space is limited. The $5/month bank space sub must offer a meaningful slot upgrade, not a negligible one.

---

## Account-Wide Progression

Three systems that persist across seasons AND across characters on the same account:

### 1. Shared Material Stash
- All crafting materials are account-wide, not character-bound
- Enables "grind main on weekend, craft alt on weekday" without trading friction
- Seasonal mats are seasonal; eternal mats persist forever

### 2. Account Bonuses (Paragon-Equivalent)
- Grinding grants account XP (not character XP) after level cap
- Account XP unlocks flat stat bonuses: +% gold, +% material find, +% crafting success rate
- NOT: +% damage, +% health (avoid power creep that makes seasonal resets feel pointless)
- Account bonuses carry into each season at a reduced rate (e.g., 50% of eternal account level)

### 3. Shared Unlock Library
- Every gear identity ever found/crafted is permanently registered to the account
- Re-crafting a registered identity costs significantly fewer mats
- The physical item still has to drop or be crafted — the library reduces the mat floor, not the requirement

---

## Seasons

**Model:** Full D3-style reset
- New season = fresh characters, fresh economy
- Old characters migrate to Eternal/Standard realm
- Eternal realm is actively supported but gets no seasonal content

**Seasonal rewards:**
- Cosmetics (portraits, gear skins, pet/companion skins)
- Account unlocks (new crafting recipes that persist to eternal)
- No gameplay power in rewards (cosmetics only for seasonal prestige)

**Alt-friendliness in seasons:**
- Account bonuses carry at 50% into new seasons
- Shared unlock library persists — re-crafting registered gear is fast
- Intent: a player with 3 prior seasons should be able to gear an alt in ~4 hours of play

---

## Class Design

**Philosophy:** Classes are fantasies, not balance targets.

- Each class has a clear identity: the way it FEELS, sounds, and reads on screen
- Power tier is a community conversation, not a dev commitment
- F-tier classes are community speedrun bait and "mastery" content, not failures
- New classes ship with cosmetic showcases that emphasize their fantasy over their damage numbers
- MVP launches with Mage and Barbarian. Architecture supports unlimited future classes.

**Class design checklist (per class):**
- [ ] One-sentence fantasy statement
- [ ] Distinct visual read (can you identify the class from 10 feet away?)
- [ ] Unique resource behavior (MVP: all use mana — architecture allows per-class resources later)
- [ ] At least one mechanic no other class has
- [ ] Skill pool of 8, player picks 4 active slots

---

### Skill Architecture

Every skill is a data entry — no new engine code per skill or class. The engine implements 6 delivery shapes once:

| Shape | Behavior |
|-------|----------|
| PROJECTILE | Fires in aimed direction, travels until hit or max range |
| CONE | Short-range arc in aimed direction |
| AOE_CIRCLE | Radius burst at player position or ground target |
| CHANNEL | Sustained effect while button held, drains mana |
| NOVA | 360° burst from player position |
| BUFF_SELF | Instant effect on caster, no targeting |

New skill = new data entry. New class = new list of skill IDs. Zero new delivery code per class.

---

### Mage

**Fantasy:** "Glass cannon who controls the battlefield from a distance."
**Resource:** Mana (regenerates slowly; spacebar teleport costs mana — class exception to universal dash)
**Skill pool (pick 4):**

| Skill | Shape | Description |
|-------|-------|-------------|
| Fireball | PROJECTILE | Fire, small explosion on impact. Fast cast, low mana. Primary spam. |
| Frost Nova | AOE_CIRCLE | Cold, centered on player. Slows all nearby enemies. Defensive + setup. |
| Chain Lightning | PROJECTILE | Bounces to 3 nearby enemies. Strong in dense packs. |
| Meteor | AOE_CIRCLE | Delayed, telegraphed landing zone. High damage skillshot. |
| Arcane Bolt | PROJECTILE | Arcane, high single-target damage, slow cooldown. Boss-killer. |
| Blizzard | CHANNEL | Cold, sustained AoE at ground target. Hold button, melt stationary packs. |
| Flame Wave | CONE | Fire, medium range. Good for corridor clearing. |
| Static Field | NOVA | Lightning, reduces all nearby enemies' current HP by 15%. Scales off their HP — uniquely strong on elites and bosses. |

**Passive pool (pick 1 pre-run):**
1. **Arcane Surge** — every 5th cast deals 50% bonus damage
2. **Frost Armor** — enemies that hit you are slowed for 2s
3. **Mana Void** — kills restore 5 mana

---

### Barbarian

**Fantasy:** "Unstoppable melee juggernaut who gets stronger the deeper into a pack they go."
**Resource:** Mana (MVP; future: Fury — generates on hit, decays out of combat)
**Skill pool (pick 4):**

| Skill | Shape | Description |
|-------|-------|-------------|
| Cleave | CONE | Physical, short range, fast cooldown. Primary mob clear. |
| Whirlwind | CHANNEL | Sustained AOE_CIRCLE while held. Drains mana. Classic AoE tool. |
| Ground Stomp | AOE_CIRCLE | Knockback + brief stun. Crowd control + breathing room. |
| War Cry | BUFF_SELF | Increases damage and attack speed for 4s. |
| Rend | CONE | Physical, applies bleed DoT. Weak burst, strong sustained on elites. |
| Frenzy | BUFF_SELF | Increases attack speed significantly for 5s. Pairs with Cleave. |
| Seismic Slam | CONE | Physical, wider and slower than Cleave. Ground slam feel. |
| Battle Shout | BUFF_SELF | Grants temporary overhealth (absorb shield). Only defensive active in kit. |

**Passive pool (pick 1 pre-run):**
1. **Blood Rage** — kills grant +10% move speed for 3s (stacks)
2. **Iron Skin** — taking damage grants 1 stack of damage reduction (max 5)
3. **Battle Momentum** — hitting 5 enemies without stopping reduces all cooldowns by 1s

---

## Monetization Model

**Base:** Free to play

**Revenue:**
1. **Season Pass** (~$10/season, ~90 days)
   - Free tier: seasonal cosmetic + 1 account bonus slot
   - Paid tier: full cosmetic track + 2 bonus slots + QoL (auto-sort stash, expanded shared material cap)
   - No gameplay power at any tier
2. **Bank/Inventory Sub** ($5/month)
   - Base: 4 bank tabs, 2 character inventory tabs
   - Sub: +4 bank tabs, +2 character inventory tabs
   - ASSUMPTION: Players will pay for this if the base is genuinely tight, not artificially tight

**Red flag:** If the base bank space is punishing enough to feel coercive, it damages the "non-competitive grinding zone" loop. Monitor this in playtesting.

---

## 5-Component Filter: Competitive Rift Mode

| Component | Status | Notes |
|-----------|--------|-------|
| **Clarity** | Strong | Players know the goal: kill the Guardian first. Sidebar communicates relative progress clearly. |
| **Motivation** | Strong | Friends as competitors. Seasonal leaderboard. Cosmetic bragging rights. |
| **Response** | TBD | Depends on combat implementation. D3-style? Needs tight skill cancels and no input lag. |
| **Satisfaction** | Medium | Guardian kill is the win moment — needs strong feedback: fanfare, results screen, loot reveal. |
| **Fit** | Strong | Parallel instances + sidebar is a natural extension of osu!'s social spectating model. |

**Weakest component to address first:** Satisfaction — the win moment (first Guardian kill) must be dramatic enough to feel worth the race. A results screen with friend rankings, time splits, and loot highlights is mandatory, not optional.

---

## Player Kit

**Controls:** WASD movement + mouse aim. Fully rebindable. Default keybindings: LMB, RMB, 1, 2 for the 4 active skills.

**Skill bar:**
- 4 active skills (LMB / RMB / 1 / 2 by default)
- Spacebar: universal dash. Mages get a mana-cost teleport instead (class exception, not universal)
- 1 passive slot (see Passive System below)

**Resource system:** Mana for all classes in MVP. Architecture designed as a per-class plugin — unique resource types (Fury, Spirit, Dual-resource) can be added per class without touching other classes. Do not hardcode mana as universal in the codebase.

---

## Passive System

**Philosophy:** Starts random, becomes intentional with account progression. Never fully locked in — the run can change it.

### Run Arc
```
LOBBY          → Draft 3 passives (keepsake-weighted). Pick 1.

FIRST HALF     → Rare mob drops: passive upgrade fragments (collect 3 = upgrade)
                 Elite pack kills: guaranteed upgrade offer (upgrade or swap)

LESSER GUARDIAN KILL → Big choice:
  PATH A: Choose upgrade tier for current passive (powerful, committed)
  PATH B: Pick ANY passive at bad base stats (freedom, recovery from bad RNG)

SECOND HALF    → Upgrade drops available regardless of path
                 Path B players hunting elites aggressively for upgrades

FINAL GUARDIAN → Peak passive state
```

### Keepsake System (Account Progression)
- New players: equal weight draft, pure RNG discovery
- After using a passive X times: unlock its keepsake (account-wide)
- Keepsake equipped before run: that passive guaranteed to appear in the draft of 3
- Players still choose from 3 — the keepsake guarantees it's in the pool, not auto-selected

### Passive Upgrade Structure
Upgrades add behavior, not just stats:
- Tier 1: "Your dash leaves a fire trail for 2 seconds"
- Tier 2: "Fire trail duration increased to 4 seconds"
- Tier 3: "Fire trail also slows enemies by 30%"

---

## Map & Rift Architecture

### Target Run Time
- **Target:** 8 minutes
- **Hard floor:** 5 minutes (below this, RNG dominates over skill)
- **Ceiling:** ~11 minutes (above this, "one more" loop breaks down)

### Map Generation: Spine-and-Ribs Layout
```
SPAWN
  │
  ├──[branch: mobs]    ← ribs: optional density, not required for progression
  ├──[branch: mobs]
  │
[LESSER GUARDIAN]      ← on spine, ~50% mob count
  │
  ├──[branch: mobs]
  ├──[branch: mobs]
  │
[FINAL GUARDIAN]       ← end of spine
```

- **Spine:** Main path from spawn to end. Bosses only spawn on spine. Players always move forward after a kill.
- **Ribs:** Branch tiles for mob density, elite packs, passive drops. Optional detours, not dead ends.
- **Tile library:** Predefined tiles with hardcoded connection points. Connectivity guaranteed by construction. Large tiles have mandatory minimum mob slot counts proportional to footprint.

### Mob Density Adjuster (not a rejector)
1. Generate layout from seed (tile assembly)
2. Place base mob density (minimum per tile — no tile is ever empty)
3. Estimate clear time
4. If estimate < 5:30 → add mob packs + elites until target reached
5. Validate connectivity + Guardian placement
6. If validation fails 3x → pull from validated seed bank as fallback

**Validator is asymmetric:** strict floor (< 5:30 = fail), lenient ceiling (< 11:00 = pass). A fast map is a design failure. A slow map is acceptable.

### Boss Encounters

**Lesser Guardian (mid-boss):**
- Spawns on spine at ~50% mob count (~3:30 mark)
- ~40% less HP than Final Guardian
- Distinct boss room tile (architecturally larger)
- Spawn telegraph: 1-2 second delay + visual cue before engaging
- Dedicated HP bar (visually distinct from elite bars)
- On death: hit-stop (3-4 frames), loot explosion, path-forward indicator opens
- Sidebar event: all other players see notification + timestamp

**Final Guardian (end boss):**
- Spawns on spine at 100% mob count (~7:00 mark)
- Full HP — primary test of single-target output
- Same theatrical moment requirements as Lesser Guardian, elevated
- First kill triggers win condition, results screen

**Design pillar:** Clearing mobs is the point. Architecture serves density, not aesthetics. No decorative dead space. The only empty moment is the 2-3 seconds before a Guardian spawns.

### Seeds & Curated Content
- Same seed for all players in a competitive lobby (fair race, no Guardian RNG advantage)
- Seed controls: map layout, mob placement, elite affix rolls, Guardian types
- Validated seeds logged to a bank automatically — daily/weekly featured seeds pulled from this bank
- **Daily seed:** Resets every 24h, personal best tracked, simple global leaderboard
- **Weekly seed:** Featured/hand-picked for interesting layout properties, community leaderboard, seasonal reward for top %

---

## Key Open Questions (To Revisit)

1. **Gear stat system:** Physical (Option A) vs. Memory unlock (Option B) — decide before Season 1
2. **Rift tier selection:** Host sets tier vs. scales to weakest player
3. **Sidebar at 12 players:** Show all 12 or top 5 + your rank? Needs UI decision before implementation
4. **Score attack rollout:** Background data tracked from day 1. Recommend exposing as Season 2 feature or seasonal mechanic
5. **Mat Rift Lesser Guardian tuning:** Should it have reduced HP vs. competitive version? Or optional (extract early at 80% mats)?

---

## Risks & Abuse Cases

- **Pay-to-win perception:** Bank sub must feel like comfort, not necessity. Watch community sentiment closely.
- **Class power disparity complaints:** Must be in public communication from day one — "we don't balance for competitive parity."
- **Competitive lobby AFK/quit:** Sidebar shows "Abandoned" + elapsed time. No impact on other players' runs.
- **Lesser Guardian HP tuning:** Too low = ST builds don't matter. Too high = race pacing breaks. Most iteration-heavy number in the system.
- **Path B passive trap:** If Path B (pick any, bad stats) never catches up to Path A via upgrade drops, no one takes it. Upgrade drop density in second half must be calibrated so Path B is a real gamble, not a guaranteed loss.
- **Elite pack passive drops creating detour meta:** Players may skip mob clearing to hunt elite packs for passive upgrades. Monitor whether this breaks mob density pacing.

---

## Next Steps (Design Phase)

1. Decide gear stat system (physical vs. memory) — affects inventory, bank monetization, crafting design
2. Define account bonus stat list explicitly (what is and isn't included)
3. Prototype sidebar UI — paper mockup of 4, 8, 12 player layouts
4. Define rift tier scaling — how does mob HP/damage scale to keep run time at ~8 min as players gear up
5. Extract game overview appendix to its own shareable `GAME_OVERVIEW.md` file ✓
