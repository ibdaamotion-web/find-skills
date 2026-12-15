# Edit decision list — director's cut (all usable footage). 30 fps, 1080x1920.
# TRACK item: (kind, source, duration, opts). opts: ss (in-point), vo [(vo_idx, offset)], ov [(overlay, offset)],
# zoom (stills), wins (split), hold (freeze tail seconds). Offsets are relative to the item's start (may be negative).
FPS = 30
P = "/home/user/find-skills/projects/pharaoh-delivery"
SEL, MG, ST = f"{P}/footage/selects", f"{P}/mg/out", f"{P}/stills_client"

TRACK = [
    # ===== HOOK =====
    ("clip", "V01c_face", 2.2, {"vo": [(0, 0.5)], "ov": [("TITLE_T01", 0.3)]}),
    ("clip", "V01a_turn", 2.8, {}),
    ("clip", "V01b_burst", 3.2, {}),
    ("clip", "V02c_wings_close", 1.5, {}),
    ("clip", "V02a_wings_takeoff", 5.0, {"vo": [(1, 0.6)], "ov": [("TITLE_T02", 0.4)]}),
    ("clip", "V02b_flight_over_jam", 4.5, {"ss": 0.5, "ov": [("TITLE_T05", 0.9), ("MG1_nemes_transition", 3.5)]}),
    # ===== PROBLEM =====
    ("clip", "V03a_hungry", 3.0, {"ss": 0.5, "vo": [(2, 0.3)], "ov": [("TITLE_T03", 0.3)]}),
    ("clip", "V03b_fridge", 2.2, {"ss": 0.6}),
    ("clip", "V04a_mom_cooking", 2.6, {"ss": 0.8, "vo": [(3, 0.2)], "ov": [("TITLE_T04", 0.2)]}),
    ("clip", "V04b_mom_phone", 2.2, {}),
    ("split", "MG2_split_frame", 4.0, {"wins": ["V03b_fridge", "V04b_mom_phone", "V02b_flight_over_jam"], "vo": [(4, 2.2)]}),
    # ===== BRAND =====
    ("mg", "MG3_logo_reveal", 6.0, {"vo": [(5, 0.4), (6, 4.1)]}),
    ("clip", "V05a_hero_walk", 3.2, {"ss": 0.6}),
    ("clip", "V05b_hero_close", 3.0, {"ss": 0.5}),
    ("clip", "V06c_mask_side", 2.2, {}),
    # ===== ORDER =====
    ("mg", "MG4_phone_order", 6.0, {"vo": [(7, 0.4), (8, 4.4)]}),
    ("clip", "V06a_phone_notify", 2.4, {"ss": 0.3}),
    ("clip", "V06b_ride_off", 3.0, {"ss": 0.6}),
    # ===== FOOD =====
    ("clip", "V07a_restaurant", 3.0, {"vo": [(9, 0.5)], "ov": [("MG5a_title_food", 0.0)]}),
    ("still", "I1", 0.86, {"zoom": "in", "vo": [(10, -0.32)]}),
    ("still", "I2", 0.78, {"zoom": "out"}),
    ("still", "I3", 0.52, {"zoom": "in"}),
    ("still", "I4", 1.44, {"zoom": "out"}),
    ("still", "I5", 1.30, {"zoom": "in"}),
    ("clip", "V07b_box_close", 4.5, {"ss": 0.4, "vo": [(11, 0.1)]}),
    # ===== MARKET =====
    ("clip", "V08a_market_pick", 3.5, {"ss": 0.3, "vo": [(12, 0.8)], "ov": [("MG5b_title_market_veg", 0.0)]}),
    ("still", "I6", 1.8, {"zoom": "in"}),
    ("clip", "V08b_vendor_bag", 3.5, {"ss": 0.8}),
    # ===== SUPERMARKET =====
    ("clip", "V09a_supermarket", 3.4, {"ss": 0.4, "vo": [(13, 0.5)], "ov": [("MG5c_title_supermarket", 0.0)]}),
    ("still", "I7", 3.0, {"zoom": "pan"}),
    ("clip", "V09b_pack_bag", 3.0, {"ss": 0.3}),
    # ===== COVERAGE =====
    ("clip", "V10_nile", 4.5, {"ss": 0.3}),
    ("mg", "MG6_coverage_map", 6.0, {"vo": [(14, 0.9)]}),
    ("clip", "V10_nile_alt", 3.0, {"ss": 1.0}),
    ("clip", "V11_market_ride", 4.5, {"ss": 0.3, "vo": [(15, 0.4)], "ov": [("BADGE_fast_delivery", 0.2)]}),
    ("clip", "V11_market_ride_alt", 3.0, {"ss": 1.5}),
    ("clip", "V12_box_open", 3.6, {"ss": 0.6, "vo": [(16, 0.2)], "ov": [("BADGE_safe_order", 0.1)]}),
    # ===== DELIVERY =====
    ("clip", "V13a_door", 2.4, {"vo": [(17, 0.6)], "ov": [("TITLE_T06", 0.5)]}),
    ("clip", "V13b_thumbs", 4.0, {"ss": 0.3}),
    ("clip", "V14_balcony", 6.0, {"vo": [(18, 1.2)], "ov": [("TITLE_T07", 1.0)]}),
    ("clip", "V14b_mom_smile", 3.0, {"ss": 0.5}),
    ("clip", "V15a_bow", 3.0, {"ss": 0.5}),
    ("clip", "V15b_flyaway", 5.0, {"ss": 0.3, "ov": [("TITLE_T08", 0.4)]}),
    # ===== CTA =====
    ("clip", "V16_endcard_bg", 3.0, {}),
    ("mg", "MG7_end_card", 11.5, {"hold": 1.5, "vo": [(19, 0.9), (20, 4.3)]}),
]

# voice-over pieces cut from audio/vo_full.wav: (src_start, src_end, label)
VO = [
    (0.20, 1.10, "الزحمة؟"), (1.20, 2.40, "ده كان زمان"), (2.45, 4.60, "جعان ومش قادر تنزل"),
    (4.60, 7.50, "الطبخة ناقصة.. والضيوف"), (7.50, 8.60, "والشارع واقف"),
    (8.85, 12.20, "متشلش هم.. دليفري فرعون وصل"), (12.20, 16.30, "خدمة ملوك.. زي الملوك"),
    (16.40, 19.40, "مكالمة أو واتساب"), (19.40, 21.86, "قول طلبك"), (21.86, 23.20, "عايز تاكل"),
    (23.40, 27.75, "بيتزا برجر شاورما فراخ كشري"), (27.75, 32.10, "من أي مطعم"), (32.10, 37.55, "خضار وفاكهة"),
    (37.55, 45.45, "طلبات الماركت"), (45.45, 48.10, "زفتى وأجوارها وميت غمر"), (48.10, 51.25, "وسط الزحمة"),
    (51.25, 54.00, "طلبك في أمان"), (54.00, 55.85, "لحد باب البيت"), (55.85, 58.60, "لحد البلكونة كمان"),
    (58.60, 61.80, "دليفري فرعون خدمة ملوك"), (61.80, 67.88, "اطلب دلوقتي + الرقم"),
]

def timeline():
    """Absolute start of each track item, VO placements and overlay placements."""
    t, items, vos, ovs = 0.0, [], [], []
    for kind, src, dur, o in TRACK:
        items.append((t, kind, src, dur, o))
        for i, off in o.get("vo", []): vos.append((VO[i][0], VO[i][1], round(t + off, 3), VO[i][2]))
        for name, off in o.get("ov", []): ovs.append((name, round(t + off, 3)))
        t += dur
    return items, vos, ovs, t
