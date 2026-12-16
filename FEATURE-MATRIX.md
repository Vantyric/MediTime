# دوائي • مصفوفة المرشح v1.0.0-rc.1

القرار محصور بالدليل والمنصة المذكورين. تظهر الأدلة التاريخية بوسم 0.2.0. لا تُحتسب نسبة إنجاز من عدد الصفوف. راجع [السجل](RC-EVIDENCE.md).

|الوظيفة|التنفيذ|الفحص|المنصة|الدليل|المتبقي|الأولوية|القرار|
|---|---|---|---|---|---|---|---|
|إنشاء وتعديل وحذف|PASS|PASS|Web/iOS|Playwright + XCTest|التعديل اختبر في المتصفح|P0|PASS|
|تصحيح الجرعات والمخزون|PASS|PASS|Node|tests/app.mjs|منطق فقط|P0|PASS|
|مزامنة التنبيهات وإزالة القديمة|PASS|PASS|Node|queue reconciliation|يحتاج إعادة قياس على هاتف|P0|PASS|
|مؤشر الإذن والتغطية|PASS|PASS|Android 15|57 ← 0 ← 57 بعد تغيير الإذن|العدد لا يضمن الوصول|P0|PASS|
|دقة الاستلام تحت القيود|PASS|BLOCKED|iOS/Android|لم يتوفر هاتف اختبار|البطارية والقفل وإعادة التشغيل|P0|BLOCKED|
|رفض كلمة مرور خاطئة وتلف الغلاف|PASS|PASS|Node|vault tests|ليس فحص واجهة|P0|PASS|
|استرداد كتابة غير مكتملة|PASS|PASS|Node/Android|journal tests + pending copy|ترحيل مستقل لعينة واحدة|P0|PASS|
|حفظ واستعادة نسخة الجهاز|PASS|PASS|iOS/Android|0.2.0 • XCTest + UIAutomator|محاكيات فقط|P0|PASS|
|استعادة ملف MT1 من iOS قديم|PASS|PASS|Android|0.2.0 • منتقي Downloads وإعادة فتح|عينة اصطناعية|P0|PASS|
|استعادة ملف محمول عبر Files|PASS|PASS|iOS|0.2.0 • Files ثم Taken 1 / 2 بعد إعادة الفتح|عينة واحدة|P0|PASS|
|ترحيل شامل بين الإصدارات|PASS|NOT TESTED|الهاتفان|اختبرنا حالات محددة|مفاتيح مفقودة وتلف متزامن|P0|NOT TESTED|
|تنبيه مبكر ومتابعة وتأجيل|PASS|PASS|Node|plan + snooze|التسليم الفعلي غير محسوم|P0|PASS|
|ملفات محلية وعزل السجل|PASS|PASS|Web/Node|tests/journey.mjs|قفل مشترك|P1|PASS|
|أرشفة واستعادة|PASS|PASS|Web|tests/journey.mjs|مراجعة السجلات التاريخية|P1|PASS|
|مخزون جزئي|PASS|PASS|Web/Node|4.5 إلى 4.25|ثلاث منازل|P1|PASS|
|قفل النظام وإعادة المصادقة|PASS|BLOCKED|iOS/Android|يلزم جهاز مسجل|لا يوجد PIN مستقل|P1|BLOCKED|
|تنفيذ الجدولة الشهرية والدورية|PASS|NOT TESTED|iOS/Android|موجود بالكود|التسجيل عند الحاجة يدوي ومنفصل|P1|NOT TESTED|
|تصدير جميع الملفات بكلمة مرور|PASS|NOT TESTED|المحمول|اختبار سابق لملف واحد|تعدد الأشخاص يحتاج فحصًا|P1|NOT TESTED|
|نسخة مستقلة واستيراد شخص دون استبدال الأسرة|PASS|PASS|Node|تشفير وفك ودمج ورفض التكرار|تصدير الهاتف غير مختبر|P1|PASS|
|مسح شامل ومراجعة النسخ الاحتياطية للنظام|PASS|NOT TESTED|المحمول|اختبار وحدات للمسح|نسخ خارج التطبيق|P1|NOT TESTED|
|إضافة مراجعة مرتبطة بالشخص|PASS|PASS|Web|اختبار عزل الزيارة|تفاصيل مجمعة|P2|PASS|
|المظهر الداكن والاتجاه|PASS|PASS|Web|صور واختبار الواجهة|لم تختبر كل الأجهزة|P2|PASS|
|اتجاه النص وتكبير الأزرار|PASS|PASS|Web|tests/rc.mjs عرض 340 وارتفاع 60|إعداد تقليل الحركة مفعّل في الفحص ولم نقس الحركة|P2|PASS|
|تبديل التقويم الشهري|PASS|PASS|Web|calendar.png|لا شبكة كاملة للحالات|P2|PASS|
|تقارير مرشحة وJSON|PASS|PASS|Web|tests/rc.mjs تنزيل وفحص القيم|مشاركة الهاتف غير محسومة|P2|PASS|
|أشرطة توزيع الحالات ونطاق تاريخ مخصص|PASS|PASS|Web|docs/range.png ورفض 31 شباط|لا تحليل اتجاهات متقدم|P2|PASS|
|تقدير المخزون والانتهاء|PASS|NOT TESTED|الكل|داخل التطبيق|لا إشعار شراء مستقل|P2|NOT TESTED|
|مزامنة تقويم الهاتف|NOT IMPLEMENTED|NOT IMPLEMENTED|المحمول|لا وصول لتقويم المستخدم|يتطلب إذنًا خاصًا|P2|NOT IMPLEMENTED|
|خزنة مستندات طبية|NOT IMPLEMENTED|NOT IMPLEMENTED|الكل|صورة الدواء فقط|تحتاج تحقق نوع ومحتوى|P3|NOT IMPLEMENTED|
|OCR والباركود وQR|NOT IMPLEMENTED|NOT IMPLEMENTED|الكل|لا استنتاج تلقائي|محرك محلي واختبارات لغة|P3|NOT IMPLEMENTED|
|Widgets والساعات والاختصارات|NOT IMPLEMENTED|NOT IMPLEMENTED|الكل|لا أهداف أصلية جديدة|مطلوب قرار نطاق|P3|NOT IMPLEMENTED|
|توقيع الإنتاج والأجهزة|BLOCKED|BLOCKED|الهاتفان|لا هوية توقيع متاحة|يلزم المالك|P0|BLOCKED|
|تشفير واستعادة ملفين بمعرف متطابق|PASS|PASS|Node|tests/app.mjs|دون صور|P1|PASS|
|الشهر واليوم الكبيس|PASS|PASS|Node|tests/app.mjs|يلزم فحص الجهاز|P1|PASS|
|رحلة iOS السحابية بعد التصحيح|PASS|PASS|GitHub|0.2.0 • 49891648560 المحاولة الثانية 116.414 ثانية|انتهت مهلة التشغيل في المحاولة الأولى|P0|PASS|
|إعادة اختبار مسار التفاصيل السابق|PASS|PASS|iOS محلي|اختبار بعد الاستعادة وإعادة التشغيل|فشل 49885333322 تاريخي مسجل في تقرير 0.2|P0|PASS|
|بناء Android وتوقيع تجربة|PASS|PASS|Android 15|APK arm64 • تحقق توقيع V2 وتثبيت|لا توقيع إنتاج|P0|PASS|
|بناء وتشغيل محاكي iOS|PASS|PASS|Xcode|iOS 27.3 • رحلة 101.591 ثانية|تثبيت الهاتف غير متاح|P0|PASS|
|العمل دون شبكة|PASS|PASS|Web|tests/ui.mjs|ذاكرة مؤقتة|P1|PASS|
|قارئات الشاشة|PASS|NOT TESTED|iOS/Android|لا دليل|VoiceOver وTalkBack|P2|NOT TESTED|
|تسجيل يدوي عند الحاجة|PASS|PASS|Web وNode|اختبار عدم الجدولة ومنع التكرار في الدقيقة نفسها والتراجع|لا يحسب في نسبة الالتزام|P2|PASS|
|فحص التبعيات والأسرار|PASS|PASS|macOS|SECURITY-TEST-RESULTS.md|محدود بوقت الفحص|P1|PASS|
|اختبار تحمل اصطناعي|PASS|PASS|Node|100 و1000 دواء|ليس حد سعة الهاتف|P1|PASS|
|رفض الإذن وإعادته|PASS|PASS|Android 15|الإلغاء ثم إعادة جدولة 57|بعد العودة للتطبيق|P0|PASS|
|تنبيه عند قفل الشاشة|PASS|PASS|Android 15|إشعار test مع showing=true|قفل محاكي دون كلمة سر|P0|PASS|
|تنبيه في توفير الطاقة|PASS|PASS|Android 15|low_power=1 ثم NotificationRecord|عينة واحدة دون قياس البطارية|P0|PASS|
|استرجاع القائمة بعد إعادة التشغيل|PASS|PASS|Android 15|57 طلبًا قبل الفتح|لم ننتظر وصول الجرعات بعد الإقلاع|P0|PASS|
|تحديث المنطقة الزمنية|PASS|PASS|Android 15|بغداد ولندن ودبي • إزاحة ساعة لدبي|يحتاج فتح التطبيق أو التجديد في الخلفية|P0|PASS|
|تجديد الخلفية دون اتصال|PASS|PASS|Android 15|تشغيل قسري للمهمة مع غياب الشبكة وتغيّر الموعد|لا يثبت موعد التشغيل التلقائي|P0|PASS|
|مدة انقطاع مئة يوم|PASS|PASS|Node|تقديم الساعة 100 يوم وإعادة البناء|لا تشغيل زمني حقيقي|P0|PASS|
|تغطية التنبيهات خلال خمول فعلي طويل|PASS|NOT TESTED|iOS وAndroid|طلب تجديد ودعم تنبيه احتياطي|النظام قد يؤجل العمل|P0|NOT TESTED|
|تجديد خلفية iOS|BLOCKED|BLOCKED|iOS|المحاكي غير مدعوم|يتطلب هاتفًا حقيقيًا|P0|BLOCKED|
|فقدان المفتاح أو اختلافه|PASS|PASS|Node|رفض الإنشاء والكتابة مع أجيال قائمة|لا تجربة لحذف مفتاح حقيقي|P0|PASS|
|انقطاع أثناء ترقية الملف|PASS|PASS|macOS وNode|tests/crash.mjs وسبع نقاط فشل محقونة|لا يحاكي انقطاع طاقة الهاتف|P0|PASS|
|امتلاء وحدة تخزين|PASS|PASS|macOS|tests/full-disk.mjs • ENOSPC على 16 MiB|مخزن ملفات Node|P0|PASS|
|الرجوع لنسخة جهاز سابقة|PASS|PASS|Node|فشل فك الأحدث وترقية لاحقة ناجحة|لا اختبار لتلف مزدوج على الهاتف|P0|PASS|
|ترقية محلية من 0.2.0|PASS|PASS|المحاكيان|ظهور Sample في النسخة المحدثة|عينة صغيرة دون تحقق كامل من الصور|P0|PASS|
|صور ملفات الأشخاص|NOT IMPLEMENTED|NOT IMPLEMENTED|الكل|صورة الدواء فقط|تبقى خارج هذا المرشح|P2|NOT IMPLEMENTED|
|تسليم التنبيه في قفل iOS وتوفير الطاقة|PASS|NOT TESTED|iOS|لا دليل لهذه الحزمة|يتطلب اختبارًا مستقلًا|P0|NOT TESTED|
|تصدير شخص واحد من هاتف|PASS|NOT TESTED|iOS وAndroid|اختبار منطق فقط|يلزم فحص كل منتقي|P0|NOT TESTED|
|أول تنبيه اختبار بعد منح الإذن|PASS|PASS|iOS 27.3|AlertQA.swift • لافتة النظام في تثبيت جديد|لا يثبت وصول الجرعات|P0|PASS|
|دمج ملف MT1 قديم من iOS|PASS|PASS|Android 15|Downloads • ظهور Sample في الشخصين بعد إعادة التشغيل والتبديل|بيانات اصطناعية صغيرة|P0|PASS|
