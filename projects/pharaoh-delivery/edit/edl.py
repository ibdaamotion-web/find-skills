# Edit decision list — director's cut (all usable footage). 30 fps, 1080x1920.
# TRACK item: (kind, source, duration, opts). opts: ss (in-point), vo [(vo_idx, offset)], ov [(overlay, offset)],
# zoom (stills), wins (split), hold (freeze tail seconds). Offsets are relative to the item's start (may be negative).
FPS = 30
P = "/home/user/find-skills/projects/pharaoh-delivery"
SEL, MG, ST = f"{P}/footage/selects", f"{P}/mg/out", f"{P}/stills_client"

# ---- v3: cut on the words of audio/vo3_full.wav ----
VO_FILE = f"{P}/audio/vo3_full.wav"
# sections: (src_start, src_end, shift) -> placed at src_start + 0.2 + shift
VOSEC = [(0.0, 6.2, 0.0), (6.3, 17.7, 0.8), (17.7, 25.9, 2.0), (25.9, 33.9, 2.6), (33.9, 43.9, 3.4),
         (43.9, 50.35, 4.0), (50.35, 57.2, 4.6), (57.2, 72.1, 5.4), (72.1, 80.1, 5.4), (80.1, 90.92, 6.4)]
def T(sec, w): return round(w + 0.2 + VOSEC[sec][2], 3)   # word time in VO -> timeline
END = 99.5
CUTS = [  # (kind, src, abs_start, opts)
    ("clip", "V01b_burst", 0.0, {"ss": 1.0, "ov": [("TITLE_T01", 0.0)]}),
    ("clip", "V02a_wings_takeoff", T(0, 1.24), {"ss": 1.0}),
    ("clip", "V02b_flight_over_jam", T(0, 3.02), {"ss": 0.5, "ov": [("TITLE_T05", 0.5)]}),
    ("clip", "V02c_wings_close", 5.4, {"ss": 0.3}),
    ("clip", "V03a_hungry", 7.3, {"ss": 0.5, "ov": [("TITLE_T03", 0.4)], "tr": True}),
    ("clip", "V03b_fridge", T(1, 9.12), {"ss": 0.6}),
    ("clip", "V04a_mom_cooking", T(1, 11.46), {"ss": 0.8, "ov": [("TITLE_T04", 0.0)]}),
    ("clip", "V04b_mom_phone", T(1, 13.9), {}),
    ("split", "MG2_split_frame", T(1, 15.16), {"ss": 0.6, "wins": ["V03b_fridge", "V04b_mom_phone", "V02b_flight_over_jam"]}),
    ("mg", "MG3_logo_reveal", 19.8, {"ss": 0.8, "tr": True}),
    ("clip", "V01c_face", T(2, 22.38), {"ss": 0.2}),
    ("clip", "V05b_hero_close", T(2, 23.44), {"ss": 0.5}),
    ("mg", "MG4_phone_order", 28.6, {"ss": 0.5, "tr": True}),
    ("clip", "V06a_phone_notify", T(3, 30.4), {"ss": 0.3}),
    ("clip", "V06b_ride_off", T(3, 32.1), {"ss": 0.6}),
    ("clip", "V07a_restaurant", 37.4, {"ov": [("MG5a_title_food", 0.0)], "tr": True}),
    ("still", "I1", T(4, 36.46), {"zoom": "in"}),
    ("still", "I2", T(4, 37.08), {"zoom": "out"}),
    ("still", "I3", T(4, 37.54), {"zoom": "in"}),
    ("still", "I4", T(4, 38.16), {"zoom": "out"}),
    ("still", "I5", T(4, 39.1), {"zoom": "in"}),
    ("clip", "V07b_box_close", T(4, 39.94), {"ss": 1.0}),
    ("clip", "V08a_market_pick", 48.0, {"ss": 0.3, "ov": [("MG5b_title_market_veg", 0.0)], "tr": True}),
    ("still", "I6", T(5, 45.76), {"zoom": "in"}),
    ("clip", "V08b_vendor_bag", T(5, 46.9), {"ss": 0.5}),
    ("clip", "V09a_supermarket", 55.1, {"ss": 0.4, "ov": [("MG5c_title_supermarket", 0.0)], "tr": True}),
    ("still", "I7", T(6, 52.12), {"zoom": "pan"}),
    ("clip", "V09b_pack_bag", T(6, 55.12), {"ss": 0.3, "blur": (590, 0, 490, 540)}),
    ("clip", "V10_nile", 62.7, {"ss": 0.5, "tr": True}),
    ("mg", "MG6_coverage_map", T(7, 59.88), {"ss": 1.2}),
    ("clip", "V11_market_ride", 69.0, {"ss": 0.3, "ov": [("BADGE_fast_delivery", 0.1)]}),
    ("clip", "V11_market_ride_alt", 71.0, {"ss": 0.5}),
    ("clip", "V12_box_open", T(7, 67.18), {"ss": 0.0, "ov": [("BADGE_safe_order", 0.0)]}),
    ("clip", "V13a_door", 77.5, {"ov": [("TITLE_T06", 0.2)], "tr": True}),
    ("clip", "V13b_thumbs", T(8, 73.56), {"ss": 1.4}),
    ("clip", "V14_balcony", T(8, 74.92), {"ov": [("TITLE_T07", 0.1)]}),
    ("clip", "V15b_flyaway", T(8, 77.3), {"ss": 0.8, "ov": [("TITLE_T08", 0.3)]}),
    ("clip", "V16_endcard_bg", 85.4, {"tr": True}),
    ("mg", "MG7_end_card", 86.6, {"hold": 3.0}),
]
CUTS[2][3]["ov"].append(("MG1_nemes_transition", round(7.3 - 1.0 - CUTS[2][2], 3)))
TRACK = [(k, s, round((CUTS[i + 1][2] if i + 1 < len(CUTS) else END) - st, 3), o) for i, (k, s, st, o) in enumerate(CUTS)]

def timeline():
    """Absolute start of each track item, VO placements and overlay placements."""
    t, items, vos, ovs = 0.0, [], [], []
    for kind, src, dur, o in TRACK:
        items.append((t, kind, src, dur, o))
        for name, off in o.get("ov", []): ovs.append((name, round(t + off, 3)))
        t += dur
    vos = [(a, b, round(a + 0.2 + sh, 3), f"sec{i+1}") for i, (a, b, sh) in enumerate(VOSEC)]
    return items, vos, ovs, t
