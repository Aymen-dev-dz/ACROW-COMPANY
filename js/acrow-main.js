/**



 * ACROW DZ — MOTEUR INTERACTIF PRINCIPAL (JS)



 * Modules : Hero Video, Navigation Active, Kiosque 3D Coverflow, Projets Zen, Contact & FAQ



 */







// ==========================================================================



// 1. CORE ENGINE & KIOSQUE 3D COVERFLOW



// ==========================================================================



    document.addEventListener("DOMContentLoaded", () => {



      // Ensure hero video plays immediately without showing any photo



      const heroVideo = document.querySelector('.hero video.video-bg');



      if (heroVideo) {



        heroVideo.muted = true;



        const playPromise = heroVideo.play();



        if (playPromise !== undefined) {



          playPromise.catch(() => {



            document.addEventListener('touchstart', () => { heroVideo.play().catch(() => {}); }, { once: true, passive: true });



            document.addEventListener('click', () => { heroVideo.play().catch(() => {}); }, { once: true });



          });



        }



      }







      // 0. Dynamic Navbar Height Sync (eliminates any gap between navbar and hero)



      function syncHeaderHeight() {
        const header = document.getElementById("siteHeader");
        const collapseEl = document.getElementById("mainNavbar");
        if (header && !(collapseEl && collapseEl.classList.contains("show"))) {
          const actualHeight = header.offsetHeight;
          if (actualHeight > 0 && actualHeight < 100) {
            document.documentElement.style.setProperty("--header-height-desktop", actualHeight + "px");
            document.documentElement.style.setProperty("--header-height-mobile", actualHeight + "px");
          }
        }
      }



      syncHeaderHeight();



      window.addEventListener("resize", syncHeaderHeight, { passive: true });







      // Site Header scroll shrink & active nav tracking (Robust BoundingRect Scrollspy)



      const siteHeader = document.getElementById("siteHeader");



      const navLinks = document.querySelectorAll(".modern-navbar .nav-link");
      const navDropdownItems = document.querySelectorAll(".modern-navbar .dropdown-item");
      const navProjetsToggle = document.getElementById("navProjetsDropdown");

      const trackedSections = Array.from(document.querySelectorAll("header.hero, section[id]"))
        .filter(sec => document.querySelector(`.modern-navbar a[href="#${sec.id}"]`));

      function updateActiveNav() {
        const headerOffset = 160;
        let currentId = "hero";

        if ((window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 70)) {
          currentId = "contact";
        } else {
          for (const section of trackedSections) {
            const rect = section.getBoundingClientRect();
            if (rect.top <= headerOffset) {
              currentId = section.getAttribute("id");
            }
          }
        }

        if (!currentId && window.scrollY < 200) {
          currentId = "hero";
        }

        let inProjectsGroup = (currentId === "projets" || currentId === "advanced-project" || currentId === "clients");

        navLinks.forEach(link => {
          const href = link.getAttribute("href");
          if (link === navProjetsToggle) {
            link.classList.toggle("active", inProjectsGroup);
          } else {
            link.classList.toggle("active", href === `#${currentId}`);
          }
        });

        navDropdownItems.forEach(item => {
          item.classList.toggle("active", item.getAttribute("href") === `#${currentId}`);
        });
      }







      window.addEventListener("scroll", () => {



        if (siteHeader) {



          if (window.scrollY > 30) {



            siteHeader.classList.add("scrolled");



          } else {



            siteHeader.classList.remove("scrolled");



          }



        }



        updateActiveNav();



      }, { passive: true });







      updateActiveNav();







      // Auto-close mobile navigation menu on link click AND tap outside



      const mainNavbarCollapse = document.getElementById("mainNavbar");



      if (mainNavbarCollapse && window.bootstrap) {



        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(mainNavbarCollapse, { toggle: false });



        mainNavbarCollapse.querySelectorAll(".nav-link:not(.dropdown-toggle), .dropdown-item, .btn-devis-nav").forEach(item => {



          item.addEventListener("click", () => {



            if (window.innerWidth < 992 && mainNavbarCollapse.classList.contains("show")) {



              bsCollapse.hide();



            }



          });



        });







        document.addEventListener("click", (e) => {



          if (window.innerWidth < 992 && mainNavbarCollapse.classList.contains("show")) {



            if (!mainNavbarCollapse.contains(e.target) && !e.target.closest(".navbar-toggler")) {



              bsCollapse.hide();



            }



          }



        });



      }



      // 1. Initialize AOS animation



      if (window.AOS) {



        AOS.init({ duration: 350, offset: 0, once: true, disable: true });



      }







            // 2. Swiper continuous infinite glide for clients



      if (window.Swiper) {



        new Swiper(".mySwiper", {



          slidesPerView: 5,



          spaceBetween: 24,



          loop: true,



          loopedSlides: 20,



          speed: 3500,



          autoplay: {



            delay: 0,



            disableOnInteraction: false,



          },



          freeMode: true,



          freeModeMomentum: false,



          allowTouchMove: false,



          breakpoints: {



            320: { slidesPerView: 2, spaceBetween: 15 },



            768: { slidesPerView: 3, spaceBetween: 20 },



            1024: { slidesPerView: 5, spaceBetween: 24 }



          }



        });



      }







      // 2b. Initialisation & Gestion du Kiosque 3D Coverflow (Slide Automatique + Sans Hover Rouge)



      initKiosque3DCoverflow();







      function initKiosque3DCoverflow() {



        const ACROW_CATALOGS = [



          {



            id: 1,



            title: "ACROW General Product Range",



            sub: "Catalogue d'ensemble des solutions de coffrage et d'échafaudage ACROW",



            category: "general",



            categoryName: "Catalogue Général",



            pdf: "pdf/acrow-product-range.pdf",



            cover: "assets/images/ebook-covers/acrow-product-range-cover.webp",



            norm: "ISO 9001 · EN 12812",



            specs: [



              { icon: "bi-layers-fill", label: "Gamme", val: "Coffrage & Échafaudage" },



              { icon: "bi-shield-check", label: "Norme", val: "Certifié ISO & EN" },



              { icon: "bi-buildings", label: "Production", val: "Usine 10 000 m²" },



              { icon: "bi-truck", label: "Livraison", val: "58 Wilayas en direct" }



            ]



          },



          {



            id: 2,



            title: "ACROW AluDeck Slab System",



            sub: "Système de coffrage manuportable en aluminium pour dalles et poutres",



            category: "slabs",



            categoryName: "Dalles & Poutres",



            pdf: "pdf/acrow-aludeck-slab-system.pdf",



            cover: "assets/images/ebook-covers/acrow-aludeck-slab-system-cover.webp",



            norm: "EN 12812 · Sécurité Sol",



            specs: [



              { icon: "bi-hammer", label: "Matériau", val: "Aluminium haute rigidité" },



              { icon: "bi-arrows-expand", label: "Capacité", val: "Dalles jusqu'à 100 cm" },



              { icon: "bi-lightning-charge-fill", label: "Décoffrage", val: "Tête précoce rapide" },



              { icon: "bi-shield-check", label: "Sécurité", val: "100% monté depuis le sol" }



            ]



          },



          {



            id: 3,



            title: "ACROW Flex Slab System",



            sub: "Coffrage modulable à poutrelles bois H-20 pour dalles et géométries libres",



            category: "slabs",



            categoryName: "Dalles & Poutres",



            pdf: "pdf/acrow-flex-slab-system.pdf",



            cover: "assets/images/ebook-covers/acrow-flex-slab-system-cover.webp",



            norm: "EN 13377 · Bois H20",



            specs: [



              { icon: "bi-bounding-box-circles", label: "Poutrelles", val: "H20 bois certifiées" },



              { icon: "bi-bezier2", label: "Flexibilité", val: "Formes libres & retombées" },



              { icon: "bi-gem", label: "Finition", val: "Béton apparent architectural" },



              { icon: "bi-arrow-down-up", label: "Étaiement", val: "Étais légers & tours lourdes" }



            ]



          },



          {



            id: 4,



            title: "ACROW Eco-Form Panels",



            sub: "Coffrage manuportable cadre acier avec contreplaqué bouleau haute longévité",



            category: "walls",



            categoryName: "Voiles & Murs",



            pdf: "pdf/acrow-eco-form.pdf",



            cover: "assets/images/ebook-covers/acrow-eco-form-cover.jpg",



            norm: "Pression 50 kN/m²",



            specs: [



              { icon: "bi-person-arms-up", label: "Manutention", val: "Manuportable sans grue" },



              { icon: "bi-speedometer2", label: "Pression max", val: "50 kN/m² béton frais" },



              { icon: "bi-shield-fill", label: "Cadre", val: "Acier galvanisé rigide" },



              { icon: "bi-layers", label: "Contreplaqué", val: "Bouleau filmé 15 mm" }



            ]



          },



          {



            id: 5,



            title: "ACROW Big Steel Panel",



            sub: "Panneaux de coffrage grande surface tout acier pour infrastructures lourdes",



            category: "walls",



            categoryName: "Voiles Lourds",



            pdf: "pdf/acrow-big-steel-panel.pdf",



            cover: "assets/images/ebook-covers/acrow-big-steel-panel-cover.webp",



            norm: "Pression 80 kN/m²",



            specs: [



              { icon: "bi-fullscreen", label: "Grand format", val: "Panneaux jusqu'à 6x2.4 m" },



              { icon: "bi-speedometer", label: "Pression", val: "80 kN/m² très haute résistance" },



              { icon: "bi-building-gear", label: "Usage", val: "Grands ouvrages & barrages" },



              { icon: "bi-award", label: "Durabilité", val: "Acier structuré 300+ réemplois" }



            ]



          },



          {



            id: 6,



            title: "ACROW TECH-Form Panels",



            sub: "Système de coffrage universel léger manuportable pour voiles, colonnes et semelles",



            category: "walls",



            categoryName: "Voiles & Murs",



            pdf: "pdf/acrow-tech-form.pdf",



            cover: "assets/images/ebook-covers/acrow-tech-form-cover.jpg",



            norm: "Conforme EN 12812",



            specs: [



              { icon: "bi-wrench", label: "Polyvalence", val: "Voiles, colonnes & semelles" },



              { icon: "bi-feather", label: "Poids", val: "Facilement manuportable" },



              { icon: "bi-sliders", label: "Modulation", val: "Multiples largeurs standards" },



              { icon: "bi-check-all", label: "Accessoires", val: "Verrous & tiges rapides" }



            ]



          },



          {



            id: 7,



            title: "ACROW Dynamic H-20",



            sub: "Coffrage de voiles à poutrelles H20 et filières acier pour hauteurs exceptionnelles",



            category: "walls",



            categoryName: "Voiles & Murs",



            pdf: "pdf/acrow-h20-wall-soldier.pdf",



            cover: "assets/images/ebook-covers/acrow-h20-wall-soldier-cover.jpg",



            norm: "Pression jusqu'à 90 kN/m²",



            specs: [



              { icon: "bi-arrow-up-right", label: "Hauteur", val: "Jusqu'à 12 mètres d'un seul jet" },



              { icon: "bi-speedometer2", label: "Pression", val: "Calibrable 50 à 90 kN/m²" },



              { icon: "bi-tree", label: "Poutrelles", val: "H20 bois d'ingénierie" },



              { icon: "bi-shield-check", label: "Filières", val: "Soldier acier haute inertie" }



            ]



          },



          {



            id: 8,



            title: "ACROW One-Side Shutter",



            sub: "Cadres de butonnage unilatéral pour voiles contre terre et parois berlinoises",



            category: "walls",



            categoryName: "Coffrage Unilatéral",



            pdf: "pdf/acrow-one-side-shutter.pdf",



            cover: "assets/images/ebook-covers/acrow-one-side-shutter-cover.webp",



            norm: "Reprise d'effort sans tirant",



            specs: [



              { icon: "bi-sign-stop", label: "Type", val: "Coffrage unilatéral sans tirant" },



              { icon: "bi-arrow-up", label: "Hauteur", val: "Jusqu'à 8.5 m sans grue spéciale" },



              { icon: "bi-triangle", label: "Cadres", val: "Triangulation lourde rigide" },



              { icon: "bi-cone-striped", label: "Chantier", val: "Sous-sols & parois moulées" }



            ]



          },



          {



            id: 9,



            title: "ACROW V.M.C Column System",



            sub: "Coffrage de poteaux modulables à section variable par système de moulin à vent",



            category: "columns",



            categoryName: "Poteaux & Colonnes",



            pdf: "pdf/acrow-vmc-column-system.pdf",



            cover: "assets/images/ebook-covers/acrow-vmc-column-system-cover.webp",



            norm: "Pression 70 kN/m²",



            specs: [



              { icon: "bi-aspect-ratio", label: "Sections", val: "10×10 cm à 70×70 cm (extensible)" },



              { icon: "bi-lightning", label: "Réglage", val: "Par pas de 5 cm sans outillage" },



              { icon: "bi-shield-shaded", label: "Finitions", val: "ACROW Board haute durabilité" },



              { icon: "bi-safe", label: "Sécurité", val: "Plateforme de bétonnage intégrée" }



            ]



          },



          {



            id: 10,



            title: "ACROW Circular Column",



            sub: "Coffrage métallique cylindrique en deux demi-coquilles pour fûts parfaits",



            category: "columns",



            categoryName: "Poteaux Circulaires",



            pdf: "pdf/acrow-circular-column.pdf",



            cover: "assets/images/ebook-covers/acrow-circular-column-cover.webp",



            norm: "Pression béton 100 kN/m²",



            specs: [



              { icon: "bi-circle", label: "Diamètres", val: "Ø 250 mm jusqu'à Ø 1500 mm" },



              { icon: "bi-stars", label: "Aspect", val: "Béton brut glacé sans défaut" },



              { icon: "bi-lock", label: "Fermeture", val: "Boulons rapides ou grenouillères" },



              { icon: "bi-arrow-repeat", label: "Rotation", val: "Décoffrage en 5 minutes" }



            ]



          },



          {



            id: 11,



            title: "ACROW Cup-Lock Scaffolding",



            sub: "Système universel d'échafaudage et d'étaiement à verrouillage par coupelle",



            category: "scaffolding",



            categoryName: "Échafaudage & Étaiement",



            pdf: "pdf/acrow-cup-lock-system.pdf",



            cover: "assets/images/ebook-covers/acrow-cup-lock-system-cover.webp",



            norm: "EN 12810 · EN 12811",



            specs: [



              { icon: "bi-diagram-3", label: "Nœud", val: "Jusqu'à 4 pièces par coupelle" },



              { icon: "bi-clock", label: "Rapidité", val: "Montage 3x plus rapide que tube" },



              { icon: "bi-hammer", label: "Outil", val: "Simple coup de marteau requis" },



              { icon: "bi-shield-check", label: "Usage", val: "Façade, tour d'étaiement & accès" }



            ]



          },



          {



            id: 12,



            title: "ACROW Ring-Lock Shoring",



            sub: "Échafaudage multidirectionnel à disque rosace 8 directions pour géométries complexes",



            category: "scaffolding",



            categoryName: "Échafaudage Rosace",



            pdf: "pdf/acrow-ring-lock-system.pdf",



            cover: "assets/images/ebook-covers/acrow-ring-lock-system-cover.webp",



            norm: "EN 12810 · EN 12811",



            specs: [



              { icon: "bi-asterisk", label: "Rosace", val: "8 connexions à 360 degrés" },



              { icon: "bi-speedometer2", label: "Capacité", val: "28 à 100 kN/montant (St.52)" },



              { icon: "bi-shield-lock", label: "Sécurité", val: "Garde-corps montage définitif" },



              { icon: "bi-building", label: "Applications", val: "BTP, industrie & monuments" }



            ]



          },



          {



            id: 13,



            title: "ACROW Combishore System",



            sub: "Tours d'étaiement ultra-lourdes en profilés acier tubulaires pour charges exceptionnelles",



            category: "scaffolding",



            categoryName: "Étaiement Haute Charge",



            pdf: "pdf/acrow-combishore-system.pdf",



            cover: "assets/images/ebook-covers/acrow-combishore-system-cover.webp",



            norm: "Charge admissible 260 kN/pied",



            specs: [



              { icon: "bi-box", label: "Capacité", val: "Jusqu'à 260 kN/pied (HD)" },



              { icon: "bi-arrows-vertical", label: "Vérin pivot", val: "Inclinaison réglable 0–15°" },



              { icon: "bi-link-45deg", label: "Assemblage", val: "Croisillons rigides clavetés" },



              { icon: "bi-signpost-split", label: "Cible", val: "Tabliers de ponts & viaducs" }



            ]



          },



          {



            id: 14,



            title: "ACROW Shorebrace Frame",



            sub: "Tables coffrantes pré-assemblées pour coulage rapide et répétitif de dalles",



            category: "slabs",



            categoryName: "Tables Coffrantes",



            pdf: "pdf/acrow-shorebrace-table-form.pdf",



            cover: "assets/images/ebook-covers/acrow-shorebrace-table-form-cover.jpg",



            norm: "EN 12812 · Gain cadence",



            specs: [



              { icon: "bi-grid-3x3", label: "Surface", val: "Tables jusqu'à 30 m² par module" },



              { icon: "bi-arrow-left-right", label: "Déplacement", val: "Chariot ou fourche de grue" },



              { icon: "bi-stopwatch", label: "Productivité", val: "Cycle d'étage réduit à 3 jours" },



              { icon: "bi-shield-check", label: "Sécurité", val: "Garde-corps périphériques intégrés" }



            ]



          },



          {



            id: 15,



            title: "ACROW Bridge Table Form",



            sub: "Système spécialisé de coffrage de tabliers et encorbellements d'ouvrages d'art",



            category: "slabs",



            categoryName: "Ponts & Ouvrages d'Art",



            pdf: "pdf/acrow-bridge-table-form.pdf",



            cover: "assets/images/ebook-covers/acrow-bridge-table-form-cover.webp",



            norm: "Conforme Eurocodes Génie Civil",



            specs: [



              { icon: "bi-water", label: "Génie Civil", val: "Tabliers, corniches & poutres" },



              { icon: "bi-bezier", label: "Profil", val: "Adaptation aux dévers et courbures" },



              { icon: "bi-truck-flatbed", label: "Transmutation", val: "Avancement sur rails ou roues" },



              { icon: "bi-check2-circle", label: "Rigidité", val: "Flèche calculée au millimètre" }



            ]



          },



          {



            id: 16,



            title: "ACROW Prop Table Form",



            sub: "Tables volantes avec étais télescopiques incorporés pour bâtiments tertiaires et logements",



            category: "slabs",



            categoryName: "Tables Coffrantes",



            pdf: "pdf/acrow-prop-table-form.pdf",



            cover: "assets/images/ebook-covers/acrow-prop-table-form-cover.webp",



            norm: "EN 1065 / EN 12812",



            specs: [



              { icon: "bi-arrows-angle-expand", label: "Modularité", val: "Étais repliables au transfert" },



              { icon: "bi-lightning-charge", label: "Transfert", val: "Translation sans démontage" },



              { icon: "bi-house-check", label: "Projets", val: "Tours de logements & bureaux" },



              { icon: "bi-cash-coin", label: "Économie", val: "Moins de main d'œuvre requise" }



            ]



          },



          {



            id: 17,



            title: "ACROW Heavy Frame System",



            sub: "Système d'échafaudage à cadres fermés haute robustesse pour ravalement et maçonnerie",



            category: "scaffolding",



            categoryName: "Échafaudage à Cadres",



            pdf: "pdf/acrow-frame-system.pdf",



            cover: "assets/images/ebook-covers/acrow-frame-system-cover.webp",



            norm: "EN 12810 Classe 4",



            specs: [



              { icon: "bi-door-closed", label: "Cadre", val: "Portique en acier galvanisé" },



              { icon: "bi-people", label: "Confort", val: "Planchers antidérapants 0.73 m" },



              { icon: "bi-speedometer", label: "Vitesse", val: "Enclenchement immédiat" },



              { icon: "bi-shield", label: "Garde-corps", val: "Montage sécurité totale" }



            ]



          },



          {



            id: 18,



            title: "ACROW Vari-Form Advance",



            sub: "Coffrage flexible à poutrelles et tendeurs pour voiles à courbure et géométries polygonales",



            category: "walls",



            categoryName: "Voiles & Poteaux",



            pdf: "pdf/acrow-vari-form-system.pdf",



            cover: "assets/images/ebook-covers/acrow-vari-form-system-cover.jpg",



            norm: "Pression 60 kN/m²",



            specs: [



              { icon: "bi-sliders2", label: "Ajustable", val: "Tendeurs mécaniques gradués" },



              { icon: "bi-slash-circle", label: "Courbures", val: "Ø min. 3,00 m (Advance) / 3,50 m" },



              { icon: "bi-tools", label: "Simplicité", val: "Pas besoin de coffrage bois perdu" },



              { icon: "bi-building-check", label: "Béton", val: "Finition architecturale lisse" }



            ]



          },



          {



            id: 19,



            title: "ACROW Aluminum Prop",



            sub: "Étais télescopiques en aluminium haute résistance et légèreté exemplaire",



            category: "props",



            categoryName: "Étais Aluminium",



            pdf: "pdf/acrow-alu-prop.pdf",



            cover: "assets/images/ebook-covers/acrow-alu-prop-cover.webp",



            norm: "Capacité jusqu'à 90 kN",



            specs: [



              { icon: "bi-feather", label: "Poids", val: "50% plus léger que l'acier" },



              { icon: "bi-speedometer2", label: "Charge", val: "Jusqu'à 90 kN admissible" },



              { icon: "bi-sliders", label: "Extension", val: "Réglage fin filetage protégé" },



              { icon: "bi-person-check", label: "Manutention", val: "Portage aisé par 1 seul homme" }



            ]



          },



          {



            id: 20,



            title: "ACROW European Steel Prop",



            sub: "Étais métalliques télescopiques certifiés norme européenne EN 1065",



            category: "props",



            categoryName: "Étais Métalliques",



            pdf: "pdf/acrow-european-prop.pdf",



            cover: "assets/images/ebook-covers/acrow-european-prop-cover.webp",



            norm: "Conforme Norme EN 1065",



            specs: [



              { icon: "bi-patch-check", label: "Norme", val: "EN 1065 Classes B, D & E" },



              { icon: "bi-shield-lock", label: "Sécurité", val: "Anti-déboîtement & anti-pincement" },



              { icon: "bi-paint-bucket", label: "Finition", val: "Galvanisation ou laquage rouge" },



              { icon: "bi-box-seam", label: "Parc", val: "Grand stock disponible à Alger" }



            ]



          },



          {



            id: 21,



            title: "ACROW Tunnel Form",



            sub: "Coffrage tunnel acier pour coulage simultané des voiles et dalles à cadence industrielle",



            category: "slabs",



            categoryName: "Coffrage Tunnel",



            pdf: "pdf/acrow-product-range.pdf",



            cover: "assets/images/ebook-covers/acrow-tunnel-form-cover.jpg",



            norm: "Cycle 24h · Acier Haute Cadence",



            specs: [



              { icon: "bi-layers-half", label: "Monolithique", val: "Voiles + dalles coulés en 1 passe" },



              { icon: "bi-lightning-charge", label: "Cadence", val: "Cycle journalier (24h par cellule)" },



              { icon: "bi-arrows-expand", label: "Réglage", val: "Étais tirant-poussant intégrés" },



              { icon: "bi-buildings", label: "Usage", val: "Logements, hôtels & génie civil" }



            ]



          },
          {
            id: 22,
            title: "ACROW Crane Climbing System",
            sub: "Consoles grimpantes de coffrage pour noyaux, silos, piles de ponts et tours de grande hauteur",
            category: "walls",
            categoryName: "Coffrage Grimpant",
            pdf: "pdf/acrow-crane-climbing-system.pdf",
            cover: "assets/images/ebook-covers/acrow-crane-climbing-system-cover.jpg",
            norm: "EN 12812 · Sécurité 3 Niveaux",
            specs: [
              { icon: "bi-building-up", label: "Ouvrages", val: "Noyaux, piles & tours IGH" },
              { icon: "bi-layers-half", label: "Plateformes", val: "3 niveaux + échelles d'accès" },
              { icon: "bi-diagram-3", label: "Ancrage", val: "Consoles triangulées CB" },
              { icon: "bi-shield-check", label: "Sécurité", val: "Garde-corps & trappes intégrées" }
            ]
          }



        ];







        let currentCategory = 'all';



        let filteredCatalogs = [...ACROW_CATALOGS];



        let currentIndex = 0;







        const stageContainer = document.getElementById('kioskStageContainer');
        const stageTrack = document.getElementById('kioskStageTrack');
        const prevBtn = document.getElementById('kioskPrevBtn');
        const nextBtn = document.getElementById('kioskNextBtn');
        const filterChips = document.querySelectorAll('.kiosk-filter-chip');
        const dotsContainer = document.getElementById('kioskDotsContainer');

        // Mobile Toolbar & Quick Grid Refs
        const mobPrevBtn = document.getElementById('kioskMobPrevBtn');
        const mobNextBtn = document.getElementById('kioskMobNextBtn');
        const mobCount = document.getElementById('kioskMobCount');
        const viewToggleBtn = document.getElementById('kioskViewToggleBtn');
        const gridPanel = document.getElementById('kioskGridPanel');

        // HUD Elements
        const hudPodium = document.getElementById('kioskHudPodium');
        const hudIndex = document.getElementById('kioskHudIndex');
        const hudCat = document.getElementById('kioskHudCat');
        const hudNorm = document.getElementById('kioskHudNorm');
        const hudTitle = document.getElementById('kioskHudTitle');
        const hudSub = document.getElementById('kioskHudSub');
        const hudSpecs = document.getElementById('kioskHudSpecs');
        const openActiveBtn = document.getElementById('kioskOpenActiveBtn');
        const quickPdfBtn = document.getElementById('kioskQuickPdfBtn');
        const readBtn = document.getElementById('kioskReadBtn');
        const dlBtn = document.getElementById('kioskDlBtn');
        const quoteBtn = document.getElementById('kioskQuoteBtn');

        if (!stageTrack) return;

        const isMobileMode = () => window.innerWidth <= 767;
        let isGridMode = false;
        let isSectionVisible = true;
        let ignoreMobileScrollSync = false;
        let autoSlideTimer = null;
        const AUTOPLAY_DELAY = 4200;

        // Pause Auto-Slide automatically outside viewport (Desktop only)
        if ('IntersectionObserver' in window) {
          const visObs = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              isSectionVisible = entry.isIntersecting;
              if (isSectionVisible && !isMobileMode() && !isGridMode) {
                startAutoSlide();
              } else {
                stopAutoSlide();
              }
            });
          }, { threshold: 0.05 });
          visObs.observe(stageContainer || stageTrack);
        }

        function startAutoSlide() {
          stopAutoSlide();
          if (isMobileMode() || isGridMode || !isSectionVisible) return;
          autoSlideTimer = setInterval(() => {
            goToIndex(currentIndex + 1, false);
          }, AUTOPLAY_DELAY);
        }

        function stopAutoSlide() {
          if (autoSlideTimer) {
            clearInterval(autoSlideTimer);
            autoSlideTimer = null;
          }
        }

        function scrollToMobileCard(idx, smooth = true) {
          if (!isMobileMode()) return;
          const cards = stageTrack.querySelectorAll('.kiosk-book-card');
          const targetCard = cards[idx];
          if (!targetCard) return;
          ignoreMobileScrollSync = true;
          const targetLeft = targetCard.offsetLeft - (stageTrack.clientWidth - targetCard.offsetWidth) / 2;
          stageTrack.scrollTo({
            left: Math.max(0, targetLeft),
            behavior: smooth ? 'smooth' : 'auto'
          });
          setTimeout(() => { ignoreMobileScrollSync = false; }, smooth ? 420 : 220);
        }

        function renderGridPanel() {
          if (!gridPanel) return;
          gridPanel.innerHTML = filteredCatalogs.map((cat, idx) => `
            <button type="button" class="kiosk-grid-card" data-grid-index="${idx}">
              <div class="kiosk-grid-thumb">
                <img src="${cat.cover}" alt="${cat.title}" loading="eager" decoding="sync" />
                <span class="kiosk-grid-num">${String(idx + 1).padStart(2, '0')}</span>
              </div>
              <div class="kiosk-grid-body">
                <span class="kiosk-grid-cat">${cat.categoryName}</span>
                <h4 class="kiosk-grid-title">${cat.title}</h4>
              </div>
            </button>
          `).join('');

          gridPanel.querySelectorAll('.kiosk-grid-card').forEach(btn => {
            btn.addEventListener('click', () => {
              const idx = parseInt(btn.getAttribute('data-grid-index'), 10);
              const cat = filteredCatalogs[idx];
              if (!cat) return;
              currentIndex = idx;
              updateHUD();
              openEbookModal(cat.pdf, cat.title);
            });
          });
        }

        function setGridMode(enabled) {
          isGridMode = enabled;
          if (viewToggleBtn) {
            viewToggleBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
            viewToggleBtn.innerHTML = enabled
              ? '<i class="bi bi-view-stacked"></i><span>Carrousel</span>'
              : '<i class="bi bi-grid-3x3-gap-fill"></i><span>Tout voir</span>';
          }
          if (stageContainer) stageContainer.classList.toggle('is-grid-mode', enabled);
          if (hudPodium) hudPodium.classList.toggle('is-grid-mode', enabled);
          if (gridPanel) {
            gridPanel.hidden = !enabled;
          }
          if (enabled) {
            stopAutoSlide();
          } else {
            update3DTransforms();
            if (isMobileMode()) scrollToMobileCard(currentIndex, false);
            startAutoSlide();
          }
        }

        // Render Coverflow / Mobile Snap Cards in DOM
        function renderStage() {
          filteredCatalogs = ACROW_CATALOGS.filter(c => currentCategory === 'all' || c.category === currentCategory);
          if (currentIndex >= filteredCatalogs.length) currentIndex = 0;

          stageTrack.innerHTML = filteredCatalogs.map((cat, idx) => `
            <div class="kiosk-book-card" data-index="${idx}" title="${cat.title}">
              <div class="kiosk-book-inner">
                <span class="kiosk-book-spine"></span>
                <img src="${cat.cover}" alt="${cat.title}" class="kiosk-book-img" loading="eager" decoding="async" />
                <div class="kiosk-book-dimmer"></div>
              </div>
            </div>
          `).join('');

          // Clic sur un livre -> centre si inactif, ouvre le catalogue si actif
          stageTrack.querySelectorAll('.kiosk-book-card').forEach(card => {
            card.addEventListener('click', () => {
              const idx = parseInt(card.getAttribute('data-index'), 10);
              const clickedCat = filteredCatalogs[idx];
              if (!clickedCat) return;

              if (idx !== currentIndex) {
                goToIndex(idx, true);
                return;
              }

              openEbookModal(clickedCat.pdf, clickedCat.title);
            });
          });

          // Render Dots (Desktop)
          if (dotsContainer) {
            dotsContainer.innerHTML = filteredCatalogs.map((_, idx) => `
              <div class="kiosk-dot ${idx === currentIndex ? 'active' : ''}" data-index="${idx}"></div>
            `).join('');

            dotsContainer.querySelectorAll('.kiosk-dot').forEach(dot => {
              dot.addEventListener('click', () => {
                const idx = parseInt(dot.getAttribute('data-index'), 10);
                goToIndex(idx, true);
              });
            });
          }

          // Always keep Grid panel pre-rendered & decoded so opening "Tout voir" is instant with zero blank covers
          renderGridPanel();
          update3DTransforms();
          if (isMobileMode()) {
            requestAnimationFrame(() => scrollToMobileCard(currentIndex, false));
          }
          updateHUD();
          startAutoSlide();
        }







        // Apply 3D Perspective Coordinates (Desktop) or Native Snap Active Class (Mobile)
        function update3DTransforms() {
          const cards = stageTrack.querySelectorAll('.kiosk-book-card');
          const mobile = isMobileMode();

          if (mobile) {
            cards.forEach((card, idx) => {
              card.style.display = '';
              card.style.transform = '';
              card.style.zIndex = '';
              card.style.opacity = '';
              card.classList.remove('is-offstage');
              card.classList.toggle('is-active', idx === currentIndex);
            });
            return;
          }

          const isTablet = window.innerWidth > 767 && window.innerWidth <= 992;
          const xStep = isTablet ? 115 : 150;
          const zStep = -65;
          const rotateAngle = 38;

          cards.forEach((card, idx) => {
            const diff = idx - currentIndex;
            const absDiff = Math.abs(diff);

            card.style.display = 'block';

            if (absDiff > 2) {
              card.classList.add('is-offstage');
              card.classList.remove('is-active');
              const sign = diff < 0 ? -1 : 1;
              const edgeX = sign * (3 * xStep + 50);
              card.style.transform = `translate3d(${edgeX}px, 0, ${3 * zStep}px) rotateY(${diff < 0 ? rotateAngle : -rotateAngle}deg) scale(0.75)`;
              card.style.zIndex = '1';
              card.style.opacity = '0';
              return;
            }

            card.classList.remove('is-offstage');

            if (diff === 0) {
              card.classList.add('is-active');
              card.style.transform = 'translate3d(0, 0, 100px) rotateY(0deg) scale(1.06)';
              card.style.zIndex = '100';
              card.style.opacity = '1';
            } else if (diff < 0) {
              card.classList.remove('is-active');
              const tx = (diff * xStep) - 50;
              const tz = absDiff * zStep;
              const scale = 1 - absDiff * 0.08;
              const opac = Math.max(0.35, 0.9 - absDiff * 0.25);

              card.style.transform = `translate3d(${tx}px, 0, ${tz}px) rotateY(${rotateAngle}deg) scale(${scale})`;
              card.style.zIndex = `${100 - absDiff}`;
              card.style.opacity = `${opac}`;
            } else {
              card.classList.remove('is-active');
              const tx = (diff * xStep) + 50;
              const tz = absDiff * zStep;
              const scale = 1 - absDiff * 0.08;
              const opac = Math.max(0.35, 0.9 - absDiff * 0.25);

              card.style.transform = `translate3d(${tx}px, 0, ${tz}px) rotateY(-${rotateAngle}deg) scale(${scale})`;
              card.style.zIndex = `${100 - absDiff}`;
              card.style.opacity = `${opac}`;
            }
          });

          if (dotsContainer) {
            dotsContainer.querySelectorAll('.kiosk-dot').forEach((dot, idx) => {
              dot.classList.toggle('active', idx === currentIndex);
            });
          }
        }

        // Update Info HUD & Quick Actions
        function updateHUD() {
          const cat = filteredCatalogs[currentIndex];
          if (!cat) return;

          const padIdx = (currentIndex + 1).toString().padStart(2, '0');
          const total = filteredCatalogs.length.toString().padStart(2, '0');
          if (hudIndex) hudIndex.textContent = `${padIdx} / ${total}`;
          if (mobCount) mobCount.textContent = `${padIdx} / ${total}`;
          if (hudCat) hudCat.textContent = cat.categoryName;
          if (hudNorm) hudNorm.innerHTML = `<i class="bi bi-patch-check-fill text-success me-1"></i> ${cat.norm}`;
          if (hudTitle) hudTitle.textContent = cat.title;
          if (hudSub) hudSub.textContent = cat.sub;

          if (hudSpecs && cat.specs) {
            hudSpecs.innerHTML = cat.specs.map(spec => `
              <div class="kiosk-hud-spec-item">
                <i class="bi ${spec.icon} kiosk-hud-spec-icon"></i>
                <span class="kiosk-hud-spec-lbl">${spec.label}</span>
                <span class="kiosk-hud-spec-val">${spec.val}</span>
              </div>
            `).join('');
          }

          if (quickPdfBtn) {
            quickPdfBtn.href = cat.pdf;
            quickPdfBtn.setAttribute('download', cat.pdf.split('/').pop());
          }

          if (readBtn) {
            readBtn.onclick = () => {
              openEbookModal(cat.pdf, cat.title);
            };
          }

          if (dlBtn) {
            dlBtn.href = cat.pdf;
            dlBtn.setAttribute('download', cat.pdf.split('/').pop());
          }

          if (quoteBtn) {
            quoteBtn.href = `devis.html?sujet=${encodeURIComponent('Étude 3D — ' + cat.title)}`;
          }

          window.__ACROW_ACTIVE_CATALOG = cat;
          window.dispatchEvent(new CustomEvent('acrow:catalog-change', { detail: cat }));
        }

        function goToIndex(idx, userTriggered = true) {
          if (!filteredCatalogs.length) return;
          if (idx < 0) idx = filteredCatalogs.length - 1;
          if (idx >= filteredCatalogs.length) idx = 0;

          currentIndex = idx;
          update3DTransforms();
          updateHUD();

          if (isMobileMode()) {
            scrollToMobileCard(currentIndex, true);
          }

          if (userTriggered) {
            startAutoSlide();
          }
        }







        // Navigation Arrows (Desktop & Mobile Toolbar)
        const handlePrevClick = (e) => {
          e.stopPropagation();
          goToIndex(currentIndex - 1, true);
        };
        const handleNextClick = (e) => {
          e.stopPropagation();
          goToIndex(currentIndex + 1, true);
        };

        if (prevBtn) prevBtn.addEventListener('click', handlePrevClick);
        if (nextBtn) nextBtn.addEventListener('click', handleNextClick);
        if (mobPrevBtn) mobPrevBtn.addEventListener('click', handlePrevClick);
        if (mobNextBtn) mobNextBtn.addEventListener('click', handleNextClick);

        if (viewToggleBtn) {
          viewToggleBtn.addEventListener('click', () => {
            setGridMode(!isGridMode);
          });
        }

        if (openActiveBtn) {
          openActiveBtn.addEventListener('click', () => {
            const cat = filteredCatalogs[currentIndex];
            if (cat) openEbookModal(cat.pdf, cat.title);
          });
        }

        // Pause de l'auto-slide au survol de la souris (Desktop uniquement)
        if (stageContainer) {
          stageContainer.addEventListener('mouseenter', stopAutoSlide);
          stageContainer.addEventListener('mouseleave', startAutoSlide);
        }
        if (hudPodium) {
          hudPodium.addEventListener('mouseenter', stopAutoSlide);
          hudPodium.addEventListener('mouseleave', startAutoSlide);
        }

        // Native 60fps Scroll Sync for Mobile Swipe Snap Carousel
        let scrollSyncRaf = null;
        stageTrack.addEventListener('scroll', () => {
          if (!isMobileMode() || isGridMode || ignoreMobileScrollSync) return;
          if (scrollSyncRaf) return;
          scrollSyncRaf = requestAnimationFrame(() => {
            scrollSyncRaf = null;
            const cards = stageTrack.querySelectorAll('.kiosk-book-card');
            if (!cards.length) return;
            const trackCenter = stageTrack.scrollLeft + stageTrack.clientWidth / 2;
            let closestIdx = currentIndex;
            let minDist = Infinity;

            cards.forEach((card, idx) => {
              const cardCenter = card.offsetLeft + card.offsetWidth / 2;
              const dist = Math.abs(trackCenter - cardCenter);
              if (dist < minDist) {
                minDist = dist;
                closestIdx = idx;
              }
            });

            if (closestIdx !== currentIndex) {
              currentIndex = closestIdx;
              cards.forEach((card, idx) => {
                card.classList.toggle('is-active', idx === currentIndex);
              });
              updateHUD();
            }
          });
        }, { passive: true });

        // Keyboard Navigation
        window.addEventListener('keydown', (e) => {
          const rect = stageTrack.getBoundingClientRect();
          const inView = rect.top < window.innerHeight && rect.bottom > 0;
          if (!inView || isGridMode) return;

          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goToIndex(currentIndex - 1, true);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            goToIndex(currentIndex + 1, true);
          } else if (e.key === 'Enter') {
            const cat = filteredCatalogs[currentIndex];
            if (cat) openEbookModal(cat.pdf, cat.title);
          }
        });

        // Category Filter Chips
        filterChips.forEach(chip => {
          chip.addEventListener('click', () => {
            filterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            currentCategory = chip.getAttribute('data-filter') || 'all';
            currentIndex = 0;
            if (isMobileMode() && typeof chip.scrollIntoView === 'function') {
              chip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
            renderStage();
          });
        });

        // Resize listener
        let resizeTimer;
        window.addEventListener('resize', () => {
          ignoreMobileScrollSync = true;
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(() => {
            if (!isMobileMode() && isGridMode) {
              setGridMode(false);
            } else {
              update3DTransforms();
              if (isMobileMode()) {
                stopAutoSlide();
                scrollToMobileCard(currentIndex, false);
              } else {
                ignoreMobileScrollSync = false;
                startAutoSlide();
              }
            }
          }, 100);
        });

        // Sync from 3D Showroom quick-select chips (pause auto-slide so user inspection stays locked)
        window.addEventListener('acrow:select-catalog-id', (e) => {
          const targetId = e.detail && e.detail.id;
          if (!targetId) return;
          if (currentCategory !== 'all') {
            currentCategory = 'all';
            filterChips.forEach(c => c.classList.toggle('active', c.getAttribute('data-filter') === 'all'));
            renderStage();
          }
          const idx = filteredCatalogs.findIndex(c => c.id === targetId);
          if (idx !== -1) {
            goToIndex(idx, false);
            stopAutoSlide();
          }
        });

        window.addEventListener('acrow:pause-kiosk-autoplay', () => {
          stopAutoSlide();
        });

        // Initial render
        renderStage();
      }







      // 2c. Gestion du Slider Aéré des Projets Réalisés (Slide Auto + Navigation Flèches + Lightbox)



      initZenProjectsSlider({
        sectionId: 'projets',
        trackId: 'zenProjSliderTrack',
        prevId: 'zenProjPrevBtn',
        nextId: 'zenProjNextBtn',
        pagerPrevId: 'zenBentoPrev',
        pagerNextId: 'zenBentoNext',
        dotsId: 'zenBentoDots',
        counterId: 'zenBentoCounter',
        defaultLoc: 'Algérie'
      });

      initZenProjectsSlider({
        sectionId: 'advanced-project',
        trackId: 'advpProjSliderTrack',
        prevId: 'advpProjPrevBtn',
        nextId: 'advpProjNextBtn',
        pagerPrevId: 'advpBentoPrev',
        pagerNextId: 'advpBentoNext',
        dotsId: 'advpBentoDots',
        counterId: 'advpBentoCounter',
        defaultLoc: 'Tanzanie'
      });







      function initZenProjectsSlider(cfg = {}) {
        const sectionEl = cfg.sectionId ? document.getElementById(cfg.sectionId) : null;
        const defaultLoc = cfg.defaultLoc || 'Algérie';



        const track = document.getElementById(cfg.trackId || 'zenProjSliderTrack');



        const prevBtn = document.getElementById(cfg.prevId || 'zenProjPrevBtn');



        const nextBtn = document.getElementById(cfg.nextId || 'zenProjNextBtn');



        const filterChips = sectionEl ? sectionEl.querySelectorAll('.zen-proj-chip') : document.querySelectorAll('.zen-proj-chip');



        const cards = sectionEl ? sectionEl.querySelectorAll('.zen-proj-card') : document.querySelectorAll('.zen-proj-card');



        const sliderContainer = sectionEl ? sectionEl.querySelector('.zen-proj-slider-container') : document.querySelector('.zen-proj-slider-container');







        if (!track) return;







        // Navigation Flèches (défilement de la largeur d'une carte + écart)



        function getScrollStep() {



          const firstCard = track.querySelector('.zen-proj-card:not([style*="display: none"])');



          if (firstCard) {



            return firstCard.offsetWidth + 24;



          }



          return 380;



        }







        // --- NAVIGATION MANUELLE DU TRACK DE CARTES (AUCUN DÉFILEMENT AUTOMATIQUE DES CARTES) ---



        if (prevBtn) {



          prevBtn.addEventListener('click', () => {



            track.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });



          });



        }







        if (nextBtn) {



          nextBtn.addEventListener('click', () => {



            track.scrollBy({ left: getScrollStep(), behavior: 'smooth' });



          });



        }







        // --- SLIDE AUTOMATIQUE DES PHOTOS À L'INTÉRIEUR DE CHAQUE PROJET ---



        const cardSliders = [];







        cards.forEach((card, cardIndex) => {



          let photos = [];



          try {



            photos = JSON.parse(card.getAttribute('data-photos') || '[]');



          } catch (e) {



            photos = [];



          }







          const media = card.querySelector('.zen-proj-media');



          if (!media || photos.length === 0) return;







          const existingImg = media.querySelector('.zen-proj-img');



          const countBadge = media.querySelector('.zen-proj-count-badge');



          const cardTitle = card.getAttribute('data-title') || 'Projet ACROW DZ';







          let currentSlide = 0;



          let slideTimer = null;



          let isCardPaused = false;







          // Si le projet a plusieurs photos, on installe le slider automatique fluide



          if (photos.length > 1) {



            // Conteneur de piste pour les photos



            const trackEl = document.createElement('div');



            trackEl.className = 'zen-proj-slides-track';







            // Barre de dots / indicateurs discrets



            const dotsBar = document.createElement('div');



            dotsBar.className = 'zen-proj-dots-bar';







            const slideImgs = [];



            const dots = [];







            photos.forEach((src, idx) => {



              const img = document.createElement('img');



              img.src = src;



              img.alt = `${cardTitle} — Photo ${idx + 1}`;



              img.className = 'zen-proj-slide-img' + (idx === 0 ? ' active' : '');



              img.loading = idx === 0 ? 'eager' : 'lazy';



              trackEl.appendChild(img);



              slideImgs.push(img);







              const dot = document.createElement('span');



              dot.className = 'zen-proj-dot' + (idx === 0 ? ' active' : '');



              dot.title = `Photo ${idx + 1} sur ${photos.length}`;



              dot.addEventListener('click', (e) => {



                e.stopPropagation();



                goToSlide(idx);



              });



              dotsBar.appendChild(dot);



              dots.push(dot);



            });







            // Remplacement de l'image statique par la piste multi-photos



            if (existingImg) {



              existingImg.replaceWith(trackEl);



            } else {



              media.appendChild(trackEl);



            }



            media.appendChild(dotsBar);







            // Mini flèches de navigation sur la carte au survol



            const prevArrow = document.createElement('button');



            prevArrow.type = 'button';



            prevArrow.className = 'zen-proj-mini-arrow zen-proj-mini-prev';



            prevArrow.innerHTML = '<i class="bi bi-chevron-left"></i>';



            prevArrow.title = 'Photo précédente';



            prevArrow.addEventListener('click', (e) => {



              e.stopPropagation();



              goToSlide(currentSlide - 1);



            });







            const nextArrow = document.createElement('button');



            nextArrow.type = 'button';



            nextArrow.className = 'zen-proj-mini-arrow zen-proj-mini-next';



            nextArrow.innerHTML = '<i class="bi bi-chevron-right"></i>';



            nextArrow.title = 'Photo suivante';



            nextArrow.addEventListener('click', (e) => {



              e.stopPropagation();



              goToSlide(currentSlide + 1);



            });







            media.appendChild(prevArrow);



            media.appendChild(nextArrow);







            function updateBadge(idx) {



              if (countBadge) {



                countBadge.innerHTML = `<i class="bi bi-images me-1"></i> ${idx + 1} / ${photos.length}`;



              }



            }



            updateBadge(0);







            function goToSlide(newIdx) {



              if (slideImgs[currentSlide]) slideImgs[currentSlide].classList.remove('active');



              if (dots[currentSlide]) dots[currentSlide].classList.remove('active');







              currentSlide = (newIdx + photos.length) % photos.length;







              if (slideImgs[currentSlide]) slideImgs[currentSlide].classList.add('active');



              if (dots[currentSlide]) dots[currentSlide].classList.add('active');



              updateBadge(currentSlide);



            }







            function startCardAutoSlide() {



              stopCardAutoSlide();



              // Intervalle échelonné par carte (3.4s à 4.4s) pour un mouvement organique et vivant



              const interval = 3400 + (cardIndex % 3) * 500;



              slideTimer = setInterval(() => {



                if (!isCardPaused) {



                  goToSlide(currentSlide + 1);



                }



              }, interval);



            }







            function stopCardAutoSlide() {



              if (slideTimer) {



                clearInterval(slideTimer);



                slideTimer = null;



              }



            }







            card.addEventListener('mouseenter', () => { isCardPaused = true; });



            card.addEventListener('mouseleave', () => { isCardPaused = false; });



            card.addEventListener('touchstart', () => { isCardPaused = true; }, { passive: true });



            card.addEventListener('touchend', () => {



              setTimeout(() => { isCardPaused = false; }, 2000);



            }, { passive: true });







            // Démarrage différé par carte pour éviter que toutes basculent à la même milliseconde



            // Auto-slide disabled per user request: photos remain static







            cardSliders.push({



              card: card,



              stop: stopCardAutoSlide,



              start: startCardAutoSlide,



              getCurrentIndex: () => currentSlide



            });



          }







          // Enrichissement Modèle 3 Panorama : titre sur photo (+ sous-titre optionnel data-desc) + barre blanche 3 colonnes
          if (media && !media.querySelector('.zen-panorama-title-overlay')) {
            const titleEl = card.querySelector('.zen-proj-title');
            const descText = card.getAttribute('data-desc');
            if (titleEl) {
              const ovTitle = document.createElement('h3');
              ovTitle.className = 'zen-panorama-title-overlay';
              ovTitle.textContent = titleEl.textContent.trim();
              if (descText) {
                const capStack = document.createElement('div');
                capStack.className = 'zen-panorama-caption-stack';
                const ovSub = document.createElement('p');
                ovSub.className = 'zen-panorama-sub-overlay';
                ovSub.textContent = descText.trim();
                capStack.appendChild(ovTitle);
                capStack.appendChild(ovSub);
                media.appendChild(capStack);
              } else {
                media.appendChild(ovTitle);
              }
            }
          }
          const infoBox = card.querySelector('.zen-proj-info');
          if (infoBox && !infoBox.querySelector('.zen-panorama-footer')) {
            const cLogo = card.querySelector('.zen-proj-client-logo');
            const cName = card.querySelector('.zen-proj-client-name');
            const locEl = card.querySelector('.zen-proj-top-badge');
            const tags = Array.from(card.querySelectorAll('.zen-proj-tag')).slice(0, 2).map(t => t.textContent.trim()).join(' · ');

            const panFooter = document.createElement('div');
            panFooter.className = 'zen-panorama-footer';

            const colClient = document.createElement('div');
            colClient.className = 'zen-pan-spec-col';
            colClient.innerHTML = '<span class="zen-pan-spec-label">Partenaire</span>';
            const valClient = document.createElement('div');
            valClient.className = 'zen-pan-spec-val';
            if (cLogo && cLogo.getAttribute('src')) {
              const li = document.createElement('img');
              li.src = cLogo.getAttribute('src');
              li.alt = cName ? cName.textContent.trim() : '';
              valClient.appendChild(li);
            }
            const spanClient = document.createElement('span');
            spanClient.textContent = cName ? cName.textContent.trim() : 'ACROW DZ';
            valClient.appendChild(spanClient);
            colClient.appendChild(valClient);

            const colLoc = document.createElement('div');
            colLoc.className = 'zen-pan-spec-col';
            colLoc.innerHTML = '<span class="zen-pan-spec-label">Localisation</span>';
            const valLoc = document.createElement('div');
            valLoc.className = 'zen-pan-spec-val';
            valLoc.innerHTML = '<i class="bi bi-geo-alt-fill text-danger"></i><span></span>';
            valLoc.querySelector('span').textContent = locEl ? locEl.textContent.trim() : defaultLoc;
            colLoc.appendChild(valLoc);

            const colSys = document.createElement('div');
            colSys.className = 'zen-pan-spec-col';
            colSys.innerHTML = '<span class="zen-pan-spec-label">Systèmes ACROW</span>';
            const valSys = document.createElement('div');
            valSys.className = 'zen-pan-spec-val';
            valSys.textContent = tags || 'Coffrage & Étaiement';
            colSys.appendChild(valSys);

            const ctaBtn = document.createElement('button');
            ctaBtn.type = 'button';
            ctaBtn.className = 'zen-pan-cta-btn';
            const pCount = photos.length || 1;
            ctaBtn.innerHTML = `Voir les ${pCount} photo${pCount > 1 ? 's' : ''} HD <i class="bi bi-arrow-right"></i>`;
            ctaBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              if (!card.classList.contains('panorama-center')) {
                card.click();
                return;
              }
              const activeSlider = cardSliders.find(s => s.card === card);
              if (window.__acrowOpenLightbox) {
                window.__acrowOpenLightbox(photos, cardTitle, activeSlider ? activeSlider.getCurrentIndex() : 0, {
                  desc: card.getAttribute('data-desc') || '',
                  location: (card.querySelector('.zen-proj-top-badge')?.textContent || defaultLoc).trim(),
                  sector: (card.querySelector('.zen-proj-sector-badge')?.textContent || 'Ingénierie ACROW').trim(),
                  systems: Array.from(card.querySelectorAll('.zen-proj-tag')).map(t => t.textContent.trim()).join(' · ')
                });
              }
            });

            panFooter.appendChild(colClient);
            panFooter.appendChild(colLoc);
            panFooter.appendChild(colSys);
            panFooter.appendChild(ctaBtn);
            infoBox.appendChild(panFooter);
          }

          // Clic sur la carte centrale -> lightbox HD ; clic sur carte voisine -> recentrer
          card.addEventListener('click', () => {
            if (card.classList.contains('panorama-prev')) {
              if (bentoPrevBtn) bentoPrevBtn.click();
              return;
            }
            if (card.classList.contains('panorama-next')) {
              if (bentoNextBtn) bentoNextBtn.click();
              return;
            }
            const activeSlider = cardSliders.find(s => s.card === card);
            if (window.__acrowOpenLightbox) {
              window.__acrowOpenLightbox(photos, cardTitle, activeSlider ? activeSlider.getCurrentIndex() : 0, {
                desc: card.getAttribute('data-desc') || '',
                location: (card.querySelector('.zen-proj-top-badge')?.textContent || defaultLoc).trim(),
                sector: (card.querySelector('.zen-proj-sector-badge')?.textContent || 'Ingénierie ACROW').trim(),
                systems: Array.from(card.querySelectorAll('.zen-proj-tag')).map(t => t.textContent.trim()).join(' · ')
              });
            }
          });



        });







        // Contrôleur Carrousel Panorama Spotlight (Modèle 3 : Focus Central + Aperçu Voisins)
        const bentoPager = sectionEl ? sectionEl.querySelector('.zen-bento-pager') : document.getElementById('zenBentoPager');
        const bentoPrevBtn = document.getElementById(cfg.pagerPrevId || 'zenBentoPrev');
        const bentoNextBtn = document.getElementById(cfg.pagerNextId || 'zenBentoNext');
        const projPrevArrow = document.getElementById(cfg.prevId || 'zenProjPrevBtn');
        const projNextArrow = document.getElementById(cfg.nextId || 'zenProjNextBtn');
        const bentoDotsWrap = document.getElementById(cfg.dotsId || 'zenBentoDots');
        const bentoCounter = document.getElementById(cfg.counterId || 'zenBentoCounter');
        let currentBentoPage = 0;
        let activeFilter = 'all';

        function renderBentoSlide(filter, pageIdx = 0) {
          activeFilter = filter || 'all';
          const matchingCards = [];

          cards.forEach(card => {
            card.classList.remove('panorama-center', 'panorama-prev', 'panorama-next', 'panorama-off-left', 'panorama-off-right', 'bento-hidden', 'is-visible');
            const cat = card.getAttribute('data-category');
            if (activeFilter === 'all' || cat === activeFilter) {
              matchingCards.push(card);
            } else {
              card.classList.add('bento-hidden');
            }
          });

          const total = matchingCards.length;
          if (!total) return;

          const singleCard = total <= 1;
          if (projPrevArrow) {
            projPrevArrow.style.display = singleCard ? 'none' : '';
            projPrevArrow.classList.toggle('is-hidden-nav', singleCard);
          }
          if (projNextArrow) {
            projNextArrow.style.display = singleCard ? 'none' : '';
            projNextArrow.classList.toggle('is-hidden-nav', singleCard);
          }
          if (bentoPager) bentoPager.style.display = singleCard ? 'none' : '';

          currentBentoPage = ((pageIdx % total) + total) % total;
          const prevIdx = (currentBentoPage - 1 + total) % total;
          const nextIdx = (currentBentoPage + 1) % total;

          matchingCards.forEach((card, idx) => {
            card.classList.add('is-visible');
            if (idx === currentBentoPage) {
              card.classList.add('panorama-center');
            } else if (total > 1 && idx === prevIdx) {
              card.classList.add('panorama-prev');
            } else if (total > 2 && idx === nextIdx) {
              card.classList.add('panorama-next');
            } else {
              // Positionner hors-champ selon le côté le plus proche
              const forwardDist = (idx - currentBentoPage + total) % total;
              card.classList.add(forwardDist <= total / 2 ? 'panorama-off-right' : 'panorama-off-left');
            }
          });

          if (bentoCounter) {
            const curStr = String(currentBentoPage + 1).padStart(2, '0');
            const totStr = String(total).padStart(2, '0');
            bentoCounter.textContent = `${curStr} / ${totStr}`;
          }

          if (bentoDotsWrap) {
            bentoDotsWrap.innerHTML = '';
            matchingCards.forEach((card, p) => {
              const dot = document.createElement('button');
              dot.type = 'button';
              dot.className = 'zen-bento-dot' + (p === currentBentoPage ? ' active' : '');
              const titleText = card.querySelector('.zen-proj-title')?.textContent?.trim() || `Projet ${p + 1}`;
              dot.setAttribute('aria-label', titleText);
              dot.title = titleText;
              dot.addEventListener('click', () => {
                if (p !== currentBentoPage) renderBentoSlide(activeFilter, p);
              });
              bentoDotsWrap.appendChild(dot);
            });
          }
        }

        renderBentoSlide('all', 0);

        const stepPrev = () => renderBentoSlide(activeFilter, currentBentoPage - 1);
        const stepNext = () => renderBentoSlide(activeFilter, currentBentoPage + 1);

        if (bentoPrevBtn) bentoPrevBtn.addEventListener('click', stepPrev);
        if (bentoNextBtn) bentoNextBtn.addEventListener('click', stepNext);
        if (projPrevArrow) projPrevArrow.addEventListener('click', stepPrev);
        if (projNextArrow) projNextArrow.addEventListener('click', stepNext);

        // Support swipe tactile sur mobile/tablette
        let bentoTouchX = 0;
        track.addEventListener('touchstart', (e) => {
          if (e.touches && e.touches.length === 1) bentoTouchX = e.touches[0].clientX;
        }, { passive: true });
        track.addEventListener('touchend', (e) => {
          if (!e.changedTouches || e.changedTouches.length === 0) return;
          const dx = e.changedTouches[0].clientX - bentoTouchX;
          if (Math.abs(dx) > 48) {
            if (dx < 0) stepNext();
            else stepPrev();
          }
        }, { passive: true });

        filterChips.forEach(chip => {
          chip.addEventListener('click', () => {
            filterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            const filter = chip.getAttribute('data-filter') || 'all';
            renderBentoSlide(filter, 0);
          });
        });

        // Enregistrement global des sliders pour pause/reprise lightbox
        window.__acrowAllCardSliders = window.__acrowAllCardSliders || [];
        window.__acrowAllCardSliders.push(...cardSliders);

        // Visionneuse Studio HD Moderne partagée (#advanced-project & #projets)
        const lightbox = document.getElementById('projectLightbox');
        if (lightbox && !lightbox.dataset.bound) {
          lightbox.dataset.bound = '1';
          const lightboxBackdrop = document.getElementById('lightboxBackdrop');
          const lightboxStage = document.getElementById('lightboxStage');
          const lightboxMediaFrame = document.getElementById('lightboxMediaFrame');
          const lightboxImg = document.getElementById('lightboxImg');
          const lightboxLoader = document.getElementById('lightboxLoader');
          const lightboxTitleEl = document.getElementById('lightboxTitle');
          const lightboxLocEl = document.getElementById('lightboxLocation');
          const lightboxSectorEl = document.getElementById('lightboxSector');
          const lightboxCounterEl = document.getElementById('lightboxCounter');
          const lightboxCaption = document.getElementById('lightboxCaption');
          const lightboxSystemsEl = document.getElementById('lightboxSystems');
          const lightboxThumbs = document.getElementById('lightboxThumbs');
          const lightboxQuoteBtn = document.getElementById('lightboxQuoteBtn');
          const zoomBtn = document.getElementById('lightboxZoomBtn');
          const playBtn = document.getElementById('lightboxPlayBtn');
          const closeBtn = document.getElementById('lightboxClose');
          const lbPrev = document.getElementById('lightboxPrev');
          const lbNext = document.getElementById('lightboxNext');

          let currentPhotos = [];
          let currentPhotoIdx = 0;
          let currentTitle = '';
          let currentMeta = {};
          let isZoomed = false;
          let panX = 0;
          let panY = 0;
          let isDragging = false;
          let dragStartX = 0;
          let dragStartY = 0;
          let slideshowTimer = null;
          let loadToken = 0;

          function applyZoomTransform() {
            if (!lightboxImg) return;
            if (!isZoomed) {
              panX = 0;
              panY = 0;
              lightboxImg.classList.remove('is-zoomed', 'is-dragging');
              lightboxImg.style.transform = '';
            } else {
              lightboxImg.classList.add('is-zoomed');
              lightboxImg.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(1.85)`;
            }
            if (zoomBtn) {
              zoomBtn.classList.toggle('is-active', isZoomed);
              const icon = zoomBtn.querySelector('i');
              if (icon) icon.className = isZoomed ? 'bi bi-zoom-out' : 'bi bi-zoom-in';
            }
          }

          function resetZoom() {
            isZoomed = false;
            isDragging = false;
            applyZoomTransform();
          }

          function toggleZoom() {
            isZoomed = !isZoomed;
            if (!isZoomed) { panX = 0; panY = 0; }
            applyZoomTransform();
          }

          function stopSlideshow() {
            if (slideshowTimer) {
              clearInterval(slideshowTimer);
              slideshowTimer = null;
            }
            if (playBtn) {
              playBtn.classList.remove('is-active');
              const icon = playBtn.querySelector('i');
              if (icon) icon.className = 'bi bi-play-fill';
            }
          }

          function toggleSlideshow() {
            if (currentPhotos.length <= 1) return;
            if (slideshowTimer) {
              stopSlideshow();
            } else {
              if (playBtn) {
                playBtn.classList.add('is-active');
                const icon = playBtn.querySelector('i');
                if (icon) icon.className = 'bi bi-pause-fill';
              }
              slideshowTimer = setInterval(() => {
                goToLightboxPhoto(currentPhotoIdx + 1, false);
              }, 3400);
            }
          }

          function preloadAdjacent(idx) {
            if (currentPhotos.length <= 1) return;
            [-1, 1].forEach(offset => {
              const target = currentPhotos[(idx + offset + currentPhotos.length) % currentPhotos.length];
              if (target) {
                const pre = new Image();
                pre.src = target;
              }
            });
          }

          function syncThumbs() {
            if (!lightboxThumbs) return;
            const btns = lightboxThumbs.querySelectorAll('.lightbox-thumb-btn');
            btns.forEach((btn, idx) => {
              const active = idx === currentPhotoIdx;
              btn.classList.toggle('active', active);
              btn.setAttribute('aria-selected', active ? 'true' : 'false');
              if (active && typeof btn.scrollIntoView === 'function') {
                btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
              }
            });
          }

          function buildThumbs() {
            if (!lightboxThumbs) return;
            lightboxThumbs.innerHTML = '';
            if (currentPhotos.length <= 1) {
              lightboxThumbs.classList.add('is-empty');
              return;
            }
            lightboxThumbs.classList.remove('is-empty');
            lightboxThumbs.classList.toggle('is-centered', currentPhotos.length <= 10);
            currentPhotos.forEach((src, idx) => {
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'lightbox-thumb-btn' + (idx === currentPhotoIdx ? ' active' : '');
              btn.setAttribute('role', 'tab');
              btn.setAttribute('aria-label', `Photo ${idx + 1} sur ${currentPhotos.length}`);
              const img = document.createElement('img');
              img.src = src;
              img.alt = `${currentTitle} — miniature ${idx + 1}`;
              img.loading = 'lazy';
              btn.appendChild(img);
              btn.addEventListener('click', (e) => {
                e.stopPropagation();
                stopSlideshow();
                goToLightboxPhoto(idx, true);
              });
              lightboxThumbs.appendChild(btn);
            });
          }

          function updateLightboxImage() {
            if (!currentPhotos.length) return;
            resetZoom();
            const token = ++loadToken;
            const targetSrc = currentPhotos[currentPhotoIdx];
            const padCur = String(currentPhotoIdx + 1).padStart(2, '0');
            const padTot = String(currentPhotos.length).padStart(2, '0');

            if (lightboxCounterEl) lightboxCounterEl.textContent = `${padCur} / ${padTot}`;
            if (lightboxCaption) {
              const desc = currentMeta.desc || currentTitle;
              lightboxCaption.innerHTML = `<strong>${currentTitle}</strong> — Photo ${currentPhotoIdx + 1} / ${currentPhotos.length}${currentMeta.desc ? ` · <span style="color:#475569">${desc}</span>` : ''}`;
            }

            if (lightboxImg) {
              lightboxImg.classList.add('is-loading');
              if (lightboxLoader) lightboxLoader.classList.add('active');
              const loaderImg = new Image();
              loaderImg.onload = () => {
                if (token !== loadToken) return;
                lightboxImg.src = targetSrc;
                lightboxImg.alt = `${currentTitle} — Photo ${currentPhotoIdx + 1}`;
                lightboxImg.classList.remove('is-loading');
                if (lightboxLoader) lightboxLoader.classList.remove('active');
              };
              loaderImg.onerror = () => {
                if (token !== loadToken) return;
                lightboxImg.src = targetSrc;
                lightboxImg.classList.remove('is-loading');
                if (lightboxLoader) lightboxLoader.classList.remove('active');
              };
              loaderImg.src = targetSrc;
              if (loaderImg.complete) {
                lightboxImg.src = targetSrc;
                lightboxImg.alt = `${currentTitle} — Photo ${currentPhotoIdx + 1}`;
                lightboxImg.classList.remove('is-loading');
                if (lightboxLoader) lightboxLoader.classList.remove('active');
              }
            }

            syncThumbs();
            preloadAdjacent(currentPhotoIdx);
          }

          function goToLightboxPhoto(idx, stopAuto = true) {
            if (!currentPhotos.length) return;
            if (stopAuto) stopSlideshow();
            currentPhotoIdx = (idx % currentPhotos.length + currentPhotos.length) % currentPhotos.length;
            updateLightboxImage();
          }

          window.__acrowOpenLightbox = function (photos, title, startIdx = 0, meta = {}) {
            if (!photos || !photos.length) return;
            (window.__acrowAllCardSliders || []).forEach(s => s.stop());
            stopSlideshow();
            currentPhotos = photos;
            currentPhotoIdx = Math.max(0, Math.min(startIdx, photos.length - 1));
            currentTitle = title || 'Projet ACROW DZ';
            currentMeta = meta || {};

            if (lightboxTitleEl) lightboxTitleEl.textContent = currentTitle;
            if (lightboxLocEl) lightboxLocEl.textContent = currentMeta.location || defaultLoc;
            if (lightboxSectorEl) lightboxSectorEl.textContent = currentMeta.sector || 'Ingénierie ACROW';
            if (lightboxSystemsEl) lightboxSystemsEl.textContent = currentMeta.systems || '';
            if (lightboxQuoteBtn) {
              lightboxQuoteBtn.href = `devis.html?sujet=${encodeURIComponent('Projet similaire — ' + currentTitle)}`;
            }

            const singlePhoto = photos.length <= 1;
            if (lbPrev) lbPrev.classList.toggle('is-hidden-nav', singlePhoto);
            if (lbNext) lbNext.classList.toggle('is-hidden-nav', singlePhoto);
            if (playBtn) playBtn.style.display = singlePhoto ? 'none' : '';

            buildThumbs();
            updateLightboxImage();
            lightbox.classList.add('active');
            lightbox.setAttribute('aria-hidden', 'false');
            document.documentElement.style.overflow = 'hidden';
            document.body.style.overflow = 'hidden';
          };

          function closeLightbox() {
            stopSlideshow();
            resetZoom();
            lightbox.classList.remove('active');
            lightbox.setAttribute('aria-hidden', 'true');
            document.documentElement.style.overflow = '';
            document.body.style.overflow = '';
            (window.__acrowAllCardSliders || []).forEach(s => s.start());
          }

          if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
          if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
          if (zoomBtn) zoomBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleZoom(); });
          if (playBtn) playBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleSlideshow(); });
          if (lbPrev) {
            lbPrev.addEventListener('click', (e) => {
              e.stopPropagation();
              goToLightboxPhoto(currentPhotoIdx - 1, true);
            });
          }
          if (lbNext) {
            lbNext.addEventListener('click', (e) => {
              e.stopPropagation();
              goToLightboxPhoto(currentPhotoIdx + 1, true);
            });
          }

          if (lightboxImg) {
            lightboxImg.addEventListener('dblclick', (e) => {
              e.stopPropagation();
              toggleZoom();
            });
            lightboxImg.addEventListener('pointerdown', (e) => {
              if (!isZoomed) return;
              isDragging = true;
              dragStartX = e.clientX - panX;
              dragStartY = e.clientY - panY;
              lightboxImg.classList.add('is-dragging');
              if (lightboxImg.setPointerCapture) lightboxImg.setPointerCapture(e.pointerId);
            });
            lightboxImg.addEventListener('pointermove', (e) => {
              if (!isDragging || !isZoomed) return;
              panX = Math.max(-320, Math.min(320, e.clientX - dragStartX));
              panY = Math.max(-220, Math.min(220, e.clientY - dragStartY));
              applyZoomTransform();
            });
            const endDrag = () => {
              if (!isDragging) return;
              isDragging = false;
              lightboxImg.classList.remove('is-dragging');
            };
            lightboxImg.addEventListener('pointerup', endDrag);
            lightboxImg.addEventListener('pointercancel', endDrag);
          }

          if (lightboxStage) {
            let lbTouchX = 0;
            lightboxStage.addEventListener('touchstart', (e) => {
              if (!isZoomed && e.touches && e.touches.length === 1) lbTouchX = e.touches[0].clientX;
            }, { passive: true });
            lightboxStage.addEventListener('touchend', (e) => {
              if (isZoomed || !e.changedTouches || !e.changedTouches.length) return;
              const dx = e.changedTouches[0].clientX - lbTouchX;
              if (Math.abs(dx) > 48) {
                goToLightboxPhoto(dx < 0 ? currentPhotoIdx + 1 : currentPhotoIdx - 1, true);
              }
            }, { passive: true });
          }

          lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target === lightboxBackdrop || e.target === lightboxStage || (!isZoomed && e.target === lightboxMediaFrame)) {
              closeLightbox();
            }
          });
          window.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closeLightbox();
            else if (e.key === 'ArrowLeft') goToLightboxPhoto(currentPhotoIdx - 1, true);
            else if (e.key === 'ArrowRight') goToLightboxPhoto(currentPhotoIdx + 1, true);
            else if (e.key === ' ' && !e.target.closest('button, a')) {
              e.preventDefault();
              toggleSlideshow();
            } else if (e.key === 'z' || e.key === 'Z' || e.key === '+' || e.key === '=') {
              toggleZoom();
            }
          });
        }



      }







      // 3. Stats Counter Animation on scroll



      const counters = document.querySelectorAll(".counter");



      let countersDone = false;







      const animateCounters = () => {



        counters.forEach(counter => {



          const target = +counter.getAttribute("data-target") || 0;



          const suffix = counter.getAttribute("data-suffix") || (target >= 12 && !counter.hasAttribute("data-suffix") ? "+" : "");



          let count = 0;



          const step = Math.ceil(target / 40);



          const interval = setInterval(() => {



            count += step;



            if (count >= target) {



              if (target >= 1000) {



                counter.textContent = target.toLocaleString('fr-FR') + suffix;



              } else {



                counter.textContent = target + suffix;



              }



              clearInterval(interval);



            } else {



              if (target >= 1000) {



                counter.textContent = count.toLocaleString('fr-FR');



              } else {



                counter.textContent = count;



              }



            }



          }, 30);



        });



      };







      const statsRow = document.getElementById("statsRow");



      if (statsRow) {



        const observer = new IntersectionObserver((entries) => {



          if (entries[0].isIntersecting && !countersDone) {



            countersDone = true;



            animateCounters();



            observer.disconnect();



          }



        }, { threshold: 0.3 });



        observer.observe(statsRow);



      }







      // 4. Back to top button toggle



      const backToTopBtn = document.getElementById("backToTopBtn");



      if (backToTopBtn) {



        window.addEventListener("scroll", () => {



          if (window.scrollY > 300) {



            backToTopBtn.style.display = "grid";



          } else {



            backToTopBtn.style.display = "none";



          }



        });



        backToTopBtn.addEventListener("click", () => {



          window.scrollTo({ top: 0, behavior: "smooth" });



        });



      }







      // 5. Contact Form real submission handler (Netlify Forms + WhatsApp quick confirmation)
      const contactForm = document.getElementById("contactFormHome");
      const contactSuccess = document.getElementById("contactSuccessMsg");
      const contactSuccessExtra = document.getElementById("contactSuccessExtra");
      const contactError = document.getElementById("contactErrorMsg");

      if (contactForm) {
        contactForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const btn = contactForm.querySelector('button[type="submit"]');
          const orig = btn.innerHTML;
          if (contactError) contactError.classList.add("d-none");
          if (contactSuccess) contactSuccess.classList.add("d-none");

          btn.disabled = true;
          btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> Envoi en cours...';

          const formData = new FormData(contactForm);
          const payload = {
            name: (formData.get("name") || "").toString().trim(),
            company: (formData.get("company") || "").toString().trim(),
            phone: (formData.get("phone") || "").toString().trim(),
            subject: (formData.get("subject") || "").toString().trim(),
            message: (formData.get("message") || "").toString().trim()
          };

          try {
            const resp = await fetch("/", {
              method: "POST",
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: new URLSearchParams(formData).toString()
            });

            if (!resp.ok) {
              throw new Error(`HTTP ${resp.status}`);
            }

            if (contactSuccessExtra) {
              const waSummary = `Bonjour ACROW DZ,%0AJe suis *${encodeURIComponent(payload.name)}*${payload.company ? ` (${encodeURIComponent(payload.company)})` : ''}.%0ASujet : ${encodeURIComponent(payload.subject)}%0ATél : ${encodeURIComponent(payload.phone)}%0A${encodeURIComponent(payload.message)}`;
              contactSuccessExtra.innerHTML = `<a href="https://wa.me/21328230945?text=${waSummary}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-success rounded-pill fw-bold px-3 py-1"><i class="bi bi-whatsapp me-1"></i> Confirmer en direct sur WhatsApp</a>`;
            }

            if (contactSuccess) {
              contactSuccess.classList.remove("d-none");
              contactSuccess.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
            contactForm.reset();
          } catch (err) {
            if (contactError) {
              contactError.classList.remove("d-none");
              contactError.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
          } finally {
            btn.disabled = false;
            btn.innerHTML = orig;
          }
        });
      }















      // 7. Close E-Book modal triggers



      const closeBtn = document.getElementById("closeEbookModalBtn");



      if (closeBtn) {



        closeBtn.addEventListener("click", closeEbookModal);



      }



      window.addEventListener("keydown", (e) => {



        if (e.key === "Escape") closeEbookModal();



      });



    });







    // Global E-Book Modal functions



    function openEbookModal(pdfUrl, title) {



      const backdrop = document.getElementById('ebookModalBackdrop');



      const win = document.getElementById('ebookModalWindow');



      const loader = document.getElementById('ebookWindowLoader');



      const loaderTitle = document.getElementById('ebookLoaderTitleText');



      const iframe = document.getElementById('ebookModalIframe');







      if (backdrop && iframe) {



        if (loader) loader.classList.remove('hidden');



        if (loaderTitle) loaderTitle.textContent = title;



        if (win) win.classList.remove('is-fullscreen');







        const readerUrl = `ebook-reader.html?pdf=${encodeURIComponent(pdfUrl)}&title=${encodeURIComponent(title)}&embed=1`;



        iframe.src = readerUrl;







        iframe.onload = () => {



          setTimeout(() => {



            if (loader) loader.classList.add('hidden');



          }, 350);



        };







        backdrop.classList.add('active');



        document.documentElement.style.overflow = 'hidden';



        document.body.style.overflow = 'hidden';



      }



    }







    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        const backdrop = document.getElementById('ebookModalBackdrop');
        if (backdrop && backdrop.classList.contains('active')) {
          closeEbookModal();
        }
      }
    });

    function closeEbookModal() {



      const backdrop = document.getElementById('ebookModalBackdrop');



      const iframe = document.getElementById('ebookModalIframe');



      const loader = document.getElementById('ebookWindowLoader');



      if (backdrop && iframe) {



        backdrop.classList.remove('active');



        setTimeout(() => {



          iframe.src = '';



          if (loader) loader.classList.remove('hidden');



        }, 300);



        document.documentElement.style.overflow = '';



        document.body.style.overflow = '';



      }



    }







    function handleBackdropClick(e) {



      if (e.target.id === 'ebookModalBackdrop') {



        closeEbookModal();



      }



    }







    function toggleModalFullscreen() {



      const win = document.getElementById('ebookModalWindow');



      if (win) win.classList.toggle('is-fullscreen');



    }







    window.addEventListener('message', (e) => {



      if (e.data && e.data.action === 'CLOSE_EBOOK_MODAL') {



        closeEbookModal();



      } else if (e.data && e.data.action === 'TOGGLE_FULLSCREEN') {



        toggleModalFullscreen();



      } else if (e.data && e.data.action === 'EBOOK_READY') {



        const loader = document.getElementById('ebookWindowLoader');



        if (loader) loader.classList.add('hidden');



      }



    });







    window.addEventListener('keydown', (e) => {



      if (e.key === 'Escape') closeEbookModal();



    });











// ==========================================================================



// 2. ACCORDÉON PANORAMIQUE EXPANSIBLE & NOS SERVICES



// ==========================================================================



    document.addEventListener('DOMContentLoaded', function () {



      var accPanels = document.querySelectorAll('.service-acc-panel');



      var mobChips = document.querySelectorAll('.serv-mob-chip');







      // Desktop / Tablette (Hover & Clic)



      if (accPanels.length > 0) {



        accPanels.forEach(function (panel) {



          panel.addEventListener('mouseenter', function () {



            if (window.innerWidth >= 768) {



              accPanels.forEach(function (p) { p.classList.remove('active'); });



              this.classList.add('active');



            }



          });



          panel.addEventListener('click', function (e) {



            if (e.target.closest('.service-acc-btn')) return;



            if (window.innerWidth >= 768) {



              accPanels.forEach(function (p) { p.classList.remove('active'); });



              this.classList.add('active');



            }



          });



        });



      }







      // Mobile Fast-Scroll Chips Click & Safe Scroll



      var isManualClick = false;



      var manualClickTimer = null;



      var chipContainer = document.getElementById('servicesMobileChips');







      mobChips.forEach(function (chip) {



        chip.addEventListener('click', function () {



          var targetId = this.getAttribute('data-target');



          var targetEl = document.getElementById(targetId);



          if (targetEl) {



            isManualClick = true;



            clearTimeout(manualClickTimer);



            manualClickTimer = setTimeout(function () { isManualClick = false; }, 850);







            mobChips.forEach(function (c) { c.classList.remove('active'); });



            this.classList.add('active');







            // Scroll active chip horizontally within its container



            if (chipContainer) {



              var targetLeft = this.offsetLeft - (chipContainer.clientWidth / 2) + (this.clientWidth / 2);



              chipContainer.scrollTo({ left: targetLeft, behavior: 'smooth' });



            }







            // Scroll window vertically to the target card



            var headerOffset = 95; // Accounts for top navbar + sticky chips bar



            var elementPosition = targetEl.getBoundingClientRect().top;



            var offsetPosition = elementPosition + window.pageYOffset - headerOffset;



            window.scrollTo({



              top: offsetPosition,



              behavior: 'smooth'



            });



          }



        });



      });







      // Alternating Left / Right reveal on scroll (Mobile)



      if ('IntersectionObserver' in window) {



        var revealObserver = new IntersectionObserver(function (entries, obs) {



          entries.forEach(function (entry) {



            if (entry.isIntersecting) {



              entry.target.classList.add('is-revealed');



              obs.unobserve(entry.target);



            }



          });



        }, {



          root: null,



          rootMargin: '0px 0px -30px 0px',



          threshold: 0.10



        });







        accPanels.forEach(function (panel) {



          revealObserver.observe(panel);



        });



      } else {



        accPanels.forEach(function (panel) {



          panel.classList.add('is-revealed');



        });



      }







      // Mobile IntersectionObserver on Scroll (Highlights & syncs chip without touching window scroll)



      if ('IntersectionObserver' in window && window.innerWidth < 768) {



        var serviceObserver = new IntersectionObserver(function (entries) {



          if (isManualClick) return; // Do not interrupt manual clicks







          entries.forEach(function (entry) {



            if (entry.isIntersecting) {



              var panelId = entry.target.id;



              accPanels.forEach(function (p) { p.classList.remove('is-in-view'); });



              entry.target.classList.add('is-in-view');







              mobChips.forEach(function (chip) {



                if (chip.getAttribute('data-target') === panelId) {



                  chip.classList.add('active');



                  // Safely scroll ONLY the horizontal chip container, NEVER the window!



                  if (chipContainer) {



                    var targetLeft = chip.offsetLeft - (chipContainer.clientWidth / 2) + (chip.clientWidth / 2);



                    chipContainer.scrollTo({ left: targetLeft, behavior: 'smooth' });



                  }



                } else {



                  chip.classList.remove('active');



                }



              });



            }



          });



        }, {



          root: null,



          rootMargin: '-20% 0px -40% 0px',



          threshold: 0.15



        });







        accPanels.forEach(function (panel) {



          serviceObserver.observe(panel);



        });



      }



    });











// ==========================================================================



// 3. MOTION & ANIMATION SUITE (ACROW DZ B2B INDUSTRIAL PRESTIGE)



// ==========================================================================



document.addEventListener('DOMContentLoaded', () => {



  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;







  // ------------------------------------------------------------------------



  // B. LIVE STAT COUNTERS (ANIMATION AU SCROLL SANS JANK)



  // ------------------------------------------------------------------------



  const statCounters = document.querySelectorAll('.stat-counter');



  if (statCounters.length > 0) {



    function formatNumber(num, format) {



      if (format === 'space') {



        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');



      }



      return num.toString();



    }







    function animateCounter(el) {



      const target = parseInt(el.getAttribute('data-target'), 10);



      if (isNaN(target)) return;







      const start = parseInt(el.getAttribute('data-start') || '0', 10);



      const duration = parseInt(el.getAttribute('data-duration') || '1800', 10);



      const format = el.getAttribute('data-format') || '';



      const prefix = el.getAttribute('data-prefix') || '';



      const suffix = el.getAttribute('data-suffix') || '';







      if (prefersReducedMotion) {



        el.textContent = prefix + formatNumber(target, format) + suffix;



        return;



      }







      let startTime = null;







      function step(timestamp) {



        if (!startTime) startTime = timestamp;



        const elapsed = timestamp - startTime;



        const progress = Math.min(elapsed / duration, 1);







        // Ease out expo for snappy, high-end deceleration



        const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);



        const current = Math.round(start + (target - start) * ease);







        el.textContent = prefix + formatNumber(current, format) + suffix;







        if (progress < 1) {



          window.requestAnimationFrame(step);



        } else {



          el.textContent = prefix + formatNumber(target, format) + suffix;



        }



      }







      window.requestAnimationFrame(step);



    }







    if ('IntersectionObserver' in window) {



      const counterObserver = new IntersectionObserver((entries, observer) => {



        entries.forEach(entry => {



          if (entry.isIntersecting) {



            animateCounter(entry.target);



            observer.unobserve(entry.target);



          }



        });



      }, {



        root: null,



        threshold: 0.25,



        rootMargin: '0px 0px -40px 0px'



      });







      statCounters.forEach(el => counterObserver.observe(el));



    } else {



      statCounters.forEach(animateCounter);



    }



  }







  // ------------------------------------------------------------------------



  // C. INTERACTIVE 3D CARD TILT & SPECULAR SHINE (DESKTOP GYROSCOPE)



  // ------------------------------------------------------------------------



  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;



  if (finePointer && !prefersReducedMotion) {



    const tiltCards = document.querySelectorAll('[data-tilt], .interactive-3d-card');







    tiltCards.forEach(card => {



      let rect = null;



      let rafId = null;







      function onPointerEnter() {



        rect = card.getBoundingClientRect();



        card.style.transition = 'transform 0.12s ease-out, box-shadow 0.2s ease, border-color 0.2s ease';



      }







      function onPointerMove(e) {



        if (!rect) rect = card.getBoundingClientRect();



        const clientX = e.clientX;



        const clientY = e.clientY;







        if (rafId) cancelAnimationFrame(rafId);



        rafId = requestAnimationFrame(() => {



          const x = clientX - rect.left;



          const y = clientY - rect.top;







          const normX = (x / rect.width) - 0.5;



          const normY = (y / rect.height) - 0.5;







          const rotateX = (-normY * 10).toFixed(2);



          const rotateY = (normX * 10).toFixed(2);







          card.style.setProperty('--specular-x', x + 'px');



          card.style.setProperty('--specular-y', y + 'px');



          card.style.transform = 'perspective(900px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateY(-5px) scale3d(1.015, 1.015, 1.015)';



        });



      }







      function onPointerLeave() {



        if (rafId) cancelAnimationFrame(rafId);



        card.style.transition = 'transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.3s ease, border-color 0.3s ease';



        card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)';



        rect = null;



      }







      card.addEventListener('pointerenter', onPointerEnter, { passive: true });



      card.addEventListener('pointermove', onPointerMove, { passive: true });



      card.addEventListener('pointerleave', onPointerLeave, { passive: true });



    });



  }







  // ------------------------------------------------------------------------



  // D. BUTTER-SMOOTH INTERNAL ANCHOR NAVIGATION (OFFSET-COMPENSATED)



  // ------------------------------------------------------------------------



  document.querySelectorAll('a[href^="#"]:not([href="#"]):not([data-bs-toggle])').forEach(anchor => {



    anchor.addEventListener('click', function (e) {



      const href = this.getAttribute('href');



      if (!href || href === '#') return;







      const targetEl = document.querySelector(href);



      if (targetEl) {



        e.preventDefault();



        const header = document.getElementById('siteHeader');
        const collapseEl = document.getElementById('mainNavbar');
        const isMobileNav = window.innerWidth < 992;
        const isDrawerOpen = !!(collapseEl && collapseEl.classList.contains('show'));

        // Always reveal target section & nested cards immediately (prevents blank/opacity:0 sections after nav jump)
        targetEl.classList.add('is-visible');
        targetEl.querySelectorAll('.acrow-sec-reveal, .acrow-card-reveal, .acrow-header-reveal').forEach(el => {
          el.classList.add('is-visible');
        });

        // Close any open Bootstrap dropdown & mobile collapse drawer BEFORE scrolling
        if (window.bootstrap) {
          document.querySelectorAll('.modern-navbar .dropdown-toggle.show').forEach(tgl => {
            try { bootstrap.Dropdown.getOrCreateInstance(tgl).hide(); } catch (_) {}
          });
          if (isMobileNav && isDrawerOpen && collapseEl) {
            try { bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false }).hide(); } catch (_) {}
          }
        }

        // Use collapsed navbar height (never expanded mobile drawer height of ~480px!)
        const headerHeight = isMobileNav
          ? 60
          : Math.min((header && !isDrawerOpen) ? header.offsetHeight : 68, 84);

        const doScroll = () => {
          const targetPos = targetEl.getBoundingClientRect().top + window.scrollY - (headerHeight + 8);
          window.scrollTo({
            top: Math.max(0, targetPos),
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
          });
        };

        if (isMobileNav && isDrawerOpen) {
          setTimeout(doScroll, 220);
        } else {
          doScroll();
        }







        // Update URL hash cleanly



        if (history.pushState) {



          history.pushState(null, null, href);



        }



      }



    });



  });



});



/* ==========================================================================
   ACROW MOTION CONTROLLER — SECTION & CARD SCROLL CHOREOGRAPHY
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  // 1. Top Scroll Progress Indicator & Hero Scroll Parallax
  const progressBar = document.createElement('div');
  progressBar.className = 'acrow-scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressBar);

  const heroEl = document.getElementById('hero');
  const heroInner = heroEl ? heroEl.querySelector('.container') : null;
  let motionRaf = null;

  const updateScrollMotion = () => {
    motionRaf = null;
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
    progressBar.style.transform = `scaleX(${progress})`;

    if (heroEl && heroInner) {
      const heroHeight = heroEl.offsetHeight || 600;
      if (scrollY <= heroHeight) {
        const ratio = scrollY / heroHeight;
        heroInner.style.transform = `translate3d(0, ${(scrollY * 0.16).toFixed(1)}px, 0)`;
        heroInner.style.opacity = `${Math.max(0.15, 1 - ratio * 0.85).toFixed(3)}`;
      }
    }
  };

  window.addEventListener('scroll', () => {
    if (!motionRaf) motionRaf = requestAnimationFrame(updateScrollMotion);
  }, { passive: true });
  updateScrollMotion();

  if (!('IntersectionObserver' in window)) return;

  // 2. Section-Level Entrance Reveal (every main section below hero)
  const sections = document.querySelectorAll('#about, #services, #advanced-project, #produits, #projets, #clients, #contact');
  const sectionObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.04, rootMargin: '0px 0px -30px 0px' });

  sections.forEach(sec => {
    sec.classList.add('acrow-sec-reveal');
    const rect = sec.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      sec.classList.add('is-visible');
    } else {
      sectionObserver.observe(sec);
    }
  });

  // 3. Staggered Card, Stage & Feature Block Scroll Reveal across All Sections
  const cardTargets = document.querySelectorAll(
    '#about .col-lg-7, #about .col-lg-5, .corporate-compact-card, ' +
    '.service-acc-panel, ' +
    '.kiosk-stage-container, .kiosk-hud, ' +
    '.zen-panorama-container, .zen-panorama-pager, ' +
    '.clients-modern-section .swiper, ' +
    '.contact-quick-clean, .contact-card-box, #contact iframe'
  );

  const cardObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });

  cardTargets.forEach((el, idx) => {
    if (idx % 2 === 1) el.classList.add('acrow-reveal-right');
    el.classList.add('acrow-card-reveal');
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      el.classList.add('is-visible');
    } else {
      el.style.transitionDelay = `${(idx % 5) * 65}ms`;
      cardObserver.observe(el);
    }
  });

  // 4. Section Headers & Underline Sweep Reveal
  const headerTargets = document.querySelectorAll(
    'section .text-center.mb-4, section .text-center.mb-3, .zen-bento-header, .kiosk-filter-bar, footer .row > div'
  );

  const headerObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });

  headerTargets.forEach((el, idx) => {
    el.classList.add('acrow-header-reveal');
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      el.classList.add('is-visible');
    } else {
      el.style.transitionDelay = `${(idx % 3) * 60}ms`;
      headerObserver.observe(el);
    }
  });

  // 5. Safeguard on fast anchor jumps / programmatic scroll / direct hash load so passed blocks always appear cleanly
  const revealAllVisibleOrPassed = () => {
    const vh = window.innerHeight * 1.15;
    document.querySelectorAll('.acrow-sec-reveal:not(.is-visible), .acrow-card-reveal:not(.is-visible), .acrow-header-reveal:not(.is-visible)').forEach(el => {
      if (el.getBoundingClientRect().top < vh) {
        el.classList.add('is-visible');
      }
    });
  };
  const forceRevealHashTarget = () => {
    if (window.location.hash && window.location.hash.length > 1) {
      try {
        const tgt = document.querySelector(window.location.hash);
        if (tgt) {
          tgt.classList.add('is-visible');
          tgt.querySelectorAll('.acrow-sec-reveal, .acrow-card-reveal, .acrow-header-reveal').forEach(el => el.classList.add('is-visible'));
        }
      } catch (_) {}
    }
    revealAllVisibleOrPassed();
  };
  window.addEventListener('scroll', revealAllVisibleOrPassed, { passive: true });
  window.addEventListener('load', forceRevealHashTarget);
  window.addEventListener('hashchange', () => setTimeout(forceRevealHashTarget, 80));
  setTimeout(forceRevealHashTarget, 150);
});
