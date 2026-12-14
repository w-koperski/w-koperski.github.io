"""Desk peripherals for the compact computer scene.

Coordinate system (Three.js): X right, Y up, Z toward the viewer, desk at
y = 0.  The computer case occupies x -1..1, front face z = 0, back z = -1.85,
height 2.36, so everything here sits on the desk in front of it (z > 0).

``peripherals(box, tube)`` builds, only through the two callbacks supplied by
the exporter:

* a detailed, sculpted compact keyboard (width 2.08) centred at (0, z=1.1),
* a one-button mouse at x=1.48, z=1.1,
* a blue floppy disk at x=-1.38, z=1.45,
* their cables, including a coiled keyboard cable.

``box(name, material, x, y, z, width, height, depth, bevel=0.01, yaw=0)``
takes centre coordinates and a yaw in radians about Y.
``tube(name, material, points, radius)`` takes a list of (x, y, z) points.
Materials: ivory, shadow, cream, blue, black, gray, metal.
Standard library only (math).
"""

import math


def peripherals(box, tube):
    def B(name, material, x, y, z, w, h, d, bevel=0.01, yaw=0.0):
        box(name, material, x, y, z, w, h, d, bevel=bevel, yaw=yaw)

    # ------------------------------------------------------------------
    # Keyboard: sculpted stepped case.
    # Wedge silhouette is faked with terraced plates rising toward the
    # back (smaller z), since boxes cannot pitch.
    # ------------------------------------------------------------------
    KB_X, KB_Z, KB_W, KB_D = 0.0, 1.10, 2.08, 0.72

    # Rubber feet peeking out under the corners.
    for i, fx in enumerate((-0.92, 0.92)):
        for j, fz in enumerate((0.82, 1.38)):
            B(
                "kb_foot_%d_%d" % (i, j),
                "black",
                fx,
                0.009,
                fz,
                0.18,
                0.018,
                0.12,
                bevel=0.006,
            )

    # Base shell and the shadow seam line around it.
    B("kb_base", "ivory", KB_X, 0.048, KB_Z, KB_W, 0.062, KB_D, bevel=0.028)
    B("kb_seam", "shadow", KB_X, 0.084, KB_Z, 2.05, 0.014, 0.69, bevel=0.005)

    # Key rows, back (row 0) to front (row 4): centre z, terrace top height.
    rows = [
        (0.845, 0.175, 0.105),
        (0.965, 0.165, 0.110),
        (1.085, 0.155, 0.110),
        (1.205, 0.145, 0.110),
        (1.325, 0.135, 0.115),
    ]

    # Terraced body plates under each row (top = plate top, bottom = 0.07).
    for i, (rz, top, _rd) in enumerate(rows):
        h = top - 0.070
        B(
            "kb_plate_%d" % i,
            "ivory",
            KB_X,
            0.070 + h / 2.0,
            rz,
            1.98 + 0.012 * i,
            h,
            0.132,
            bevel=0.010,
        )

    # Back rail behind the top row, with indicator LEDs at the right end.
    B("kb_back_rail", "ivory", KB_X, 0.126, 0.752, 1.98, 0.112, 0.072, bevel=0.012)
    for i, led_mat in enumerate(("blue", "gray", "black")):
        B(
            "kb_led_%d" % i,
            led_mat,
            0.80 + 0.075 * i,
            0.186,
            0.752,
            0.045,
            0.008,
            0.028,
            bevel=0.003,
        )

    # Front wrist lip and a small metal badge on the front face.
    B("kb_front_lip", "ivory", KB_X, 0.096, 1.428, 2.02, 0.052, 0.084, bevel=0.014)
    B("kb_badge", "metal", KB_X, 0.090, 1.472, 0.30, 0.024, 0.010, bevel=0.004)

    # Key layout: five rows totalling 15 units each.
    # (width in units, base material, cap material)
    C = ("cream", "ivory")  # ordinary key: cream stem, ivory cap
    G = ("gray", "gray")  # modifier key
    U = ("blue", "blue")  # accent key
    # Each row written directly as (units, material-pair); every row
    # totals 15 units: blue Esc at the far left of the number row and a
    # wide blue Enter at the right of the home row, as in the reference.
    layout = [
        [(1.0, U)] + [(1.0, C)] * 13 + [(1.0, ("ivory", "cream"))],
        [(1.5, G)] + [(1.0, C)] * 10 + [(1.25, G), (1.25, G), (1.0, G)],
        [(2.0, G)] + [(1.0, C)] * 11 + [(2.0, U)],
        [(2.25, G)] + [(1.0, C)] * 10 + [(1.75, G), (1.0, G)],
        [
            (1.5, G),
            (1.5, G),
            (1.5, G),
            (0.5, C),
            (6.5, C),
            (0.5, C),
            (1.5, G),
            (1.5, G),
        ],
    ]

    UNIT = 0.128  # 15 units = 1.92, inside the 2.08 case
    GAP = 0.013
    LEFT = -UNIT * 15 / 2.0

    for r, (rz, plate_top, rdepth) in enumerate(rows):
        # Sculpted profile: back rows sit a touch taller than front rows.
        lift = 0.004 * (4 - r)
        cursor = LEFT
        for c, (units, (base_mat, cap_mat)) in enumerate(layout[r]):
            kw = units * UNIT - GAP
            cx = cursor + units * UNIT / 2.0
            cursor += units * UNIT
            base_h = 0.030 + lift
            cap_h = 0.022
            # Key stem/base.
            B(
                "kb_key_r%d_c%d" % (r, c),
                base_mat,
                cx,
                plate_top + base_h / 2.0,
                rz,
                kw,
                base_h,
                rdepth,
                bevel=0.008,
            )
            # Slightly smaller, raised sculpted cap.
            B(
                "kb_keycap_r%d_c%d" % (r, c),
                cap_mat,
                cx,
                plate_top + base_h + cap_h / 2.0,
                rz,
                max(kw - 0.020, 0.02),
                cap_h,
                rdepth - 0.020,
                bevel=0.007,
            )

    # Keyboard cable port on the back edge, left of centre.
    B("kb_port", "black", -0.35, 0.135, 0.772, 0.14, 0.070, 0.035, bevel=0.010)
    B("kb_port_metal", "metal", -0.35, 0.135, 0.790, 0.09, 0.040, 0.012, bevel=0.004)
    # Strain relief sits behind the back plate, off the case's rear face
    # (plate back edge at z = 0.740), holding the cable's first point.
    B(
        "kb_strain_relief",
        "black",
        -0.35,
        0.140,
        0.690,
        0.055,
        0.045,
        0.060,
        bevel=0.014,
    )

    # ------------------------------------------------------------------
    # Mouse: sculpted one-button mouse at x=1.48, z=1.1.
    # Front (button end, toward the case) is low; the palm rest at the
    # back (toward the viewer) rises highest -- built from terraces.
    # ------------------------------------------------------------------
    MX, MZ = 1.48, 1.10

    B("mouse_bottom", "shadow", MX, 0.020, MZ, 0.38, 0.040, 0.64, bevel=0.055)
    B("mouse_lower", "ivory", MX, 0.066, MZ, 0.42, 0.056, 0.66, bevel=0.065)
    B("mouse_seam", "shadow", MX, 0.099, MZ, 0.43, 0.014, 0.67, bevel=0.006)

    # Terraces front -> back, rising toward the palm rest.
    B(
        "mouse_front", "ivory", MX, 0.126, 0.935, 0.38, 0.050, 0.285, bevel=0.050
    )  # top 0.151
    B(
        "mouse_mid", "ivory", MX, 0.147, 1.120, 0.42, 0.072, 0.245, bevel=0.060
    )  # top 0.183
    B(
        "mouse_palm", "cream", MX, 0.163, 1.310, 0.39, 0.094, 0.260, bevel=0.070
    )  # top 0.210

    # Single broad button on the low front terrace, in a shadow recess.
    B(
        "mouse_button_recess",
        "shadow",
        MX,
        0.154,
        0.940,
        0.305,
        0.012,
        0.225,
        bevel=0.030,
    )
    B("mouse_button", "cream", MX, 0.165, 0.940, 0.280, 0.018, 0.200, bevel=0.024)

    # Cable strain relief at the front centre.
    B(
        "mouse_strain_relief",
        "black",
        MX,
        0.088,
        0.758,
        0.090,
        0.058,
        0.065,
        bevel=0.020,
    )

    # ------------------------------------------------------------------
    # Blue floppy disk lying flat at x=-1.38, z=1.45, slightly askew.
    # Detail boxes share the disk's yaw; their centres are rotated with
    # the same Y rotation Three.js applies (x' = x cos + z sin,
    # z' = -x sin + z cos).
    # ------------------------------------------------------------------
    FX, FZ, FYAW = -1.38, 1.45, -0.30
    F_TOP = 0.032
    cos_y, sin_y = math.cos(FYAW), math.sin(FYAW)

    def F(name, material, lx, lz, w, h, d, bevel=0.004, y=None):
        x = FX + lx * cos_y + lz * sin_y
        z = FZ - lx * sin_y + lz * cos_y
        B(
            name,
            material,
            x,
            F_TOP + h / 2.0 if y is None else y,
            z,
            w,
            h,
            d,
            bevel=bevel,
            yaw=FYAW,
        )

    B("floppy_body", "blue", FX, 0.016, FZ, 0.54, 0.032, 0.54, bevel=0.014, yaw=FYAW)
    # Metal shutter on the top edge (local -z), with its window.
    F("floppy_shutter", "metal", -0.045, -0.145, 0.30, 0.010, 0.175, bevel=0.004)
    F("floppy_shutter_window", "black", 0.035, -0.145, 0.115, 0.018, 0.095, bevel=0.003)
    F("floppy_hub", "gray", -0.085, -0.145, 0.075, 0.018, 0.075, bevel=0.003)
    # Write-protect hole near the top-right corner.
    F("floppy_wp_hole", "black", 0.205, -0.205, 0.065, 0.010, 0.065, bevel=0.003)
    # Paper label on the lower half, with three printed lines.
    F("floppy_label", "cream", 0.0, 0.125, 0.42, 0.008, 0.220, bevel=0.003)
    for i in range(3):
        F(
            "floppy_label_line_%d" % i,
            "gray",
            -0.03,
            0.065 + 0.055 * i,
            0.30,
            0.012,
            0.018,
            bevel=0.002,
        )

    # ------------------------------------------------------------------
    # Cables.
    # ------------------------------------------------------------------
    # Coiled keyboard cable: a helix wound around a smoothly sagging
    # axis from the keyboard's back port up to a connector on the
    # computer's front face.  Coil radius tapers to nothing at both
    # ends so the tails run straight off the axis.
    a = (-0.35, 0.140, 0.665)  # leaves the keyboard strain relief
    ctrl = (-0.02, 0.085, 0.330)  # sags toward the desk mid-gap
    b = (0.28, 0.460, 0.055)  # arrives at the case front connector

    def bez(p0, p1, p2, t):
        u = 1.0 - t
        return tuple(
            u * u * p0[k] + 2.0 * u * t * p1[k] + t * t * p2[k] for k in range(3)
        )

    coil_pts = []
    turns = 17.0
    steps = 220
    for i in range(steps + 1):
        t = i / float(steps)
        px, py, pz = bez(a, ctrl, b, t)
        # Tangent (bezier derivative) and two perpendiculars.
        tx = 2.0 * (1.0 - t) * (ctrl[0] - a[0]) + 2.0 * t * (b[0] - ctrl[0])
        ty = 2.0 * (1.0 - t) * (ctrl[1] - a[1]) + 2.0 * t * (b[1] - ctrl[1])
        tz = 2.0 * (1.0 - t) * (ctrl[2] - a[2]) + 2.0 * t * (b[2] - ctrl[2])
        # u = tangent x world-X (stable here: tangent never near-parallel)
        ux, uy, uz = 0.0, tz, -ty
        ul = math.sqrt(ux * ux + uy * uy + uz * uz) or 1.0
        ux, uy, uz = ux / ul, uy / ul, uz / ul
        # v = tangent x u
        vx = ty * uz - tz * uy
        vy = tz * ux - tx * uz
        vz = tx * uy - ty * ux
        vl = math.sqrt(vx * vx + vy * vy + vz * vz) or 1.0
        vx, vy, vz = vx / vl, vy / vl, vz / vl
        # Coil envelope: full coil in the middle, straight tails at ends.
        env = min(1.0, t / 0.10, (1.0 - t) / 0.08)
        if env < 0.0:
            env = 0.0
        r = 0.040 * env
        ang = t * turns * 2.0 * math.pi
        ca, sa = r * math.cos(ang), r * math.sin(ang)
        coil_pts.append(
            (px + ca * ux + sa * vx, py + ca * uy + sa * vy, pz + ca * uz + sa * vz)
        )
    tube("kb_cable_coiled", "cream", coil_pts, 0.016)

    # Keyboard cable connector plugged into the case front.
    B("kb_case_connector", "black", 0.28, 0.460, 0.018, 0.13, 0.080, 0.036, bevel=0.010)
    B(
        "kb_case_connector_metal",
        "metal",
        0.28,
        0.460,
        0.040,
        0.080,
        0.045,
        0.012,
        bevel=0.004,
    )

    # Mouse cable: a smooth Catmull-Rom sweep from the mouse front,
    # resting on the desk, looping around the case's right-front
    # corner and up to a connector on the front face.
    ctrl_pts = [
        (MX, 0.088, 0.730),  # leaves mouse strain relief
        (1.50, 0.030, 0.420),
        (1.66, 0.024, 0.150),  # swings right, clear of the keyboard
        (1.55, 0.024, -0.060),
        (1.18, 0.035, -0.150),  # beside the case's right side
        (1.06, 0.180, -0.060),  # rising along the side
        (0.97, 0.340, 0.035),  # turning onto the front face
        (0.82, 0.400, 0.045),  # into the connector
    ]

    def catmull(points, samples_per_seg=10):
        pts = [points[0]] + list(points) + [points[-1]]
        out = []
        for s in range(len(pts) - 3):
            p0, p1, p2, p3 = pts[s], pts[s + 1], pts[s + 2], pts[s + 3]
            for i in range(samples_per_seg):
                t = i / float(samples_per_seg)
                t2, t3 = t * t, t * t * t
                out.append(
                    tuple(
                        0.5
                        * (
                            (2.0 * p1[k])
                            + (-p0[k] + p2[k]) * t
                            + (2.0 * p0[k] - 5.0 * p1[k] + 4.0 * p2[k] - p3[k]) * t2
                            + (-p0[k] + 3.0 * p1[k] - 3.0 * p2[k] + p3[k]) * t3
                        )
                        for k in range(3)
                    )
                )
        out.append(points[-1])
        return out

    tube("mouse_cable", "gray", catmull(ctrl_pts), 0.014)

    # Mouse cable connector plugged into the case front, right side.
    B(
        "mouse_case_connector",
        "black",
        0.82,
        0.400,
        0.018,
        0.11,
        0.070,
        0.036,
        bevel=0.010,
    )
    B(
        "mouse_case_connector_metal",
        "metal",
        0.82,
        0.400,
        0.040,
        0.065,
        0.040,
        0.012,
        bevel=0.004,
    )
