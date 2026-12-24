/**
 * ACROW DZ — Complete Trilingual Engine (FR / EN / AR + Full RTL)
 * Covers static HTML, split inline-tag paragraphs (data-i18n-html),
 * dynamic JS updates (3D Kiosk HUD, Lightbox, Video Theater, Form states),
 * attributes (placeholder/title/aria-label), and lossless FR restoration.
 */
(function initAcrowI18n() {
  const STORAGE_KEY = 'acrow_lang';
  const VALID_LANGS = ['fr', 'en', 'ar'];

  function ensureArabicFont() {
    if (document.getElementById('acrowCairoFont')) return;
    const link = document.createElement('link');
    link.id = 'acrowCairoFont';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap';
    document.head.appendChild(link);
  }

  // Full HTML replacements for sentences split by <strong>/<a>/<span>
  const HTML_MAP = {
    'about.sub': {
      en: 'Your benchmark partner in Algeria for the <strong>sale</strong>, <strong>rental</strong>, and <strong>engineering design</strong> of formwork and scaffolding systems for construction and industry.',
      ar: 'شريككم المرجعي في الجزائر ل<strong>بيع</strong> و<strong>تأجير</strong> و<strong>الدراسات التقنية</strong> لأنظمة القوالب المعدنية والسقالات لقطاعات البناء والصناعة.'
    },
    'services.sub': {
      en: 'From 3D modeling to refurbishment: <strong>5 integrated expertise divisions</strong> to secure, optimize, and accelerate your projects.',
      ar: 'من النمذجة ثلاثية الأبعاد إلى إعادة التأهيل: <strong>5 أقسام خبرة متكاملة</strong> لتأمين مشاريعكم وتحسين أدائها وتسريع إنجازها.'
    },
    'products.sub': {
      en: 'Explore our <strong>12 official engineering catalogs</strong>. Use the arrows or click any catalog to open it.',
      ar: 'استكشفوا <strong>12 كتالوجاً هندسياً رسمياً</strong>. استخدموا الأسهم أو انقروا على أي كتالوج لفتحه.'
    },
    'contact.devisHint': {
      en: 'For a fast quote with calculation notes or layout drawings, you can also use our dedicated <a href="devis.html" class="text-danger fw-bold text-decoration-none">Online Quote Request <i class="bi bi-arrow-right"></i></a> page.',
      ar: 'للحصول على تسعير سريع مع مذكرات الحساب أو مخططات التركيب، يمكنكم أيضاً استخدام صفحة <a href="devis.html" class="text-danger fw-bold text-decoration-none">طلب عرض سعر أونلاين <i class="bi bi-arrow-left"></i></a> المخصصة.'
    },
    'contact.error': {
      en: '<i class="bi bi-exclamation-triangle-fill me-2"></i> Network submission unavailable. You can reach us immediately via <a href="https://wa.me/21328230945" target="_blank" rel="noopener" class="fw-bold text-success">WhatsApp</a> or by phone at <a href="tel:+21328230945" class="fw-bold text-primary" dir="ltr">028 23 09 45</a>.',
      ar: '<i class="bi bi-exclamation-triangle-fill me-2"></i> تعذر الإرسال عبر الشبكة. يمكنكم التواصل معنا فوراً عبر <a href="https://wa.me/21328230945" target="_blank" rel="noopener" class="fw-bold text-success">واتساب</a> أو هاتفياً على الرقم <a href="tel:+21328230945" class="fw-bold text-primary" dir="ltr">028 23 09 45</a>.'
    },
    'footer.desc': {
      en: 'ACROW DZ — Sales, rental, and technical engineering of formwork and scaffolding equipment in Algeria. Trusted partner of major construction and oil &amp; gas projects <strong style="color:rgba(255,255,255,0.9)">since 2012</strong>.',
      ar: 'ACROW DZ — بيع وتأجير ودراسات تقنية لمعدات القوالب والسقالات في الجزائر. شريك موثوق لأكبر مشاريع البناء والأشغال العمومية والقطاع النفطي <strong style="color:rgba(255,255,255,0.9)">منذ 2012</strong>.'
    },
    'footer.copyright': {
      en: '&copy; 2012 – 2026 <strong style="color:#ffffff">ACROW DZ</strong>. All rights reserved. &nbsp;·&nbsp; ISO 9001 &amp; European EN Standards certified equipment.',
      ar: '&copy; 2012 – 2026 <strong style="color:#ffffff">ACROW DZ</strong>. جميع الحقوق محفوظة. &nbsp;·&nbsp; معدات معتمدة وفق ISO 9001 والمعايير الأوروبية EN.'
    },
    'videos.lead': {
      en: 'High-definition immersion across our strategic active sites in <strong>Oran</strong> and <strong>Si Mustapha</strong>.',
      ar: 'مشاهدة عالية الدقة لورشاتنا الاستراتيجية الجارية في <strong>وهران</strong> و<strong>سي مصطفى</strong>.'
    },
    'devis.h1': {
      en: '<span style="color: #ff6b6b;">Free Quote</span> Request',
      ar: 'طلب <span style="color: #ff6b6b;">عرض سعر مجاني</span>'
    },
    'devis.error': {
      en: '<i class="bi bi-exclamation-triangle-fill me-2"></i> Network submission failed. Send your request directly via <a href="https://wa.me/21328230945?text=Bonjour%20ACROW%20DZ,%20je%20souhaite%20un%20devis" target="_blank" rel="noopener noreferrer" class="fw-bold text-success">WhatsApp</a> or call <a href="tel:+21328230945" class="fw-bold text-primary" dir="ltr">+213 28 23 09 45</a>.',
      ar: '<i class="bi bi-exclamation-triangle-fill me-2"></i> فشل الإرسال عبر الشبكة. أرسلوا طلبكم مباشرة عبر <a href="https://wa.me/21328230945?text=Bonjour%20ACROW%20DZ,%20je%20souhaite%20un%20devis" target="_blank" rel="noopener noreferrer" class="fw-bold text-success">واتساب</a> أو اتصلوا على <a href="tel:+21328230945" class="fw-bold text-primary" dir="ltr">+213 28 23 09 45</a>.'
    }
  };

  // Exact text replacement dictionary (normalized French source -> { en, ar })
  const TEXT_MAP = {
    // --- Navbar ---
    'Services': { en: 'Services', ar: 'خدماتنا' },
    'Produits': { en: 'Products', ar: 'منتجاتنا' },
    'Projets': { en: 'Projects', ar: 'مشاريعنا' },
    'À propos': { en: 'About', ar: 'من نحن' },
    'Contact': { en: 'Contact', ar: 'اتصل بنا' },
    'Devis gratuit': { en: 'Free Quote', ar: 'طلب عرض سعر' },
    'Projets Réalisés': { en: 'Completed Projects', ar: 'المشاريع المنجزة' },
    'Advanced Project': { en: 'Advanced Projects', ar: 'المشاريع الكبرى' },
    'Vidéos Chantiers': { en: 'Site Videos', ar: 'فيديوهات الورشات' },
    'Clients & Partenaires': { en: 'Clients & Partners', ar: 'العملاء والشركاء' },

    // --- Hero ---
    "Leader du coffrage et de l'échafaudage": { en: 'Leader in Formwork & Scaffolding', ar: 'الرائد في أنظمة القوالب والسقالات' },
    'Bienvenue chez ACROW DZ': { en: 'Welcome to ACROW DZ', ar: 'مرحباً بكم في ACROW DZ' },
    'Bienvenue chez': { en: 'Welcome to', ar: 'مرحباً بكم في' },
    "Votre partenaire d'excellence en solutions de coffrage, d'étaiement et d'échafaudage.": {
      en: 'Your trusted partner for formwork, shoring, and scaffolding engineering solutions.',
      ar: 'شريككم المتميز في حلول القوالب المعدنية، التدعيم الثقيل والسقالات الهندسية.'
    },
    "Des solutions techniques fiables, sécurisées et certifiées pour vos méga-projets de BTP, travaux publics, infrastructures et industrie pétrolière.": {
      en: 'Reliable, safe, and certified engineering systems for major civil works, infrastructure, and oil & gas projects.',
      ar: 'حلول تقنية موثوقة وآمنة ومعتمدة لمشاريع البناء الكبرى والأشغال العمومية والبنية التحتية وقطاع النفط والغاز.'
    },
    'Demander un devis gratuit': { en: 'Request a Free Quote', ar: 'اطلب عرض سعر مجاني' },
    'Découvrir nos services': { en: 'Explore Our Services', ar: 'اكتشف خدماتنا' },
    '12 Catalogues Produits': { en: '12 Product Catalogs', ar: '12 كتالوج للمنتجات' },
    'Modèles 3D': { en: '3D Models', ar: 'نماذج ثلاثية الأبعاد' },
    'Vidéos Projets en Cours': { en: 'Live Project Videos', ar: 'فيديوهات المشاريع الجارية' },
    'Découvrir': { en: 'Explore', ar: 'اكتشف' },
    'Votre navigateur ne supporte pas la lecture vidéo.': {
      en: 'Your browser does not support video playback.',
      ar: 'متصفحكم لا يدعم تشغيل الفيديو.'
    },
    'Conformité EN & ISO': { en: 'EN & ISO Compliance', ar: 'مطابقة معايير EN و ISO' },
    'Normes européennes de sécurité BTP': { en: 'European construction safety standards', ar: 'معايير السلامة الأوروبية للبناء' },
    'Flotte 58 Wilayas': { en: '58-Province Fleet', ar: 'أسطول يغطي 58 ولاية' },
    'Dépôt 10 000 m² à Khemis El Khechna & Siège Alger': {
      en: '10,000 m² Yard in Khemis El Khechna & Algiers HQ',
      ar: 'مستودع 10,000 م² في خميس الخشنة ومقر الجزائر'
    },
    'Devis Réactif sous 24h': { en: '24h Responsive Quote', ar: 'عرض سعر خلال 24 ساعة' },
    'Étude gratuite par nos ingénieurs': { en: 'Free study by our engineers', ar: 'دراسة مجانية من قبل مهندسينا' },

    // --- About ---
    'Identité & Implantation': { en: 'Identity & Locations', ar: 'الهوية والمواقع' },
    'À propos de': { en: 'About', ar: 'عن شركة' },
    "IDENTITÉ DE L'ENTREPRISE": { en: 'COMPANY PROFILE', ar: 'بطاقة الشركة' },
    'Directeur Exécutif': { en: 'Executive Director', ar: 'المدير التنفيذي' },
    'Année de création': { en: 'Founded', ar: 'سنة التأسيس' },
    'Effectif': { en: 'Workforce', ar: 'الموارد البشرية' },
    'Algérien': { en: 'Algerian', ar: 'جزائري' },
    'IMPLANTATIONS EN ALGÉRIE': { en: 'LOCATIONS IN ALGERIA', ar: 'مقراتنا في الجزائر' },
    'Siège Social': { en: 'Headquarters', ar: 'المقر الرئيسي' },
    'Dar El Beïda · Alger': { en: 'Dar El Beida · Algiers', ar: 'الدار البيضاء · الجزائر' },
    'Cité des Travailleurs, Lot n°9 Groupe 2, 16033 Dar El Beïda, Alger': {
      en: 'Cité des Travailleurs, Lot No. 9 Group 2, 16033 Dar El Beida, Algiers',
      ar: 'حي العمال، القطعة رقم 9 المجموعة 2، 16033 الدار البيضاء، الجزائر'
    },
    'Dépôt & Atelier de Production': { en: 'Warehouse & Production Plant', ar: 'المستودع وورشة التصنيع' },
    'Khemis El Khechna, Boumerdès, Algérie': { en: 'Khemis El Khechna, Boumerdes, Algeria', ar: 'خميس الخشنة، بومرداس، الجزائر' },
    '10 000 m² de surface totale — dont 2 500 m² de zone de production': {
      en: '10,000 m² total area — including 2,500 m² production facility',
      ar: 'مساحة إجمالية 10,000 م² — منها 2,500 م² مخصصة للإنتاج'
    },
    'Siège Social — Dar El Beïda, Alger': { en: 'Headquarters — Dar El Beida, Algiers', ar: 'المقر الرئيسي — الدار البيضاء، الجزائر' },
    'ACROW DZ · Coffrage & Échafaudage depuis 2012': {
      en: 'ACROW DZ · Formwork & Scaffolding since 2012',
      ar: 'ACROW DZ · القوالب والسقالات منذ 2012'
    },

    // --- Services (Master Card + 5 Divisions) ---
    'Nos Services & Ingénierie': { en: 'Services & Engineering', ar: 'خدماتنا والهندسة' },
    'Chaîne de Valeur • 5 Pôles': { en: 'Value Chain • 5 Divisions', ar: 'سلسلة القيمة • 5 أقسام' },
    'Explorez nos Capacités & Prestations Techniques': { en: 'Explore Our Technical Capabilities', ar: 'استكشف قدراتنا وخدماتنا التقنية' },
    'Demander un devis': { en: 'Request a Quote', ar: 'طلب عرض سعر' },
    'Fabrication': { en: 'Manufacturing', ar: 'التصنيع' },
    'Ingénierie': { en: 'Engineering', ar: 'الهندسة' },
    'Montage': { en: 'Assembly', ar: 'التركيب' },
    'Location': { en: 'Rental', ar: 'الكراء والتأجير' },
    'Maintenance': { en: 'Maintenance', ar: 'الصيانة' },
    'Fabrication & Usine': { en: 'Manufacturing Plant', ar: 'التصنيع والمصنع' },
    "Bureau d'Études 3D": { en: '3D Design Office', ar: 'مكتب الدراسات ثلاثية الأبعاد' },
    'Montage sur Site': { en: 'On-Site Assembly', ar: 'التركيب في الموقع' },
    'Location & Vente': { en: 'Rental & Sales', ar: 'التأجير والبيع' },
    'Maintenance & SAV': { en: 'Maintenance & Service', ar: 'الصيانة وخدمة ما بعد البيع' },
    'Maintenance & Reconditionnement': { en: 'Maintenance & Refurbishment', ar: 'الصيانة وإعادة التأهيل' },
    'Acier S355': { en: 'S355 Steel', ar: 'فولاذ S355' },
    'Fabrication Métallique': { en: 'Metal Fabrication', ar: 'التصنيع المعدني' },
    'Fabrication de Coffrage Métallique & Échafaudage': {
      en: 'Steel Formwork & Scaffolding Manufacturing',
      ar: 'تصنيع القوالب المعدنية والسقالات'
    },
    'Systèmes durables et de haute qualité, conçus et fabriqués sur-mesure pour vos projets.': {
      en: 'Durable, high-quality systems custom-designed and manufactured for your projects.',
      ar: 'أنظمة متينة وعالية الجودة مصممة ومصنعة خصيصاً لمشاريعكم.'
    },
    'Systèmes Durables': { en: 'Durable Systems', ar: 'أنظمة متينة' },
    'Haute Qualité': { en: 'High Quality', ar: 'جودة عالية' },
    'Sur-Mesure': { en: 'Custom-Built', ar: 'حسب الطلب' },
    'Devis Fabrication': { en: 'Manufacturing Quote', ar: 'عرض سعر للتصنيع' },
    'Ingénierie & Analyse': { en: 'Engineering & Analysis', ar: 'الهندسة والتحليل' },
    'Ingénierie & Analyse de Projet': { en: 'Project Engineering & Analysis', ar: 'هندسة وتحليل المشاريع' },
    'Études détaillées, calculs de charge certifiés et solutions techniques optimisées.': {
      en: 'Detailed studies, certified load calculations, and optimized technical solutions.',
      ar: 'دراسات تفصيلية وحسابات أحمال معتمدة وحلول تقنية محسّنة.'
    },
    'Études Détaillées': { en: 'Detailed Studies', ar: 'دراسات تفصيلية' },
    'Calculs de Charge': { en: 'Load Calculations', ar: 'حسابات الأحمال' },
    'Solutions Optimisées': { en: 'Optimized Solutions', ar: 'حلول محسّنة' },
    'Demander une Étude': { en: 'Request a Study', ar: 'اطلب دراسة تقنية' },
    'Norme EN': { en: 'EN Standard', ar: 'معيار EN' },
    'Solutions & Montage': { en: 'Systems & Assembly', ar: 'الحلول والتركيب' },
    'Solutions Systèmes Innovantes & Montage sur Site': {
      en: 'Innovative System Solutions & On-Site Assembly',
      ar: 'حلول الأنظمة المبتكرة والتركيب في الموقع'
    },
    'Systèmes rentables et innovants avec installation et montage professionnels sur site.': {
      en: 'Cost-effective, innovative systems with professional on-site installation and assembly.',
      ar: 'أنظمة مبتكرة ومجدية اقتصادياً مع تركيب وتجميع احترافي في الموقع.'
    },
    'Systèmes Rentables': { en: 'Cost-Effective', ar: 'أنظمة اقتصادية' },
    'Montage Professionnel': { en: 'Professional Assembly', ar: 'تركيب احترافي' },
    'Sécurité 100% EN': { en: '100% EN Safety', ar: 'سلامة 100% وفق EN' },
    'Assistance Montage': { en: 'Assembly Support', ar: 'مساعدة في التركيب' },
    '58 Wilayas': { en: '58 Provinces', ar: '58 ولاية' },
    'Vente & Location': { en: 'Sales & Rental', ar: 'البيع والتأجير' },
    'Services de Vente & Location': { en: 'Sales & Rental Services', ar: 'خدمات البيع والتأجير' },
    "Coffrages et échafaudages fiables disponibles à l'achat ou en formule de location.": {
      en: 'Reliable formwork and scaffolding available for purchase or flexible rental.',
      ar: 'قوالب وسقالات موثوقة متوفرة للشراء أو بصيغة التأجير المرن.'
    },
    'Matériel Fiable': { en: 'Reliable Fleet', ar: 'معدات موثوقة' },
    'Consulter le Parc': { en: 'Explore Fleet', ar: 'استعراض الأسطول' },
    'SAV Rapide': { en: 'Fast After-Sales', ar: 'خدمة صيانة سريعة' },
    'Réparation experte, remise à neuf et prolongation de la durée de vie des équipements.': {
      en: 'Expert repair, refurbishment, and service-life extension for your equipment.',
      ar: 'إصلاح متخصص وإعادة تأهيل وإطالة العمر التشغيلي للمعدات.'
    },
    'Réparation Experte': { en: 'Expert Repair', ar: 'إصلاح متخصص' },
    'Remise à Neuf': { en: 'Refurbishment', ar: 'إعادة التأهيل' },
    'Longévité Prolongée': { en: 'Extended Lifespan', ar: 'عمر تشغيلي أطول' },
    'Diagnostic SAV': { en: 'Service Assessment', ar: 'تشخيص الصيانة' },

    // --- Advanced Project & Projects ---
    'Projets Spéciaux • Ingénierie Sur-Mesure': { en: 'Special Projects • Custom Engineering', ar: 'مشاريع خاصة • هندسة مخصصة' },
    "Ouvrages d'exception et réalisations internationales déployant les systèmes lourds d'ingénierie sur-mesure ACROW.": {
      en: 'Flagship structures and international landmarks built with ACROW custom heavy-duty engineering systems.',
      ar: 'منشآت استثنائية ومشاريع دولية كبرى تعتمد أنظمة ACROW الثقيلة المصممة خصيصاً.'
    },
    'Soumettre un Projet Spécial': { en: 'Submit a Special Project', ar: 'تقديم مشروع خاص' },
    'Partenaire': { en: 'Partner', ar: 'الشريك' },
    'Localisation': { en: 'Location', ar: 'الموقع' },
    'Systèmes ACROW': { en: 'ACROW Systems', ar: 'أنظمة ACROW' },
    'Koweït': { en: 'Kuwait', ar: 'الكويت' },
    'Rufiji, Tanzanie': { en: 'Rufiji, Tanzania', ar: 'روفيجي، تنزانيا' },
    'Alger, Algérie': { en: 'Algiers, Algeria', ar: 'الجزائر العاصمة' },
    'Oran, Algérie': { en: 'Oran, Algeria', ar: 'وهران، الجزائر' },
    'Si Mustapha, Algérie': { en: 'Si Mustapha, Algeria', ar: 'سي مصطفى، الجزائر' },
    'Illizi, Algérie': { en: 'Illizi, Algeria', ar: 'إليزي، الجزائر' },
    'Béchar, Algérie': { en: 'Bechar, Algeria', ar: 'بشار، الجزائر' },
    'Oued Ksari, Algérie': { en: 'Oued Ksari, Algeria', ar: 'وادي كساري، الجزائر' },
    'Cap Djinet & Oran': { en: 'Cap Djinet & Oran', ar: 'كاب جنات ووهران' },
    'Sud Algérien': { en: 'Southern Algeria', ar: 'الجنوب الجزائري' },
    'Médéa, Algérie': { en: 'Medea, Algeria', ar: 'المدية، الجزائر' },
    "Baie d'Alger": { en: 'Bay of Algiers', ar: 'خليج الجزائر' },
    'Algérie': { en: 'Algeria', ar: 'الجزائر' },
    'Ingénierie ACROW': { en: 'ACROW Engineering', ar: 'هندسة ACROW' },
    'Explorer le projet en haute définition': { en: 'Explore project in HD', ar: 'استعراض المشروع بجودة عالية' },
    'Explorer le chantier en haute définition': { en: 'Explore site in HD', ar: 'استعراض الورشة بجودة عالية' },
    'Hydroélectricité & Viaduc': { en: 'Hydropower & Viaduct', ar: 'الطاقة الكهرومائية والجسور' },
    'The Julius Nyerere — Tanzania (2 115 MW)': { en: 'The Julius Nyerere — Tanzania (2,115 MW)', ar: 'سد جوليوس نيريري — تنزانيا (2,115 ميغاواط)' },
    'The Julius Nyerere Hydropower Station (2 115 MW) — Tanzania': {
      en: 'The Julius Nyerere Hydropower Station (2,115 MW) — Tanzania',
      ar: 'محطة جوليوس نيريري الكهرومائية (2,115 ميغاواط) — تنزانيا'
    },
    'Production 2 115 MW · Régulation des crues': { en: '2,115 MW output · Flood control', ar: 'إنتاج 2,115 ميغاواط · تنظيم الفيضانات' },
    'Production 2 115 MW': { en: '2,115 MW output', ar: 'إنتاج 2,115 ميغاواط' },
    'Régulation des crues': { en: 'Flood control', ar: 'تنظيم الفيضانات' },
    'Production électrique de 2 115 MW répondant aux besoins énergétiques de la Tanzanie · Régulation des crues et maîtrise des besoins en eau.': {
      en: 'Generating 2,115 MW of electricity to satisfy energy needs in Tanzania · Controlling floodwaters and ensuring water requirements.',
      ar: 'إنتاج كهرباء بقدرة 2,115 ميغاواط لتلبية احتياجات الطاقة في تنزانيا · التحكم في تدفق المياه أثناء الفيضانات وتأمين الاحتياجات المائية.'
    },
    'Form Travelers, H20 & Ring-Lock': { en: 'Form Travelers, H20 & Ring-Lock', ar: 'عربات الصب، H20 و Ring-Lock' },
    'Infrastructure Autoroutière': { en: 'Highway Infrastructure', ar: 'بنية تحتية للطرق السريعة' },
    'Viaduc & Tablier Caisson': { en: 'Viaduct & Box Girder Deck', ar: 'جسر وعارضة صندوقية' },
    'RA257 Road Project — Kuwait': { en: 'RA257 Road Project — Kuwait', ar: 'مشروع طريق RA257 — الكويت' },
    'ACROW played a pivotal role in the successful execution of the RA257 road project in Kuwait · Viaducs surélevés, coffrage caisson et étaiement lourd.': {
      en: 'ACROW played a pivotal role in the successful execution of the RA257 road project in Kuwait · Elevated viaducts, box girder formwork, and heavy shoring.',
      ar: 'لعبت ACROW دوراً محورياً في التنفيذ الناجح لمشروع طريق RA257 في الكويت · جسور علوية، قوالب صندوقية وتدعيم ثقيل.'
    },
    'Viaducs & Tabliers Caissons': { en: 'Viaducts & Box Girder Decks', ar: 'الجسور والأسطح الصندوقية' },
    'Étaiement Lourd & Coffrage': { en: 'Heavy Shoring & Formwork', ar: 'التدعيم الثقيل والقوالب' },

    // Completed Projects
    'Références Chantiers': { en: 'Site References', ar: 'مراجع المشاريع' },
    'Nos Projets Réalisés': { en: 'Our Completed Projects', ar: 'مشاريعنا المنجزة' },
    "L'ingénierie et les systèmes de coffrage ACROW déployés sur les plus grands chantiers nationaux.": {
      en: 'ACROW engineering and formwork systems deployed on Algeria’s largest national projects.',
      ar: 'أنظمة الهندسة والقوالب من ACROW المستخدمة في أكبر المشاريع الوطنية في الجزائر.'
    },
    'Tous (12)': { en: 'All (12)', ar: 'الكل (12)' },
    'Énergie & Pétrole (2)': { en: 'Energy & Oil (2)', ar: 'الطاقة والنفط (2)' },
    'Infrastructures & Rail (4)': { en: 'Infrastructure & Rail (4)', ar: 'البنية التحتية والسكك (4)' },
    'Barrages & Eau (2)': { en: 'Dams & Water (2)', ar: 'السدود والمياه (2)' },
    'Bâtiments & Silos (4)': { en: 'Buildings & Silos (4)', ar: 'المباني والصوامع (4)' },
    'Devis similaire': { en: 'Similar Quote', ar: 'عرض سعر مماثل' },
    'Agro-Industrie & Silos': { en: 'Agro-Industry & Silos', ar: 'الصناعة الغذائية والصوامع' },
    'Batteries de Silos': { en: 'Silo Batteries', ar: 'بطاريات الصوامع' },
    "Silos Céréaliers Stratégiques d'Oran": { en: 'Oran Strategic Grain Silos', ar: 'صوامع الحبوب الاستراتيجية بوهران' },
    "Silos Céréaliers Stratégiques d'Oran — COSIDER": { en: 'Oran Strategic Grain Silos — COSIDER', ar: 'صوامع الحبوب الاستراتيجية بوهران — COSIDER' },
    'Coffrage Circulaire Grimpant': { en: 'Circular Climbing Formwork', ar: 'قوالب دائرية متسلقة' },
    'Poutrelles H20 & Ring-Lock': { en: 'H20 Beams & Ring-Lock', ar: 'عوارض H20 و Ring-Lock' },
    'Coulage Continu Jour / Nuit': { en: 'Continuous Day / Night Pour', ar: 'صب مستمر ليلاً ونهاراً' },
    '100 000 Tonnes': { en: '100,000 Tons', ar: '100,000 طن' },
    'Silos Portuaires & Agricoles de 100 000 Tonnes': { en: '100,000-Ton Port & Agricultural Silos', ar: 'صوامع مينائية وزراعية بسعة 100,000 طن' },
    'Silos Portuaires & Agricoles de 100 000 Tonnes — GCB': { en: '100,000-Ton Port & Agricultural Silos — GCB', ar: 'صوامع مينائية وزراعية بسعة 100,000 طن — GCB' },
    'Coffrage Circulaire Glissant': { en: 'Circular Slipform System', ar: 'قوالب دائرية منزلقة' },
    'Hauteur 45 Mètres': { en: '45-Meter Height', ar: 'ارتفاع 45 متراً' },
    'Coulage Continu 24/7': { en: '24/7 Continuous Pour', ar: 'صب مستمر 24/7' },
    'Énergie & Pétrochimie': { en: 'Energy & Petrochemicals', ar: 'الطاقة والبتروكيماويات' },
    'Normes ISO 9001 / EN': { en: 'ISO 9001 / EN Standards', ar: 'معايير ISO 9001 / EN' },
    'Unités de Séparation & Décarbonatation — Alrar': { en: 'Separation & Decarbonation Units — Alrar', ar: 'وحدات الفصل وإزالة الكربون — ألرار' },
    'Unités de Séparation & Décarbonatation — Alrar — GCB': { en: 'Separation & Decarbonation Units — Alrar — GCB', ar: 'وحدات الفصل وإزالة الكربون — ألرار — GCB' },
    'Coffrage Lourd': { en: 'Heavy Formwork', ar: 'قوالب ثقيلة' },
    'Étaiement Haute Charge': { en: 'Heavy-Duty Shoring', ar: 'تدعيم عالي الحمولة' },
    'Assistance Chantier': { en: 'Site Assistance', ar: 'مساعدة ميدانية' },
    'Infrastructures Ferroviaires': { en: 'Railway Infrastructure', ar: 'بنية تحتية للسكك الحديدية' },
    'Méga-Projet Stratégique': { en: 'Strategic Mega-Project', ar: 'مشروع ضخم استراتيجي' },
    'Ligne Ferroviaire Mine de Fer Gâra Djebilet — Béchar': { en: 'Gara Djebilet Iron Mine Railway — Bechar', ar: 'خط سكة حديد منجم غارا جبيلات — بشار' },
    'Ligne Ferroviaire Mine de Fer Gâra Djebilet — Béchar — SEROR / SNTF': {
      en: 'Gara Djebilet Iron Mine Railway — Bechar — SEROR / SNTF',
      ar: 'خط سكة حديد منجم غارا جبيلات — بشار — SEROR / SNTF'
    },
    "Ouvrages d'Art Ferroviaires": { en: 'Railway Civil Structures', ar: 'منشآت فنية للسكك الحديدية' },
    'Piles & Tabliers': { en: 'Piers & Decks', ar: 'أعمدة وأسطح الجسور' },
    'Cadence Continue': { en: 'Continuous Pace', ar: 'وتيرة مستمرة' },
    'Hydraulique & Barrages': { en: 'Hydraulics & Dams', ar: 'الري والسدود' },
    'Béton Massif': { en: 'Mass Concrete', ar: 'خرسانة ضخمة' },
    "Barrage Hydraulique d'Oued Ksari": { en: 'Oued Ksari Hydraulic Dam', ar: 'سد وادي كساري الهيدروليكي' },
    "Barrage Hydraulique d'Oued Ksari — NUROL Construction": { en: 'Oued Ksari Hydraulic Dam — NUROL Construction', ar: 'سد وادي كساري الهيدروليكي — NUROL Construction' },
    'Voiles Massifs Courbes': { en: 'Massive Curved Walls', ar: 'جدران ضخمة منحنية' },
    'Étaiement Haute Pression': { en: 'High-Pressure Shoring', ar: 'تدعيم عالي الضغط' },
    'Dessalement & Eau': { en: 'Desalination & Water', ar: 'تحلية المياه' },
    'Urgence Hydrique': { en: 'Water Security Project', ar: 'أمن مائي استراتيجي' },
    "Stations de Dessalement d'Eau de Mer (Cap Djinet & Oran)": { en: 'Seawater Desalination Plants (Cap Djinet & Oran)', ar: 'محطات تحلية مياه البحر (كاب جنات ووهران)' },
    "Stations de Dessalement d'Eau de Mer (Cap Djinet & Oran) — GCB": { en: 'Seawater Desalination Plants (Cap Djinet & Oran) — GCB', ar: 'محطات تحلية مياه البحر (كاب جنات ووهران) — GCB' },
    'Ouvrages Maritimes Béton': { en: 'Marine Concrete Structures', ar: 'منشآت بحرية خرسانية' },
    'Bassins Grande Portée': { en: 'Long-Span Basins', ar: 'أحواض كبيرة الامتداد' },
    'Étanchéité Maximale': { en: 'Maximum Watertightness', ar: 'عزل مائي فائق' },
    'Transport Urbain': { en: 'Urban Transit', ar: 'النقل الحضري' },
    'Viaducs Aériens': { en: 'Elevated Viaducts', ar: 'جسور علوية' },
    "Extension du Métro d'Alger (Viaducs & Stations)": { en: 'Algiers Metro Extension (Viaducts & Stations)', ar: 'توسعة مترو الجزائر (الجسور والمحطات)' },
    "Extension du Métro d'Alger (Viaducs & Stations) — Entreprise Métro d'Alger / Cosider": {
      en: 'Algiers Metro Extension (Viaducts & Stations) — EMA / Cosider',
      ar: 'توسعة مترو الجزائر (الجسور والمحطات) — مؤسسة مترو الجزائر / Cosider'
    },
    'Piles Grande Hauteur': { en: 'High-Rise Piers', ar: 'أعمدة عالية الارتفاع' },
    'Coffrage Grimpant': { en: 'Climbing Formwork', ar: 'قوالب متسلقة' },
    'Stations Passagers': { en: 'Passenger Stations', ar: 'محطات الركاب' },
    'Souterrain & Tunnels': { en: 'Underground & Tunnels', ar: 'الأنفاق والمنشآت الجوفية' },
    'Ouvrage Enterré': { en: 'Underground Structure', ar: 'منشأة تحت الأرض' },
    "Extension Souterraine de la Ligne du Métro d'Alger": { en: 'Algiers Metro Underground Line Extension', ar: 'التوسعة الأرضية لخط مترو الجزائر' },
    "Extension Souterraine de la Ligne du Métro d'Alger — Cosider TP / EMA": { en: 'Algiers Metro Underground Line Extension — Cosider TP / EMA', ar: 'التوسعة الأرضية لخط مترو الجزائر — Cosider TP / EMA' },
    'Coffrage Voûtes Souterraines': { en: 'Underground Vault Formwork', ar: 'قوالب الأقبية الجوفية' },
    'Étaiement Lourd': { en: 'Heavy Shoring', ar: 'تدعيم ثقيل' },
    'Précision Laser': { en: 'Laser Precision', ar: 'دقة بالليزر' },
    'Énergie & Pétrole': { en: 'Energy & Oil', ar: 'الطاقة والنفط' },
    'Milieu Extrême': { en: 'Extreme Environment', ar: 'بيئة قاسية' },
    "Complexe d'Extraction de Gaz & Pétrole": { en: 'Oil & Gas Extraction Complex', ar: 'مجمع استخراج الغاز والنفط' },
    "Complexe d'Extraction de Gaz & Pétrole — GCB": { en: 'Oil & Gas Extraction Complex — GCB', ar: 'مجمع استخراج الغاز والنفط — GCB' },
    'Massifs Turbo-Compresseurs': { en: 'Turbo-Compressor Foundations', ar: 'أساسات الضواغط التوربينية' },
    'Fondations Spéciales': { en: 'Special Foundations', ar: 'أساسات خاصة' },
    'Tolérance Millimétrique': { en: 'Millimeter Tolerance', ar: 'دقة مليمترية' },
    'Bâtiments Tertiaires': { en: 'Commercial Buildings', ar: 'المباني الإدارية' },
    'Tour Corporate': { en: 'Corporate Tower', ar: 'برج إداري' },
    'Nouveau Siège Social SONATRACH': { en: 'New SONATRACH Headquarters', ar: 'المقر الرئيسي الجديد لسوناطراك' },
    'Nouveau Siège Social SONATRACH — GCB': { en: 'New SONATRACH Headquarters — GCB', ar: 'المقر الرئيسي الجديد لسوناطراك — GCB' },
    'Systèmes Dalles Aludeck': { en: 'AluDeck Slab Systems', ar: 'أنظمة أسقف AluDeck' },
    'Voiles Architectoniques': { en: 'Architectural Shear Walls', ar: 'جدران معمارية' },
    'Fini Béton Apparent': { en: 'Fair-Faced Concrete Finish', ar: 'خرسانة ملساء ظاهرة' },
    "Autoroutes & Ouvrages d'Art": { en: 'Highways & Bridges', ar: 'الطرق السريعة والمنشآت الفنية' },
    'Ponts & Viaducs': { en: 'Bridges & Viaducts', ar: 'الجسور والقناطر' },
    '4ème Rocade Sud : Lots 1 & 2 (Hannacha — Berrouaghia)': { en: '4th South Ring Road: Lots 1 & 2 (Hannacha — Berrouaghia)', ar: 'الطريق الاجتنابي الرابع جنوب: الحصتان 1 و 2 (حناشة — البرواقية)' },
    '4ème Rocade Sud : Lots 1 & 2 (Hannacha — Berrouaghia) — ANA (Agence Nationale des Autoroutes)': {
      en: '4th South Ring Road: Lots 1 & 2 (Hannacha — Berrouaghia) — ANA',
      ar: 'الطريق الاجتنابي الرابع جنوب: الحصتان 1 و 2 (حناشة — البرواقية) — الوكالة الوطنية للطرق السريعة'
    },
    "Tours d'Étaiement Grande Portée": { en: 'Long-Span Shoring Towers', ar: 'أبراج تدعيم كبيرة الامتداد' },
    'Passages Supérieurs Mixtes': { en: 'Composite Overpasses', ar: 'معابر علوية مختلطة' },
    'Normes EN 12812': { en: 'EN 12812 Standards', ar: 'معايير EN 12812' },
    'Front de Mer & Complexe Mixte': { en: 'Waterfront & Mixed-Use Complex', ar: 'واجهة بحرية ومجمع متعدد الاستخدامات' },
    'Finition Architecturale': { en: 'Architectural Finish', ar: 'تشطيب معماري' },
    "Marina Bay d'Alger & Front de Mer": { en: 'Algiers Marina Bay & Waterfront', ar: 'مارينا باي الجزائر والواجهة البحرية' },
    "Marina Bay d'Alger & Front de Mer — Groupe DAHLI": { en: 'Algiers Marina Bay & Waterfront — DAHLI Group', ar: 'مارينا باي الجزائر والواجهة البحرية — مجمع دحلي' },
    'Infrastructures Maritimes': { en: 'Marine Infrastructure', ar: 'بنية تحتية بحرية' },
    'Voiles Béton Courbés': { en: 'Curved Concrete Walls', ar: 'جدران خرسانية منحنية' },
    'Bâtiments Hôteliers': { en: 'Hotel Buildings', ar: 'مباني فندقية' },
    'Projet ACROW DZ': { en: 'ACROW DZ Project', ar: 'مشروع ACROW DZ' },
    'Double-cliquez pour zoomer · Glissez en mode zoom': {
      en: 'Double-click to zoom · Drag when zoomed',
      ar: 'انقر مرتين للتكبير · اسحب أثناء التكبير'
    },

    // --- Products / 3D Kiosk UI ---
    'Bibliothèque Technique • 12 Catalogues': { en: 'Technical Library • 12 Catalogs', ar: 'المكتبة التقنية • 12 كتالوجاً' },
    'Nos Produits': { en: 'Our Products', ar: 'منتجاتنا' },
    'Tous (12)': { en: 'All (12)', ar: 'الكل (12)' },
    'Voiles & Murs (7)': { en: 'Walls & Shear Walls (7)', ar: 'الجدران (7)' },
    'Dalles & Poutres (2)': { en: 'Slabs & Beams (2)', ar: 'الأسقف والكمرات (2)' },
    'Échafaudages (3)': { en: 'Scaffolding (3)', ar: 'السقالات (3)' },
    'Tout voir': { en: 'View all', ar: 'عرض الكل' },
    'Masquer la grille': { en: 'Hide grid', ar: 'إخفاء الشبكة' },
    'Feuilleter le catalogue 3D': { en: 'Browse 3D Catalog', ar: 'تصفح الكتالوج ثلاثي الأبعاد' },
    'Feuilleter 3D': { en: 'Browse 3D', ar: 'تصفح 3D' },
    'Télécharger PDF': { en: 'Download PDF', ar: 'تحميل PDF' },
    'Afficher Modèle 3D': { en: 'Show 3D Model', ar: 'عرض النموذج 3D' },
    'Masquer Modèle 3D': { en: 'Hide 3D Model', ar: 'إخفاء النموذج 3D' },
    'Rotation': { en: 'Rotate', ar: 'تدوير' },
    'Vue éclatée': { en: 'Exploded View', ar: 'عرض مفكك' },
    'Filaire': { en: 'Wireframe', ar: 'سلكي' },
    'Centrer': { en: 'Center', ar: 'توسيط' },
    'Fermer': { en: 'Close', ar: 'إغلاق' },
    'Voile en L': { en: 'L-Wall', ar: 'جدار على شكل L' },
    'Réservoir Circulaire': { en: 'Circular Tank', ar: 'خزان دائري' },
    'Glisser pour pivoter 360° · Molette pour zoomer': {
      en: 'Drag to orbit 360° · Scroll to zoom',
      ar: 'اسحب للتدوير 360° · مرر للتكبير'
    },
    'Dalle AluDeck + Voile Vari-Form + Étais': {
      en: 'AluDeck Slab + Vari-Form Wall + Props',
      ar: 'سقف AluDeck + جدار Vari-Form + دعائم'
    },
    'ACROW DZ — Catalogue Technique': { en: 'ACROW DZ — Technical Catalog', ar: 'ACROW DZ — الكتالوج التقني' },
    'Chargement du catalogue haute définition (300 DPI)...': {
      en: 'Loading high-definition catalog (300 DPI)...',
      ar: 'جارٍ تحميل الكتالوج عالي الدقة (300 DPI)...'
    },

    // --- ALL 22 ACROW_CATALOGS HUD STRINGS ---
    'ACROW General Product Range': { en: 'ACROW General Product Range', ar: 'ACROW — المجموعة العامة للمنتجات' },
    "Catalogue d'ensemble des solutions de coffrage et d'échafaudage ACROW": {
      en: 'Complete overview of ACROW formwork and scaffolding systems',
      ar: 'دليل شامل لحلول القوالب المعدنية والسقالات من ACROW'
    },
    'Catalogue Général': { en: 'General Catalog', ar: 'الكتالوج العام' },
    'Gamme': { en: 'Range', ar: 'المجموعة' },
    'Coffrage & Échafaudage': { en: 'Formwork & Scaffolding', ar: 'القوالب والسقالات' },
    'Norme': { en: 'Standard', ar: 'المعيار' },
    'Certifié ISO & EN': { en: 'ISO & EN Certified', ar: 'معتمد ISO و EN' },
    'Production': { en: 'Production', ar: 'الإنتاج' },
    'Usine 10 000 m²': { en: '10,000 m² Facility', ar: 'مصنع 10,000 م²' },
    'Livraison': { en: 'Delivery', ar: 'التوصيل' },
    '58 Wilayas en direct': { en: 'Direct to 58 Provinces', ar: 'توصيل مباشر لـ 58 ولاية' },

    'ACROW AluDeck Slab System': { en: 'ACROW AluDeck Slab System', ar: 'ACROW AluDeck — نظام الأسقف الألومنيوم' },
    'Système de coffrage manuportable en aluminium pour dalles et poutres': {
      en: 'Hand-set aluminum formwork system for slabs and beams',
      ar: 'نظام قوالب ألومنيوم خفيف للتركيب اليدوي للأسقف والكمرات'
    },
    'Dalles & Poutres': { en: 'Slabs & Beams', ar: 'الأسقف والكمرات' },
    'EN 12812 · Sécurité Sol': { en: 'EN 12812 · Ground Safety', ar: 'EN 12812 · سلامة من الأرض' },
    'Matériau': { en: 'Material', ar: 'المادة' },
    'Aluminium haute rigidité': { en: 'High-rigidity aluminum', ar: 'ألومنيوم عالي الصلابة' },
    'Capacité': { en: 'Capacity', ar: 'القدرة' },
    "Dalles jusqu'à 100 cm": { en: 'Slabs up to 100 cm', ar: 'أسقف حتى سمك 100 سم' },
    'Décoffrage': { en: 'Striking', ar: 'فك القوالب' },
    'Tête précoce rapide': { en: 'Fast early-striking drop head', ar: 'رأس فك مبكر سريع' },
    'Sécurité': { en: 'Safety', ar: 'السلامة' },
    '100% monté depuis le sol': { en: '100% assembled from ground level', ar: 'تركيب 100% من مستوى الأرض' },

    'ACROW Flex Slab System': { en: 'ACROW Flex Slab System', ar: 'ACROW Flex — نظام الأسقف المرن' },
    'Coffrage modulable à poutrelles bois H-20 pour dalles et géométries libres': {
      en: 'Flexible H-20 timber-beam slab formwork for any geometry',
      ar: 'قوالب مرنة بعوارض خشبية H-20 للأسقف والأشكال الحرة'
    },
    'EN 13377 · Bois H20': { en: 'EN 13377 · H20 Timber', ar: 'EN 13377 · خشب H20' },
    'Poutrelles': { en: 'Beams', ar: 'العوارض' },
    'H20 bois certifiées': { en: 'Certified H20 timber beams', ar: 'عوارض H20 خشبية معتمدة' },
    'Flexibilité': { en: 'Flexibility', ar: 'المرونة' },
    'Formes libres & retombées': { en: 'Free forms & drop beams', ar: 'أشكال حرة وكمرات ساقطة' },
    'Finition': { en: 'Finish', ar: 'التشطيب' },
    'Béton apparent architectural': { en: 'Architectural fair-faced concrete', ar: 'خرسانة معمارية ملساء' },
    'Étaiement': { en: 'Shoring', ar: 'التدعيم' },
    'Étais légers & tours lourdes': { en: 'Light props & heavy towers', ar: 'دعائم خفيفة وأبراج ثقيلة' },

    'ACROW Eco-Form Panels': { en: 'ACROW Eco-Form Panels', ar: 'ACROW Eco-Form — ألواح القوالب' },
    'Coffrage manuportable cadre acier avec contreplaqué bouleau haute longévité': {
      en: 'Hand-set steel-frame formwork with long-life birch plywood',
      ar: 'قوالب بإطار فولاذي للتركيب اليدوي مع خشب بتولا عالي التحمل'
    },
    'Voiles & Murs': { en: 'Walls & Shear Walls', ar: 'الجدران' },
    'Pression 50 kN/m²': { en: '50 kN/m² Pressure', ar: 'ضغط 50 كيلونيوتن/م²' },
    'Manutention': { en: 'Handling', ar: 'المناولة' },
    'Manuportable sans grue': { en: 'Hand-carried without crane', ar: 'تركيب يدوي بدون رافعة' },
    'Pression max': { en: 'Max Pressure', ar: 'أقصى ضغط' },
    '50 kN/m² béton frais': { en: '50 kN/m² fresh concrete', ar: '50 كيلونيوتن/م² للخرسانة' },
    'Cadre': { en: 'Frame', ar: 'الإطار' },
    'Acier galvanisé rigide': { en: 'Rigid galvanized steel', ar: 'فولاذ مجلفن صلب' },
    'Contreplaqué': { en: 'Plywood', ar: 'الخشب الرقائقي' },
    'Bouleau filmé 15 mm': { en: '15 mm film-faced birch', ar: 'بتولا مغلف 15 مم' },

    'ACROW Big Steel Panel': { en: 'ACROW Big Steel Panel', ar: 'ACROW Big Steel Panel — ألواح فولاذية كبيرة' },
    'Panneaux de coffrage grande surface tout acier pour infrastructures lourdes': {
      en: 'All-steel large-area formwork panels for heavy infrastructure',
      ar: 'ألواح قوالب فولاذية كبيرة المساحة للبنية التحتية الثقيلة'
    },
    'Voiles Lourds': { en: 'Heavy Walls', ar: 'جدران ثقيلة' },
    'Pression 80 kN/m²': { en: '80 kN/m² Pressure', ar: 'ضغط 80 كيلونيوتن/م²' },
    'Grand format': { en: 'Large Format', ar: 'مقاس كبير' },
    "Panneaux jusqu'à 6x2.4 m": { en: 'Panels up to 6×2.4 m', ar: 'ألواح حتى 6×2.4 م' },
    'Pression': { en: 'Pressure', ar: 'الضغط' },
    '80 kN/m² très haute résistance': { en: '80 kN/m² ultra-high strength', ar: '80 كيلونيوتن/م² مقاومة فائقة' },
    'Usage': { en: 'Use', ar: 'الاستخدام' },
    'Grands ouvrages & barrages': { en: 'Major works & dams', ar: 'المنشآت الكبرى والسدود' },
    'Durabilité': { en: 'Durability', ar: 'المتانة' },
    'Acier structuré 300+ réemplois': { en: 'Structured steel, 300+ reuses', ar: 'فولاذ مقوى لأكثر من 300 استخدام' },

    'ACROW TECH-Form Panels': { en: 'ACROW TECH-Form Panels', ar: 'ACROW TECH-Form — ألواح متعددة الاستخدام' },
    'Système de coffrage universel léger manuportable pour voiles, colonnes et semelles': {
      en: 'Lightweight universal hand-set formwork for walls, columns, and footings',
      ar: 'نظام قوالب خفيف وشامل للجدران والأعمدة والأساسات'
    },
    'Conforme EN 12812': { en: 'EN 12812 Compliant', ar: 'مطابق لمعيار EN 12812' },
    'Polyvalence': { en: 'Versatility', ar: 'تعدد الاستخدام' },
    'Voiles, colonnes & semelles': { en: 'Walls, columns & footings', ar: 'جدران وأعمدة وأساسات' },
    'Poids': { en: 'Weight', ar: 'الوزن' },
    'Facilement manuportable': { en: 'Easily hand-carried', ar: 'سهل الحمل يدوياً' },
    'Modulation': { en: 'Modularity', ar: 'المرونة القياسية' },
    'Multiples largeurs standards': { en: 'Multiple standard widths', ar: 'مقاسات عرض قياسية متعددة' },
    'Accessoires': { en: 'Accessories', ar: 'الملحقات' },
    'Verrous & tiges rapides': { en: 'Quick locks & tie rods', ar: 'أقفال وقضبان ربط سريعة' },

    'ACROW Dynamic H-20': { en: 'ACROW Dynamic H-20', ar: 'ACROW Dynamic H-20 — قوالب عوارض عالية' },
    'Coffrage de voiles à poutrelles H20 et filières acier pour hauteurs exceptionnelles': {
      en: 'H20 timber-beam and steel-waler wall formwork for exceptional heights',
      ar: 'قوالب جدران بعوارض H20 وقضبان فولاذية للارتفاعات الاستثنائية'
    },
    "Pression jusqu'à 90 kN/m²": { en: 'Pressure up to 90 kN/m²', ar: 'ضغط حتى 90 كيلونيوتن/م²' },
    'Hauteur': { en: 'Height', ar: 'الارتفاع' },
    "Jusqu'à 12 mètres d'un seul jet": { en: 'Up to 12 m single pour', ar: 'حتى 12 متراً بصب واحد' },
    'Calibrable 50 à 90 kN/m²': { en: 'Rated 50 to 90 kN/m²', ar: 'معايرة من 50 إلى 90 كيلونيوتن/م²' },
    "H20 bois d'ingénierie": { en: 'Engineered H20 timber', ar: 'خشب هندسي H20' },
    'Filières': { en: 'Walers', ar: 'العوارض الفولاذية' },
    'Soldier acier haute inertie': { en: 'High-inertia steel soldiers', ar: 'كمرات فولاذية عالية العزم' },

    'ACROW One-Side Shutter': { en: 'ACROW One-Side Shutter', ar: 'ACROW One-Side — قوالب من جانب واحد' },
    'Cadres de butonnage unilatéral pour voiles contre terre et parois berlinoises': {
      en: 'Single-sided bracing frames for retaining walls and shoring piles',
      ar: 'إطارات تدعيم أحادية الجانب للجدران الاستنادية والأقبية'
    },
    'Coffrage Unilatéral': { en: 'Single-Sided Formwork', ar: 'قوالب أحادية الجانب' },
    "Reprise d'effort sans tirant": { en: 'Tie-free load transfer', ar: 'نقل قوى بدون قضبان ربط' },
    'Type': { en: 'Type', ar: 'النوع' },
    'Coffrage unilatéral sans tirant': { en: 'Tie-free single-sided wall formwork', ar: 'قوالب أحادية الجانب بدون قضبان' },
    "Jusqu'à 8.5 m sans grue spéciale": { en: 'Up to 8.5 m without special crane', ar: 'حتى 8.5 م بدون رافعة خاصة' },
    'Cadres': { en: 'Frames', ar: 'الإطارات' },
    'Triangulation lourde rigide': { en: 'Rigid heavy-duty bracing', ar: 'دعامات مثلثية ثقيلة وصلبة' },
    'Chantier': { en: 'Application', ar: 'مجال التطبيق' },
    'Sous-sols & parois moulées': { en: 'Basements & diaphragm walls', ar: 'الأقبية والجدران الحاجزة' },

    'ACROW V.M.C Column System': { en: 'ACROW V.M.C Column System', ar: 'ACROW V.M.C — قوالب الأعمدة المتغيرة' },
    'Coffrage de poteaux modulables à section variable par système de moulin à vent': {
      en: 'Adjustable windmill-system column formwork for variable sections',
      ar: 'قوالب أعمدة قابلة للتعديل بنظام طاحونة الهواء لمقاسات متعددة'
    },
    'Poteaux & Colonnes': { en: 'Columns', ar: 'الأعمدة' },
    'Pression 70 kN/m²': { en: '70 kN/m² Pressure', ar: 'ضغط 70 كيلونيوتن/م²' },
    'Sections': { en: 'Sections', ar: 'المقاسات' },
    '10×10 cm à 70×70 cm (extensible)': { en: '10×10 cm to 70×70 cm (extendable)', ar: '10×10 سم إلى 70×70 سم (قابل للتوسيع)' },
    'Réglage': { en: 'Adjustment', ar: 'الضبط' },
    'Par pas de 5 cm sans outillage': { en: 'Tool-free 5 cm steps', ar: 'بخطوات 5 سم بدون أدوات' },
    'Finitions': { en: 'Face', ar: 'السطح' },
    'ACROW Board haute durabilité': { en: 'High-durability ACROW Board', ar: 'ألواح ACROW عالية التحمل' },
    'Plateforme de bétonnage intégrée': { en: 'Integrated pouring platform', ar: 'منصة صب مدمجة' },

    'ACROW Circular Column': { en: 'ACROW Circular Column', ar: 'ACROW — قوالب الأعمدة الدائرية' },
    'Coffrage métallique cylindrique en deux demi-coquilles pour fûts parfaits': {
      en: 'Two-piece cylindrical steel formwork for seamless round columns',
      ar: 'قوالب فولاذية أسطوانية من نصفين لأعمدة دائرية متقنة'
    },
    'Poteaux Circulaires': { en: 'Circular Columns', ar: 'الأعمدة الدائرية' },
    'Pression béton 100 kN/m²': { en: '100 kN/m² Concrete Pressure', ar: 'ضغط خرسانة 100 كيلونيوتن/م²' },
    'Diamètres': { en: 'Diameters', ar: 'الأقطار' },
    "Ø 250 mm jusqu'à Ø 1500 mm": { en: 'Ø 250 mm up to Ø 1500 mm', ar: 'من Ø 250 مم حتى Ø 1500 مم' },
    'Aspect': { en: 'Finish', ar: 'المظهر' },
    'Béton brut glacé sans défaut': { en: 'Smooth defect-free fair-faced concrete', ar: 'خرسانة ملساء بدون عيوب' },
    'Fermeture': { en: 'Locking', ar: 'الإغلاق' },
    'Boulons rapides ou grenouillères': { en: 'Quick bolts or toggle clamps', ar: 'براغي سريعة أو أقفال ضغط' },
    'Décoffrage en 5 minutes': { en: 'Stripped in 5 minutes', ar: 'فك القوالب خلال 5 دقائق' },

    'ACROW Cup-Lock Scaffolding': { en: 'ACROW Cup-Lock Scaffolding', ar: 'ACROW Cup-Lock — سقالات القفل الكأسي' },
    "Système universel d'échafaudage et d'étaiement à verrouillage par coupelle": {
      en: 'Universal cup-locking scaffolding and shoring system',
      ar: 'نظام شامل للسقالات والتدعيم بنظام القفل الكأسي'
    },
    'Échafaudage & Étaiement': { en: 'Scaffolding & Shoring', ar: 'السقالات والتدعيم' },
    'EN 12810 · EN 12811': { en: 'EN 12810 · EN 12811', ar: 'EN 12810 · EN 12811' },
    'Nœud': { en: 'Node', ar: 'العقدة' },
    "Jusqu'à 4 pièces par coupelle": { en: 'Up to 4 ledgers per cup', ar: 'حتى 4 عناصر في كل كأس' },
    'Rapidité': { en: 'Speed', ar: 'السرعة' },
    'Montage 3x plus rapide que tube': { en: '3× faster than tube & clamp', ar: 'تركيب أسرع 3 مرات من الأنابيب' },
    'Outil': { en: 'Tool', ar: 'الأداة' },
    'Simple coup de marteau requis': { en: 'Single hammer blow lock', ar: 'قفل بضربة مطرقة واحدة' },
    "Façade, tour d'étaiement & accès": { en: 'Facade, shoring tower & access', ar: 'واجهات، أبراج تدعيم ووصول' },

    'ACROW Ring-Lock Shoring': { en: 'ACROW Ring-Lock Shoring', ar: 'ACROW Ring-Lock — سقالات وتدعيم متعدد الاتجاهات' },
    'Échafaudage multidirectionnel à disque rosace 8 directions pour géométries complexes': {
      en: '8-way rosette modular scaffolding for complex geometries',
      ar: 'سقالات متعددة الاتجاهات بقرص 8 وصلات للأشكال الهندسية المعقدة'
    },
    'Échafaudage Rosace': { en: 'Ring-Lock System', ar: 'سقالات Ring-Lock' },
    'Rosace': { en: 'Rosette', ar: 'القرص' },
    '8 connexions à 360 degrés': { en: '8 connections over 360°', ar: '8 وصلات بزاوية 360°' },
    '28 à 100 kN/montant (St.52)': { en: '28 to 100 kN/leg (St.52)', ar: '28 إلى 100 كيلونيوتن/عمود (St.52)' },
    'Garde-corps montage définitif': { en: 'Permanent guardrail assembly', ar: 'درابزين حماية مدمج' },
    'Applications': { en: 'Applications', ar: 'التطبيقات' },
    'BTP, industrie & monuments': { en: 'Construction, industry & heritage', ar: 'البناء، الصناعة والمعالم' },

    'ACROW Combishore System': { en: 'ACROW Combishore System', ar: 'ACROW Combishore — أبراج تدعيم فائقة الحمولة' },
    "Tours d'étaiement ultra-lourdes en profilés acier tubulaires pour charges exceptionnelles": {
      en: 'Ultra-heavy tubular steel shoring towers for exceptional loads',
      ar: 'أبراج تدعيم فولاذية فائقة التحمل للأحمال الاستثنائية'
    },
    'Étaiement Haute Charge': { en: 'Heavy-Duty Shoring', ar: 'تدعيم عالي الحمولة' },
    'Charge admissible 260 kN/pied': { en: '260 kN/leg Load Capacity', ar: 'حمولة مسموحة 260 كيلونيوتن/رجل' },
    "Jusqu'à 260 kN/pied (HD)": { en: 'Up to 260 kN/leg (HD)', ar: 'حتى 260 كيلونيوتن/رجل (HD)' },
    'Vérin pivot': { en: 'Swivel Jack', ar: 'رافع دوار' },
    'Inclinaison réglable 0–15°': { en: 'Adjustable tilt 0–15°', ar: 'ميل قابل للضبط 0–15°' },
    'Assemblage': { en: 'Assembly', ar: 'التجميع' },
    'Croisillons rigides clavetés': { en: 'Pinned rigid bracing', ar: 'دعامات متقاطعة مثبتة بمسمار' },
    'Cible': { en: 'Target', ar: 'الاستخدام المستهدف' },
    'Tabliers de ponts & viaducs': { en: 'Bridge decks & viaducts', ar: 'أسطح الجسور والقناطر' },

    'ACROW Shorebrace Frame': { en: 'ACROW Shorebrace Frame', ar: 'ACROW Shorebrace — إطارات وطاولات التدعيم' },
    'Tables coffrantes pré-assemblées pour coulage rapide et répétitif de dalles': {
      en: 'Pre-assembled table formwork frames for rapid repetitive slab pouring',
      ar: 'طاولات وإطارات تدعيم مسبقة التجميع لصب الأسقف المتكرر بسرعة'
    },
    'Tables Coffrantes': { en: 'Table Formwork', ar: 'طاولات القوالب' },
    'EN 12812 · Gain cadence': { en: 'EN 12812 · Faster Cycle', ar: 'EN 12812 · سرعة إنجاز' },
    'Surface': { en: 'Area', ar: 'المساحة' },
    "Tables jusqu'à 30 m² par module": { en: 'Tables up to 30 m² per module', ar: 'طاولات حتى 30 م² لكل وحدة' },
    'Déplacement': { en: 'Shifting', ar: 'النقل' },
    'Chariot ou fourche de grue': { en: 'Trolley or crane fork', ar: 'عربة نقل أو شوكة رافعة' },
    'Productivité': { en: 'Productivity', ar: 'الإنتاجية' },
    "Cycle d'étage réduit à 3 jours": { en: 'Floor cycle reduced to 3 days', ar: 'دورة الطابق مخفضة إلى 3 أيام' },
    'Garde-corps périphériques intégrés': { en: 'Integrated perimeter guardrails', ar: 'درابزين أمان محيطي مدمج' },

    'ACROW Bridge Table Form': { en: 'ACROW Bridge Table Form', ar: 'ACROW — قوالب طاولات الجسور' },
    "Système spécialisé de coffrage de tabliers et encorbellements d'ouvrages d'art": {
      en: 'Specialized bridge deck and cantilever formwork system',
      ar: 'نظام متخصص لقوالب أسطح الجسور والأجزاء الكابولية'
    },
    "Ponts & Ouvrages d'Art": { en: 'Bridges & Viaducts', ar: 'الجسور والمنشآت الفنية' },
    'Conforme Eurocodes Génie Civil': { en: 'Civil Engineering Eurocode Compliant', ar: 'مطابق للمعايير الأوروبية للهندسة المدنية' },
    'Génie Civil': { en: 'Civil Works', ar: 'الهندسة المدنية' },
    'Tabliers, corniches & poutres': { en: 'Decks, parapets & girders', ar: 'الأسطح والكورنيش والكمرات' },
    'Profil': { en: 'Profile', ar: 'الشكل الهندسي' },
    'Adaptation aux dévers et courbures': { en: 'Adapts to superelevations & curves', ar: 'تكيف مع الميول والمنحنيات' },
    'Transmutation': { en: 'Shifting', ar: 'التحريك' },
    'Avancement sur rails ou roues': { en: 'Moves on rails or wheels', ar: 'تحرك على سكك أو عجلات' },
    'Rigidité': { en: 'Rigidity', ar: 'الصلابة' },
    'Flèche calculée au millimètre': { en: 'Deflection calculated to the mm', ar: 'انحناء محسوب بالمليمتر' },

    'ACROW Prop Table Form': { en: 'ACROW Prop Table Form', ar: 'ACROW — طاولات القوالب بالدعائم' },
    'Tables volantes avec étais télescopiques incorporés pour bâtiments tertiaires et logements': {
      en: 'Flying tables with integrated telescopic props for residential & commercial towers',
      ar: 'طاولات طائرة بدعائم تلسكوبية مدمجة للمباني السكنية والتجارية'
    },
    'EN 1065 / EN 12812': { en: 'EN 1065 / EN 12812', ar: 'EN 1065 / EN 12812' },
    'Modularité': { en: 'Modularity', ar: 'المرونة' },
    'Étais repliables au transfert': { en: 'Foldable props for shifting', ar: 'دعائم قابلة للطي عند النقل' },
    'Transfert': { en: 'Transfer', ar: 'النقل' },
    'Translation sans démontage': { en: 'Repositioned without dismantling', ar: 'نقل بدون تفكيك' },
    'Tours de logements & bureaux': { en: 'Residential & office towers', ar: 'أبراج سكنية ومكاتب' },
    'Économie': { en: 'Savings', ar: 'الاقتصاد' },
    "Moins de main d'œuvre requise": { en: 'Reduced labor requirements', ar: 'تقليص الحاجة لليد العاملة' },

    'ACROW Heavy Frame System': { en: 'ACROW Heavy Frame System', ar: 'ACROW — نظام الإطارات الثقيلة' },
    "Système d'échafaudage à cadres fermés haute robustesse pour ravalement et maçonnerie": {
      en: 'Heavy-duty closed-frame scaffolding for facade and masonry work',
      ar: 'نظام سقالات بإطارات مغلقة عالية المتانة للواجهات وأعمال البناء'
    },
    'Échafaudage à Cadres': { en: 'Frame Scaffolding', ar: 'سقالات الإطارات' },
    'EN 12810 Classe 4': { en: 'EN 12810 Class 4', ar: 'EN 12810 الفئة 4' },
    'Portique en acier galvanisé': { en: 'Galvanized steel frame', ar: 'إطار من الفولاذ المجلفن' },
    'Confort': { en: 'Comfort', ar: 'الراحة' },
    'Planchers antidérapants 0.73 m': { en: '0.73 m anti-slip decks', ar: 'منصات مانعة للانزلاق 0.73 م' },
    'Vitesse': { en: 'Speed', ar: 'السرعة' },
    'Enclenchement immédiat': { en: 'Instant snap-lock assembly', ar: 'تركيب وتعشيق فوري' },
    'Garde-corps': { en: 'Guardrails', ar: 'درابزين الأمان' },
    'Montage sécurité totale': { en: 'Full-safety erection', ar: 'تركيب بأمان كامل' },

    'ACROW Vari-Form Advance': { en: 'ACROW Vari-Form Advance', ar: 'ACROW Vari-Form — قوالب الجدران المنحنية' },
    'Coffrage flexible à poutrelles et tendeurs pour voiles à courbure et géométries polygonales': {
      en: 'Adjustable beam-and-spindle formwork for curved and polygonal walls',
      ar: 'قوالب مرنة بعوارض وشدادات للجدران المنحنية والأشكال المضلعة'
    },
    'Voiles & Poteaux': { en: 'Walls & Columns', ar: 'الجدران والأعمدة' },
    'Pression 60 kN/m²': { en: '60 kN/m² Pressure', ar: 'ضغط 60 كيلونيوتن/م²' },
    'Ajustable': { en: 'Adjustable', ar: 'قابل للضبط' },
    'Tendeurs mécaniques gradués': { en: 'Graduated mechanical spindles', ar: 'شدادات ميكانيكية مدرّجة' },
    'Courbures': { en: 'Radii', ar: 'الانحناءات' },
    'Ø min. 3,00 m (Advance) / 3,50 m': { en: 'Min. Ø 3.00 m (Advance) / 3.50 m', ar: 'أدنى قطر 3.00 م (Advance) / 3.50 م' },
    'Simplicité': { en: 'Simplicity', ar: 'البساطة' },
    'Pas besoin de coffrage bois perdu': { en: 'No disposable timber formwork needed', ar: 'لا حاجة لقوالب خشبية مؤقتة' },
    'Béton': { en: 'Concrete', ar: 'الخرسانة' },
    'Finition architecturale lisse': { en: 'Smooth architectural finish', ar: 'تشطيب معماري أملس' },

    'ACROW Aluminum Prop': { en: 'ACROW Aluminum Prop', ar: 'ACROW — الدعائم التلسكوبية الألومنيوم' },
    'Étais télescopiques en aluminium haute résistance et légèreté exemplaire': {
      en: 'Ultra-light high-strength telescopic aluminum shoring props',
      ar: 'دعائم تلسكوبية من الألومنيوم فائقة المتانة وخفيفة الوزن'
    },
    'Étais Aluminium': { en: 'Aluminum Props', ar: 'دعائم الألومنيوم' },
    "Capacité jusqu'à 90 kN": { en: 'Up to 90 kN Capacity', ar: 'قدرة حتى 90 كيلونيوتن' },
    "50% plus léger que l'acier": { en: '50% lighter than steel', ar: 'أخف بـ 50% من الفولاذ' },
    'Charge': { en: 'Load', ar: 'الحمولة' },
    "Jusqu'à 90 kN admissible": { en: 'Up to 90 kN permissible', ar: 'حمولة مسموحة حتى 90 كيلونيوتن' },
    'Extension': { en: 'Extension', ar: 'الامتداد' },
    'Réglage fin filetage protégé': { en: 'Protected fine-thread adjustment', ar: 'ضبط دقيق بسن لولبي محمي' },
    'Portage aisé par 1 seul homme': { en: 'Easily carried by 1 worker', ar: 'سهولة الحمل من عامل واحد' },

    'ACROW European Steel Prop': { en: 'ACROW European Steel Prop', ar: 'ACROW — الدعائم الفولاذية الأوروبية' },
    'Étais métalliques télescopiques certifiés norme européenne EN 1065': {
      en: 'Telescopic steel shoring props certified to European standard EN 1065',
      ar: 'دعائم معدنية تلسكوبية معتمدة وفق المعيار الأوروبي EN 1065'
    },
    'Étais Métalliques': { en: 'Steel Props', ar: 'دعائم فولاذية' },
    'Conforme Norme EN 1065': { en: 'EN 1065 Certified', ar: 'معتمد وفق EN 1065' },
    'EN 1065 Classes B, D & E': { en: 'EN 1065 Classes B, D & E', ar: 'EN 1065 الفئات B و D و E' },
    'Anti-déboîtement & anti-pincement': { en: 'Anti-disengagement & hand-safety', ar: 'حماية ضد الانفصال وضد الانحشار' },
    'Galvanisation ou laquage rouge': { en: 'Galvanized or red painted finish', ar: 'مجلفن أو مطلي باللون الأحمر' },
    'Parc': { en: 'Stock', ar: 'المخزون' },
    'Grand stock disponible à Alger': { en: 'Large stock available in Algiers', ar: 'مخزون كبير متوفر في الجزائر' },

    'ACROW Tunnel Form': { en: 'ACROW Tunnel Form', ar: 'ACROW — قوالب النفق' },
    'Coffrage tunnel acier pour coulage simultané des voiles et dalles à cadence industrielle': {
      en: 'Steel tunnel formwork for simultaneous wall-and-slab pouring at industrial pace',
      ar: 'قوالب نفق فولاذية للصب المتزامن للجدران والأسقف بوتيرة صناعية'
    },
    'Coffrage Tunnel': { en: 'Tunnel Formwork', ar: 'قوالب النفق' },
    'Cycle 24h · Acier Haute Cadence': { en: '24h Cycle · High-Speed Steel', ar: 'دورة 24 ساعة · فولاذ عالي الوتيرة' },
    'Monolithique': { en: 'Monolithic', ar: 'صب متكامل' },
    'Voiles + dalles coulés en 1 passe': { en: 'Walls + slabs poured in 1 pass', ar: 'صب الجدران والأسقف في مرة واحدة' },
    'Cadence': { en: 'Cycle', ar: 'الوتيرة' },
    'Cycle journalier (24h par cellule)': { en: 'Daily cycle (24h per cell)', ar: 'دورة يومية (24 ساعة لكل خلية)' },
    'Étais tirant-poussant intégrés': { en: 'Integrated push-pull props', ar: 'دعائم سحب ودفع مدمجة' },
    'Logements, hôtels & génie civil': { en: 'Housing, hotels & civil works', ar: 'الإسكان، الفنادق والهندسة المدنية' },

    'ACROW Crane Climbing System': { en: 'ACROW Crane Climbing System', ar: 'ACROW — نظام القوالب المتسلقة بالرافعة' },
    'Consoles grimpantes de coffrage pour noyaux, silos, piles de ponts et tours de grande hauteur': {
      en: 'Crane-lifted climbing brackets for cores, silos, bridge piers, and high-rise towers',
      ar: 'منصات تسلق بالرافعة للنوى، الصوامع، أعمدة الجسور والأبراج الشاهقة'
    },
    'EN 12812 · Sécurité 3 Niveaux': { en: 'EN 12812 · 3-Level Safety', ar: 'EN 12812 · أمان 3 مستويات' },
    'Ouvrages': { en: 'Structures', ar: 'المنشآت' },
    'Noyaux, piles & tours IGH': { en: 'Cores, piers & high-rises', ar: 'النوى والأعمدة والأبراج العالية' },
    'Plateformes': { en: 'Platforms', ar: 'المنصات' },
    "3 niveaux + échelles d'accès": { en: '3 levels + access ladders', ar: '3 مستويات + سلالم وصول' },
    'Ancrage': { en: 'Anchoring', ar: 'التثبيت' },
    'Consoles triangulées CB': { en: 'CB triangulated brackets', ar: 'حوامل مثلثة CB' },
    'Garde-corps & trappes intégrées': { en: 'Integrated guardrails & hatches', ar: 'درابزين وفتحات أمان مدمجة' },

    // --- Clients ---
    "Partenaires & Maîtres d'Ouvrage": { en: 'Partners & Project Owners', ar: 'الشركاء وأصحاب المشاريع' },
    'Ils nous font confiance': { en: 'They Trust Us', ar: 'شركاؤنا يثقون بنا' },
    "Nous accompagnons les plus grandes entreprises publiques et privées du BTP, de l'énergie et de l'industrie en Algérie.": {
      en: 'We support leading public and private construction, energy, and industrial companies across Algeria.',
      ar: 'نرافق كبرى الشركات العمومية والخاصة في قطاعات البناء والطاقة والصناعة في الجزائر.'
    },

    // --- Contact ---
    'Contact & Localisation': { en: 'Contact & Location', ar: 'الاتصال والموقع' },
    'Contactez-nous': { en: 'Contact Us', ar: 'تواصل معنا' },
    'Une question technique, un devis chiffré ou une visite de notre dépôt ? Nos équipes technico-commerciales vous répondent sous 24h.': {
      en: 'Have a technical question, need a quote, or want to visit our warehouse? Our engineering team responds within 24 hours.',
      ar: 'هل لديك سؤال تقني أو طلب تسعير أو رغبة في زيارة مستودعنا؟ فريقنا يرد عليكم خلال 24 ساعة.'
    },
    'Service Commercial': { en: 'Sales Department', ar: 'القسم التجاري' },
    'Devis en Ligne': { en: 'Online Quote', ar: 'عرض سعر أونلاين' },
    'Réponse chiffrée sous 24h': { en: 'Detailed quote within 24h', ar: 'رد مسعر خلال 24 ساعة' },
    'Téléphone & WhatsApp': { en: 'Phone & WhatsApp', ar: 'الهاتف وواتساب' },
    'Courriel Professionnel': { en: 'Business Email', ar: 'البريد الإلكتروني المهني' },
    'Études & Devis sous 24h': { en: 'Engineering & Quotes in 24h', ar: 'الدراسات والعروض خلال 24 ساعة' },
    'Siège & Dépôt Matériel': { en: 'HQ & Equipment Yard', ar: 'المقر ومستودع المعدات' },
    'Envoyez-nous un message': { en: 'Send Us a Message', ar: 'أرسل لنا رسالة' },
    'Réponse sous 24h': { en: 'Reply within 24h', ar: 'الرد خلال 24 ساعة' },
    'Votre nom complet *': { en: 'Full name *', ar: 'الاسم الكامل *' },
    'Entreprise / Organisme': { en: 'Company / Organization', ar: 'الشركة / المؤسسة' },
    'Numéro de téléphone / WhatsApp *': { en: 'Phone / WhatsApp number *', ar: 'رقم الهاتف / واتساب *' },
    'Email professionnel *': { en: 'Business email *', ar: 'البريد الإلكتروني المهني *' },
    'Objet de votre demande *': { en: 'Request subject *', ar: 'موضوع الطلب *' },
    "Sélectionnez l'objet technique...": { en: 'Select technical subject...', ar: 'اختر موضوع الطلب...' },
    'Vente de Matériel Neuf': { en: 'New Equipment Sales', ar: 'بيع معدات جديدة' },
    'Location Coffrage & Échafaudage': { en: 'Formwork & Scaffolding Rental', ar: 'تأجير القوالب والسقالات' },
    'Étude Technique & Calepinage 3D': { en: 'Technical Study & 3D Layout', ar: 'دراسة تقنية ومخطط ثلاثي الأبعاد' },
    'Montage sur Site & Assistance Chantier': { en: 'On-Site Assembly & Support', ar: 'التركيب في الموقع والمساعدة التقنية' },
    'Autre Demande Commerciale / Partenariat': { en: 'Other Commercial / Partnership Inquiry', ar: 'طلب تجاري آخر / شراكة' },
    'Votre message / Cahier des charges *': { en: 'Your message / Project specs *', ar: 'رسالتك / دفتر الشروط *' },
    'Envoyer ma demande': { en: 'Send Request', ar: 'إرسال الطلب' },
    'Nos Sites & Itinéraires': { en: 'Our Sites & Directions', ar: 'مواقعنا والاتجاهات' },
    'Chat WhatsApp': { en: 'Chat on WhatsApp', ar: 'تواصل عبر واتساب' },
    'Ouvrir dans Google Maps': { en: 'Open in Google Maps', ar: 'فتح في خرائط جوجل' },
    'Accueil & enlèvement : Dim – Jeu (08h00 – 17h00)': {
      en: 'Reception & pickup: Sun – Thu (08:00 – 17:00)',
      ar: 'الاستقبال والاستلام: الأحد – الخميس (08:00 – 17:00)'
    },
    'ACROW DZ, Dar El Beïda': { en: 'ACROW DZ, Dar El Beida', ar: 'ACROW DZ، الدار البيضاء' },
    "Merci ! Votre message a été transmis à l'équipe ACROW DZ. Nous vous répondrons sous 24h.": {
      en: 'Thank you! Your message has been sent to the ACROW DZ team. We will reply within 24h.',
      ar: 'شكراً لك! تم إرسال رسالتك إلى فريق ACROW DZ. سنرد عليكم خلال 24 ساعة.'
    },
    'Ne pas remplir ce champ :': { en: 'Leave this field empty:', ar: 'لا تملأ هذا الحقل:' },
    'Cité des Travailleurs, lot n°9 groupe 2, 16033 Dar El Beïda': {
      en: 'Cité des Travailleurs, Lot No. 9 Group 2, 16033 Dar El Beida',
      ar: 'حي العمال، القطعة رقم 9 المجموعة 2، 16033 الدار البيضاء'
    },
    'Dépôt & Atelier (10 000 m²) — Boumerdès': {
      en: 'Warehouse & Plant (10,000 m²) — Boumerdes',
      ar: 'المستودع والورشة (10,000 م²) — بومرداس'
    },
    'Khemis El Khechna (Accès direct Autoroute Est-Ouest & RN5)': {
      en: 'Khemis El Khechna (Direct access to East-West Highway & RN5)',
      ar: 'خميس الخشنة (وصول مباشر للطريق السيار شرق-غرب و RN5)'
    },

    // --- Footer ---
    'Navigation': { en: 'Navigation', ar: 'التنقل' },
    'Navigation Rapide': { en: 'Quick Links', ar: 'روابط سريعة' },
    'Accueil': { en: 'Home', ar: 'الرئيسية' },
    'Nos Services': { en: 'Our Services', ar: 'خدماتنا' },
    'Nos Clients': { en: 'Our Clients', ar: 'عملاؤنا' },
    'Contact Direct': { en: 'Direct Contact', ar: 'اتصال مباشر' },
    'Suivez-nous': { en: 'Follow Us', ar: 'تابعونا' },
    'Depuis 2012': { en: 'Since 2012', ar: 'منذ 2012' },
    'Normes EN': { en: 'EN Standards', ar: 'معايير EN' },
    'Cité des Travailleurs, Lot n°9 Groupe 2,': { en: 'Cité des Travailleurs, Lot No. 9 Group 2,', ar: 'حي العمال، القطعة رقم 9 المجموعة 2،' },
    '16033 Dar El Beïda,': { en: '16033 Dar El Beida,', ar: '16033 الدار البيضاء،' },
    'Alger': { en: 'Algiers', ar: 'الجزائر' },
    'Assistance WhatsApp': { en: 'WhatsApp Support', ar: 'دعم واتساب' },
    'Dim – Jeu': { en: 'Sun – Thu', ar: 'الأحد – الخميس' },
    '08h00 – 17h00': { en: '08:00 – 17:00', ar: '08:00 – 17:00' },
    'Suivez nos chantiers, projets et actualités directement sur nos réseaux professionnels.': {
      en: 'Follow our sites, projects, and news directly on our professional channels.',
      ar: 'تابعوا ورشاتنا ومشاريعنا وأخبارنا مباشرة عبر حساباتنا المهنية.'
    },
    'Formulaire de devis en ligne': { en: 'Online quote form', ar: 'استمارة عرض السعر' },
    'Haut de page': { en: 'Back to top', ar: 'العودة للأعلى' },
    '10 000 m²': { en: '10,000 m²', ar: '10,000 م²' },
    'Appel direct · 028 23 09 45': { en: 'Direct call · 028 23 09 45', ar: 'اتصال مباشر · 028 23 09 45' },
    'Cité des Travailleurs, Lot 9': { en: 'Cité des Travailleurs, Lot 9', ar: 'حي العمال، القطعة 9' },
    'Vidéos des Projets en Cours': { en: 'Active Project Videos', ar: 'فيديوهات المشاريع الجارية' },
    'Demande de Devis en Ligne': { en: 'Online Quote Request', ar: 'طلب عرض سعر أونلاين' },
    'Dim – Jeu · 08h00 – 17h00': { en: 'Sun – Thu · 08:00 – 17:00', ar: 'الأحد – الخميس · 08:00 – 17:00' },
    'Maps Siège': { en: 'HQ Map', ar: 'خريطة المقر' },
    'Maps Dépôt': { en: 'Yard Map', ar: 'خريطة المستودع' },
    'Formulaire devis en ligne': { en: 'Online quote form', ar: 'استمارة عرض السعر' },
    'ACROW DZ — Vente, location et études techniques de matériel de coffrage et échafaudage en Algérie.': {
      en: 'ACROW DZ — Sales, rental, and engineering studies for formwork and scaffolding equipment in Algeria.',
      ar: 'ACROW DZ — بيع وتأجير ودراسات تقنية لمعدات القوالب والسقالات في الجزائر.'
    },
    "ACROW DZ — Vente, location et études techniques de matériel de coffrage et échafaudage en Algérie. Solutions fiables et sécurisées pour le BTP et l'industrie.": {
      en: 'ACROW DZ — Sales, rental, and engineering studies for formwork and scaffolding equipment in Algeria. Reliable, safe solutions for construction and industry.',
      ar: 'ACROW DZ — بيع وتأجير ودراسات تقنية لمعدات القوالب والسقالات في الجزائر. حلول موثوقة وآمنة للبناء والصناعة.'
    },
    'Produits (12)': { en: 'Products (12)', ar: 'المنتجات (12)' },
    'Coordonnées': { en: 'Contact Info', ar: 'معلومات الاتصال' },
    '© 2012 – 2026 ACROW DZ — Tous droits réservés.': {
      en: '© 2012 – 2026 ACROW DZ — All rights reserved.',
      ar: '© 2012 – 2026 ACROW DZ — جميع الحقوق محفوظة.'
    },
    '© 2012 – 2026 ACROW DZ — Tous droits réservés. · Normes EN & ISO certifiées.': {
      en: '© 2012 – 2026 ACROW DZ — All rights reserved. · Certified EN & ISO Standards.',
      ar: '© 2012 – 2026 ACROW DZ — جميع الحقوق محفوظة. · معايير EN و ISO معتمدة.'
    },

    // --- Video Theater Page (projets-en-cours.html) ---
    'Suivi Terrain Full HD · Chantiers Actifs': { en: 'Live Field View · Active Sites', ar: 'متابعة ميدانية • ورشات نشطة' },
    'Projets en Cours en Vidéo': { en: 'Active Projects on Video', ar: 'المشاريع الجارية بالفيديو' },
    'Retour aux projets réalisés': { en: 'Back to completed projects', ar: 'العودة إلى المشاريع المنجزة' },
    'Vitesse :': { en: 'Speed:', ar: 'السرعة:' },
    '2× Rapide': { en: '2× Fast', ar: '2× سريع' },
    'Netteté HD': { en: 'HD Clarity', ar: 'وضوح عالي' },
    'Plein écran': { en: 'Fullscreen', ar: 'ملء الشاشة' },
    'En cours': { en: 'In progress', ar: 'قيد التنفيذ' },
    'Chantiers en Cours (2)': { en: 'Active Sites (2)', ar: 'الورشات الجارية (2)' },
    'Tous (2)': { en: 'All (2)', ar: 'الكل (2)' },
    'Silo Oran (1)': { en: 'Oran Silo (1)', ar: 'صومعة وهران (1)' },
    'Si Mustapha (1)': { en: 'Si Mustapha (1)', ar: 'سي مصطفى (1)' },
    'Dossier Technique Chantier': { en: 'Site Technical Sheet', ar: 'البطاقة التقنية للورشة' },
    'Performance': { en: 'Capacity', ar: 'الأداء' },
    'Format Vidéo': { en: 'Video Format', ar: 'صيغة الفيديو' },
    'Votre navigateur ne prend pas en charge la lecture vidéo HTML5.': {
      en: 'Your browser does not support HTML5 video playback.',
      ar: 'متصفحكم لا يدعم تشغيل فيديو HTML5.'
    },
    'COSIDER Construction': { en: 'COSIDER Construction', ar: 'COSIDER للبناء' },
    "Coffrage circulaire grimpant, poutrelles H20 et tours d'accès Ring-Lock en exploitation continue sur les batteries de silos à Oran.": {
      en: 'Circular climbing formwork, H20 beams, and Ring-Lock access towers operating continuously on the grain silo batteries in Oran.',
      ar: 'قوالب دائرية متسلقة وعوارض H20 وأبراج وصول Ring-Lock في عمل مستمر ببطاريات الصوامع في وهران.'
    },
    'Demander un devis similaire': { en: 'Request a similar quote', ar: 'اطلب عرض سعر مماثل' },
    'COSIDER · Oran': { en: 'COSIDER · Oran', ar: 'COSIDER · وهران' },
    'Full HD 1080p · Coffrage grimpant': { en: 'Full HD 1080p · Climbing formwork', ar: 'Full HD 1080p · قوالب متسلقة' },
    'GCB · Si Mustapha': { en: 'GCB · Si Mustapha', ar: 'GCB · سي مصطفى' },
    'Silos Portuaires 100 000 T — Si Mustapha': { en: '100,000 T Port Silos — Si Mustapha', ar: 'صوامع مينائية 100,000 طن — سي مصطفى' },
    'Silos Portuaires & Agricoles 100 000 T — Si Mustapha': { en: '100,000 T Port & Agricultural Silos — Si Mustapha', ar: 'صوامع مينائية وزراعية 100,000 طن — سي مصطفى' },
    'Full HD 1080p · Systèmes glissants': { en: 'Full HD 1080p · Slipform systems', ar: 'Full HD 1080p · أنظمة منزلقة' },
    'Déploiement complet du système circulaire glissant, passerelles de sécurité périmétriques et tours Ring-Lock à Si Mustapha.': {
      en: 'Full deployment of circular slipform systems, perimeter safety walkways, and Ring-Lock towers in Si Mustapha.',
      ar: 'تطبيق كامل لنظام القوالب الدائرية المنزلقة وممرات السلامة المحيطية وأبراج Ring-Lock في سي مصطفى.'
    },
    'Circulaire Grimpant · H20 · Ring-Lock': { en: 'Circular Climbing · H20 · Ring-Lock', ar: 'دائري متسلق · H20 · Ring-Lock' },
    'Circulaire Glissant · Ring-Lock': { en: 'Circular Slipform · Ring-Lock', ar: 'دائري منزلق · Ring-Lock' },
    'Coulage continu Jour / Nuit': { en: 'Continuous Day / Night Pour', ar: 'صب مستمر ليلاً ونهاراً' },
    '100 000 Tonnes · Hauteur 45 m': { en: '100,000 Tons · Height 45 m', ar: '100,000 طن · الارتفاع 45 م' },
    '2:13 · Full HD 1080p': { en: '2:13 · Full HD 1080p', ar: '2:13 · Full HD 1080p' },
    '2:56 · Full HD 1080p': { en: '2:56 · Full HD 1080p', ar: '2:56 · Full HD 1080p' },
    'Catalogues Produits & 3D': { en: 'Product Catalogs & 3D', ar: 'كتالوجات المنتجات و 3D' },
    'Dar El Beïda, 16033 Alger': { en: 'Dar El Beida, 16033 Algiers', ar: 'الدار البيضاء، 16033 الجزائر' },

    // --- Devis Page ---
    'Service Commercial & Études Techniques': { en: 'Sales & Engineering Office', ar: 'القسم التجاري ومكتب الدراسات' },
    'Demande de Devis': { en: 'Quote Request', ar: 'طلب عرض سعر' },
    'Demande de': { en: 'Request for', ar: 'طلب' },
    'Devis Gratuit': { en: 'Free Quote', ar: 'عرض سعر مجاني' },
    'Demande de Devis Gratuit': { en: 'Free Quote Request', ar: 'طلب عرض سعر مجاني' },
    "Études sur-mesure, offres chiffrées de vente et location pour coffrage et échafaudage sur toute l'Algérie.": {
      en: 'Custom studies and priced sales or rental quotes for formwork and scaffolding across Algeria.',
      ar: 'دراسات مخصصة وعروض أسعار للبيع والتأجير لأنظمة القوالب والسقالات في جميع أنحاء الجزائر.'
    },
    'Ligne Directe Commerciale': { en: 'Direct Sales Line', ar: 'الخط التجاري المباشر' },
    'Email Commercial': { en: 'Sales Email', ar: 'البريد التجاري' },
    'WhatsApp Commercial': { en: 'Sales WhatsApp', ar: 'واتساب التجاري' },
    'Chat en direct': { en: 'Live chat', ar: 'محادثة مباشرة' },
    'Détails de votre projet': { en: 'Project Details', ar: 'تفاصيل مشروعك' },
    "Veuillez renseigner les éléments techniques ci-dessous. Notre bureau d'études étudiera votre demande et vous répondra sous 24h ouvrées.": {
      en: 'Please fill in the technical details below. Our engineering office will review your request and reply within 24 business hours.',
      ar: 'يرجى تعبئة البيانات التقنية أدناه. سيقوم مكتب الدراسات بمراجعة طلبكم والرد خلال 24 ساعة عمل.'
    },
    'Votre demande a été enregistrée avec succès !': {
      en: 'Your request has been submitted successfully!',
      ar: 'تم تسجيل طلبكم بنجاح!'
    },
    'Nos ingénieurs technico-commerciaux vous contacteront sous 24h ouvrées avec une proposition chiffrée détaillée.': {
      en: 'Our technical sales engineers will contact you within 24 business hours with a detailed quote.',
      ar: 'سيتواصل معكم مهندسونا التجاريون خلال 24 ساعة عمل لتقديم عرض سعر مفصل.'
    },
    'Ne pas remplir :': { en: 'Leave blank:', ar: 'لا تملأ:' },
    'Type de prestation souhaitée *': { en: 'Requested Service Type *', ar: 'نوع الخدمة المطلوبة *' },
    "Bureau d'Études": { en: 'Design Office', ar: 'مكتب الدراسات' },
    'Vente & Location Matériel': { en: 'Equipment Sales & Rental', ar: 'بيع وتأجير المعدات' },
    "Coordonnées de l'entreprise": { en: 'Company Contact Details', ar: 'بيانات الشركة' },
    'Nom et Prénom *': { en: 'Full Name *', ar: 'الاسم واللقب *' },
    'Entreprise / Raison sociale *': { en: 'Company Name *', ar: 'اسم الشركة / المؤسسة *' },
    'Téléphone / WhatsApp *': { en: 'Phone / WhatsApp *', ar: 'الهاتف / واتساب *' },
    'Spécifications du Matériel': { en: 'Equipment Specifications', ar: 'مواصفات المعدات' },
    'Famille de matériel *': { en: 'Equipment Category *', ar: 'فئة المعدات *' },
    'Sélectionnez un système...': { en: 'Select a system...', ar: 'اختر نظاماً...' },
    'Échafaudage tubulaire': { en: 'Tubular scaffolding', ar: 'سقالات أنبوبية' },
    'Coffrage modulaire (Voiles)': { en: 'Modular wall formwork', ar: 'قوالب معيارية (جدران)' },
    'Coffrage poteaux (Circ./Rect.)': { en: 'Column formwork (Round/Rect.)', ar: 'قوالب الأعمدة (دائرية/مستطيلة)' },
    'Coffrage dalles (Alu-Deck)': { en: 'Slab formwork (Alu-Deck)', ar: 'قوالب الأسقف (Alu-Deck)' },
    'Étaiement lourd & Tours': { en: 'Heavy shoring & towers', ar: 'تدعيم ثقيل وأبراج' },
    'Systèmes grimpants': { en: 'Climbing systems', ar: 'أنظمة متسلقة' },
    'Accessoires & Poutres H20': { en: 'Accessories & H20 Beams', ar: 'ملحقات وعوارض H20' },
    'Autre système spécifique': { en: 'Other specific system', ar: 'نظام خاص آخر' },
    'Localisation du chantier (Wilaya / Commune) *': { en: 'Site Location (City / Province) *', ar: 'موقع الورشة (الولاية / البلدية) *' },
    'Quantité estimée (m² ou Tonnes) *': { en: 'Estimated Quantity (m² or Tons) *', ar: 'الكمية التقديرية (م² أو طن) *' },
    'Durée prévisionnelle (si location)': { en: 'Estimated Duration (if rental)', ar: 'المدة التقديرية (في حالة التأجير)' },
    'Description détaillée & contraintes de projet': { en: 'Detailed Description & Project Requirements', ar: 'وصف مفصل ومتطلبات المشروع' },
    'Joindre un plan ou cahier des charges (Optionnel)': { en: 'Attach drawings or specs (Optional)', ar: 'إرفاق مخطط أو دفتر شروط (اختياري)' },
    'Glissez-déposez vos fichiers ici, ou cliquez pour parcourir': {
      en: 'Drag & drop your files here, or click to browse',
      ar: 'اسحب وأفلت ملفاتك هنا، أو انقر للاختيار'
    },
    'Formats supportés : PDF, DWG, DXF, JPG, PNG (Max: 25 Mo)': {
      en: 'Supported formats: PDF, DWG, DXF, JPG, PNG (Max: 25 MB)',
      ar: 'الصيغ المدعومة: PDF, DWG, DXF, JPG, PNG (الحد الأقصى: 25 ميغابايت)'
    },
    'Envoyer ma demande de devis': { en: 'Submit Quote Request', ar: 'إرسال طلب عرض السعر' },
    'Envoi en cours...': { en: 'Sending...', ar: 'جارٍ الإرسال...' },
    'Doubler ma demande sur WhatsApp': { en: 'Send a copy on WhatsApp', ar: 'إرسال نسخة عبر واتساب' },
    'Pourquoi ACROW DZ ?': { en: 'Why ACROW DZ?', ar: 'لماذا ACROW DZ؟' },
    'Chiffrage sous 24h': { en: '24-Hour Quoting', ar: 'تسعير خلال 24 ساعة' },
    'Réactivité de notre équipe technique dès réception des éléments.': {
      en: 'Fast response from our technical team upon receiving your brief.',
      ar: 'استجابة سريعة من فريقنا التقني فور استلام بيانات المشروع.'
    },
    'Plans 2D & 3D Dédiés': { en: 'Dedicated 2D & 3D Drawings', ar: 'مخططات 2D و 3D مخصصة' },
    'Études de calepinage et calculs de résistance certifiés.': {
      en: 'Certified layout plans and structural load calculations.',
      ar: 'مخططات توزيع ودراسات مقاومة معتمدة.'
    },
    'Livraison 58 Wilayas': { en: 'Delivery to 58 Provinces', ar: 'توصيل إلى 58 ولاية' },
    "Flotte logistique capable de desservir l'ensemble du territoire national.": {
      en: 'Logistics fleet serving every region across Algeria.',
      ar: 'أسطول لوجستي قادر على التوصيل لجميع أنحاء الوطن.'
    },
    'Venez découvrir nos équipements et échanger avec nos experts directement à notre siège ou au dépôt.': {
      en: 'Visit our headquarters or warehouse to inspect our equipment and speak with our experts.',
      ar: 'زوروا مقرنا أو مستودعنا للاطلاع على معداتنا والتحدث مع خبرائنا مباشرة.'
    },
    'Siège Social (Alger) :': { en: 'Headquarters (Algiers):', ar: 'المقر الرئيسي (الجزائر):' },
    'Dépôt & Atelier (10 000 m²) :': { en: 'Warehouse & Plant (10,000 m²):', ar: 'المستودع والورشة (10,000 م²):' },
    'Khemis El Khechna, Boumerdès (Accès Autoroute Est-Ouest)': {
      en: 'Khemis El Khechna, Boumerdes (East-West Highway access)',
      ar: 'خميس الخشنة، بومرداس (قرب الطريق السيار شرق-غرب)'
    },
    'Téléphone standard :': { en: 'Main phone:', ar: 'الهاتف الرئيسي:' },
    'Email commercial :': { en: 'Sales email:', ar: 'البريد التجاري:' },
    'Échanger sur WhatsApp': { en: 'Chat on WhatsApp', ar: 'تواصل عبر واتساب' },
    'Catalogues Techniques': { en: 'Technical Catalogs', ar: 'الكتالوجات التقنية' },
    'Consultez nos 12 manuels officiels en version numérique E-Book haute définition avec plans de montage.': {
      en: 'Browse our 12 official manuals as HD digital E-Books with assembly drawings.',
      ar: 'تصفحوا 12 دليلاً رسمياً بصيغة كتاب رقمي عالي الدقة مع مخططات التركيب.'
    },
    'ACROW Shorebrace Table Form': { en: 'ACROW Shorebrace Table Form', ar: 'ACROW Shorebrace — طاولات القوالب' },
    'ACROW Tube & Collier': { en: 'ACROW Tube & Coupler', ar: 'ACROW — نظام الأنابيب والمشابك' },
    'Système traditionnel tube acier Ø 48.3 mm et colliers forgés pour géométries complexes': {
      en: 'Traditional Ø 48.3 mm steel tube and drop-forged coupler system for complex geometries',
      ar: 'نظام تقليدي من الأنابيب الفولاذية Ø 48.3 مم والمشابك المطروقة للأشكال المعقدة'
    },
    'Tube & Collier': { en: 'Tube & Coupler', ar: 'أنابيب ومشابك' },
    'EN 74 · EN 12811': { en: 'EN 74 · EN 12811', ar: 'EN 74 · EN 12811' },
    'Tube': { en: 'Tube', ar: 'الأنبوب' },
    'Acier galvanisé Ø 48.3 mm': { en: 'Ø 48.3 mm galvanized steel', ar: 'فولاذ مجلفن Ø 48.3 مم' },
    'Colliers': { en: 'Couplers', ar: 'المشابك' },
    'Orthogonaux & orientables EN 74': { en: 'EN 74 right-angle & swivel', ar: 'مشابك متعامدة ودوارة EN 74' },
    'Adaptation totale aux ouvrages complexes': { en: 'Full adaptation to complex structures', ar: 'تكيف تام مع المنشآت المعقدة' },
    'Chantiers industriels & maintenance': { en: 'Industrial sites & maintenance', ar: 'المواقع الصناعية والصيانة' },
    'Ouvrir la bibliothèque E-Books': { en: 'Open E-Book Library', ar: 'فتح مكتبة الكتب الرقمية' },
    'Poteau V.M.C': { en: 'V.M.C Column', ar: 'عمود V.M.C' },
    'Étai Alu-Prop': { en: 'Alu-Prop Shore', ar: 'دعامة ألومنيوم' },
    'ANA Autoroutes': { en: 'ANA Highways', ar: 'الوكالة الوطنية للطرق السريعة' },
    'Groupe DAHLI': { en: 'DAHLI Group', ar: 'مجمع دحلي' },
    'RA257 Kuwait': { en: 'RA257 Kuwait', ar: 'طريق RA257 الكويت' },
    '2 115 MW': { en: '2,115 MW', ar: '2,115 ميغاواط' },
    'NUROL Construction': { en: 'NUROL Construction', ar: 'NUROL للإنشاءات' },
    'SEROR / SNTF': { en: 'SEROR / SNTF', ar: 'SEROR / SNTF' },
    'Combishore 200 kN': { en: 'Combishore 200 kN', ar: 'Combishore 200 kN' },
    'Big Steel Panel': { en: 'Big Steel Panel', ar: 'Big Steel Panel' },
    'One-Side': { en: 'One-Side', ar: 'One-Side' },

    // --- Inline 3D Viewer (acrow-3d-viewer.js) ---
    'Accessoires :': { en: 'Accessories:', ar: 'الملحقات:' },
    'Détail Panneau': { en: 'Panel Detail', ar: 'تفاصيل اللوح' },
    'Réservoir': { en: 'Tank', ar: 'خزان' },
    'Sans Passerelle': { en: 'Without Walkway', ar: 'بدون ممر' },
    '+ Passerelle': { en: '+ Walkway', ar: '+ ممر' },
    'Voile H20': { en: 'H20 Wall', ar: 'جدار H20' },
    'Poteau H20': { en: 'H20 Column', ar: 'عمود H20' },
    'Table CAD': { en: 'CAD Table', ar: 'طاولة CAD' },
    'Cadres Pont': { en: 'Bridge Frames', ar: 'إطارات الجسر' },
    'Tunnel Fermé': { en: 'Closed Tunnel', ar: 'نفق مغلق' },
    'Vue Décalée': { en: 'Offset View', ar: 'عرض منزاح' },
    'Tête Tombante AluDeck': { en: 'AluDeck Drop Head', ar: 'رأس ساقط AluDeck' },
    'Clame TFC': { en: 'TFC Clamp', ar: 'مشبك TFC' },
    'Tige DW16 + Écrous': { en: 'DW16 Tie Rod + Nuts', ar: 'قضيب ربط DW16 + صواميل' },
    'Trépied EN 1065': { en: 'EN 1065 Tripod', ar: 'حامل ثلاثي EN 1065' },
    'Tête Tombante Jaune': { en: 'Yellow Drop Head', ar: 'رأس ساقط أصفر' },
    'Connecteur Poutre Alu': { en: 'Alu Beam Connector', ar: 'موصل عارضة ألومنيوم' },
    'Trépied Pliant': { en: 'Folding Tripod', ar: 'حامل ثلاثي قابل للطي' },
    'Vérin & G-Pin': { en: 'Jack & G-Pin', ar: 'رافع ومسمار G-Pin' },
    'Tête Fourche P20': { en: 'P20 Forkhead', ar: 'رأس شوكة P20' },
    'Bride Poutrelle H20': { en: 'H20 Beam Clamp', ar: 'مشبك عارضة H20' },
    'Trépied Stabilisation': { en: 'Stabilizing Tripod', ar: 'حامل تثبيت ثلاثي' },
    'Vérin EN 1065': { en: 'EN 1065 Jack', ar: 'رافع EN 1065' },
    'Clame Rapide EFC': { en: 'Quick EFC Clamp', ar: 'مشبك سريع EFC' },
    'Eco Coupler & Conti-Lock': { en: 'Eco Coupler & Conti-Lock', ar: 'مشبك Eco و Conti-Lock' },
    'Tige DW16 + Plaques': { en: 'DW16 Tie Rod + Plates', ar: 'قضيب ربط DW16 + صفائح' },
    "Console d'Accès + Plateforme": { en: 'Access Bracket + Platform', ar: 'حامل الوصول + المنصة' },
    'Panneau ACROW Board': { en: 'ACROW Board Panel', ar: 'لوح ACROW Board' },
    'Mur ECO-Form': { en: 'ECO-Form Wall', ar: 'جدار ECO-Form' },
    'Poteau ECO-Form': { en: 'ECO-Form Column', ar: 'عمود ECO-Form' },
    "Poteau ECO-Form 3.00 m · 4 Panneaux ACROW Board + Conti-Lock + Étais Doubles + Plateforme d'Accès": {
      en: 'ECO-Form Column 3.00 m · 4 ACROW Board Panels + Conti-Lock + Double Props + Access Platform',
      ar: 'عمود ECO-Form بارتفاع 3.00 م · 4 ألواح ACROW Board + Conti-Lock + دعائم مزدوجة + منصة وصول'
    },
    'Anneau de Grutage': { en: 'Crane Lifting Hook', ar: 'حلقة رفع بالرافعة' },
    'Étai Tirant-Poussant': { en: 'Push-Pull Prop', ar: 'دعامة سحب ودفع' },
    'Clame Soldier U': { en: 'Soldier U-Clamp', ar: 'مشبك Soldier U' },
    'Verrou de Jonction': { en: 'Junction Lock', ar: 'قفل توصيل' },
    'Anneau Grutage 5T': { en: '5T Lifting Ring', ar: 'حلقة رفع 5 طن' },
    'Étai Lourd Raker': { en: 'Heavy Raker Prop', ar: 'دعامة مائلة ثقيلة' },
    'TECH-Form Couplers': { en: 'TECH-Form Couplers', ar: 'مشابك TECH-Form' },
    'Conti-Lock': { en: 'Conti-Lock', ar: 'Conti-Lock' },
    'Double Base Plate': { en: 'Double Base Plate', ar: 'صفيحة قاعدة مزدوجة' },
    'U-head jack': { en: 'U-head jack', ar: 'رافع رأس U' },
    'Shorebrace Telescopic Frame': { en: 'Shorebrace Telescopic Frame', ar: 'إطار Shorebrace تلسكوبي' },
    'Shorebrace Coupler': { en: 'Shorebrace Coupler', ar: 'مشبك Shorebrace' },
    'Cross Brace': { en: 'Cross Brace', ar: 'دعامة متقاطعة' },
    'Shorebrace Frame Connector': { en: 'Shorebrace Frame Connector', ar: 'موصل إطار Shorebrace' },
    'Post Head Jack': { en: 'Post Head Jack', ar: 'رافع قاعدة' },
    'Shorebrace Frame · 2 Cadres Rouges + Cadre Télescopique + Croisillons Bleus + Vérins U & Base': {
      en: 'Shorebrace Frame · 2 Red Frames + Telescopic Frame + Blue Cross Braces + U-Head & Base Jacks',
      ar: 'Shorebrace Frame · إطاران أحمران + إطار تلسكوبي + دعامات زرقاء + روافع U وقاعدة'
    },
    'Clame TFC Alignement': { en: 'TFC Alignment Clamp', ar: 'مشبك محاذاة TFC' },
    'Tige DW16 + Écrous Ronds': { en: 'DW16 Tie Rod + Wing Nuts', ar: 'قضيب ربط DW16 + صواميل دائرية' },
    'Anneau de Levage': { en: 'Lifting Ring', ar: 'حلقة رفع' },
    'Étai Double PPS': { en: 'Double PPS Prop', ar: 'دعامة مزدوجة PPS' },
    'Clame H20-Soldier': { en: 'H20-Soldier Clamp', ar: 'مشبك H20-Soldier' },
    'Tige + Cône Béton': { en: 'Tie Rod + Concrete Cone', ar: 'قضيب ربط + مخروط خرساني' },
    'Étai Poussant-Tirant': { en: 'Push-Pull Prop', ar: 'دعامة دفع وسحب' },
    'Éclisse 4 Boulons ABF': { en: 'ABF 4-Bolt Splice', ar: 'وصلة 4 براغي ABF' },
    'Tirant Ancrage Dalle': { en: 'Slab Anchor Tie', ar: 'مربط تثبيت السقف' },
    'Tige Haute Charge': { en: 'Heavy-Duty Tie Rod', ar: 'قضيب ربط عالي الحمولة' },
    'Vérin Arrière ABF': { en: 'ABF Rear Jack', ar: 'رافع خلفي ABF' },
    'Clavette Rouge V.M.C': { en: 'V.M.C Red Wedge', ar: 'خابور أحمر V.M.C' },
    'Tige Traversante DW16': { en: 'DW16 Through-Tie', ar: 'قضيب ربط عابر DW16' },
    'Anneau Grutage': { en: 'Lifting Hook', ar: 'حلقة رفع' },
    'Étai Double Poteau': { en: 'Double Column Prop', ar: 'دعامة عمود مزدوجة' },
    'Boulon Serrage Coquille': { en: 'Shell Locking Bolt', ar: 'برغي تثبيت الصدفة' },
    'Anneau Levage Grue': { en: 'Crane Lifting Eye', ar: 'حلقة رفع الرافعة' },
    'Collier Orientable': { en: 'Swivel Coupler', ar: 'مشبك دوار' },
    'Béquille Stabilisation': { en: 'Stabilizing Brace', ar: 'دعامة تثبيت' },
    'Nœud Coupelle Sup/Inf': { en: 'Top/Bottom Cup Node', ar: 'عقدة الكأس العلوية/السفلية' },
    'Vérin Tête en U': { en: 'U-Head Jack', ar: 'رافع برأس U' },
    'Vérin de Pied': { en: 'Base Jack', ar: 'رافع قاعدة' },
    'Rosace 8 Directions': { en: '8-Way Rosette', ar: 'قرص 8 اتجاهات' },
    'Collier & Clavette': { en: 'Clamp & Wedge', ar: 'مشبك وخابور' },
    'Vérin Réglable Pied': { en: 'Adjustable Base Jack', ar: 'رافع قاعدة قابل للضبط' },
    'Tête Fourche U Lourde': { en: 'Heavy U-Forkhead', ar: 'رأس شوكة U ثقيلة' },
    'Collier Haute Charge': { en: 'Heavy-Duty Coupler', ar: 'مشبك عالي الحمولة' },
    'Vérin Pied 200 kN': { en: '200 kN Base Jack', ar: 'رافع قاعدة 200 كيلونيوتن' },
    'Bride de Liaison': { en: 'Tie Clamp', ar: 'مشبك ربط' },
    'Collier Croisillon': { en: 'Cross-Brace Clamp', ar: 'مشبك دعامة متقاطعة' },
    'Vérin Vis Base': { en: 'Screw Base Jack', ar: 'رافع قاعدة لولبي' },
    'Galet de Translation': { en: 'Shift Roller', ar: 'بكرة نقل' },
    'Bride Console Pont': { en: 'Bridge Bracket Clamp', ar: 'مشبك حامل الجسر' },
    'Tête U Lourde': { en: 'Heavy U-Head', ar: 'رأس U ثقيلة' },
    'Étai Aile Rive': { en: 'Cantilever Edge Prop', ar: 'دعامة طرف الجناح' },
    'Chariot à Galets': { en: 'Roller Trolley', ar: 'عربة بكرات' },
    'Tête Fourche Bleue': { en: 'Blue Forkhead', ar: 'رأس شوكة أزرق' },
    'Anneau Élingage': { en: 'Sling Ring', ar: 'حلقة تعليق' },
    'Vérin & Goupille': { en: 'Jack & Pin', ar: 'رافع ومسمار' },
    'Tête en U Supérieure': { en: 'Upper U-Head', ar: 'رأس U علوي' },
    'Manchon Coupleur': { en: 'Coupler Sleeve', ar: 'كم وصل' },
    'Crochet Garde-Corps': { en: 'Guardrail Hook', ar: 'خطاف درابزين' },
    'Ridoir Gradué (Tendeur)': { en: 'Graduated Turnbuckle', ar: 'شداد مدرّج' },
    'Clame Crochet Filière': { en: 'Waler Hook Clamp', ar: 'مشبك خطاف العارضة' },
    'Tige DW16 + Cônes': { en: 'DW16 Rod + Cones', ar: 'قضيب DW16 + مخاريط' },
    'Bague Verrouillage K': { en: 'K-Lock Collar', ar: 'طوق قفل K' },
    'Vérin Fileté Alu-Prop': { en: 'Alu-Prop Threaded Jack', ar: 'رافع لولبي Alu-Prop' },
    'Platine Tête Plate': { en: 'Flat Head Plate', ar: 'صفيحة رأس مسطحة' },
    'Tête Fourche 4 Doigts': { en: '4-Way Forkhead', ar: 'رأس شوكة رباعي' },
    'Trépied Repliable': { en: 'Folding Tripod', ar: 'حامل ثلاثي قابل للطي' },
    'Manchon Écrou G-Pin': { en: 'Collar Nut & G-Pin', ar: 'صامولة ومسمار G-Pin' },
    'Bride Poutrelle P20': { en: 'P20 Beam Clamp', ar: 'مشبك عارضة P20' },
    'Bogie à Galets': { en: 'Roller Bogie', ar: 'عربة عجلات' },
    'Tige Cône Tunnel': { en: 'Tunnel Cone Tie', ar: 'مربط مخروط النفق' },
    'Ridoir Dégarnissage': { en: 'Stripping Turnbuckle', ar: 'شداد فك القالب' },
    'Anneau Manutention': { en: 'Handling Ring', ar: 'حلقة مناولة' },
    'Console Triangulée CB': { en: 'CB Triangulated Bracket', ar: 'حامل مثلث CB' },
    'Cône Ancrage M24': { en: 'M24 Anchor Cone', ar: 'مخروط تثبيت M24' },
    'Échelle Accès Galva': { en: 'Galvanized Access Ladder', ar: 'سلم وصول مجلفن' },
    'Étai Inclinaison Grimpant': { en: 'Climbing Tilt Prop', ar: 'دعامة إمالة متسلقة' },
    'AluDeck · Panneaux & poutres alu perforées + Têtes tombantes + Tour centrale': {
      en: 'AluDeck · Perforated alu panels & beams + Drop heads + Central tower',
      ar: 'AluDeck · ألواح وعوارض ألومنيوم + رؤوس ساقطة + برج مركزي'
    },
    'Flex Slab · 6 Étais galva + Têtes fourches rouges + 9 Poutrelles P20 serrées': {
      en: 'Flex Slab · 6 galv. props + Red forkheads + 9 P20 timber beams',
      ar: 'Flex Slab · 6 دعائم مجلفنة + رؤوس شوكة حمراء + 9 عوارض P20'
    },
    '5 Panneaux rouges ECO-Form + Clames + Blocs béton + Étais à manchons': {
      en: '5 Red ECO-Form Panels + Clamps + Concrete Blocks + Sleeve Props',
      ar: '5 ألواح ECO-Form حمراء + مشابك + كتل خرسانية + دعائم بكم'
    },
    'Big Steel Panel · Coquille évasée 9 colliers + Soldiers + Passerelle + 4 Étais': {
      en: 'Big Steel Panel · Flared shell, 9 clamps + Soldiers + Walkway + 4 Props',
      ar: 'Big Steel Panel · صدفة واسعة 9 مشابك + Soldiers + ممر + 4 دعائم'
    },
    'Voile Dynamic H20 · Poutrelles + Clames H20 + Filières bleues + Passerelle': {
      en: 'Dynamic H20 Wall · Beams + H20 clamps + Blue walers + Walkway',
      ar: 'جدار Dynamic H20 · عوارض + مشابك H20 + قضبان زرقاء + ممر'
    },
    'Poteau H20 · Poutrelles H20 jaunes + 3 Filières doubles bleues + Passerelle + 3 Étais argent': {
      en: 'H20 Column · Yellow H20 beams + 3 double blue walers + Walkway + 3 silver props',
      ar: 'عمود H20 · عوارض H20 صفراء + 3 قضبان مزدوجة زرقاء + ممر + 3 دعائم فضية'
    },
    'ABF Brace Frames · 4 Chevalets modulaires bleus + Tirants rouges + H20 jaunes': {
      en: 'ABF Brace Frames · 4 blue modular A-frames + Red ties + Yellow H20 beams',
      ar: 'إطارات ABF · 4 حوامل زرقاء + قضبان ربط حمراء + عوارض H20 صفراء'
    },
    'Poteau V.M.C · 4 Panneaux moulin bleus + 7 niveaux clavettes rouges + 2 Étais doubles': {
      en: 'V.M.C Column · 4 blue windmill panels + 7 red wedge levels + 2 double props',
      ar: 'عمود V.M.C · 4 ألواح طاحونة زرقاء + 7 مستويات خوابير حمراء + دعامتان مزدوجتان'
    },
    'Coffrage Poteau Circulaire · Demi-coquilles bleues + Panier garde-corps + Échelle + Étais rouges': {
      en: 'Circular Column · Blue half-shells + Guardrail cage + Ladder + Red props',
      ar: 'قالب عمود دائري · نصفا صدفة زرقاوان + سلة أمان + سلم + دعائم حمراء'
    },
    'Montants Cup-Lock argent + Diagonales & Poutres treillis rouges': {
      en: 'Silver Cup-Lock standards + Red diagonals & lattice beams',
      ar: 'أعمدة Cup-Lock فضية + دعامات مائلة وعوارض شبكية حمراء'
    },
    'Tour Ring-Lock 2 travées : Vérins + Rosaces + Diagonales X + Filières doubles rouges': {
      en: '2-bay Ring-Lock Tower: Jacks + Rosettes + X-braces + Red double ledgers',
      ar: 'برج Ring-Lock بفتحتين: روافع + أقراص + دعامات X + عوارض مزدوجة حمراء'
    },
    'Combishore 12 pieds (3×2 travées · 200 kN) + Croisillons & 12 têtes fourches U': {
      en: 'Combishore 12-leg (3×2 bays · 200 kN) + Cross-braces & 12 U-forkheads',
      ar: 'Combishore 12 رجلاً (3×2 فتحات · 200 كيلونيوتن) + دعامات متقاطعة و12 رأس U'
    },
    'Shore Brace Frame Galvanisé · Cadres galvanisés 3 niveaux + Croisillons galva + H20 jaunes + Tablier béton': {
      en: 'Galvanized Shore Brace Frame · 3-level galv. frames + Cross-braces + Yellow H20 + Deck',
      ar: 'Shore Brace مجلفن · إطارات مجلفنة 3 مستويات + دعامات + عوارض H20 + سقف خرساني'
    },
    '2 Tours échelles galvanisées Shorebrace + 8 vérins/têtes U + Double lit H20 jaunes': {
      en: '2 Galvanized Shorebrace ladder towers + 8 jacks/U-heads + Double yellow H20 grid',
      ar: 'برجا سلم Shorebrace مجلفنان + 8 روافع/رؤوس U + شبكة عوارض H20 مزدوجة'
    },
    'Bridge Table Form · Tour étaiement + Poutres H20 & ailes + Tablier caisson': {
      en: 'Bridge Table Form · Shoring tower + H20 beams & wings + Box girder deck',
      ar: 'طاولة الجسر · برج تدعيم + عوارض H20 وأجنحة + سطح صندوقي'
    },
    'Prop Table Form · 6 Étais rouges + Têtes bleues + 9 Poutrelles P20 + Table volante': {
      en: 'Prop Table Form · 6 red props + Blue heads + 9 P20 beams + Flying table',
      ar: 'طاولة الدعائم · 6 دعائم حمراء + رؤوس زرقاء + 9 عوارض P20 + طاولة طائرة'
    },
    'Heavy Frame · Cadres jaunes 2 niveaux + Croisillons X galva + Dalle supérieure': {
      en: 'Heavy Frame · 2-level yellow frames + Galv. X-braces + Top deck',
      ar: 'الإطار الثقيل · إطارات صفراء مستويان + دعامات X مجلفنة + منصة علوية'
    },
    'Réservoir double face : Profilés jumelés + 3 cerces + Griffes + Passerelles': {
      en: 'Double-sided tank: Twin soldiers + 3 waler rings + Clamps + Walkways',
      ar: 'خزان مزدوج الوجه: دعامات مزدوجة + 3 حلقات + مشابك + ممرات'
    },
    'Module Vari-Form : Profilés jumelés rouges + Dos bleu + 3 filières + Garde-corps bois': {
      en: 'Vari-Form module: Red twin soldiers + Blue backing + 3 walers + Timber guardrail',
      ar: 'وحدة Vari-Form: دعامات مزدوجة حمراء + ظهر أزرق + 3 عوارض + درابزين خشبي'
    },
    'Profilés U rouges + Dos bleu + Passerelle + Échelle + Étais + Armatures': {
      en: 'Red U-channels + Blue backing + Walkway + Ladder + Props + Rebar',
      ar: 'مجاري U حمراء + ظهر أزرق + ممر + سلم + دعائم + تسليح'
    },
    'Étais Alu-Prop bleus octogonaux + Cadres treillis K bleus + Tubes filetés': {
      en: 'Blue octagonal Alu-Prop shores + Blue K-lattice frames + Threaded tubes',
      ar: 'دعائم Alu-Prop زرقاء مثمنة + إطارات شبكية K زرقاء + أنابيب مسننة'
    },
    'Étais EN 1065 (Rouge & Galva) + Trépieds + Double lit H20 jaunes': {
      en: 'EN 1065 Props (Red & Galv.) + Tripods + Double yellow H20 grid',
      ar: 'دعائم EN 1065 (أحمر ومجلفن) + حوامل ثلاثية + شبكة H20 صفراء مزدوجة'
    },
    'Tunnel Form Fermé · 2 Demi-coquilles acier bleues + Béquilles à galets': {
      en: 'Closed Tunnel Form · 2 blue steel half-shells + Roller struts',
      ar: 'قالب النفق المغلق · نصفا صدفة فولاذية زرقاء + دعامات بعجلات'
    },
    'ACROW Tunnel Form · 3 Coquilles L bleues nervurées + Étais V sur galets + Échelle': {
      en: 'ACROW Tunnel Form · 3 ribbed blue L-shells + V-props on rollers + Ladder',
      ar: 'ACROW Tunnel Form · 3 أصداف L زرقاء مضلعة + دعامات V على عجلات + سلم'
    },
    'ACROW Crane Climbing · Consoles CB bleues + 3 Plateformes + Échelles + Banches grimpantes': {
      en: 'ACROW Crane Climbing · Blue CB brackets + 3 platforms + Ladders + Climbing panels',
      ar: 'ACROW Crane Climbing · حوامل CB زرقاء + 3 منصات + سلالم + ألواح متسلقة'
    },
    'Gamme complète · AluDeck + Étais trépieds + Tech-Form + Ferraillage': {
      en: 'Full Range · AluDeck + Tripod Props + Tech-Form + Rebar',
      ar: 'المجموعة الكاملة · AluDeck + دعائم بحامل ثلاثي + Tech-Form + تسليح'
    }
  };

  // Dynamic regex translator for generated/counter strings
  function translateDynamicString(trimmed, lang) {
    if (lang === 'fr') return null;

    // "5 photos HD" / "1 photo HD"
    let m = trimmed.match(/^(\d+)\s+photos?\s+HD$/i);
    if (m) {
      const n = m[1];
      return lang === 'en'
        ? `${n} HD photo${n === '1' ? '' : 's'}`
        : `${n} صور عالية الدقة`;
    }

    // "Voir les 5 photos HD"
    m = trimmed.match(/^Voir les\s+(\d+)\s+photos?\s+HD$/i);
    if (m) {
      const n = m[1];
      return lang === 'en'
        ? `View ${n} HD photo${n === '1' ? '' : 's'}`
        : `عرض ${n} صور عالية الدقة`;
    }

    // "📎 Fichier sélectionné : file.pdf"
    m = trimmed.match(/^(📎\s*)?Fichier sélectionné\s*:\s*(.+)$/);
    if (m) {
      const fname = m[2];
      return lang === 'en'
        ? `📎 Selected file: ${fname}`
        : `📎 الملف المحدد: ${fname}`;
    }

    // Tech-Form dynamic part badges (js/acrow-3d-viewer.js)
    m = trimmed.match(/^TFP Panneau Voile\s+(.+?)\s+·\s+(?:Toile blanche ACROW \+ TFC|ACROW Board \+ Conti-Lock) \+ Étais PPS$/);
    if (m) {
      return lang === 'en'
        ? `TFP Wall Panel ${m[1]} · ACROW Board + Conti-Lock + PPS Props`
        : `لوح جدار TFP ${m[1]} · ACROW Board + Conti-Lock + دعائم PPS`;
    }
    m = trimmed.match(/^TFFP Compensation\s+(.+?)\s+·\s+(?:Toile blanche ACROW \+ TFC|ACROW Board \+ Conti-Lock) \+ Étais PPS$/);
    if (m) {
      return lang === 'en'
        ? `TFFP Filler Panel ${m[1]} · ACROW Board + Conti-Lock + PPS Props`
        : `لوح تعويض TFFP ${m[1]} · ACROW Board + Conti-Lock + دعائم PPS`;
    }
    m = trimmed.match(/^TFIC Angle Intérieur\s+(.+?)\s+·\s+Voile en L \+ Étais PPS$/);
    if (m) {
      return lang === 'en'
        ? `TFIC Inner Corner ${m[1]} · L-Wall + PPS Props`
        : `زاوية داخلية TFIC ${m[1]} · جدار L + دعائم PPS`;
    }

    return null;
  }

  // Placeholder dictionary
  const PLACEHOLDER_MAP = {
    'Ex: Mohamed Benali': { en: 'e.g. John Smith', ar: 'مثال: محمد بن علي' },
    'Ex: SARL BTP Travaux': { en: 'e.g. ABC Construction Ltd', ar: 'مثال: شركة أشغال البناء' },
    'Ex: Entreprise BTPH Alger': { en: 'e.g. ABC Civil Works', ar: 'مثال: مؤسسة أشغال البناء' },
    'nom@entreprise.dz': { en: 'name@company.com', ar: 'name@company.dz' },
    '05XX XX XX XX / 028 XX XX XX': { en: '+213 5XX XX XX XX', ar: '+213 5XX XX XX XX' },
    'Ex: Alger, Oran, Skikda, Ouargla...': { en: 'e.g. Algiers, Oran, Skikda, Ouargla...', ar: 'مثال: الجزائر، وهران، سكيكدة، ورقلة...' },
    'Ex: 500 m² de voiles / 20 tonnes': { en: 'e.g. 500 m² walls / 20 tons', ar: 'مثال: 500 م² جدران / 20 طن' },
    'Ex: 3 mois / 60 jours': { en: 'e.g. 3 months / 60 days', ar: 'مثال: 3 أشهر / 60 يوماً' },
    'Précisez la hauteur sous plafond, épaisseurs de voiles, cadences de coulage, dates de démarrage ou exigences particulières...': {
      en: 'Specify ceiling height, wall thickness, pouring schedule, start date, or special requirements...',
      ar: 'حدد الارتفاع، سمك الجدران، وتيرة الصب، تاريخ البدء أو المتطلبات الخاصة...'
    },
    'contact@entreprise.dz': { en: 'contact@company.com', ar: 'contact@company.com' },
    "Décrivez votre projet (type d'ouvrage, surface ou tonnage estimé, localisation de votre chantier...)": {
      en: 'Describe your project (structure type, estimated area or tonnage, site location...)',
      ar: 'صف مشروعك (نوع المنشأة، المساحة أو الحمولة التقديرية، موقع الورشة...)'
    }
  };

  // Tooltip / aria-label dictionary
  const ATTR_MAP = {
    'Menu de navigation': { en: 'Navigation menu', ar: 'قائمة التنقل' },
    'Changer de langue': { en: 'Change language', ar: 'تغيير اللغة' },
    'Découvrir la suite': { en: 'Scroll to explore', ar: 'التمرير للاستكشاف' },
    'Précédent': { en: 'Previous', ar: 'السابق' },
    'Suivant': { en: 'Next', ar: 'التالي' },
    'Projet précédent': { en: 'Previous project', ar: 'المشروع السابق' },
    'Projet suivant': { en: 'Next project', ar: 'المشروع التالي' },
    'Catalogue précédent': { en: 'Previous catalog', ar: 'الكتالوج السابق' },
    'Catalogue suivant': { en: 'Next catalog', ar: 'الكتالوج التالي' },
    'Afficher tous les catalogues en grille': { en: 'Show all catalogs in grid', ar: 'عرض جميع الكتالوجات في شبكة' },
    'Télécharger la fiche technique en PDF': { en: 'Download technical sheet as PDF', ar: 'تحميل البطاقة التقنية PDF' },
    "Afficher l'assemblage 3D interactif et ses accessoires": { en: 'Show interactive 3D assembly and accessories', ar: 'عرض النموذج ثلاثي الأبعاد والملحقات' },
    'Fermer la visionneuse 3D': { en: 'Close 3D viewer', ar: 'إغلاق العارض ثلاثي الأبعاد' },
    'Réinitialiser la caméra': { en: 'Reset camera', ar: 'إعادة ضبط الكاميرا' },
    'Basculer en mode filaire CAD': { en: 'Toggle CAD wireframe mode', ar: 'التبديل إلى الوضع السلكي CAD' },
    "Séparer les composants de l'assemblage": { en: 'Explode assembly components', ar: 'تفكيك مكونات التجميع' },
    'Activer/désactiver la rotation automatique': { en: 'Toggle auto-rotation', ar: 'تفعيل/إيقاف التدوير التلقائي' },
    'Retourner en haut de page': { en: 'Back to top', ar: 'العودة إلى أعلى الصفحة' },
    'Agrandir / Quitter plein écran': { en: 'Expand / Exit fullscreen', ar: 'تكبير / الخروج من ملء الشاشة' },
    'Plein écran 3D': { en: '3D Fullscreen', ar: 'ملء الشاشة ثلاثي الأبعاد' },
    'Plein écran': { en: 'Fullscreen', ar: 'ملء الشاشة' },
    "Activer l'accentuation netteté et contraste HD": { en: 'Toggle HD sharpness and contrast enhancement', ar: 'تفعيل تحسين الحدة والتباين العالي' },
    'Filtrer les vidéos par chantier': { en: 'Filter videos by site', ar: 'تصفية الفيديوهات حسب الورشة' },
    'Filtrer les catalogues par catégorie': { en: 'Filter catalogs by category', ar: 'تصفية الكتالوجات حسب الفئة' },
    'Filtrer les projets par secteur': { en: 'Filter projects by sector', ar: 'تصفية المشاريع حسب القطاع' },
    'ACROW DZ — Accueil': { en: 'ACROW DZ — Home', ar: 'ACROW DZ — الرئيسية' },
    'Appeler ACROW DZ (+213 28 23 09 45)': { en: 'Call ACROW DZ (+213 28 23 09 45)', ar: 'اتصل بـ ACROW DZ (+213 28 23 09 45)' },
    'Siège Social ACROW DZ — Dar El Beïda, Alger': { en: 'ACROW DZ Headquarters — Dar El Beida, Algiers', ar: 'المقر الرئيسي ACROW DZ — الدار البيضاء، الجزائر' },
    'Sélection des projets spéciaux': { en: 'Select special projects', ar: 'اختيار المشاريع الخاصة' },
    'Navigation des projets': { en: 'Project navigation', ar: 'التنقل بين المشاريع' },
    'Sélection des projets': { en: 'Select projects', ar: 'اختيار المشاريع' },
    'Carte ACROW DZ Dar El Beïda, Alger': { en: 'ACROW DZ Map Dar El Beida, Algiers', ar: 'خريطة ACROW DZ الدار البيضاء، الجزائر' },
    'Suivez ACROW DZ sur Facebook': { en: 'Follow ACROW DZ on Facebook', ar: 'تابع ACROW DZ على فيسبوك' },
    'Suivez ACROW DZ sur LinkedIn': { en: 'Follow ACROW DZ on LinkedIn', ar: 'تابع ACROW DZ على لينكدإن' },
    'Suivez ACROW DZ sur Instagram': { en: 'Follow ACROW DZ on Instagram', ar: 'تابع ACROW DZ على إنستغرام' },
    'Échangez avec ACROW DZ sur WhatsApp': { en: 'Chat with ACROW DZ on WhatsApp', ar: 'تواصل مع ACROW DZ على واتساب' },
    'Contacter ACROW DZ sur WhatsApp': { en: 'Contact ACROW DZ on WhatsApp', ar: 'اتصل بـ ACROW DZ على واتساب' },
    'Demander un devis gratuit en ligne': { en: 'Request a free online quote', ar: 'اطلب عرض سعر مجاني أونلاين' },
    'Retourner en haut de la page': { en: 'Back to top', ar: 'العودة إلى أعلى الصفحة' },
    "Vidéo chantier Silos d'Oran COSIDER": { en: 'Oran Silos site video COSIDER', ar: 'فيديو ورشة صوامع وهران COSIDER' },
    'Vidéo chantier Silos Si Mustapha GCB': { en: 'Si Mustapha Silos site video GCB', ar: 'فيديو ورشة صوامع سي مصطفى GCB' },
    'Fabrication de Coffrage Métallique & Échafaudage ACROW DZ': { en: 'ACROW DZ Steel Formwork & Scaffolding Manufacturing', ar: 'تصنيع القوالب المعدنية والسقالات ACROW DZ' },
    'Ingénierie & Analyse de Projet ACROW DZ': { en: 'ACROW DZ Project Engineering & Analysis', ar: 'هندسة وتحليل المشاريع ACROW DZ' },
    'Solutions Systèmes & Montage sur Site ACROW DZ': { en: 'ACROW DZ Systems & On-Site Assembly', ar: 'حلول الأنظمة والتركيب في الموقع ACROW DZ' },
    'Services de Vente & Location ACROW DZ': { en: 'ACROW DZ Sales & Rental Services', ar: 'خدمات البيع والتأجير ACROW DZ' },
    'Maintenance & Reconditionnement ACROW DZ': { en: 'ACROW DZ Maintenance & Refurbishment', ar: 'الصيانة وإعادة التأهيل ACROW DZ' },
    'Navigation Advanced Project': { en: 'Advanced Projects Navigation', ar: 'التنقل في المشاريع الكبرى' },
    'Taille officielle du panneau Tech-Form': { en: 'Official Tech-Form panel size', ar: 'مقاس لوح Tech-Form الرسمي' },
    'Choisir une dimension officielle ACROW Tech-Form': { en: 'Select an official ACROW Tech-Form dimension', ar: 'اختر مقاس ACROW Tech-Form الرسمي' },
    'Panneaux Muraux (TFP) — H × L': { en: 'Wall Panels (TFP) — H × W', ar: 'ألواح الجدران (TFP) — الارتفاع × العرض' },
    'Panneaux Poteaux (TFCP) — H × L': { en: 'Column Panels (TFCP) — H × W', ar: 'ألواح الأعمدة (TFCP) — الارتفاع × العرض' },
    'Panneaux Compensation (TFFP)': { en: 'Filler Panels (TFFP)', ar: 'ألواح التعويض (TFFP)' },
    'Angles Intérieurs (TFIC)': { en: 'Inner Corners (TFIC)', ar: 'الزوايا الداخلية (TFIC)' }
  };

  // Page titles
  const PAGE_TITLES = {
    index: {
      fr: "ACROW DZ — Leader du Coffrage & de l'Échafaudage en Algérie",
      en: 'ACROW DZ — Leader in Formwork & Scaffolding in Algeria',
      ar: 'ACROW DZ — الرائد في أنظمة القوالب والسقالات في الجزائر'
    },
    videos: {
      fr: 'Vidéos des Projets en Cours — ACROW DZ | Coffrage & Échafaudage',
      en: 'Active Projects Videos — ACROW DZ | Formwork & Scaffolding',
      ar: 'فيديوهات المشاريع الجارية — ACROW DZ | القوالب والسقالات'
    },
    devis: {
      fr: 'Demande de Devis Gratuit — ACROW DZ',
      en: 'Free Quote Request — ACROW DZ',
      ar: 'طلب عرض سعر مجاني — ACROW DZ'
    }
  };

  function getPageKey() {
    const p = (window.location.pathname || '').toLowerCase();
    if (p.includes('projets-en-cours')) return 'videos';
    if (p.includes('devis')) return 'devis';
    return 'index';
  }

  function norm(s) {
    return (s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function lookupText(key, lang) {
    if (!key) return null;
    const entry = TEXT_MAP[key];
    if (entry && entry[lang]) return entry[lang];
    const dyn = translateDynamicString(key, lang);
    if (dyn) return dyn;
    // Compound " · "-joined strings (Panorama subtitles, Lightbox descriptions, etc.)
    if (key.includes(' · ')) {
      const parts = key.split(' · ');
      let changed = false;
      const mapped = parts.map(p => {
        const pt = p.trim();
        const pe = TEXT_MAP[pt];
        if (pe && pe[lang]) { changed = true; return pe[lang]; }
        const pd = translateDynamicString(pt, lang);
        if (pd) { changed = true; return pd; }
        return pt;
      });
      if (changed) return mapped.join(' · ');
    }
    return null;
  }

  // Memory-safe original text tracking for lossless switching back to FR
  const origNodeText = new WeakMap();
  const origHtmlMap = new WeakMap();
  let isMutating = false;
  let observer = null;

  function shouldSkipElement(el) {
    if (!el) return true;
    const tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'SVG' || tag === 'PATH') return true;
    if (el.closest('.nav-lang-menu')) return true;
    if (el.closest('[data-i18n-html]')) return true;
    return false;
  }

  function translateTextNode(node, lang) {
    const parent = node.parentElement;
    if (!parent || shouldSkipElement(parent)) return;

    if (!origNodeText.has(node)) {
      const t = norm(node.nodeValue);
      if (!t) return;
      // Only track nodes that match TEXT_MAP, dynamic regex, or compound ' · '
      if (lookupText(t, 'en') || lookupText(t, 'ar')) {
        origNodeText.set(node, node.nodeValue);
      } else {
        return;
      }
    }

    const orig = origNodeText.get(node);
    if (lang === 'fr') {
      if (node.nodeValue !== orig) node.nodeValue = orig;
      return;
    }

    const key = norm(orig);
    const translated = lookupText(key, lang);
    if (translated) {
      const lead = (orig.match(/^\s*/) || [''])[0];
      const trail = (orig.match(/\s*$/) || [''])[0];
      const nextVal = lead + translated + trail;
      if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
    }
  }

  function translateSubtree(root, lang) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      translateTextNode(root, lang);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      translateTextNode(n, lang);
    }
  }

  function translateHtmlBlocks(lang) {
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if (!origHtmlMap.has(el)) origHtmlMap.set(el, el.innerHTML);
      if (lang === 'fr') {
        const orig = origHtmlMap.get(el);
        if (el.innerHTML !== orig) el.innerHTML = orig;
      } else if (HTML_MAP[key] && HTML_MAP[key][lang]) {
        const nextHtml = HTML_MAP[key][lang];
        if (el.innerHTML !== nextHtml) el.innerHTML = nextHtml;
      }
    });
  }

  function translateAttributes(lang) {
    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
      if (!el.dataset.frPh) el.dataset.frPh = el.getAttribute('placeholder') || '';
      const key = el.dataset.frPh;
      if (PLACEHOLDER_MAP[key]) {
        el.setAttribute('placeholder', lang === 'fr' ? key : PLACEHOLDER_MAP[key][lang]);
      }
    });

    document.querySelectorAll('img[alt]').forEach(el => {
      if (!el.dataset.frAlt) el.dataset.frAlt = el.getAttribute('alt') || '';
      const k = norm(el.dataset.frAlt);
      if (ATTR_MAP[k]) el.setAttribute('alt', lang === 'fr' ? el.dataset.frAlt : ATTR_MAP[k][lang]);
    });

    document.querySelectorAll('optgroup[label]').forEach(el => {
      if (!el.dataset.frLabel) el.dataset.frLabel = el.getAttribute('label') || '';
      const k = norm(el.dataset.frLabel);
      if (ATTR_MAP[k]) el.setAttribute('label', lang === 'fr' ? el.dataset.frLabel : ATTR_MAP[k][lang]);
    });

    document.querySelectorAll('[title], [aria-label]').forEach(el => {
      if (el.hasAttribute('title')) {
        if (!el.dataset.frTitle) el.dataset.frTitle = el.getAttribute('title') || '';
        const k = norm(el.dataset.frTitle);
        if (ATTR_MAP[k]) el.setAttribute('title', lang === 'fr' ? el.dataset.frTitle : ATTR_MAP[k][lang]);
      }
      if (el.hasAttribute('aria-label')) {
        if (!el.dataset.frAria) el.dataset.frAria = el.getAttribute('aria-label') || '';
        const k = norm(el.dataset.frAria);
        if (ATTR_MAP[k]) el.setAttribute('aria-label', lang === 'fr' ? el.dataset.frAria : ATTR_MAP[k][lang]);
      }
    });
  }

  function translateDynamicButtons(lang) {
    // Flip directional arrows inside Panorama CTA buttons
    document.querySelectorAll('.zen-pan-cta-btn').forEach(btn => {
      if (!btn.dataset.frOrig) btn.dataset.frOrig = btn.innerHTML;
      const m = btn.dataset.frOrig.match(/(\d+)\s+photo/);
      const count = m ? m[1] : '1';
      if (lang === 'en') {
        btn.innerHTML = `View ${count} HD photo${count === '1' ? '' : 's'} <i class="bi bi-arrow-right"></i>`;
      } else if (lang === 'ar') {
        btn.innerHTML = `عرض ${count} صور عالية الدقة <i class="bi bi-arrow-left"></i>`;
      } else {
        btn.innerHTML = btn.dataset.frOrig;
      }
    });

    // Flip arrow inside back button on video page
    document.querySelectorAll('.pv-back-btn i.bi').forEach(icon => {
      if (lang === 'ar') {
        icon.classList.remove('bi-arrow-left');
        icon.classList.add('bi-arrow-right');
      } else {
        icon.classList.remove('bi-arrow-right');
        icon.classList.add('bi-arrow-left');
      }
    });
  }

  function applyLang(lang) {
    if (!VALID_LANGS.includes(lang)) lang = 'fr';
    window.__ACROW_LANG = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) {}

    if (lang === 'ar') ensureArabicFont();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    const pk = getPageKey();
    if (PAGE_TITLES[pk] && PAGE_TITLES[pk][lang]) {
      document.title = PAGE_TITLES[pk][lang];
    }

    isMutating = true;
    if (observer) observer.disconnect();
    try {
      translateHtmlBlocks(lang);
      translateSubtree(document.body, lang);
      translateDynamicButtons(lang);
      translateAttributes(lang);
    } finally {
      if (observer) observer.observe(document.body, { childList: true, subtree: true, characterData: true });
      isMutating = false;
    }

    const lbl = document.getElementById('langSwitchLabel');
    if (lbl) lbl.textContent = lang.toUpperCase();
    document.querySelectorAll('[data-set-lang]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-set-lang') === lang);
    });

    window.dispatchEvent(new CustomEvent('acrow:lang-change', { detail: { lang } }));
  }

  window.__ACROW_SET_LANG = applyLang;
  window.__ACROW_TRANSLATE = (text, lang) => {
    const l = lang || window.__ACROW_LANG || 'fr';
    if (l === 'fr') return text;
    return lookupText(norm(text), l) || text;
  };

  function startObserver() {
    if (!window.MutationObserver || observer) return;
    observer = new MutationObserver((mutations) => {
      if (isMutating) return;
      const lang = window.__ACROW_LANG || 'fr';
      if (lang === 'fr') return; // Wait until switching to EN/AR to translate new nodes

      isMutating = true;
      observer.disconnect();
      try {
        for (let i = 0; i < mutations.length; i++) {
          const mut = mutations[i];
          if (mut.type === 'characterData') {
            // Dynamic JS overwrote a text node's value with fresh French text
            const node = mut.target;
            const freshNorm = norm(node.nodeValue);
            if (lookupText(freshNorm, lang)) {
              origNodeText.set(node, node.nodeValue);
              translateTextNode(node, lang);
            }
          } else if (mut.type === 'childList') {
            mut.addedNodes.forEach(added => {
              if (added.nodeType === Node.TEXT_NODE) {
                const freshNorm = norm(added.nodeValue);
                if (lookupText(freshNorm, lang)) {
                  origNodeText.set(added, added.nodeValue);
                  translateTextNode(added, lang);
                }
              } else if (added.nodeType === Node.ELEMENT_NODE) {
                translateSubtree(added, lang);
              }
            });
          }
        }
      } finally {
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
        isMutating = false;
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    document.querySelectorAll('[data-set-lang]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        applyLang(btn.getAttribute('data-set-lang') || 'fr');
      });
    });

    let saved = 'fr';
    try { saved = localStorage.getItem(STORAGE_KEY) || 'fr'; } catch (_) {}
    if (!VALID_LANGS.includes(saved)) saved = 'fr';

    startObserver();

    // Run after initial dynamic DOM setup (Panorama footers, 3D Kiosk HUD, etc.)
    setTimeout(() => {
      applyLang(saved);
    }, 150);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
