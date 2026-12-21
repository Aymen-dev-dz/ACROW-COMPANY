/**
 * ACROW DZ — Trilingual Engine (FR / EN / AR + Full RTL)
 * Instant client-side switching with localStorage persistence.
 */
(function initAcrowI18n() {
  const STORAGE_KEY = 'acrow_lang';
  const VALID_LANGS = ['fr', 'en', 'ar'];

  // Ensure modern Arabic Google Font (Cairo) loads when needed
  function ensureArabicFont() {
    if (document.getElementById('acrowCairoFont')) return;
    const link = document.createElement('link');
    link.id = 'acrowCairoFont';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap';
    document.head.appendChild(link);
  }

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
    '22 Catalogues Produits': { en: '22 Product Catalogs', ar: '22 كتالوج للمنتجات' },
    'Modèles 3D': { en: '3D Models', ar: 'نماذج ثلاثية الأبعاد' },
    'Vidéos Projets en Cours': { en: 'Live Project Videos', ar: 'فيديوهات المشاريع الجارية' },
    'Découvrir': { en: 'Explore', ar: 'اكتشف' },

    // --- About ---
    'Identité & Implantation': { en: 'Identity & Locations', ar: 'الهوية والمواقع' },
    "À propos de": { en: 'About', ar: 'عن شركة' },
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

    // --- Services ---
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

    // --- Advanced Project ---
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
    'Explorer le projet en haute définition': { en: 'Explore project in HD', ar: 'استعراض المشروع بجودة عالية' },

    // --- Products / 3D Kiosk ---
    'Bibliothèque Technique • 22 Catalogues': { en: 'Technical Library • 22 Catalogs', ar: 'المكتبة التقنية • 22 كتالوجاً' },
    'Nos Produits': { en: 'Our Products', ar: 'منتجاتنا' },
    'Tous (22)': { en: 'All (22)', ar: 'الكل (22)' },
    'Voiles & Murs (7)': { en: 'Walls & Shear Walls (7)', ar: 'الجدران (7)' },
    'Dalles & Poutres (6)': { en: 'Slabs & Beams (6)', ar: 'الأسقف والكمرات (6)' },
    'Poteaux (2)': { en: 'Columns (2)', ar: 'الأعمدة (2)' },
    'Échafaudages (4)': { en: 'Scaffolding (4)', ar: 'السقالات (4)' },
    'Étais (3)': { en: 'Props & Shores (3)', ar: 'الدعائم (3)' },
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
    'Glisser pour pivoter 360° · Molette pour zoomer': {
      en: 'Drag to orbit 360° · Scroll to zoom',
      ar: 'اسحب للتدوير 360° · مرر للتكبير'
    },

    // --- Projects ---
    'Références Chantiers': { en: 'Site References', ar: 'مراجع المشاريع' },
    'Nos Projets Réalisés': { en: 'Our Completed Projects', ar: 'مشاريعنا المنجزة' },
    'Tous (12)': { en: 'All (12)', ar: 'الكل (12)' },
    'Énergie & Pétrole (2)': { en: 'Energy & Oil (2)', ar: 'الطاقة والنفط (2)' },
    'Infrastructures & Rail (4)': { en: 'Infrastructure & Rail (4)', ar: 'البنية التحتية والسكك (4)' },
    'Barrages & Eau (2)': { en: 'Dams & Water (2)', ar: 'السدود والمياه (2)' },
    'Bâtiments & Silos (4)': { en: 'Buildings & Silos (4)', ar: 'المباني والصوامع (4)' },
    'Devis similaire': { en: 'Similar Quote', ar: 'عرض سعر مماثل' },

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

    // --- Devis Page ---
    'Service Commercial & Études Techniques': { en: 'Sales & Engineering Office', ar: 'القسم التجاري ومكتب الدراسات' },
    'Demande de Devis': { en: 'Quote Request', ar: 'طلب عرض سعر' },
    'Demande de': { en: 'Request for', ar: 'طلب' },
    'Devis Gratuit': { en: 'Free Quote', ar: 'عرض سعر مجاني' },
    'Demande de Devis Gratuit': { en: 'Free Quote Request', ar: 'طلب عرض سعر مجاني' },
    'Détails de votre projet': { en: 'Project Details', ar: 'تفاصيل مشروعك' },
    'Type de prestation souhaitée *': { en: 'Requested Service Type *', ar: 'نوع الخدمة المطلوبة *' },
    'Nom et Prénom *': { en: 'Full Name *', ar: 'الاسم واللقب *' },
    'Entreprise / Raison sociale *': { en: 'Company Name *', ar: 'اسم الشركة / المؤسسة *' },
    'Téléphone / WhatsApp *': { en: 'Phone / WhatsApp *', ar: 'الهاتف / واتساب *' },
    'Famille de matériel *': { en: 'Equipment Category *', ar: 'فئة المعدات *' },
    'Localisation du chantier (Wilaya / Commune) *': { en: 'Site Location (City / Province) *', ar: 'موقع الورشة (الولاية / البلدية) *' },
    'Quantité estimée (m² ou Tonnes) *': { en: 'Estimated Quantity (m² or Tons) *', ar: 'الكمية التقديرية (م² أو طن) *' },
    'Durée prévisionnelle (si location)': { en: 'Estimated Duration (if rental)', ar: 'المدة التقديرية (في حالة التأجير)' },
    'Description détaillée & contraintes de projet': { en: 'Detailed Description & Project Requirements', ar: 'وصف مفصل ومتطلبات المشروع' },
    'Joindre un plan ou cahier des charges (Optionnel)': { en: 'Attach drawings or specs (Optional)', ar: 'إرفاق مخطط أو دفتر شروط (اختياري)' },
    'Envoyer ma demande de devis': { en: 'Submit Quote Request', ar: 'إرسال طلب عرض السعر' },

    // --- Additional Index Body/Footer Strings ---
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
    }
  };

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
    'contact@entreprise.dz': { en: 'contact@company.com', ar: 'contact@company.dz' },
    "Décrivez votre projet (type d'ouvrage, surface ou tonnage estimé, localisation de votre chantier...)": {
      en: 'Describe your project (structure type, estimated area or tonnage, site location...)',
      ar: 'صف مشروعك (نوع المنشأة، المساحة أو الحمولة التقديرية، موقع الورشة...)'
    }
  };

  // Titles per page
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
    return (s || '').replace(/\s+/g, ' ').trim();
  }

  // Save original text nodes for reversible instant switching back to FR
  const trackedNodes = [];
  function captureTextNodes() {
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || parent.closest('.nav-lang-menu')) {
            return NodeFilter.FILTER_REJECT;
          }
          const t = norm(node.nodeValue);
          if (!t || !TEXT_MAP[t]) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );
    let n;
    while ((n = walker.nextNode())) {
      const key = norm(n.nodeValue);
      if (!n.__acrowOrig) {
        n.__acrowOrig = n.nodeValue;
        n.__acrowKey = key;
        trackedNodes.push(n);
      }
    }
  }

  // Dynamic photo CTA regex ("Voir les N photos HD")
  function translateDynamicButtons(lang) {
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

    // Update HTML attributes (placeholders)
    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
      if (!el.dataset.frPh) el.dataset.frPh = el.getAttribute('placeholder') || '';
      const key = el.dataset.frPh;
      if (PLACEHOLDER_MAP[key]) {
        el.setAttribute('placeholder', lang === 'fr' ? key : PLACEHOLDER_MAP[key][lang]);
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

    // Update document title
    const pk = getPageKey();
    if (PAGE_TITLES[pk] && PAGE_TITLES[pk][lang]) {
      document.title = PAGE_TITLES[pk][lang];
    }

    // Ensure all current text nodes are captured
    captureTextNodes();

    // Apply translations to captured text nodes
    for (let i = 0; i < trackedNodes.length; i++) {
      const n = trackedNodes[i];
      if (!n.isConnected) continue;
      if (lang === 'fr') {
        n.nodeValue = n.__acrowOrig;
      } else {
        const entry = TEXT_MAP[n.__acrowKey];
        if (entry && entry[lang]) {
          const orig = n.__acrowOrig;
          const lead = (orig.match(/^\s*/) || [''])[0];
          const trail = (orig.match(/\s*$/) || [''])[0];
          n.nodeValue = lead + entry[lang] + trail;
        }
      }
    }

    translateDynamicButtons(lang);

    // Sync switcher button UI
    const lbl = document.getElementById('langSwitchLabel');
    if (lbl) lbl.textContent = lang.toUpperCase();
    document.querySelectorAll('[data-set-lang]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-set-lang') === lang);
    });

    window.dispatchEvent(new CustomEvent('acrow:lang-change', { detail: { lang } }));
  }

  window.__ACROW_SET_LANG = applyLang;

  function boot() {
    document.querySelectorAll('[data-set-lang]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const chosen = btn.getAttribute('data-set-lang') || 'fr';
        applyLang(chosen);
      });
    });

    let saved = 'fr';
    try { saved = localStorage.getItem(STORAGE_KEY) || 'fr'; } catch (_) {}
    if (!VALID_LANGS.includes(saved)) saved = 'fr';

    // Capture initial French DOM after dynamic JS populates Panorama footers & kiosk buttons
    setTimeout(() => {
      captureTextNodes();
      if (saved !== 'fr') applyLang(saved);
      else {
        document.querySelectorAll('[data-set-lang="fr"]').forEach(b => b.classList.add('active'));
      }
    }, 120);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
