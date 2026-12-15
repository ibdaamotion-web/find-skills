# مراجعة الخامات: الدفعة الأولى

## 1) الصور I1–I7 ✅ كلها تمام
| # | الصورة | الحكم | مكانها |
|---|---|---|---|
| I1 | بيتزا بجبنة سايحة، علبة سودا ودهبي | ممتازة | كاروسيل الأكل |
| I2 | دبل برجر وبطاطس في طبق دهبي | ممتازة | كاروسيل الأكل |
| I3 | شاورما ملفوفة في ورق أسود بحافة دهبي | ممتازة | كاروسيل الأكل |
| I4 | فرخة مشوية على حجر أسود | ممتازة | كاروسيل الأكل |
| I5 | كشري بالبصل المقرمش والصلصة | ممتازة | كاروسيل الأكل (اللمسة المصرية) |
| I6 | خضار وفاكهة بنقط مية في نور دهبي | ممتازة | بعد مشهد السوق |
| I7 | منتجات ماركت فلات لاي على رخام | ممتازة | جريد الماركت |

## 2) الفيديوهات: الاختيار من المتكرر
| اللقطة | النسخ | الاختيار | القص | ملاحظات |
|---|---|---|---|---|
| **V1 الهوك** | A (3s، 1080) · B (10s، 720) | **الاتنين مع بعض** | A من 0 لـ 2.8 (لفّة القناع، وهي الأوضح)، وبعدها B من 4.0 لـ 7.2 (التدوير والانفجار الرملي) | B فيها الانفجار، و A أوضح في الوش. مع بعض بيعملوا هوك 6 ثواني قوي |
| **V10 النيل** | A (5s) · B (10s) | **A** | 0–5 | B احتياطي (3–9) لو حبينا نطوّل الطيران |
| **V11 سرعة في السوق** | A (5s) · B (10s) | **A** | 0–5 | B فيها زوايا زيادة (العربية الخشب والممر). هستخدم منها لقطة قطع سريعة |
| **V12 الصندوق** | A (4s) · B (10s) | **B فقط** | 5.2–9.8، مع زوم/كروب | ⚠️ **الخلفية بيضا** (اتسحبت من صورة الريفرنس). A مرفوضة. B اتعملها كروب يخفي الأبيض. **يُفضّل إعادة توليد** (البرومبت تحت) |
| **V13 الباب** | A (4s، 1080) · B (10s، 720) | **الاتنين مع بعض** | A من 0 لـ 2.4 (فتح الباب)، وبعدها B من 4.6 لـ 9.0 (الابتسامة واللايك) | ملاحظة صغيرة: على الجاكت مكتوب «Pharaoh Delivery» بالإنجليزي. مقبول لأنه صغير |
| **V14 البلكونة** | A فقط | **A** | 0–6 | ممتازة: الأجنحة، والست فرحانة، والشنطة |

كل الاختيارات اتعملها قص، وتكبير لـ 1080×1920، وتوحيد على 30fps، وموجودة في `footage/selects/`.
النسخ اللي جاية 720p اتكبرت بفلتر Lanczos مع تحديد خفيف.

## 3) لسه ناقص (مستنيه منك)
V2 (الأجنحة والطيران فوق الزحمة) · V3 (الشاب الجعان) · V4 (الأم والطبخة) · V5 (لقطة البطل) · V6 (الإشعار والانطلاق) · V7 (المطعم) · V8 (سوق الخضار) · V9 (السوبر ماركت) · V15 (الانحناءة والطيران) · V16 (خلفية الإند كارد، **اختيارية** لأن الإند كارد الموشن جاهز بخلفيته)

---

## 4) إعادة توليد V12 (الصندوق في أمان) من غير خلفية بيضا
```
Vertical 9:16, top-down close-up, 50mm lens. Gloved hands of a delivery rider in black gloves with gold knuckle guards open a tall rectangular black delivery box with gold edge trim and a gold pharaoh head emblem, strapped on the back of a black sport motorcycle parked on a dark Egyptian street at night with warm shop lights blurred in the background. Inside, a black insulated lining with gold trim holds a sealed plain black pizza box, wrapped shawarma and a black shopping bag with gold trim; gentle steam rises, everything clean and organized. Warm golden light spills out of the box. Camera: slow push-in as the lid opens. Photorealistic premium commercial, dark background, black and metallic gold palette. Mood: trust, quality, care. Audio: box latch click, soft whoosh. No white background, no studio backdrop, no text, no subtitles, no logos.
```
> **مهم:** لما ترفع ريفرنس المندوب (الخلفية البيضا)، اكتب في البرومبت دايمًا `dark street background, no white background` علشان البياض ما يتسحبش للمشهد.

---

