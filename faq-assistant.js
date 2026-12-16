/* ==========================================================================
   Assistant FAQ — photo-identite-bebe-domicile.fr
   --------------------------------------------------------------------------
   • 100 % première partie : aucun appel réseau, aucun cookie, aucun stockage.
   • Aucune donnée personnelle collectée ; la recherche reste dans la page.
   • Poids ~15 Ko, aucun impact sur les Core Web Vitals (DOM différé).
   • Réponses issues des pages du site ; liens vers les pages détaillées.
   • Chargé par config/site.js sur toutes les pages de contenu.
   ========================================================================== */
(function () {
    'use strict';

    if (window.__fqaLoaded) return;
    window.__fqaLoaded = true;

    var TEL_HREF = 'tel:+33781757754';
    var TEL_LABEL = '07 81 75 77 54';
    var WA_HREF = 'https://wa.me/33781757754?text=' + encodeURIComponent(
        "Bonjour Greg, j'ai une question sur la photo d'identité à domicile."
    );
    var BOOK_HREF = '/#booking-funnel';

    /* ----------------------------------------------------------------------
       Contenu : reformulation courte des réponses déjà publiées sur le site.
       Chaque réponse renvoie vers la page source pour la version complète.
       ---------------------------------------------------------------------- */
    var QUESTIONS = [
        {
            id: 'seance',
            q: "Comment se passe la séance à domicile ?",
            kw: "deroule fonctionnement bebe domicile installation materiel",
            a: "Je viens avec un fond uni réglementaire et une lumière douce. On profite d'un moment d'éveil : vous n'avez pas à tenir bébé, je m'occupe de tout. Un coin de salon ou de chambre (environ 3 m²) suffit.",
            links: [["La séance bébé à domicile", "/photo-identite-bebe-ile-de-france.html"]]
        },
        {
            id: 'delai',
            q: "Combien de temps pour obtenir l'e-photo ANTS ?",
            kw: "delai rapidite 20 minutes code ants remise",
            a: "Le code officiel e-photo ANTS et les planches papier vous sont remis sur place, en quelques minutes. Vous pouvez lancer vos démarches en ligne dans la foulée.",
            links: [["Photographe habilité ANTS", "/photographe-agree-ants-ile-de-france.html"]]
        },
        {
            id: 'zones',
            q: "Quelles zones desservez-vous ?",
            kw: "zone ville paris ile-de-france 93 94 77 92 deplacement secteur",
            a: "Je me déplace à Neuilly-sur-Marne, Paris et dans toute l'Île-de-France (93, 94, 77, 92…), du lundi au samedi sur rendez-vous.",
            links: [["Villes desservies", "/villes/"]]
        },
        {
            id: 'garantie',
            q: "La photo est-elle garantie en mairie ?",
            kw: "garantie refus conformite ants mairie acceptation",
            a: "Oui. Je garantis l'acceptation de la photo pour la CNI ou le passeport : si elle est refusée, je reviens la refaire gratuitement. Les clichés respectent la norme ISO/IEC 19794-5 et les exigences officielles.",
            links: [
                ["Conformité ANTS", "/photographe-agree-ants-ile-de-france.html"],
                ["Que faire en cas de refus ?", "/aide/photo-bebe-refusee-que-faire/"]
            ]
        },
        {
            id: 'pmr',
            q: "Personne alitée ou en situation de handicap (PMR) ?",
            kw: "pmr alite fauteuil ehpad senior mobilite lit",
            a: "Oui, la prise de vue se fait au lit, en fauteuil ou en EHPAD, avec beaucoup de douceur et sans effort pour votre proche.",
            links: [["Photo d'identité à domicile (PMR, seniors)", "/photo-identite-a-domicile-ile-de-france.html"]]
        },
        {
            id: 'documents',
            q: "Quels documents nécessitent une e-photo ANTS ?",
            kw: "documents cni passeport permis titre de sejour carte vitale demarche",
            a: "Le code e-photo avec signature numérique sert pour la carte d'identité, le passeport, le permis de conduire ou le titre de séjour. Je le génère et vous le transmets sur place.",
            links: [["Documents et démarches ANTS", "/photographe-agree-ants-ile-de-france.html"]]
        },
        {
            id: 'espace',
            q: "Quel espace faut-il prévoir chez moi ?",
            kw: "espace place m2 piece materiel eclairage",
            a: "Un simple coin de salon ou de chambre suffit : environ 3 m² pour installer le fond et l'éclairage, sans déranger votre intérieur.",
            links: [["La séance bébé à domicile", "/photo-identite-bebe-ile-de-france.html"]]
        },
        {
            id: 'tarif',
            q: "Quel est le tarif ?",
            kw: "prix tarif cout combien euros deplacement forfait",
            a: "Forfait domicile par zone, déplacement inclus : 59 € à Neuilly-sur-Marne, 79 € en commune limitrophe, 95 € ou 125 € selon la distance, 150 € à Paris. Supplément nouveau-né (-1 mois) : +30 € ; supplément PMR : +20 € (par personne concernée). Personne supplémentaire : +15 €. Hors grille (92, 78, 91, 95…) : tarif calculé au kilomètre (59 € + 0,80 €/km + 0,75 €/min + 33,75 € de prise de vue, arrondi au multiple de 5 €). Au studio, la grille par âge s'applique (dès 10 €).",
            links: [
                ["Grille tarifaire 2026", "/prix-photo-identite.html"],
                ["Calculer mon tarif", "/#booking-funnel"]
            ]
        },
        {
            id: 'reserver',
            q: "Comment réserver un rendez-vous ?",
            kw: "reserver rdv rendez-vous disponibilite urgence samedi",
            a: "Le plus simple : le simulateur de tarif (prix + créneau), un message WhatsApp ou un appel au " + TEL_LABEL + ". Pour les urgences, contactez-moi directement par téléphone — une intervention sous 24 h est possible selon les disponibilités.",
            links: [["Réserver en ligne", "/#booking-funnel"]]
        },
        {
            id: 'age',
            q: "À quel âge peut-on photographier un nouveau-né ?",
            kw: "age bebe nouveau-ne jours naissance maternite",
            a: "Il n'y a pas d'âge minimum : la séance peut se faire dès les premiers jours après la naissance, à domicile, en respectant le rythme de bébé.",
            links: [["Nouveau-né : à quel âge ?", "/aide/photo-identite-nouveau-ne-a-quel-age/"]]
        },
        {
            id: 'yeux',
            q: "Et si bébé ferme les yeux ou bouge ?",
            kw: "yeux fermes bouge pleure sommeil reveil",
            a: "Pas de panique : je patiente et reprends la prise de vue autant que nécessaire. Le confort de la maison aide beaucoup à obtenir des yeux ouverts et une expression neutre.",
            links: [["Bébé les yeux fermés : solutions", "/aide/photo-identite-bebe-yeux-fermes-solutions/"]]
        },
        {
            id: 'vetements',
            q: "Comment habiller bébé pour la photo ?",
            kw: "vetements tenue couleurs fond blanc body",
            a: "Des vêtements simples et unis, sans motif ni logo, dans des tons qui se détachent du fond clair. Évitez le blanc pur : en France, le fond doit être clair mais jamais blanc.",
            links: [
                ["Vêtements et fond : le guide", "/aide/vetements-et-fond-photo-identite-bebe/"],
                ["Pourquoi pas de fond blanc ?", "/aide/pourquoi-pas-de-fond-blanc-sur-les-photos-didentite-en-france/"]
            ]
        }
    ];

    var CSS = '\n' +
        '#fqa-root{font-family:inherit}' +
        '#fqa-root .fqa-launcher{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(var(--fqa-bottom,18px) + env(safe-area-inset-bottom,0px));z-index:45;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 18px;border:0;border-radius:999px;background:#e67000;color:#1a1a1a;font:700 14px/1 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;cursor:pointer;box-shadow:0 10px 24px rgba(230,112,0,.32);transition:transform .18s ease,box-shadow .18s ease}' +
        '#fqa-root .fqa-launcher:hover{transform:translateY(-1px);box-shadow:0 12px 28px rgba(230,112,0,.4)}' +
        '#fqa-root .fqa-launcher:active{transform:scale(.97)}' +
        '#fqa-root .fqa-launcher svg{width:20px;height:20px;flex:none;display:block}' +
        '#fqa-root .fqa-launcher:focus-visible,#fqa-root .fqa-dialog :focus-visible{outline:2px solid #1a1a1a;outline-offset:2px}' +
        '#fqa-root .fqa-dialog{position:fixed;inset:auto max(16px,env(safe-area-inset-right,0px)) calc(var(--fqa-bottom,18px) + 56px + env(safe-area-inset-bottom,0px)) auto;width:min(390px,calc(100vw - 32px));max-height:min(78vh,600px);max-height:min(78vh,600px,calc(100dvh - var(--fqa-bottom,18px) - 72px));margin:0;padding:0;border:0;border-radius:20px;background:#fff;color:#1a1a1a;box-shadow:0 24px 60px rgba(15,15,15,.28),0 4px 16px rgba(15,15,15,.12);overflow:hidden;font-family:inherit}' +
        '#fqa-root .fqa-dialog[open]{display:flex;flex-direction:column}' +
        '#fqa-root .fqa-dialog::backdrop{background:rgba(26,26,26,.34)}' +
        '#fqa-root .fqa-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px 16px 12px;border-bottom:1px solid #f0ece6;background:#fff}' +
        '#fqa-root .fqa-title{margin:0;font-size:15px;font-weight:800;line-height:1.2;letter-spacing:-.01em}' +
        '#fqa-root .fqa-sub{margin:3px 0 0;font-size:11.5px;line-height:1.35;color:#6b6b6b}' +
        '#fqa-root .fqa-close{flex:none;width:44px;height:44px;margin:-6px -6px 0 0;border:0;border-radius:12px;background:transparent;color:#1a1a1a;font-size:24px;line-height:1;cursor:pointer}' +
        '#fqa-root .fqa-close:hover{background:#f5f1ea}' +
        '#fqa-root .fqa-search-wrap{padding:10px 14px 6px}' +
        '#fqa-root .fqa-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}' +
        '#fqa-root .fqa-search{width:100%;box-sizing:border-box;min-height:44px;padding:10px 12px;border:1px solid #e5e0d8;border-radius:12px;background:#faf8f5;color:#1a1a1a;font:inherit;font-size:13px}' +
        '#fqa-root .fqa-search::placeholder{color:#8a8a8a}' +
        '#fqa-root .fqa-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:6px 14px 14px;overscroll-behavior:contain}' +
        '#fqa-root .fqa-intro{margin:6px 0 10px;font-size:12.5px;line-height:1.45;color:#555}' +
        '#fqa-root .fqa-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}' +
        '#fqa-root .fqa-q{display:block;width:100%;box-sizing:border-box;min-height:44px;padding:11px 13px;border:1px solid #ece6dd;border-radius:12px;background:#faf8f5;color:#1a1a1a;font-family:inherit;font-size:13px;font-weight:600;line-height:1.35;text-align:left;cursor:pointer;transition:background .15s ease,border-color .15s ease}' +
        '#fqa-root .fqa-q:hover{background:#fff4e7;border-color:#e67000}' +
        '#fqa-root .fqa-empty{margin:10px 0 0;font-size:12.5px;line-height:1.45;color:#555}' +
        '#fqa-root .fqa-empty a{color:#1a1a1a;font-weight:700}' +
        '#fqa-root .fqa-answer{flex:1 1 auto;min-height:0;padding:10px 16px 16px;overflow-y:auto;overscroll-behavior:contain}' +
        '#fqa-root .fqa-back{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0;border:0;background:transparent;color:#8a4a00;font-family:inherit;font-size:12.5px;font-weight:700;line-height:1;cursor:pointer}' +
        '#fqa-root .fqa-back:hover{text-decoration:underline}' +
        '#fqa-root .fqa-aq{margin:10px 0 8px;font-size:15px;font-weight:800;line-height:1.3;letter-spacing:-.01em}' +
        '#fqa-root .fqa-at{margin:0;font-size:13.5px;line-height:1.55;color:#3d3d3d}' +
        '#fqa-root .fqa-links{display:flex;flex-direction:column;gap:2px;margin-top:12px;padding-top:10px;border-top:1px solid #f0ece6}' +
        '#fqa-root .fqa-links a{display:inline-flex;align-items:center;gap:6px;min-height:44px;font-size:12.5px;font-weight:700;color:#8a4a00;text-decoration:none}' +
        '#fqa-root .fqa-links a:hover{text-decoration:underline}' +
        '#fqa-root .fqa-foot{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 14px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #f0ece6;background:#fff}' +
        '#fqa-root .fqa-cta{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 10px;border-radius:12px;font-family:inherit;font-size:12.5px;font-weight:700;line-height:1;text-decoration:none;text-align:center}' +
        '#fqa-root .fqa-cta-wa{background:#15803d;color:#fff}' +
        '#fqa-root .fqa-cta-wa:hover{background:#166534}' +
        '#fqa-root .fqa-cta-rdv{background:#1a1a1a;color:#fff}' +
        '#fqa-root .fqa-cta-rdv:hover{background:#333}' +
        '#fqa-root .fqa-note{margin:0;padding:0 16px 12px;font-size:10.5px;line-height:1.4;color:#6b6b6b;background:#fff}' +
        '@media (max-width:639px){' +
        '#fqa-root .fqa-launcher{right:12px;padding:0 14px;font-size:13px}' +
        '#fqa-root .fqa-dialog{left:12px;right:12px;width:auto;inset:auto 12px calc(var(--fqa-bottom,18px) + 56px + env(safe-area-inset-bottom,0px)) 12px;max-height:min(72vh,560px);max-height:min(72vh,560px,calc(100dvh - var(--fqa-bottom,18px) - 72px));border-radius:18px}' +
        '}' +
        '@media (max-width:380px){#fqa-root .fqa-launcher .fqa-launcher-txt{display:none}#fqa-root .fqa-launcher{width:52px;padding:0;justify-content:center}}' +
        '@media (prefers-reduced-motion:reduce){#fqa-root .fqa-launcher,#fqa-root .fqa-q{transition:none}}';

    var SHELL = '' +
        '<button type="button" class="fqa-launcher" id="fqa-launcher" aria-haspopup="dialog" aria-expanded="false" aria-controls="fqa-dialog">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>' +
        '<span class="fqa-launcher-txt">Une question ?</span>' +
        '</button>' +
        '<dialog class="fqa-dialog" id="fqa-dialog" aria-labelledby="fqa-title">' +
        '<div class="fqa-head">' +
        '<div><h2 class="fqa-title" id="fqa-title">Assistant FAQ</h2><p class="fqa-sub">Photo d\'identité à domicile — réponse immédiate</p></div>' +
        '<button type="button" class="fqa-close" id="fqa-close" aria-label="Fermer l\'assistant">×</button>' +
        '</div>' +
        '<div class="fqa-search-wrap"><label class="fqa-sr-only" for="fqa-search">Rechercher une question</label>' +
        '<input class="fqa-search" id="fqa-search" type="search" placeholder="Rechercher : tarif, zone, délai…" autocomplete="off"></div>' +
        '<div class="fqa-body" id="fqa-body">' +
        '<p class="fqa-intro">Bonjour 👋 Je réponds instantanément aux questions les plus fréquentes. Pour une réponse personnalisée, écrivez à Greg sur WhatsApp.</p>' +
        '<ul class="fqa-list" id="fqa-list"></ul>' +
        '<p class="fqa-empty" id="fqa-empty" hidden>Aucune question ne correspond. <a href="' + WA_HREF + '" target="_blank" rel="noopener noreferrer">Écrivez directement à Greg sur WhatsApp</a>.</p>' +
        '</div>' +
        '<div class="fqa-answer" id="fqa-answer" hidden>' +
        '<button type="button" class="fqa-back" id="fqa-back">← Toutes les questions</button>' +
        '<h3 class="fqa-aq" id="fqa-aq" tabindex="-1"></h3>' +
        '<p class="fqa-at" id="fqa-at"></p>' +
        '<div class="fqa-links" id="fqa-links"></div>' +
        '</div>' +
        '<div class="fqa-foot">' +
        '<a class="fqa-cta fqa-cta-wa" id="fqa-wa" href="' + WA_HREF + '" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>' +
        '<a class="fqa-cta fqa-cta-rdv" id="fqa-book" href="' + BOOK_HREF + '">Prendre RDV</a>' +
        '</div>' +
        '<p class="fqa-note">Réponses automatiques issues des pages du site. Aucune donnée personnelle n\'est collectée.</p>' +
        '</dialog>';

    function normalize(value) {
        return (value || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    function track(name, params) {
        if (typeof window.trackGAEvent === 'function') {
            try { window.trackGAEvent(name, params || {}); } catch (e) { /* analytics facultative */ }
        }
    }

    function init() {
        if (!document.body || document.getElementById('fqa-root')) return;

        /* Positionnement du bouton : au-dessus de la barre mobile et de la
           bannière de consentement, sans jamais les recouvrir. */
        function positionLauncher() {
            var bottom = 18;
            var stickyPrice = document.getElementById('sticky-price');
            if (stickyPrice) {
                var node = stickyPrice;
                while (node && node !== document.body) {
                    if (window.getComputedStyle(node).position === 'fixed') {
                        var stickyRect = node.getBoundingClientRect();
                        if (stickyRect.height > 0) {
                            bottom = Math.max(bottom, Math.round(window.innerHeight - stickyRect.top + 8));
                        }
                        break;
                    }
                    node = node.parentElement;
                }
            }
            var banner = document.getElementById('consent-banner');
            if (banner) {
                var bannerStyle = window.getComputedStyle(banner);
                if (bannerStyle.display !== 'none' && bannerStyle.visibility !== 'hidden') {
                    var bannerRect = banner.getBoundingClientRect();
                    if (bannerRect.height > 0) {
                        bottom = Math.max(bottom, Math.round(window.innerHeight - bannerRect.top + 8));
                    }
                }
            }
            bottom = Math.min(bottom, Math.round(window.innerHeight * 0.5));
            document.documentElement.style.setProperty('--fqa-bottom', bottom + 'px');
        }

        var style = document.createElement('style');
        style.id = 'fqa-style';
        style.textContent = CSS;
        document.head.appendChild(style);

        var root = document.createElement('div');
        root.id = 'fqa-root';
        root.innerHTML = SHELL;
        document.body.appendChild(root);
        positionLauncher();
        window.addEventListener('resize', positionLauncher);
        if (typeof MutationObserver !== 'undefined') {
            /* La bannière de consentement est ajoutée/retirée après coup. */
            new MutationObserver(positionLauncher).observe(document.body, { childList: true });
        }

        var launcher = document.getElementById('fqa-launcher');
        var dialog = document.getElementById('fqa-dialog');
        var closeBtn = document.getElementById('fqa-close');
        var search = document.getElementById('fqa-search');
        var list = document.getElementById('fqa-list');
        var empty = document.getElementById('fqa-empty');
        var body = document.getElementById('fqa-body');
        var answer = document.getElementById('fqa-answer');
        var answerQ = document.getElementById('fqa-aq');
        var answerT = document.getElementById('fqa-at');
        var answerLinks = document.getElementById('fqa-links');
        var back = document.getElementById('fqa-back');

        if (!launcher || !dialog) return;

        var buttons = [];
        QUESTIONS.forEach(function (item) {
            var li = document.createElement('li');
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'fqa-q';
            btn.textContent = item.q;
            btn.setAttribute('data-id', item.id);
            btn.addEventListener('click', function () { showAnswer(item); });
            li.appendChild(btn);
            list.appendChild(li);
            buttons.push({ el: li, item: item, text: normalize(item.q + ' ' + item.kw) });
        });

        var noResultTracked = false;

        function filter() {
            var query = normalize(search.value.trim());
            var visible = 0;
            buttons.forEach(function (entry) {
                var match = !query || entry.text.indexOf(query) !== -1;
                entry.el.hidden = !match;
                if (match) visible += 1;
            });
            empty.hidden = visible !== 0 || query === '';
            if (visible === 0 && query !== '' && !noResultTracked) {
                noResultTracked = true;
                track('faq_assistant_no_result');
            }
        }

        function showList() {
            answer.hidden = true;
            body.hidden = false;
            document.querySelector('.fqa-search-wrap').hidden = false;
            filter();
        }

        function showAnswer(item) {
            answerQ.textContent = item.q;
            answerT.textContent = item.a;
            answerLinks.innerHTML = '';
            (item.links || []).forEach(function (link) {
                var a = document.createElement('a');
                a.href = link[1];
                a.textContent = link[0] + ' →';
                answerLinks.appendChild(a);
            });
            body.hidden = true;
            document.querySelector('.fqa-search-wrap').hidden = true;
            answer.hidden = false;
            answerQ.focus();
            track('faq_assistant_question', { question_id: item.id });
        }

        function open() {
            noResultTracked = false;
            search.value = '';
            showList();
            if (typeof dialog.showModal === 'function') {
                dialog.showModal();
            } else {
                dialog.setAttribute('open', '');
            }
            launcher.setAttribute('aria-expanded', 'true');
            track('faq_assistant_open');
        }

        function close() {
            if (typeof dialog.close === 'function' && dialog.open) {
                dialog.close();
            } else {
                dialog.removeAttribute('open');
            }
            launcher.setAttribute('aria-expanded', 'false');
            launcher.focus();
        }

        launcher.addEventListener('click', function () {
            if (dialog.open) { close(); } else { open(); }
        });
        closeBtn.addEventListener('click', close);

        /* Clic sur le fond assombri = fermeture. */
        dialog.addEventListener('click', function (event) {
            if (event.target === dialog) close();
        });

        /* Échap est géré nativement par <dialog> ; on synchronise l'état. */
        dialog.addEventListener('close', function () {
            launcher.setAttribute('aria-expanded', 'false');
            launcher.focus();
        });

        /* Fermeture au clic sur un lien interne (WhatsApp / RDV / pages). */
        dialog.addEventListener('click', function (event) {
            var link = event.target && event.target.closest ? event.target.closest('a') : null;
            if (!link) return;
            var href = link.getAttribute('href') || '';
            if (href.indexOf('wa.me') !== -1) track('faq_assistant_whatsapp');
            if (link.id === 'fqa-book') track('faq_assistant_booking');
            if (href.charAt(0) === '/') close();
        });

        search.addEventListener('input', filter);
        back.addEventListener('click', function () {
            showList();
            search.focus();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
