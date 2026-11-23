# SO-ARM102: research memo

*Nov 21, 2026. What Robonine's [SO-ARM102](https://github.com/roboninecom/SO-ARM102) robot arm is, why it was made, how it improves on SO-101, and where it falls short. Most numbers come from Robonine's own tests. No independent long-term reviews were found yet.*

## What it is

- **The open-source successor to SO-ARM100 and SO-ARM101.** It's a leader-follower pair for LeRobot teleoperation and imitation learning: 5 joints plus a gripper.
- **Same joint layout as SO-101.** SO-101 datasets, policies and the `so101_leader` config carry over.
- **Price:** $389 for a kit (unassembled, ships from China). A DIY build is about $388 in parts and filament.
- **Licenses:** hardware CERN-OHL-P-2.0, software Apache-2.0, docs CC BY 4.0.

## Why it was made

Robonine rebuilt the arm "where SO-ARM101 ran out of stiffness, speed and reach." SO-101's known weak spots:

- A PLA frame that flexes
- A single angled jaw that rolls objects as it closes
- Only 220° base rotation

The gripper builds on Robonine's earlier parallel-gripper add-on for the 100 and 101.

## How it's better (vendor figures)

| | SO-101 | SO-102 |
|---|---|---|
| Frame | PLA | PET-CF with a topology-optimized lattice |
| Tip deflection, 300 g, extended | 7.5 mm | 3.4–3.9 mm (~0.3 mm if annealed) |
| Shoulder/elbow servos | STS3215, 45 rpm | STS3250, 75 rpm (+67%) |
| Rated payload | 150 g | 300 g |
| Base rotation | 220° | 352° |
| Reach | 441 mm | 483 mm (473 mm behind base vs 377 mm) |
| Gripper | One angled jaw, ~56 mm max | Parallel jaws, 0–85 mm |
| Noise at 1 m | 70 dB | 60 dB |
| Base play (est. accuracy) | ±2.96 mm | ±1.85 mm |

The follower uses a mix of STS3235, STS3250 and ST-3215 servos on 12 V. The leader is all STS3215 on 5 V, the same as an SO-101 leader.

## How it's worse (critiques and caveats)

- **Price:** About 2.6× an SO-101, per a Czech reseller (~$340 per pair vs ~$130 per arm). The faster servos are most of the extra cost. Robonine is now working on a cheaper version that's more compatible with SO-101.
- **Harder to print:** PET-CF and PETG-CF instead of PLA, and about 52 h of printing per pair. Annealing stiffens parts but makes them brittle. The docs don't say whether a hardened nozzle or enclosure is needed.
- **Accuracy still being tuned:** With the servos' stock control (PID) settings, the tip sagged ~50 mm at full reach under its own weight. Tuned settings bring that to ~5 mm.
- **The stiffness test was frame-only:** Both arms used dummy servos in the middle joints, so motor sag isn't counted.
- **Assembly friction (the authors' own list):**
  - Use booklet v0.8. Older ones show the wrong controller and gripper parts.
  - Several M2 screws are hard to reach.
  - Gripper clamps are sized for 6.1 mm rods and fit tight.
  - Two booklet steps are in an awkward order.
  - Check servo cable lengths before closing each joint.
  - [Issue #34](https://github.com/roboninecom/SO-ARM102/issues/34) reports the gripper bolts are too short.
- **Loose leader joints:** The fix is rubber O-rings between each servo and its horn.
- **Two power supplies:** 12 V for the follower, 5 V for the leader, and swapping them damages servos. The leader's smaller range doesn't scale to the follower's full range.
- **Gaps:**
  - No ROS 2, MoveIt or Gazebo support yet (open requests #60–63).
  - The leader's license isn't settled.
  - There's no official assembled weight.
  - The docs disagree on some numbers (3.4 vs 3.9 mm).

> **Bottom line:** The 102 is mostly a better follower. The leader is basically the same as an SO-101's. If wobble or the gripper is your problem, it fixes that, but at much higher cost and with a fussier build. If you already own an SO-101, either wait for Robonine's lower-cost revision or add their parallel gripper (~$50 in parts).

## Sources

- [roboninecom/SO-ARM102 on GitHub](https://github.com/roboninecom/SO-ARM102)
- [Robonine kit page](https://robonine.com/shop/so-arm102-robotic-arm-kit/)
- [SO-ARM102 GitHub issues](https://github.com/roboninecom/SO-ARM102/issues)
- [Growbotics project page](https://robotics.growbotics.ai/projects/hardware/so-arm-102)
- [printedrobotics.cz SO-102 kit](https://printedrobotics.cz/en/kit/so102/)
- [3DPrinting.com on Robo Nine](https://3dprinting.com/news/robo-nine-starts-printing-first-fifty-robot-leader-arms/)
- [Robonine on X: open-source announcement](https://x.com/robo_nine/status/2093329115814277478)
- [Robonine on X: cost and compatibility work](https://x.com/robo_nine/status/2115142118867951672)
- [Parallel gripper repo](https://github.com/roboninecom/SO-ARM100-101-102-Parallel-Gripper/blob/main/docs/i18n/en/README.md)