## 5) لقطات إضافية علشان الفيلم يبقى أغنى (E1–E12)
لقطات قصيرة (2–4 ثواني) بتتحط بين المشاهد الأساسية وبتدّي إيقاع إعلان احترافي. ارفع `assets/rider_reference.jpg` كريفرنس في كل لقطة فيها المندوب.

**E1 · عين القناع (قبل الهوك، 2s)**
```
Vertical 9:16, extreme close-up macro of a glossy realistic gold pharaoh mask with a black-and-gold striped nemes headdress, red and orange traffic lights reflecting on the polished gold surface, the eye area catches a bright golden glint as the head turns slightly toward camera. Night Egyptian street bokeh behind. Photorealistic cinematic commercial, black and metallic gold palette, shallow depth of field. Mood: intense, mysterious. Audio: distant horns, low drone. Dark street background, no white background, no text, no subtitles, no logos.
```

**E2 · الإيد على الدواسة (الهوك، 1.5s)**
```
Vertical 9:16, extreme close-up of a black glove with gold knuckle guards gripping the throttle of a black naked sport motorcycle with gold trim, the hand twists the throttle hard, the digital dashboard lights up gold, slight vibration. Night street lights bokeh. Photorealistic cinematic commercial, black and metallic gold palette. Mood: power, about to explode. Audio: aggressive engine rev. Dark background, no white background, no text, no subtitles, no logos.
```

**E3 · العجلة والرمل (الهوك، 2s)**
```
Vertical 9:16, low ground-level slow-motion shot of the rear wheel of a black sport motorcycle with gold rims spinning on asphalt, throwing a dramatic spray of glowing golden sand and dust toward the camera, sparks of gold light inside the dust. Night Egyptian street with red brake lights behind. Photorealistic cinematic VFX, black and metallic gold palette, 120fps slow motion look. Mood: explosive. Audio: tire screech, sand blast. No text, no subtitles, no logos.
```

**E4 · الأجنحة ماكرو (قبل V2، 2s)**
```
Vertical 9:16, macro close-up of large golden mechanical scarab wings made of polished gold metal plates engraved with hieroglyphs unfolding plate by plate from the side of a tall rectangular black delivery box with gold edge trim, gears and hinges moving, golden light glinting on edges, dust particles floating. Dark night background. Photorealistic cinematic VFX, black and metallic gold palette. Mood: majestic, mechanical. Audio: metallic sliding, locking clicks. No white background, no text, no subtitles, no logos.
```

**E5 · الطيران من فوق (Top-down، 3s)**
```
Vertical 9:16, top-down aerial drone shot looking straight down at a long traffic jam of cars, white microbuses and tuk-tuks in an Egyptian Delta town street at golden hour; a delivery rider wearing a gold pharaoh mask with black-and-gold nemes on a black sport motorcycle with large golden mechanical scarab wings flies through the frame above the cars, his shadow sweeping across the car roofs, leaving a trail of glowing golden sand. Photorealistic cinematic VFX, black and metallic gold palette. Mood: freedom, speed. Audio: whoosh, wind. No text, no subtitles, no logos.
```

**E6 · الشيف بيلف الشاورما (المطعم، 2.5s)**
```
Vertical 9:16, close-up slow motion, a chef's hands in a warm Egyptian restaurant wrap a chicken shawarma sandwich tightly in matte black paper with a gold edge, sauce glistening, steam rising, sizzling vertical shawarma grill glowing behind. Warm tungsten light, golden highlights. Photorealistic food commercial, black and gold accents. Mood: appetizing. Audio: sizzling, paper crinkle. No text, no subtitles, no logos.
```

**E7 · ميزان الطماطم (السوق، 2.5s)**
```
Vertical 9:16, close-up, weathered hands of an Egyptian vegetable vendor place shiny red tomatoes on an old brass market scale, the needle swings, then the tomatoes are poured into a matte black bag with gold trim held by a black glove with gold knuckle guards. Warm afternoon sun, dust in the light beams. Photorealistic commercial, rich colors with black and gold accents. Mood: fresh, honest. Audio: market chatter, scale clink. No text, no subtitles, no logos.
```

**E8 · قفل الصندوق والطبطبة (طلبك في أمان، 2s)**
```
Vertical 9:16, medium close-up, a delivery rider wearing a glossy gold pharaoh mask with a black-and-gold striped nemes headdress and black jacket with thin gold stripes closes the lid of a tall rectangular black delivery box with gold edge trim and a gold pharaoh emblem on the back of his black sport motorcycle, locks the latch, and pats the box twice confidently. Dark Egyptian street at dusk with warm shop lights. Photorealistic cinematic commercial, black and metallic gold palette. Mood: trust, care. Audio: latch click, two pats. No white background, no text, no subtitles, no logos.
```

