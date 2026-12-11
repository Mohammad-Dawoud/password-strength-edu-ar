# تدقيق الاعتماديات — صيانة ديسمبر 2026

أُجري التدقيق على Windows في 11 ديسمبر 2026. سجّل الفرع المرجعي عند `fe9daef` ثماني حزم متأثرة، منها حزمة حرجة وخمس عالية وحزمتان متوسطتان. أبلغ تدقيق `--omit=dev` عن أربع حزم، منها حرجة واحدة وثلاث عالية. بعد الترقية والتثبيت النظيف أبلغ التدقيق الكامل ونسخة JSON وتدقيق اعتماديات الإنتاج عن صفر تنبيهات. النتيجة تقيّم الاعتماديات مقارنة بسجل npm وقت التنفيذ.

| الحزمة | الإصدار السابق | مستوى الحزمة الأعلى | العلاقة والأثر في هذا المشروع | إصدار مثبّت اجتاز التدقيق |
| --- | --- | --- | --- | --- |
| Next.js | 14.2.35 | حرجة | مباشر. يعمل في التطوير والبناء. التنبيهات المتعلقة بخادم Next ومُحسّن الصور والتخزين المؤقت لا تتاح في خادم ملفات `out/`. | 16.5.1 |
| PostCSS | 8.4.31، 8.5.6 | عالية | مباشر للبناء وله نسخة تابعة لـ Next. معالجة CSS وخرائط المصدر في أدوات البناء، ولا يعالج التصدير CSS واردًا من المستخدم. | 8.5.23 داخل Next، و8.5.34 مباشرةً |
| nanoid | 3.3.11 | عالية | غير مباشر عن طريق PostCSS. مولّد عبارات التطبيق يستخدم Web Crypto. | 3.3.20 |
| Browserslist | 4.28.1 | عالية | غير مباشر في أدوات التطوير والبناء المستخدمة لتحديد المتصفحات. | 4.29.6 |
| picomatch | 2.3.1، 4.0.3 | عالية | غير مباشر في أدوات التطوير والبناء لمعالجة أنماط أسماء الملفات. | 2.3.2، 4.0.7 |
| source-map-js | 1.2.1 | عالية | غير مباشر عبر PostCSS لمعالجة خرائط مصدر البناء. | 1.3.0 |
| postcss-selector-parser | 6.1.2 | متوسطة | غير مباشر في معالجة محددات CSS خلال البناء. | 6.1.6 |
| baseline-browser-mapping | 2.9.14 | متوسطة | غير مباشر في Next وBrowserslist لتحديد بيانات المتصفحات. | 2.11.44 |

`npm audit --omit=dev` يصنّف حزم npm حسب شجرة التثبيت. ملفات `out/` الناتجة تُراجع منفصلة، وتُقدّم دون تشغيل Next.js أو تثبيت حزم npm على المضيف.

