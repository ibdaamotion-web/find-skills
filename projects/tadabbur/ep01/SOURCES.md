# الحلقة 1: سجل المصادر

| النص | المصدر | الملفات | تاريخ التنزيل |
|---|---|---|---|
| نص الآيات | حزمة خط حفص V3.0 (مجمع الملك فهد) | render/ayat.json | سيشن سابقة |
| التفسير الميسر | tafsir.app، `get.php?src=muyassar&s=2&a=N` | sources/muyassar-2-{1..5}.json | 2026-12-01 |
| السراج في بيان غريب القرآن | tafsir.app، `get.php?src=siraaj-ghareeb&s=2&a=N` | sources/siraaj-ghareeb-2-{1..5}.json | 2026-12-01 |
| نص البسملة | qurancomplex.gov.sa/files/fonts/hafs-3.0.zip (ملف KFGQPC Hafs V30.docx، السطر اللي فوق سورة البقرة) → `render/ayat.json` مفتاح basmala | الحزمة sha256 db6329e4…5c29 | 2026-12-01 |
| صوت البسملة | EveryAyah Minshawy_Murattal_128kbps/001001.mp3 → audio/basmala-001001.mp3 | sha256 7a762d2da25b7440… | 2026-12-01 |
| الصوت | EveryAyah، Minshawy_Murattal_128kbps | audio/00200{1..5}.mp3 | سيشن سابقة |

بصمات SHA-256 في `sources/SHA256SUMS`.
السراج فيه شرح لكلمتين بس في الآيات دي: «الٓمٓ» (آية 1) و«لِّلْمُتَّقِينَ» (آية 2). الآيات 3–5 مالهاش مدخل.