**E9 · شارع زفتى بالليل (التغطية، 3s)**
```
Vertical 9:16, side tracking shot at night, a delivery rider wearing a gold pharaoh mask with black-and-gold nemes on a black sport motorcycle with gold rims and a tall black delivery box with gold trim rides along a lively Egyptian Delta town street lined with lit shops, cafes and a mosque minaret, neon and warm lights reflecting on his gold mask and the bike, light trails behind. Photorealistic cinematic commercial, black and metallic gold palette, realistic riding, no flying. Mood: alive, fast. Audio: engine pass, street ambience. No text, no subtitles, no logos.
```

**E10 · من البلكونة لتحت (POV، 3s)**
```
Vertical 9:16, point-of-view shot from a third-floor Egyptian balcony with plants, looking down at the street at dusk; a delivery rider wearing a gold pharaoh mask with black-and-gold nemes on a black sport motorcycle with large golden mechanical scarab wings rises up toward the camera, golden sand particles swirling around, he stops at balcony level facing camera. Photorealistic cinematic VFX, black and metallic gold palette, warm dusk light. Mood: wow, magical. Audio: rising whoosh, wing flaps. No text, no subtitles, no logos.
```

**E11 · العيلة بتفتح الطلب (بعد التسليم، 3s)**
```
Vertical 9:16, medium shot, a happy Egyptian family in a warm living room at night (an Egyptian woman in her late 30s wearing a beige hijab and a soft green house dress, her husband, and two young kids) open black bags with gold trim on the dining table, revealing pizza, shawarma and fresh vegetables, kids cheering, steam rising. Warm cozy lighting with golden highlights. Photorealistic cinematic commercial. Mood: joy, satisfaction. Audio: family laughter, bag rustle. No text, no subtitles, no logos.
```

**E12 · لقطة البراند قدام الأهرامات (قبل الإند كارد، 4s)**
```
Vertical 9:16, epic low-angle wide shot at night, a delivery rider wearing a glossy realistic gold pharaoh mask with a black-and-gold striped nemes headdress, black motorcycle jacket with thin gold stripes, sits on a black naked sport motorcycle with gold rims and a tall rectangular black delivery box with gold edge trim and a gold pharaoh emblem, parked on desert sand facing camera with the illuminated Giza pyramids glowing gold behind him under a starry sky, golden dust floating, headlight on. Camera: slow crane up and push-in. Photorealistic cinematic, black and metallic gold palette, royal mood. Audio: wind, deep ambient drone. No text, no subtitles, no logos.
```

### مكان الإضافات في الفيلم
- **الهوك:** E1 ← V1a ← E2 ← V1b ← E3 ← E4 ← V2 ← E5 (هوك 10 ثواني فيه 8 قطعات، وده إيقاع إعلان)
- **الخدمات:** V7 + E6 · V8 + E7
- **التغطية والأمان:** V12 + E8 · E9 جنب V11
- **التسليم:** E10 قبل V14، و E11 بعد V13
- **النهاية:** E12 ← الإند كارد

---
# الدفعة التانية والتالتة
| اللقطة | الاختيار | ملاحظات |
|---|---|---|
| V2 | A كاملة (الأجنحة تتفتح وتطير في الشارع) + B من 3.5 لـ 9.5 (الطيران فوق الزحمة وقت الغروب) + B من 2 لـ 3.6 (لقطة قريبة للأجنحة) | ⚠️ أول ثانيتين في B **خلفيتهم بيضا**، واتشالوا |
| V3 | A (الشاب) + B من 4.2 لـ 8 (نور التلاجة الأزرق) | ممتازة |
| V4 | A (الأم) + آخر A الطويلة (الموبايل والقلق) | ❌ **B مرفوضة**: فيها راجل بدل الأم |
| V5 | A (المشي في المطر) + B من 6 لـ 9.8 (لقطة قريبة) | ممتازة |
| V6 | A (إشعار الموبايل) + B من 5 لـ 9 (الانطلاق) + B من 2 لـ 4.6 (القناع من الجنب) | — |
| V7 | A (المطعم) + B من 4.2 لـ 9.8 (قفل الصندوق) | — |
| V8 | A (اختيار الخضار) + B من 4.5 لـ 9 (البياع بيعبي الشنطة) | — |
| V9 | **A** (أنضف) + B من 6 لـ 9.5 بكروب | ⚠️ B فيها **لوجو كوكاكولا** على الرفوف وموتوسيكل جوه الماركت، فاتعملها كروب |
| V14 | A + آخر B (الست فرحانة بالشنطة) | — |
| V15 | A (الانحناءة) + B من 3 لـ 9.5 (الطيران والدوامة الدهبي) | ممتازة |
| V16 | A كانتقال قبل الإند كارد | — |
| V8 و V7 و V6 و V5 (الدفعة التالتة) | نسخ مكررة بالظبط من اللي اتبعت قبل كده | اتأكدت بالـ md5 |
