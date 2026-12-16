# سجل القبول ضمن النطاق المسمى

نجاح التنفيذ يعني وجود المسار في المصدر. ينطبق قرار الاختبار على المنصة المكتوبة وحدها.

|الوظيفة|التنفيذ|الفحص|المنصة|الدليل|المتبقي|الأولوية|القرار|
|---|---|---|---|---|---|---|---|
|إنشاء وتعديل وحذف|PASS|PASS|Web/iOS|Playwright + XCTest|التعديل اختبر في المتصفح|P0|PASS|
|تصحيح الجرعات والمخزون|PASS|PASS|Node|tests/app.mjs|منطق فقط|P0|PASS|
|مزامنة التنبيهات وإزالة القديمة|PASS|PASS|Node|queue reconciliation|يحتاج إعادة قياس على هاتف|P0|PASS|
|مؤشر الإذن والتغطية|PASS|PASS|Android 15|58 موعدًا بعد فتح التطبيق|التغطية لا تعني التسليم|P0|PASS|
|دقة الاستلام تحت القيود|PASS|BLOCKED|iOS/Android|لم يتوفر هاتف اختبار|البطارية والقفل وإعادة التشغيل|P0|BLOCKED|
|رفض كلمة مرور خاطئة وتلف الغلاف|PASS|PASS|Node|vault tests|ليس فحص واجهة|P0|PASS|
|استرداد كتابة غير مكتملة|PASS|PASS|Node/Android|journal tests + pending copy|ترحيل مستقل لعينة واحدة|P0|PASS|
|حفظ واستعادة نسخة الجهاز|PASS|PASS|iOS/Android|XCTest + UIAutomator|محاكيات فقط|P0|PASS|
|استعادة ملف MT1 من iOS قديم|PASS|PASS|Android|منتقي Downloads وإعادة فتح|عينة اصطناعية|P0|PASS|
|استعادة ملف محمول عبر Files|PASS|PASS|iOS|Files ثم Taken 1 / 2 بعد إعادة الفتح|عينة واحدة|P0|PASS|
|ترحيل شامل بين الإصدارات|PASS|NOT TESTED|الهاتفان|اختبرنا حالات محددة|مفاتيح مفقودة وتلف متزامن|P0|NOT TESTED|
|تنبيه مبكر ومتابعة وتأجيل|PASS|PASS|Node|plan + snooze|التسليم الفعلي غير محسوم|P0|PASS|
|ملفات محلية وعزل السجل|PASS|PASS|Web/Node|tests/journey.mjs|قفل مشترك|P1|PASS|
|أرشفة واستعادة|PASS|PASS|Web|tests/journey.mjs|مراجعة السجلات التاريخية|P1|PASS|
|مخزون جزئي|PASS|PASS|Web/Node|4.5 إلى 4.25|ثلاث منازل|P1|PASS|
|قفل النظام وإعادة المصادقة|PASS|BLOCKED|iOS/Android|يلزم جهاز مسجل|لا يوجد PIN مستقل|P1|BLOCKED|
|تنفيذ الجدولة الشهرية والدورية|PASS|NOT TESTED|iOS/Android|موجود بالكود|لا يوجد نمط عند الحاجة|P1|NOT TESTED|
|تصدير جميع الملفات بكلمة مرور|PASS|NOT TESTED|المحمول|اختبار سابق لملف واحد|تعدد الأشخاص يحتاج فحصًا|P1|NOT TESTED|
|نسخة شخص مستقل وصور الأسرة|NOT IMPLEMENTED|NOT IMPLEMENTED|المحمول|حاليًا النسخة شاملة|مطلوب|P1|NOT IMPLEMENTED|
|مسح شامل ومراجعة النسخ الاحتياطية للنظام|PASS|NOT TESTED|المحمول|اختبار وحدات للمسح|نسخ خارج التطبيق|P1|NOT TESTED|
|إضافة مراجعة مرتبطة بالشخص|PASS|PASS|Web|اختبار عزل الزيارة|تفاصيل مجمعة|P2|PASS|
|المظهر الداكن والاتجاه|PASS|PASS|Web|صور واختبار الواجهة|لم تختبر كل الأجهزة|P2|PASS|
|تكبير وعرض النظام وتقليل الحركة|PASS|NOT TESTED|المحمول|خيارات موجودة|قارئات الشاشة|P2|NOT TESTED|
|تبديل التقويم الشهري|PASS|PASS|Web|calendar.png|لا شبكة كاملة للحالات|P2|PASS|
|تقارير مرشحة وJSON|PASS|NOT TESTED|المحمول|تنفيذ جزئي|لم تختبر الصيغ الجديدة كلها|P2|NOT TESTED|
|مخططات وتحليل فترات مخصصة|NOT IMPLEMENTED|NOT IMPLEMENTED|الكل|فترات ثابتة فقط|مطلوب|P2|NOT IMPLEMENTED|
|تقدير المخزون والانتهاء|PASS|NOT TESTED|الكل|داخل التطبيق|لا إشعار شراء مستقل|P2|NOT TESTED|
|مزامنة تقويم الهاتف|NOT IMPLEMENTED|NOT IMPLEMENTED|المحمول|لا وصول لتقويم المستخدم|يتطلب إذنًا خاصًا|P2|NOT IMPLEMENTED|
|خزنة مستندات طبية|NOT IMPLEMENTED|NOT IMPLEMENTED|الكل|صورة الدواء فقط|تحتاج تحقق نوع ومحتوى|P3|NOT IMPLEMENTED|
|OCR والباركود وQR|NOT IMPLEMENTED|NOT IMPLEMENTED|الكل|لا استنتاج تلقائي|محرك محلي واختبارات لغة|P3|NOT IMPLEMENTED|
|Widgets والساعات والاختصارات|NOT IMPLEMENTED|NOT IMPLEMENTED|الكل|لا أهداف أصلية جديدة|مطلوب قرار نطاق|P3|NOT IMPLEMENTED|
|توقيع الإنتاج والأجهزة|BLOCKED|BLOCKED|الهاتفان|لا هوية توقيع متاحة|يلزم المالك|P0|BLOCKED|
|تشفير واستعادة ملفين بمعرف متطابق|PASS|PASS|Node|tests/app.mjs|دون صور|P1|PASS|
|الشهر واليوم الكبيس|PASS|PASS|Node|tests/app.mjs|يلزم فحص الجهاز|P1|PASS|
|رحلة iOS السحابية بعد التصحيح|PASS|PASS|GitHub|49891648560 المحاولة الثانية 116.414 ثانية|انتهت مهلة التشغيل في المحاولة الأولى|P0|PASS|
|رحلة iOS السحابية الأولى|PASS|FAIL|GitHub|49885333322|توقفت عند التفاصيل بعد الاستعادة|P0|FAIL|
|بناء Android وتوقيع تجربة|PASS|PASS|GitHub|49885364490|لا توقيع إنتاج|P0|PASS|
|بناء وتشغيل محاكي iOS|PASS|PASS|Xcode|qa-pass69.log|تثبيت الهاتف غير متاح|P0|PASS|
|العمل دون شبكة|PASS|PASS|Web|tests/ui.mjs|ذاكرة مؤقتة|P1|PASS|
|قارئات الشاشة|PASS|NOT TESTED|iOS/Android|لا دليل|VoiceOver وTalkBack|P2|NOT TESTED|
|تسجيل حسب الحاجة|NOT IMPLEMENTED|NOT IMPLEMENTED|الكل|مواعيد ثابتة|يحتاج نموذجًا منفصلًا|P2|NOT IMPLEMENTED|
|فحص التبعيات والأسرار|PASS|PASS|macOS|SECURITY-TEST-RESULTS.md|محدود بوقت الفحص|P1|PASS|
|اختبار تحمل اصطناعي|PASS|PASS|Node|100 و1000 دواء|ليس حد سعة الهاتف|P1|PASS|
