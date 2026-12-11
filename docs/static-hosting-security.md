# الخصوصية والحماية عند الاستضافة الثابتة

قدّم ملفات `out/` من أصل مستقل عبر HTTPS عند النشر. قدّم ملف `404.html` باستجابة 404 للصفحات المفقودة. لعرض النسخة محليًا دون إنترنت، يكفي خادم ملفات مربوط بـ `127.0.0.1`. التوليد العشوائي يحتاج إلى سياق آمن يتوفر مع HTTPS أو عنوان الاسترجاع المحلي في Chrome.

تعمل المدخلات في ذاكرة مكوّنات React داخل التبويب. لا يرسل المقياس الكلمات أو بصماتها، ولا يستخدم التطبيق مخزناً دائماً أو تحليلات. حُذف عميل Have I Been Pwned غير المستخدم، ولا يمر أي نص مدخل إلى `dangerouslySetInnerHTML`. مصدر الخطوط والسكريبتات والأنماط في ملفات البناء المحلية. رابط GitHub داخل «حول المشروع» رابط خارجي يفتحه الزائر باختياره.

## ترويسات مقترحة

طبّق الترويسات في خادم الملفات أو إعدادات المستضيف. هذا مثال للتصدير الحالي، ويبدأ اختبارُه على الاستضافة المقصودة باستخدام `Content-Security-Policy-Report-Only` قبل الإنفاذ.

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; font-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), fullscreen=(self)
```

يحتاج ملف HTML الثابت إلى سكريبتات Next.js المضمّنة. يستخدم مقياس القوة نطاق عرض مضمّنًا في عنصر الشريط. لذلك يسمح المثال بالشيفرة والأنماط المضمّنة مع حصر الموارد والاتصالات في الأصل نفسه. يمكن استبدال سماح السكريبتات المضمّنة ببصمات SHA-256 مولّدة من كل صفحة HTML بعد كل بناء واختبارها قبل الإنفاذ. يسمح `connect-src 'self'` بطلب ملفات التنقل الثابتة من الأصل نفسه. اترك `fullscreen=(self)` كي تعمل أداة المعرض.

على استضافة HTTPS أضف `Strict-Transport-Security: max-age=31536000` بعد تثبيت إعداد HTTPS. يفيد فصل أصل الاستضافة في منع مشاركة بيانات مواقع أخرى على الأصل نفسه. [دليل CSP في Next.js](https://nextjs.org/docs/app/guides/content-security-policy) · [دليل التصدير الثابت](https://nextjs.org/docs/app/guides/static-exports)
