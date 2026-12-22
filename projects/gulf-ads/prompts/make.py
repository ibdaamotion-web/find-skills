BASE = """Create ONE single image: a photo collage sheet of exactly 6 separate pictures.

LAYOUT (very important): portrait 2:3 canvas, highest resolution available. A strict grid of 2 columns x 3 rows, six equal cells. Straight, even, pure white gutters between the cells and around the sheet. Nothing crosses a gutter. No rounded corners, no frames, no captions, no numbers on the cells. In every cell keep the main subject whole, large and centred, with a little space around it, because each cell will be cut out and used on its own.

LOOK: {look} Premium commercial photography, tack-sharp, real materials, frozen high-speed action, strong depth. Every cell must feel like a moment of motion, never a static packshot. Accent colours that repeat across the sheet: vivid orange #FF5A20 and turquoise #13C2B5.

THE 6 CELLS (left to right, top to bottom):
{cells}

STRICT RULES: no text, no letters, no numbers, no logos, no brand names, no watermarks anywhere, including on packaging, screens and signs (leave them blank). All products are generic and unbranded. No human faces and no full people; only hands where a cell asks for them. No flags, no religious symbols, no alcohol, no pork."""
D = [
('KSA-1','أ','جوعان ووقفت', 'Dramatic dark studio, black background, hard rim light, glowing highlights.', [
 ('عندك مطعم؟','A huge juicy beef burger exploding apart in mid-air, bun, cheese, patty, lettuce and sauce drops flying outward'),
 ('نخلي الطبق يجوّع اللي يشوفه','Extreme close-up of a hand pulling a slice of pizza, long stretchy melted cheese strings, steam rising'),
 ('عيادة؟','A pristine glossy white 3D tooth hit by a clean turquoise water splash, sparkling droplets around it'),
 ('نشرح خدمتك بكل بساطة','A glowing translucent human heart made of glass floating above an open palm, soft orange light inside'),
 ('متجر؟','A clean unbranded sneaker bursting through a cloud of orange powder'),
 ('نخلي منتجك هو البطل','A plain luxury wrist watch rising out of cracking dark stone like a hero, sparks and dust, light beam from above')]),
('KSA-1','ب','الإصبع اللي وقف', 'Bright saturated pop-art studio, solid colour backdrops alternating orange, turquoise and cream, hard shadows.', [
 ('لا تمرر','A giant thumb pressing on a smartphone, the blank glass screen shattering outward toward the camera'),
 ('كم إعلان مر عليك اليوم؟','A tornado of hundreds of blank grey paper posters swirling around one phone'),
 ('خله ينفجر قدامهم','A smartphone with a blank screen erupting with a burst of colourful paint and confetti'),
 ('نحول فكرتك لفيديو','A real glass light bulb exploding, a strip of film unrolling from inside it'),
 ('الفكرة والسكربت والرسم','A pencil, a blank notebook, a clapperboard without writing and a microphone all thrown in the air above a desk, frozen'),
 ('أرسل لنا واتساب','A hand holding a phone with a plain green glowing screen, small blank green speech bubbles flying out of it')]),
('KSA-2','أ','جوه العلبة', 'Elegant warm studio, cream background, soft golden light, luxury product film.', [
 ('افتح العلبة!','A plain cardboard box bursting open from inside, strong light and torn cardboard pieces flying'),
 ('نفك منتجك قطعة قطعة','Exploded view of an unbranded glass perfume bottle: cap, sprayer, tube, glass and liquid separated and floating in a vertical line'),
 ('المكوّنات','Orange peel, vanilla pods, rose petals and oud wood chips swirling around a stream of golden perfume liquid'),
 ('المقارنة','Two identical bottles side by side, the left one dull, grey and dusty, the right one glowing, colourful and wet with fresh drops'),
 ('طريقة الاستخدام','A hand spraying a perfume bottle, the mist frozen in backlight'),
 ('ينفهم في ثواني','A classic stopwatch without numerals smashing through a tall stack of flying blank paper')]),
('KSA-2','ب','أي منتج يتحرك', 'Bold single-colour set per cell, liquid splashes and flying ingredients, energetic advertising.', [
 ('قهوة','Iced latte in a clear plain cup, milk and coffee splash forming a crown, ice cubes and coffee beans flying'),
 ('جهاز','Unbranded wireless headphones exploded into floating parts with orange light trails'),
 ('وجبة','Crispy fried chicken pieces flying with spices, crumbs and a splash of sauce'),
 ('وش ما كان منتجك','A skincare cream jar with a perfect swirl of cream rising out of it and turquoise water drops around'),
 ('منتجك مليان مميزات بس محد يشوفها','A single product box covered by a grey cloth on a pedestal in darkness, a thin beam of light leaking from under the cloth'),
 ('عندك منتج يستاهل ينشاف؟','A hand holding a phone photographing a plain perfume bottle, the bottle leaping out of the blank phone screen in 3D')]),
('KSA-3','أ','الشارع قبل وبعد', 'Cinematic evening street in a modern Saudi city, sandstone and glass shopfronts with blank signs, wet asphalt reflections, neon orange and turquoise light.', [
 ('وش يصير لو نزل الإبداع على شارعكم؟','A blazing orange meteor falling between buildings onto an empty grey street'),
 ('كل شي يتحرك!','Meteor impact, a shockwave of coloured paint and light spreading along the street, half grey and half in full colour'),
 ('المطعم… ريحة أكله توصل من الشاشة','A restaurant front at night, a giant grilled kebab skewer platter bursting out of the window with curling steam and flames'),
 ('الكوفي… صار الكوب يحكي قصته','A cafe front with a giant coffee cup on the roof overflowing with a swirling wave of coffee and beans'),
 ('العيادة… الخدمة تنشرح','A bright modern clinic front, a giant glowing glass tooth and heart floating over the door with turquoise light rings'),
 ('المتجر… المنتجات ترقص على الرف','A shop window where unbranded shoes, bags, perfumes and headphones leap off the shelves in mid-air')]),
('KSA-3','ب','تفاصيل الشارع', 'Miniature tilt-shift world, handcrafted tiny models, golden hour, extremely detailed.', [
 ('ريحة أكله','Miniature restaurant built inside a giant burger, glowing windows, steam from a tiny chimney'),
 ('الكوب يحكي قصته','Miniature coffee farm with green hills growing inside a big transparent coffee cup'),
 ('الخدمة تنشرح بدون تعقيد','Miniature clinic with its front wall opened like a doll house, tidy bright rooms inside, no people'),
 ('المنتجات ترقص','Miniature shopping cart racing downhill full of colourful blank boxes flying out'),
 ('صار كله حياة','Miniature Saudi street seen from above, colourful lit shops, palm trees, toy cars, confetti in the air'),
 ('باقي محل واحد… محلك','The same miniature street all lit and colourful except one closed, dark grey shop in the centre under a single spotlight')]),
('UAE-1','أ','فوق السحاب', 'Epic luxury aerial cinematography, generic futuristic Gulf skyline of invented glass towers above the clouds at sunrise.', [
 ('شوف فوق!','Rocket launching straight up between glass skyscrapers, camera looking up from the ground, huge orange smoke trail'),
 ('السوق في الإمارات سريع','Light trails of cars at high speed on a wide highway through the invented skyline at dusk'),
 ('شو اللي يخلي إعلانك يبان؟','A dense crowd of identical grey blank billboards, one single billboard glowing vivid orange'),
 ('نبني إعلانك طابق طابق','A glass tower assembling itself in mid-air, floors flying in and locking together, cranes and sparks'),
 ('وفوق… إعلانك والكل يشوفه','A giant smartphone with a blank glowing screen standing on top of the tallest tower above the clouds, spotlights around it'),
 ('أعلى طابق في السوق','A golden trophy-like penthouse floor being lowered by crane onto a tower, fireworks behind')]),
('UAE-1','ب','جوه كل طابق', 'Cutaway of luxury rooms, each cell one room in one strong colour, theatrical light, surreal scale.', [
 ('أول طابق: فكرة على مقاسك','White room, a giant real glass light bulb being wrapped by a yellow measuring tape without numbers'),
 ('الثاني: موشن يشد العين','Turquoise room, a giant realistic eye watching a phone from which a burger and sauce splash fly out'),
 ('الثالث: إنفوجراف يخلي الأرقام تتكلم','Orange room, 3D bar chart columns made of real glossy glass growing out of the floor, a donut chart floating'),
 ('الرابع: صوت ومؤثرات','Black room, a big loudspeaker cone blasting visible sound waves that throw orange paint in the air'),
 ('شركة عقار','Luxury villa model with a pool rising out of an opened blueprint without writing, golden light'),
 ('نحن جاهزين','A restaurant dish, a shopping bag, a glass heart and a small villa floating in a circle around a glowing phone')]),
('UAE-2','أ','ردّة الفعل', 'Clever chain-reaction machine, playful colourful set design, side camera view, crisp shadows, cream background.', [
 ('تدفع القطعة الأولى','A hand finger pushing the first of a long line of big glossy orange and turquoise dominoes'),
 ('وكل شي وراها يتحرك','Dominoes falling in a spiral, seen from above, motion frozen halfway'),
 ('الفكرة تصير سكربت','A rolling metal ball hitting a light bulb that switches on and throws blank paper sheets up'),
 ('السكربت يصير رسمة','A pencil drawing a simple paper rocket on blank paper, the rocket already lifting off the page in 3D'),
 ('الحركة يطلع لها صوت','A falling domino striking a drum cymbal, coloured powder jumping off it'),
 ('إعلانك صار قدام الناس!','The last domino hitting a giant phone that explodes with confetti and food')]),
('UAE-2','ب','دومينو المنتجات', 'Same playful chain-reaction world, one bold background colour per cell, products replace the dominoes.', [
 ('لمطعمك','A row of burgers, fries and drinks toppling like dominoes, sauce flying'),
 ('لمتجرك','A row of blank shopping bags and shoe boxes toppling like dominoes, products jumping out'),
 ('لعيادتك','A row of glossy white teeth and turquoise capsules toppling like dominoes'),
 ('ولأي منتج عندك','A row of unbranded perfume bottles falling, one caught in mid-air with splashing liquid'),
 ('وإذا ما عندك فكرة؟','A domino line with one missing piece, an empty gap under a spotlight'),
 ('الفكرة علينا بعد','A glowing light bulb dropping exactly into the empty gap of the domino line, bright flash')]),
('UAE-3','أ','عوالم جوه العين', 'Fast movie-trailer mood, extreme macro and tunnel perspective, dark background with orange and turquoise glow.', [
 ('لا ترمش!','Extreme macro of one wide-open human eye filling the cell, turquoise iris, orange ring light reflected in it, no other facial features'),
 ('عندك ثلاث ثواني بس','Three glass spheres in a row bursting one after another, the first shattered, the second cracking, the third whole'),
 ('تعال، ادخل وياي','A glowing doorway shaped like a smartphone standing in the desert dunes at night, bright colourful light pouring out'),
 ('هني مطعم… كل لقمة تتحرك','Camera inside a tunnel made of flying burgers, fries, tomatoes and cheese, all rushing toward the viewer'),
 ('كوفي… كل رشفة لها قصة','View from inside a coffee cup looking up, a vortex of coffee and milk with beans spinning around'),
 ('متجر… كل منتج فيه نجم','A perfume bottle, a watch and sneakers orbiting like planets around a glowing star')]),
('UAE-3','ب','عالم جوه عالم', 'Surreal world-inside-a-world photo-manipulation, hyper-detailed, glowing portals.', [
 ('قبل لا يطوفك العميل','A blurred shopping cart rushing past a dull grey shop front, strong motion trail, no people'),
 ('يا يدخل عالمك','A smartphone lying on a table, its blank screen a deep hole with a whole glowing city inside'),
 ('عيادة… كل معلومة واضحة','A magnifying glass over a glowing transparent human heart, perfectly clear inside the lens and blurred outside'),
 ('هني مطعم','A dining plate as a portal, a miniature flaming grill kitchen deep inside it'),
 ('وكل هالعوالم… فيديو واحد','Four small glowing glass globes holding food, coffee, a heart and perfume being pulled into one bright phone'),
 ('العميل يدخل عالمك','First-person view of a hand reaching into a phone screen, the fingers turning into sparkling colourful light')]),
]
o=['برومبتات الكولاجات – إعلانات إبداع بيتحرك','12 كولاج (اتنين لكل فيديو)، كل كولاج 6 صور. انسخ كل برومبت لوحده في شات جي بي تي.','سمّي الصورة باسم الكولاج، زي: KSA-1-A','']
for i,(v,k,n,look,c) in enumerate(D):
    assert len(c)==6
    code=f"{v}-{'A' if k=='أ' else 'B'}"
    o+=['='*60,f'{code}  |  {n}','='*60,'','-- انسخ من هنا --','',BASE.format(look=look,cells='\n'.join(f'{j+1}. {e}.' for j,(_,e) in enumerate(c))),'','-- لحد هنا --','','الخانات ماشية مع الصوت:']+[f'{j+1}. {a}' for j,(a,_) in enumerate(c)]+['','']
open(__file__.replace('make.py','collage-prompts.txt'),'w').write('\n'.join(o)); print(len(D))