رُقّي React وReact DOM من 18.3.1 إلى 19.3.1، وأنواعهما من 18.3.27 و18.3.7 إلى 19.3.3 و19.3.0. رُقّيت أنواع Node من 20.19.30 إلى 24.19.5. بقي Tailwind عند 3.4.19، وTypeScript عند 5.9.3، وAutoprefixer عند 10.4.23. حدّث npm الاعتماديات المتأثرة ضمن نطاقاتها المتوافقة، وأكد `update-browserslist-db` أن `caniuse-lite` في الإصدار المتاح 1.0.30001832. اختير Next.js 16.5.1 من سلسلة Active LTS بعد مراجعة الإصدارات الرسمية والتنبيهات ودليل الترقية. [الإصدار](https://github.com/vercel/next.js/releases/tag/v16.5.1) · [سياسة الدعم](https://nextjs.org/support-policy) · [دليل الترقية](https://nextjs.org/docs/app/guides/upgrading/version-16)

أضيف ESLint 9.39.5 مع الإعداد الرسمي `eslint-config-next` 16.5.1. اختُبر ESLint 10.16.0 وظهر تعارض اعتماده النظير مع إضافات import وReact وJSX accessibility التي يستخدمها الإعداد الرسمي. ESLint 9 منتهي الدعم، ولم يُبلّغ تدقيق npm عن ثغرة معروفة فيه. يقتصر استخدامه على الفحص المحلي. يُعاد تقييم الترقية عند اتساق دعم الإضافات. [جدول دعم ESLint](https://eslint.org/version-support/)

## التنبيهات التي أبلغ عنها التدقيق المرجعي

يظهر أدناه مستوى كل تنبيه ونطاقه كما أعادها npm، ويشير الرابط إلى معرّف GHSA. تعرض بعض التنبيهات نطاقًا خاصًا بكل سلسلة رئيسية للحزمة.

### baseline-browser-mapping

- [GHSA-w5vr-8v7q-w6rv](https://github.com/advisories/GHSA-w5vr-8v7q-w6rv) · moderate · `>=2.0.0 <2.11.0`

### browserslist

- [GHSA-c83g-rgw3-j3cx](https://github.com/advisories/GHSA-c83g-rgw3-j3cx) · high · `<=4.28.6`
- [GHSA-73wf-gq98-2v4g](https://github.com/advisories/GHSA-73wf-gq98-2v4g) · high · `<=4.28.6`

### nanoid

- [GHSA-28wg-ghj8-5hjv](https://github.com/advisories/GHSA-28wg-ghj8-5hjv) · high · `<3.3.16`
- [GHSA-2v37-7h3g-55p8](https://github.com/advisories/GHSA-2v37-7h3g-55p8) · high · `<3.3.18`
- [GHSA-xwg4-73v4-xw9w](https://github.com/advisories/GHSA-xwg4-73v4-xw9w) · high · `<3.3.12`

### next

- [GHSA-9g9p-9gw9-jx7f](https://github.com/advisories/GHSA-9g9p-9gw9-jx7f) · moderate · `>=10.0.0 <15.5.10`
- [GHSA-h25m-26qc-wcjf](https://github.com/advisories/GHSA-h25m-26qc-wcjf) · high · `>=13.0.0 <15.0.8`
- [GHSA-ggv3-7p47-pfv8](https://github.com/advisories/GHSA-ggv3-7p47-pfv8) · moderate · `>=9.5.0 <15.5.13`
- [GHSA-3x4c-7xq6-9pq8](https://github.com/advisories/GHSA-3x4c-7xq6-9pq8) · moderate · `>=10.0.0 <15.5.14`
- [GHSA-q4gf-8mx6-v5v3](https://github.com/advisories/GHSA-q4gf-8mx6-v5v3) · high · `>=13.0.0 <15.5.15`
- [GHSA-8h8q-6873-q5fj](https://github.com/advisories/GHSA-8h8q-6873-q5fj) · high · `>=13.0.0 <15.5.16`
- [GHSA-3g8h-86w9-wvmq](https://github.com/advisories/GHSA-3g8h-86w9-wvmq) · low · `>=12.2.0 <15.5.16`
- [GHSA-ffhc-5mcf-pf4q](https://github.com/advisories/GHSA-ffhc-5mcf-pf4q) · moderate · `>=13.4.0 <15.5.16`
- [GHSA-vfv6-92ff-j949](https://github.com/advisories/GHSA-vfv6-92ff-j949) · low · `>=13.4.6 <15.5.16`
- [GHSA-gx5p-jg67-6x7h](https://github.com/advisories/GHSA-gx5p-jg67-6x7h) · moderate · `>=13.0.0 <15.5.16`
- [GHSA-h64f-5h5j-jqjh](https://github.com/advisories/GHSA-h64f-5h5j-jqjh) · moderate · `>=10.0.0 <15.5.16`
- [GHSA-c4j6-fc7j-m34r](https://github.com/advisories/GHSA-c4j6-fc7j-m34r) · high · `>=13.4.13 <15.5.16`
- [GHSA-wfc6-r584-vfw7](https://github.com/advisories/GHSA-wfc6-r584-vfw7) · moderate · `>=14.2.0 <15.5.16`
- [GHSA-36qx-fr4f-26g5](https://github.com/advisories/GHSA-36qx-fr4f-26g5) · high · `>=12.2.0 <15.5.16`
- [GHSA-m99w-x7hq-7vfj](https://github.com/advisories/GHSA-m99w-x7hq-7vfj) · high · `>=13.0.0 <15.5.21`
- [GHSA-89xv-2m56-2m9x](https://github.com/advisories/GHSA-89xv-2m56-2m9x) · high · `>=14.1.1 <15.5.21`
- [GHSA-68g3-v927-f742](https://github.com/advisories/GHSA-68g3-v927-f742) · moderate · `>=13.0.0 <15.5.21`
- [GHSA-4633-3j49-mh5q](https://github.com/advisories/GHSA-4633-3j49-mh5q) · moderate · `>=13.0.0 <15.5.21`
- [GHSA-4c39-4ccg-62r3](https://github.com/advisories/GHSA-4c39-4ccg-62r3) · moderate · `>=13.0.0 <15.5.21`
- [GHSA-p9j2-gv94-2wf4](https://github.com/advisories/GHSA-p9j2-gv94-2wf4) · high · `>=12.0.0 <15.5.21`
- [GHSA-955p-x3mx-jcvp](https://github.com/advisories/GHSA-955p-x3mx-jcvp) · moderate · `>=13.0.0 <15.5.21`
- [GHSA-p293-qw3h-jr36](https://github.com/advisories/GHSA-p293-qw3h-jr36) · critical · `>=13.4.0 <15.5.24`
- [GHSA-2xp9-vwfh-vxw4](https://github.com/advisories/GHSA-2xp9-vwfh-vxw4) · critical · `>=10.0.0 <15.5.24`
- [GHSA-2464-fhr4-w9xw](https://github.com/advisories/GHSA-2464-fhr4-w9xw) · critical · `>=10.0.0 <=15.5.27`
- [GHSA-p3m5-59mp-jv5r](https://github.com/advisories/GHSA-p3m5-59mp-jv5r) · high · `>=13.0.0 <=15.5.27`
- [GHSA-pc58-hwjq-p385](https://github.com/advisories/GHSA-pc58-hwjq-p385) · moderate · `<=15.5.28`

### picomatch

- [GHSA-3v7f-55p6-f55p](https://github.com/advisories/GHSA-3v7f-55p6-f55p) · moderate · `<2.3.2`
- [GHSA-3v7f-55p6-f55p](https://github.com/advisories/GHSA-3v7f-55p6-f55p) · moderate · `>=4.0.0 <4.0.4`
- [GHSA-c2c7-rcm5-vvqj](https://github.com/advisories/GHSA-c2c7-rcm5-vvqj) · high · `<2.3.2`
- [GHSA-c2c7-rcm5-vvqj](https://github.com/advisories/GHSA-c2c7-rcm5-vvqj) · high · `>=4.0.0 <4.0.4`

### postcss

- [GHSA-qx2v-qp2m-jg93](https://github.com/advisories/GHSA-qx2v-qp2m-jg93) · moderate · `<8.5.10`
- [GHSA-6g55-p6wh-862q](https://github.com/advisories/GHSA-6g55-p6wh-862q) · high · `<=8.5.11`
- [GHSA-fxqj-rqcc-2cmp](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp) · moderate · `<=8.5.22`
- [GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849) · high · `<=8.5.17`

### postcss-selector-parser

- [GHSA-w9m9-85wc-3x92](https://github.com/advisories/GHSA-w9m9-85wc-3x92) · low · `>=6.1.0 <6.1.3`
- [GHSA-rj75-hqrm-r3gf](https://github.com/advisories/GHSA-rj75-hqrm-r3gf) · moderate · `<6.1.5`

### source-map-js

- [GHSA-68fv-2mgg-jv7q](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) · high · `>=1.0.0 <1.2.2`
