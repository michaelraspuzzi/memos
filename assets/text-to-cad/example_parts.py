"""Example print files (run: pip install build123d; python3 example_parts.py out)

Example print files for the Text to CAD workshop, written as build123d code.

Each part is a few lines with its key numbers at the top, so a participant
(or Claude) can change one number and rebuild. Exports STEP + STL.
"""
import sys
from pathlib import Path
from build123d import *

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)


def save(part, name):
    export_step(part, str(OUT / f"{name}.step"))
    export_stl(part, str(OUT / f"{name}.stl"))
    bb = part.bounding_box()
    print(f"{name}: {bb.size.X:.1f} x {bb.size.Y:.1f} x {bb.size.Z:.1f} mm, {part.volume/1000:.1f} cm3")


# 1) Labware: an open-frame 2 x 3 rack for 1.5 mL microcentrifuge tubes.
ROWS, COLS = 2, 3
PITCH = 15.0        # mm between tube centres
HOLE = 11.2         # mm: a 1.5 mL tube body is about 10.8 mm across, plus clearance
HEIGHT = 15.0       # mm: the tube rests on the floor, the top plate holds it upright
TOP, FLOOR, SIDE = 2.4, 1.2, 1.6   # top plate, floor and side wall thickness
L = COLS * PITCH + 4
Wd = ROWS * PITCH + 4
with BuildPart() as rack:
    Box(L, Wd, FLOOR, align=(Align.CENTER, Align.CENTER, Align.MIN))                       # floor
    with Locations((0, 0, HEIGHT - TOP)):
        Box(L, Wd, TOP, align=(Align.CENTER, Align.CENTER, Align.MIN))                     # top plate
    with Locations((-(L - SIDE) / 2, 0, 0), ((L - SIDE) / 2, 0, 0)):
        Box(SIDE, Wd, HEIGHT, align=(Align.CENTER, Align.CENTER, Align.MIN))               # two end walls
    with BuildSketch(Plane.XY.offset(HEIGHT)):
        with GridLocations(PITCH, PITCH, COLS, ROWS):
            Circle(HOLE / 2)
    extrude(amount=-TOP, mode=Mode.SUBTRACT)
save(rack.part, "tube_rack_2x3_1p5ml")


# 2) Fun: a round badge / logo pin with raised text, and a pocket for a glue-on pin back.
LINE1, LINE2 = "HELLO", "MY NAME IS"
NAME = "ADA"
DIA, BASE, RAISE = 50.0, 3.0, 1.2
with BuildPart() as badge:
    Cylinder(DIA / 2, BASE, align=(Align.CENTER, Align.CENTER, Align.MIN))
    top = badge.faces().sort_by(Axis.Z)[-1]
    with BuildSketch(Plane.XY.offset(BASE)):
        Circle(DIA / 2 - 1.5)
        Circle(DIA / 2 - 3.0, mode=Mode.SUBTRACT)          # raised rim
        with Locations((0, 12)):
            Text(LINE1, font_size=6, font_style=FontStyle.BOLD)
        with Locations((0, 5)):
            Text(LINE2, font_size=4)
        with Locations((0, -7)):
            Text(NAME, font_size=12, font_style=FontStyle.BOLD)
    extrude(amount=RAISE)
    with BuildSketch(Plane.XY):
        Rectangle(26, 6)                                   # pocket for a 25 mm pin back
    extrude(amount=1.0, mode=Mode.SUBTRACT)
save(badge.part, "name_badge_50mm")


# 3) Combine: a tilted desk stand for a square dev kit (default fits M5Stack CoreS3, 54 x 54 x 16 mm).
KIT_W, KIT_T = 54.0, 16.0      # kit width and thickness
GAP = 0.4                      # fit clearance per side
TILT = 15                      # degrees back from vertical
CABLE = 14.0                   # USB-C cable slot width
W, D, H = KIT_W + 2 * GAP + 6, 30.0, 10.0   # low walls so the screen stays visible
SLOT_T = KIT_T + 2 * GAP
with BuildPart() as stand:
    Box(W, D, H, align=(Align.CENTER, Align.MIN, Align.MIN))
    # angled slot the kit drops into, 4 mm above the bed, open at the top
    with Locations(Location((0, 8 + SLOT_T / 2, 2.4), (TILT, 0, 0))):
        Box(KIT_W + 2 * GAP, SLOT_T, 60, align=(Align.CENTER, Align.CENTER, Align.MIN), mode=Mode.SUBTRACT)
    # cable slot through the front under the kit
    with Locations((0, 0, 2.4)):
        Box(CABLE, 30, 30, align=(Align.CENTER, Align.MIN, Align.MIN), mode=Mode.SUBTRACT)
    # chamfer the front top edge so the screen is not hidden
    fillet(stand.edges().filter_by(Axis.X).sort_by(Axis.Z)[-1:], radius=2)
save(stand.part, "devkit_stand_cores3")
