
// Global Mobile Menu Controller
if (typeof window.toggleMobileMenu !== 'function') {
    window.toggleMobileMenu = function(e) {
        if (e && e.stopPropagation) e.stopPropagation();
        if (window.event && window.event.stopPropagation) window.event.stopPropagation();
        var menu = document.getElementById('mobile-menu');
        var nav = document.getElementById('main-nav') || document.querySelector('nav');
        var btn = document.getElementById('mobile-menu-btn');
        if (!menu) return;

        var isHidden = menu.classList.contains('hidden');
        if (isHidden) {
            menu.classList.remove('hidden');
            if (nav) {
                nav.classList.add('bg-white/95', 'backdrop-blur-md', 'shadow-lg');
                nav.classList.remove('bg-transparent', 'shadow-none');
                var navLinks = nav.querySelector('.nav-links-container');
                var logoText = nav.querySelector('.logo-text');
                var logoImg = nav.querySelector('.logo-img');
                if (navLinks) { navLinks.classList.add('text-gray-800'); navLinks.classList.remove('text-white/90'); }
                if (logoText) { logoText.classList.add('text-dark'); logoText.classList.remove('text-white'); }
                if (logoImg) { logoImg.classList.remove('brightness-0', 'invert'); }
            }
            if (btn) {
                btn.classList.add('text-gray-800');
                btn.classList.remove('text-white');
                btn.setAttribute('aria-expanded', 'true');
                btn.innerHTML = '<svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>';
            }
        } else {
            menu.classList.add('hidden');
            if (btn) {
                btn.setAttribute('aria-expanded', 'false');
                btn.innerHTML = '<svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>';
            }
            if (window.scrollY <= 20 && nav) {
                nav.classList.remove('bg-white/95', 'backdrop-blur-md', 'shadow-lg');
                nav.classList.add('bg-transparent', 'shadow-none');
                var navLinks = nav.querySelector('.nav-links-container');
                var logoText = nav.querySelector('.logo-text');
                var logoImg = nav.querySelector('.logo-img');
                if (navLinks) { navLinks.classList.remove('text-gray-800'); navLinks.classList.add('text-white/90'); }
                if (logoText) { logoText.classList.remove('text-dark'); logoText.classList.add('text-white'); }
                if (logoImg) { logoImg.classList.add('brightness-0', 'invert'); }
                if (btn) {
                    btn.classList.remove('text-gray-800');
                    btn.classList.add('text-white');
                }
            }
        }
    };
}

if (typeof window.closeMobileMenu !== 'function') {
    window.closeMobileMenu = function() {
        var menu = document.getElementById('mobile-menu');
        if (menu && !menu.classList.contains('hidden')) {
            window.toggleMobileMenu();
        }
    };
}

if (!window._mobileMenuListenerBound) {
    window._mobileMenuListenerBound = true;
    document.addEventListener('click', function(e) {
        var menu = document.getElementById('mobile-menu');
        var btn = document.getElementById('mobile-menu-btn');
        if (!menu || menu.classList.contains('hidden')) return;
        if (e.target && !e.target.isConnected) return;
        if (btn && (btn === e.target || btn.contains(e.target))) return;
        if (e.target && e.target.closest && e.target.closest('#mobile-menu-btn')) return;
        if (menu && (menu === e.target || menu.contains(e.target))) return;
        if (e.target && e.target.closest && e.target.closest('#mobile-menu')) return;
        if (typeof window.closeMobileMenu === 'function') {
            window.closeMobileMenu();
        }
    });
}

// Coordinates of Greg Studio in Neuilly-sur-Marne
const STUDIO_COORDS = { lat: 48.8569, lon: 2.5317 };

// ---------------------------------------------------------------------------
// Acces DOM tolerant. Toutes les pages n'hebergent pas l'integralite du
// recapitulatif : les 20 pages villes n'ont ni selecteur studio/domicile, ni
// ligne "deplacement", ni encadre d'itineraire. Sans ces garde-fous, le calcul
// levait une exception et l'estimation ne s'affichait jamais.
// ---------------------------------------------------------------------------
function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.innerText = value;
}
function addClass(id, cls) {
    const el = document.getElementById(id);
    if (el) el.classList.add(cls);
}
function removeClass(id, cls) {
    const el = document.getElementById(id);
    if (el) el.classList.remove(cls);
}

// ---------------------------------------------------------------------------
// MODELE TARIFAIRE A DOMICILE — GRILLE PAR ZONES (reference proprietaire)
//   Zone 1 Neuilly-sur-Marne............... 59 EUR
//   Zone 2 communes limitrophes............ 79 EUR
//   Zone 3 93/94/77 a moins de 7 km........ 95 EUR
//   Zone 4 77/94/93 a 7 km et plus........ 125 EUR
//   Zone 5 Paris.......................... 150 EUR
//   Personne supplementaire............... +15 EUR
// Deplacement inclus dans chaque forfait, aucun supplement d'age.
// Le modele studio (prix par age) reste disponible pour les seances au studio.
// Toute modification doit etre repercutee dans data/communes.json (pages villes).
// ---------------------------------------------------------------------------
const config = {
    "priceExtraPers": 15,
    "seuilKm": 7,
    // Communes limitrophes de Neuilly-sur-Marne (INSEE) : Gagny, Noisy-le-Grand,
    // Rosny-sous-Bois, Villemomble, Bry-sur-Marne, Gournay-sur-Marne,
    // Neuilly-Plaisance. Seules 4 ont une page dediee sur le site.
    "limitrophes": ["93220", "93160", "93110", "93250", "94370", "93460", "93360"],
    "departementsZones": ["93", "94", "77"],
    // Forfaits domicile pour les communes couvertes par la grille.
    "postalPrices": {
        "93330": 59,
        "93220": 79, "93160": 79, "93110": 79, "93250": 79,
        "77500": 95, "94130": 95, "94120": 95, "94500": 95,
        "93100": 125, "94300": 125, "94100": 125, "94000": 125,
        "93200": 125, "93600": 125, "93270": 125, "77600": 125,
        "75000": 150
    },
    "zoneLabels": {
        59: "Neuilly-sur-Marne (93330) — déplacement inclus",
        79: "Commune limitrophe de Neuilly-sur-Marne — déplacement inclus",
        95: "93/94/77 à moins de 7 km — déplacement inclus",
        125: "77/94/93 à 7 km et plus — déplacement inclus",
        150: "Paris — déplacement inclus"
    },
    // Repli par nom de commune (adresse sans code postal renvoye par le geocodeur).
    "cityPrices": {
        "neuilly-sur-marne": 59,
        "gagny": 79, "noisy-le-grand": 79, "rosny-sous-bois": 79, "villemomble": 79,
        "bry-sur-marne": 79, "gournay-sur-marne": 79, "neuilly-plaisance": 79,
        "chelles": 95, "nogent-sur-marne": 95, "fontenay-sous-bois": 95, "champigny-sur-marne": 95,
        "montreuil": 125, "vincennes": 125, "saint-maur-des-fosses": 125, "creteil": 125,
        "saint-denis": 125, "aulnay-sous-bois": 125, "sevran": 125, "bussy-saint-georges": 125,
        "paris": 150
    },
    // ------------------------------------------------------------------
    // TARIF HORS GRILLE (adresses 92, 78, 91, 95... hors zones ci-dessus)
    // Formule validee par le proprietaire :
    //   F = 59 + (distance aller x 0,80) + (temps aller x 0,75) + 33,75
    //   - 59 EUR  : forfait de deplacement obligatoire
    //   - 0,80 EUR/km : cout kilometrique (distance aller simple)
    //   - 0,75 EUR/min : valeur du temps (45 EUR/h, temps de trajet aller simple)
    //   - 33,75 EUR : prise de vue de 45 min a 45 EUR/h
    //   - arrondi au multiple de 5 EUR superieur
    //   - personne supplementaire : +15 EUR
    // ------------------------------------------------------------------
    "horsGrille": {
        "forfait": 59,
        "prixKm": 0.80,
        "prixMinute": 0.75,
        "priseDeVueMinutes": 45,
        "priseDeVuePrix": 33.75,
        "arrondi": 5
    },
    // Estimations deja calculees pour les 11 communes 92/78 (avant que
    // l'itineraire ne soit resolu) : evite tout clignotement "Sur devis".
    "fallbackPostalEstimates": {
        "92110": 135, "92600": 135, "92300": 140, "92400": 140,
        "92100": 145, "92200": 145, "92800": 145,
        "92000": 150, "92500": 155, "78000": 160, "78100": 165
    }
};

// Formate un montant en euros avec virgule francaise.
function formatEuro(value) {
    return Number(value).toFixed(2).replace('.', ',') + ' €';
}

// Calcule le tarif hors grille pour une distance et une duree "aller".
function getFallbackInfo(distanceKm, durationMin) {
    const h = config.horsGrille;
    const km = Math.max(0, Number(distanceKm) || 0);
    const mn = Math.max(0, Number(durationMin) || 0);
    const kmCost = km * h.prixKm;
    const timeCost = mn * h.prixMinute;
    const raw = h.forfait + kmCost + timeCost + h.priseDeVuePrix;
    const total = Math.ceil(raw / h.arrondi) * h.arrondi;
    return {
        km: km, mn: mn,
        kmCost: kmCost, timeCost: timeCost,
        forfait: h.forfait, priseDeVue: h.priseDeVuePrix,
        raw: raw, total: total
    };
}

// Determine le forfait domicile d'une adresse.
// Retourne { price, label, kind } ; kind 'fallback' => calcul au kilometre hors grille.
function getZoneInfo(postal, city, distanceKm) {
    const cp = String(postal || '').trim();
    const cityNorm = String(city || '').toLowerCase();
    const known = config.postalPrices[cp];
    if (known !== undefined) {
        return { price: known, label: config.zoneLabels[known], kind: 'zone' };
    }
    if (cp.indexOf('75') === 0 || /^paris\b/.test(cityNorm)) {
        return { price: 150, label: config.zoneLabels[150], kind: 'zone' };
    }
    const cityKey = cityNorm.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-');
    const knownCity = config.cityPrices[cityKey];
    if (knownCity !== undefined) {
        return { price: knownCity, label: config.zoneLabels[knownCity], kind: 'zone' };
    }
    const dept = cp.slice(0, 2);
    if (config.departementsZones.indexOf(dept) !== -1 && distanceKm > 0) {
        if (distanceKm < config.seuilKm) {
            return { price: 95, label: config.zoneLabels[95], kind: 'zone' };
        }
        return { price: 125, label: config.zoneLabels[125], kind: 'zone' };
    }
    return {
        price: null,
        label: "Hors grille — calcul au kilomètre (aller simple)",
        kind: 'fallback'
    };
}

// System states
let state = {
    locationType: 'home', // 'studio' or 'home' — le site est 100 % à domicile : 'home' par défaut, quelle que soit la présence de data-default-location
    calculatedTravelCost: 0,
    calculatedTravelZone: "Neuilly-sur-Marne (93330)",
    detectedDistance: 0,
    detectedDuration: 0,
    detectedPostal: "93330",
    detectedCity: "Neuilly-sur-Marne",
    participants: [
        // Defaut global : profil classique pour que l'estimation initiale
        // corresponde au forfait de la zone de Neuilly-sur-Marne (59 EUR).
        // Les pages villes surchargent ce choix avec data-default-profile="classic".
        { id: 1, type: 'classic' }
    ]
};

let participantCounter = 1;
let searchTimeout = null;

// Groupes de profils et tarifs classés par âges et par types.
// "supplement" = supplément appliqué à domicile (par personne concernée).
// "price" = tarif studio (le supplément domicile ne s'applique pas au studio).
const profileGroups = [
    {
        groupLabel: "👶 Bébés & Nouveau-nés",
        profiles: [
            { key: 'newborn', label: "Nouveau-né (-1 mois)", price: 30, optionCost: 30, supplement: 30, supplementLabel: "nouveau-né", desc: "Prise de vue au rythme du nouveau-né" },
            { key: 'baby', label: "Bébé (1 à 3 mois)", price: 25, optionCost: 20, supplement: 0, supplementLabel: "", desc: "Prise de vue adaptée au rythme de bébé" },
            { key: 'toddler', label: "Bébé/Enfant (3 mois à 3 ans)", price: 20, optionCost: 10, supplement: 0, supplementLabel: "", desc: "Prise de vue adaptée à la motricité de l'enfant" }
        ]
    },
    {
        groupLabel: "👤 Enfants & Adultes (+4 ans)",
        profiles: [
            { key: 'classic', label: "Adulte / Enfant +4 ans (Classique)", price: 10, optionCost: 0, supplement: 0, supplementLabel: "", desc: "Planche de 6 photos" },
            { key: 'ants', label: "Adulte / Enfant +4 ans (ANTS e-photo)", price: 15, optionCost: 10, supplement: 0, supplementLabel: "", desc: "Planche + Code e-photo" }
        ]
    },
    {
        groupLabel: "♿ Personnes à mobilité réduite",
        profiles: [
            { key: 'pmr', label: "Personne à mobilité réduite (PMR)", price: 10, optionCost: 0, supplement: 20, supplementLabel: "PMR", desc: "Prise de vue au lit, en fauteuil ou avec aide à la mobilité" }
        ]
    },
    {
        groupLabel: "🌍 International & Spécifique",
        profiles: [
            { key: 'visa', label: "Visas Internationaux (USA, Inde, etc.)", price: 15, optionCost: 10, supplement: 0, supplementLabel: "", desc: "Format 5x5 cm / Spécifique" }
        ]
    }
];

// Mapping d'accès direct par identifiant — dérivé de profileGroups pour que le
// menu déroulant et le moteur de calcul ne puissent jamais diverger.
const profiles = {};
profileGroups.forEach(group => {
    group.profiles.forEach(p => {
        profiles[p.key] = {
            label: p.label, price: p.price, optionCost: p.optionCost,
            supplement: p.supplement || 0, supplementLabel: p.supplementLabel || '', desc: p.desc
        };
    });
});

// Supplément domicile d'une personne (nouveau-né +30 EUR, PMR +20 EUR, sinon 0).
function getParticipantSupplement(participant) {
    const profile = participant ? profiles[participant.type] : null;
    return profile && profile.supplement ? profile.supplement : 0;
}

function scrollToSimulator() {
    const el = document.getElementById('booking-funnel');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// Switch location format (Studio vs. Domicile)
function selectLocationType(type) {
    state.locationType = type;
    
    const btnStudio = document.getElementById('btn-loc-studio');
    const btnHome = document.getElementById('btn-loc-home');
    const travelPanel = document.getElementById('travel-panel');
    const travelRow = document.getElementById('recap-travel-row');

    if (!btnStudio || !btnHome) return;

    if (type === 'studio') {
        btnStudio.className = "py-4 px-3 rounded-2xl border transition text-center focus:outline-none flex flex-col items-center justify-center gap-1.5 active:scale-95 border-brand bg-orange-50 text-dark";
        btnHome.className = "py-4 px-3 rounded-2xl border transition text-center focus:outline-none flex flex-col items-center justify-center gap-1.5 active:scale-95 border-gray-200 bg-white text-gray-400 hover:border-brand";
        if (travelPanel) travelPanel.classList.add('hidden');
        if (travelRow) travelRow.classList.add('hidden');
    } else {
        btnHome.className = "py-4 px-3 rounded-2xl border transition text-center focus:outline-none flex flex-col items-center justify-center gap-1.5 active:scale-95 border-brand bg-orange-50 text-dark";
        btnStudio.className = "py-4 px-3 rounded-2xl border transition text-center focus:outline-none flex flex-col items-center justify-center gap-1.5 active:scale-95 border-gray-200 bg-white text-gray-400 hover:border-brand";
        if (travelPanel) travelPanel.classList.remove('hidden');
        if (travelRow) travelRow.classList.remove('hidden');
    }
    renderParticipantsUI();
    runIDCalculation();
}

// Address Autocomplete Debounce Trigger
function debounceSearch(query) {
    clearTimeout(searchTimeout);
    const clearBtn = document.getElementById('clear-search-btn');
    
    if (!query || query.trim().length < 3) {
        addClass('autocomplete-results', 'hidden');
        if (clearBtn) clearBtn.classList.add('hidden');
        return;
    }
    
    if (clearBtn) clearBtn.classList.remove('hidden');
    searchTimeout = setTimeout(() => {
        fetchAddressSuggestions(query);
    }, 450);
}

// Clear Address Field
function clearAddressSearch() {
    const input = document.getElementById('address-input');
    if (input) input.value = '';
    addClass('autocomplete-results', 'hidden');
    const clearBtn = document.getElementById('clear-search-btn');
    if (clearBtn) clearBtn.classList.add('hidden');
    addClass('route-calc-info', 'hidden');
    
    // Reset to Neuilly defaults
    state.detectedDistance = 0;
    state.detectedDuration = 0;
    state.detectedPostal = "93330";
    state.detectedCity = "Neuilly-sur-Marne";
    runIDCalculation();
}

// Fetch Address Nominatim OpenStreetMap (Limited to Île-de-France)
async function fetchAddressSuggestions(query) {
    const loading = document.getElementById('address-loading');
    const resultsBox = document.getElementById('autocomplete-results');
    
    if (loading) loading.classList.remove('hidden');
    
    try {
        // Focus search exclusively to Île-de-France region, France
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&viewbox=1.4,49.2,3.6,48.1&bounded=1&format=json&addressdetails=1&limit=5&countrycodes=fr`;
        const response = await fetch(url, {
            headers: { 'Accept-Language': 'fr' }
        });
        const data = await response.json();
        
        if (!resultsBox) return;
        resultsBox.innerHTML = '';
        
        if (data && data.length > 0) {
            data.forEach(item => {
                const div = document.createElement('div');
                div.className = "p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition text-dark";
                
                // Parse name cleanly
                const displayName = item.display_name.split(',').slice(0, 3).join(',');
                const postcode = item.address.postcode || "";
                const city = item.address.city || item.address.town || item.address.village || item.address.suburb || "";
                
                div.innerText = `${displayName} (${postcode})`;
                div.onclick = () => selectAddress(item.lat, item.lon, city, postcode, displayName);
                resultsBox.appendChild(div);
            });
            resultsBox.classList.remove('hidden');
        } else {
            resultsBox.innerHTML = `<div class="p-3 text-gray-400 italic">Aucune ville correspondante en IDF</div>`;
            resultsBox.classList.remove('hidden');
        }
    } catch (err) {
        console.error("Geocoding Error:", err);
    } finally {
        if (loading) loading.classList.add('hidden');
    }
}

// Handle selected autocomplete item
async function selectAddress(lat, lon, city, postcode, displayName) {
    addClass('autocomplete-results', 'hidden');
    const addrInput = document.getElementById('address-input');
    if (addrInput) addrInput.value = displayName;
    
    const infoBox = document.getElementById('route-calc-info');
    if (infoBox) {
    infoBox.classList.remove('hidden');
    infoBox.innerHTML = `
        <div class="flex items-center gap-2 text-gray-500">
            <svg class="animate-spin h-4 w-4 text-brand" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Calcul de l'itinéraire le plus rapide en cours...</span>
        </div>
    `;
    }

    try {
        // Calculate real road distance and time via OSRM API (No keys required, reliable open routing)
        const routeUrl = `https://router.project-osrm.org/route/v1/driving/${STUDIO_COORDS.lon},${STUDIO_COORDS.lat};${lon},${lat}?overview=false`;
        const response = await fetch(routeUrl);
        const routeData = await response.json();

        if (routeData && routeData.routes && routeData.routes.length > 0) {
            const route = routeData.routes[0];
            const distanceKm = route.distance / 1000; // Meters to Kilometers
            const durationMin = Math.ceil(route.duration / 60); // Seconds to Minutes

            state.detectedDistance = distanceKm;
            state.detectedDuration = durationMin;
            state.detectedPostal = postcode || "";
            state.detectedCity = city || "";

            // Update UI info badge
            if (infoBox) infoBox.innerHTML = `
                <div class="flex items-center justify-between text-dark">
                    <div class="flex items-center gap-1.5 font-semibold">
                        <i data-lucide="navigation" class="w-4 h-4 text-brand"></i>
                        <span>Itinéraire trouvé : ${distanceKm.toFixed(1)} km &bull; ~${durationMin} min</span>
                    </div>
                    <span class="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded uppercase">Calculé</span>
                </div>
                <p class="text-[10px] text-gray-400 mt-1">Trajet calculé par la route au départ de Neuilly-sur-Marne (93330).</p>
            `;
            if (window.lucide) window.lucide.createIcons();
        } else {
            // Fallback to straight line (Haversine) calculation if routing service is offline
            const dist = calculateHaversine(STUDIO_COORDS.lat, STUDIO_COORDS.lon, parseFloat(lat), parseFloat(lon));
            const estDur = Math.ceil(dist * 2.2); // Approximate standard Paris traffic ratio

            state.detectedDistance = dist;
            state.detectedDuration = estDur;
            state.detectedPostal = postcode || "";
            state.detectedCity = city || "";

            if (infoBox) infoBox.innerHTML = `
                <div class="flex items-center justify-between text-dark">
                    <div class="flex items-center gap-1.5 font-semibold">
                        <i data-lucide="navigation" class="w-4 h-4 text-brand"></i>
                        <span>Itinéraire estimé : ${dist.toFixed(1)} km &bull; ~${estDur} min</span>
                    </div>
                    <span class="text-[9px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded uppercase">Estimé</span>
                </div>
            `;
            if (window.lucide) window.lucide.createIcons();
        }
    } catch (err) {
        console.error("OSRM Route Engine Error, falling back:", err);
        // Simple straight-line fallback to ensure zero pricing interruptions
        const dist = calculateHaversine(STUDIO_COORDS.lat, STUDIO_COORDS.lon, parseFloat(lat), parseFloat(lon));
        const estDur = Math.ceil(dist * 2);
        state.detectedDistance = dist;
        state.detectedDuration = estDur;
        state.detectedPostal = postcode || "";
        state.detectedCity = city || "";
        
        if (infoBox) infoBox.innerHTML = `
            <div class="flex items-center justify-between text-dark">
                <div class="flex items-center gap-1.5 font-semibold">
                    <i data-lucide="navigation" class="w-4 h-4 text-brand"></i>
                    <span>Itinéraire estimé : ${dist.toFixed(1)} km &bull; ~${estDur} min</span>
                </div>
                <span class="text-[9px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded uppercase">Estimé</span>
            </div>
        `;
        if (window.lucide) window.lucide.createIcons();
    }

    runIDCalculation();
}

// Math auxiliary for Haversine fallback distance
function calculateHaversine(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth km radius
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Multi-people managers
function addParticipant() {
    participantCounter++;
    state.participants.push({ id: participantCounter, type: 'classic' });
    renderParticipantsUI();
    runIDCalculation();
}

// Remove Participant
function removeParticipant(id) {
    if (state.participants.length <= 1) return;
    state.participants = state.participants.filter(p => p.id !== id);
    renderParticipantsUI();
    runIDCalculation();
}

function handleParticipantTypeChange(id, newType) {
    const index = state.participants.findIndex(p => p.id === id);
    if (index !== -1) {
        state.participants[index].type = newType;
    }
    runIDCalculation();
}

// Render input blocks for every person
function renderParticipantsUI() {
    const container = document.getElementById('participants-list');
    if (!container) return;
    container.innerHTML = '';

    state.participants.forEach((p, index) => {
        const div = document.createElement('div');
        div.className = "flex items-center justify-between p-3 rounded-xl bg-white border border-gray-200 gap-3 shadow-sm";
        
        let selectOptions = '';
        profileGroups.forEach(group => {
            selectOptions += `<optgroup label="${group.groupLabel}">`;
            group.profiles.forEach(item => {
                const isSelected = p.type === item.key ? 'selected' : '';
                const optionLabel = item.supplement ? `${item.label} — +${item.supplement} € à domicile` : item.label;
                selectOptions += `<option value="${item.key}" ${isSelected}>${optionLabel}</option>`;
            });
            selectOptions += `</optgroup>`;
        });

        div.innerHTML = `
            <div class="flex items-center gap-2.5 grow">
                <span class="w-5.5 h-5.5 rounded-full bg-orange-50 text-brand font-extrabold text-[10px] flex items-center justify-center shrink-0 border border-brand/20">
                    ${index + 1}
                </span>
                <div class="grow">
                    <select onchange="handleParticipantTypeChange(${p.id}, this.value)" class="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 text-xs text-dark focus:outline-none focus:border-brand">
                        ${selectOptions}
                    </select>
                </div>
            </div>
            ${state.participants.length > 1 ? `
                <button type="button" onclick="removeParticipant(${p.id})" class="text-red-400 hover:text-red-500 p-1.5 transition shrink-0">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            ` : ''}
        `;
        container.appendChild(div);
    });
    if (window.lucide) window.lucide.createIcons();
}

// Core Mathematical Calculation Engine
function runIDCalculation() {
    let finalPrice = 0;

    const recapPeopleList = document.getElementById('recap-people-list');
    if (!recapPeopleList) return;
    recapPeopleList.innerHTML = '';

    if (state.locationType === 'studio') {
        setText('recap-location-type', "Au Studio (Neuilly-sur-Marne)");
        
        state.participants.forEach((p) => {
            const profile = profiles[p.type];
            finalPrice += profile.price;
            
            const pLine = document.createElement('div');
            pLine.className = "flex justify-between items-baseline text-gray-600";
            pLine.innerHTML = `<span>👤 ${profile.label} :</span> <strong class="text-dark">${profile.price} €</strong>`;
            recapPeopleList.appendChild(pLine);
        });

    } else {
        setText('recap-location-type', "À Domicile (Chez vous)");

        const zone = getZoneInfo(state.detectedPostal, state.detectedCity, state.detectedDistance);
        const extraCount = state.participants.length - 1;
        const extraCost = extraCount * config.priceExtraPers;
        const supplementTotal = state.participants.reduce((sum, p) => sum + getParticipantSupplement(p), 0);
        const travelRow = document.getElementById('recap-travel-row');
        const travelLabel = travelRow ? travelRow.querySelector('span') : null;

        function addRecapLine(label, value, strongClass) {
            const line = document.createElement('div');
            line.className = "flex justify-between items-baseline text-gray-600";
            line.innerHTML = `<span>${label}</span> <strong class="${strongClass || 'text-dark'}">${value}</strong>`;
            recapPeopleList.appendChild(line);
        }

        // Suppléments par personne concernée (nouveau-né +30 €, PMR +20 €).
        function addSupplementLines() {
            state.participants.forEach((p) => {
                const supp = getParticipantSupplement(p);
                if (supp > 0) {
                    const profile = profiles[p.type] || {};
                    addRecapLine(`Supplément ${profile.supplementLabel || profile.label || ''} :`, `+${supp} €`);
                }
            });
        }

        if (zone.kind === 'fallback') {
            const postal = String(state.detectedPostal || '').trim();
            const estimate = config.fallbackPostalEstimates[postal];
            const hasRoute = state.detectedDistance > 0 && state.detectedDuration > 0;

            if (hasRoute) {
                // Tarif hors grille calcule au kilometre (distance et temps "aller").
                const fb = getFallbackInfo(state.detectedDistance, state.detectedDuration);
                addRecapLine('Forfait de déplacement :', `${fb.forfait} €`);
                addRecapLine(`Distance aller (${fb.km.toFixed(1).replace('.', ',')} km × 0,80 €) :`, formatEuro(fb.kmCost));
                addRecapLine(`Temps de trajet (${fb.mn.toFixed(1).replace('.', ',')} min × 0,75 €) :`, formatEuro(fb.timeCost));
                addRecapLine(`Prise de vue ${config.horsGrille.priseDeVueMinutes} min :`, formatEuro(fb.priseDeVue));
                addRecapLine('Sous-total :', formatEuro(fb.raw));
                addRecapLine('Arrondi (multiple de 5 €) :', `${fb.total} €`);
                addSupplementLines();
                if (extraCount > 0) {
                    addRecapLine(`Personne(s) supplémentaire(s) (${extraCount}) :`, `+${extraCost} €`);
                }
                finalPrice = fb.total + extraCost + supplementTotal;
                setText('recap-travel-zone', `Hors grille — ${fb.km.toFixed(1).replace('.', ',')} km / ${fb.mn.toFixed(0)} min aller`);
                setText('recap-travel-price', 'Voir détail');
                if (travelLabel) travelLabel.textContent = 'Calcul hors grille :';
            } else if (estimate !== undefined) {
                // Estimation de la commune avant resolution de l'itineraire
                // (evite un "Sur devis" clignotant sur les pages 92/78).
                addRecapLine('Forfait hors grille (estimation) :', `${estimate} €`);
                addSupplementLines();
                if (extraCount > 0) {
                    addRecapLine(`Personne(s) supplémentaire(s) (${extraCount}) :`, `+${extraCost} €`);
                }
                finalPrice = estimate + extraCost + supplementTotal;
                setText('recap-travel-zone', 'Hors grille — calcul au kilomètre (aller simple)');
                setText('recap-travel-price', 'Estimation');
                if (travelLabel) travelLabel.textContent = 'Calcul hors grille :';
            } else {
                addRecapLine('Forfait domicile :', 'Sur devis');
                finalPrice = null;
                setText('recap-travel-zone', 'Adresse hors grille — itinéraire non calculé');
                setText('recap-travel-price', 'Sur devis');
                if (travelLabel) travelLabel.textContent = 'Sur devis :';
            }
        } else {
            // Grille par zones : forfait unique par adresse + 15 EUR par personne
            // supplementaire + supplements nouveau-ne / PMR par personne concernee.
            const zoneShort = zone.label.split(' — ')[0];
            addRecapLine(`Forfait domicile (${zoneShort}) :`, `${zone.price} €`);
            addSupplementLines();
            if (extraCount > 0) {
                addRecapLine(`Personne(s) supplémentaire(s) (${extraCount}) :`, `+${extraCost} €`);
            }
            finalPrice = zone.price + extraCost + supplementTotal;
            setText('recap-travel-zone', zone.label);
            setText('recap-travel-price', 'Inclus dans le forfait');
            if (travelLabel) travelLabel.textContent = 'Forfait zone :';
        }
    }

    const formattedTotal = finalPrice === null ? "Sur devis" : `${finalPrice} €`;
    setText('total-price', formattedTotal);
    setText('sticky-price', finalPrice === null ? "Sur devis" : `${finalPrice} € à domicile`);

    if (typeof window.trackSimulatorEstimate === 'function') {
        window.trackSimulatorEstimate(state.detectedCity, state.detectedPostal, finalPrice, state.detectedDistance, state.detectedDuration);
    }

    // Render buttons layout dynamically based on state
    renderCheckoutButtons();
}

// Render action buttons based on selected Studio vs Domicile location
function renderCheckoutButtons() {
    const container = document.getElementById('action-buttons-container');
    if (!container) return;
    container.innerHTML = '';

    if (state.locationType === 'studio') {
        // STUDIO TUNNELS: Official online booking
        container.innerHTML = `
            <a href="https://www.fotostudio.io/client/res/gregphotographe-fr" target="_blank" class="w-full bg-brand hover:bg-orange-600 active:scale-98 text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-xs shadow-md shadow-brand/10 min-h-[44px]">
                <i data-lucide="calendar" class="w-4 h-4 shrink-0"></i> Réserver en ligne au Studio
            </a>
            <button type="button" onclick="triggerWhatsAppBooking()" class="w-full bg-[#25D366] hover:bg-[#20ba59] active:scale-98 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 text-xs shadow-sm min-h-[44px]">
                <i data-lucide="message-square" class="w-4 h-4 shrink-0"></i> Poser une question sur WhatsApp
            </button>
        `;
    } else {
        // DOMICILE : la reservation se fait par telephone (Fotostudio ne propose
        // que les seances au studio en ligne). WhatsApp et le formulaire restent
        // des canaux de contact secondaires.
        container.innerHTML = `
            <a href="tel:+33781757754" class="w-full bg-brand hover:bg-orange-600 active:scale-98 text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-xs shadow-md shadow-brand/10 min-h-[44px]">
                <i data-lucide="phone" class="w-4 h-4 shrink-0"></i> Réserver à domicile : 07 81 75 77 54
            </a>
            <p class="text-[10px] text-gray-500 text-center leading-relaxed">Fotostudio ne propose que les séances au studio en ligne. Pour une séance à domicile, la réservation se fait par téléphone.</p>
            <button type="button" onclick="triggerWhatsAppBooking()" class="w-full bg-[#25D366] hover:bg-[#20ba59] active:scale-98 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 text-xs shadow-sm min-h-[44px]">
                <i data-lucide="message-square" class="w-4 h-4 shrink-0"></i> Poser une question sur WhatsApp
            </button>
            ${document.getElementById('booking-modal')
                ? `<button type="button" onclick="openBookingModal()" class="w-full bg-white border border-gray-200 text-dark hover:border-brand font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 text-xs shadow-sm min-h-[44px]">
                <i data-lucide="calendar" class="w-4 h-4 shrink-0"></i> Demander un créneau (formulaire)
            </button>`
                : `<a href="/#booking-funnel" class="w-full bg-white border border-gray-200 text-dark hover:border-brand font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 text-xs shadow-sm min-h-[44px]">
                <i data-lucide="calendar" class="w-4 h-4 shrink-0"></i> Demander un créneau
            </a>`}
        `;
    }
    if (window.lucide) window.lucide.createIcons();
}

// Summary builder text with exact breakdown details for both Studio & Home prices
function getSummaryText() {
    let text = `Simulation Photo d'Identité :\n`;
    if (!state) return text;

    if (state.locationType === 'studio') {
        text += `- Lieu : Au Studio (Neuilly-sur-Marne)\n`;
        text += `- Nombre de sujets : ${state.participants ? state.participants.length : 1}\n`;
        if (state.participants) {
            state.participants.forEach((p, idx) => {
                const profile = profiles[p.type];
                if (profile) {
                    text += `  • Sujet ${idx + 1} : ${profile.label} ➔ ${profile.price} €\n`;
                }
            });
        }
    } else {
        const zone = getZoneInfo(state.detectedPostal, state.detectedCity, state.detectedDistance);
        const extraCount = state.participants ? state.participants.length - 1 : 0;
        text += `- Lieu : À Domicile (Chez vous)\n`;

        if (zone.kind === 'fallback') {
            const postal = String(state.detectedPostal || '').trim();
            const estimate = config.fallbackPostalEstimates[postal];
            const hasRoute = state.detectedDistance > 0 && state.detectedDuration > 0;
            if (hasRoute) {
                const fb = getFallbackInfo(state.detectedDistance, state.detectedDuration);
                text += `- Tarif hors grille (calcul au kilomètre, aller simple)\n`;
                text += `  • Forfait de déplacement : ${fb.forfait} €\n`;
                text += `  • Distance aller : ${fb.km.toFixed(1)} km × 0,80 € = ${formatEuro(fb.kmCost)}\n`;
                text += `  • Temps de trajet : ${fb.mn.toFixed(1)} min × 0,75 € = ${formatEuro(fb.timeCost)}\n`;
                text += `  • Prise de vue ${config.horsGrille.priseDeVueMinutes} min : ${formatEuro(fb.priseDeVue)}\n`;
                text += `  • Sous-total : ${formatEuro(fb.raw)} — arrondi : ${fb.total} €\n`;
            } else if (estimate !== undefined) {
                text += `- Tarif hors grille (estimation au kilomètre) : ${estimate} €\n`;
            } else {
                text += `- Tarif hors grille : sur devis (itinéraire non calculé) — appeler le 07 81 75 77 54.\n`;
            }
        } else {
            text += `- Forfait zone : ${zone.price} € — ${zone.label}\n`;
        }

        if (state.participants) {
            state.participants.forEach((p) => {
                const supp = getParticipantSupplement(p);
                if (supp > 0) {
                    const profile = profiles[p.type] || {};
                    text += `- Supplément ${profile.supplementLabel || profile.label || ''} : +${supp} €\n`;
                }
            });
        }
        if (extraCount > 0) {
            text += `- Personne(s) supplémentaire(s) : +${extraCount * config.priceExtraPers} €\n`;
        }
        text += `- Nombre de personnes : ${state.participants ? state.participants.length : 1}\n`;
        if (state.participants) {
            state.participants.forEach((p, idx) => {
                const profile = profiles[p.type];
                if (profile) {
                    text += `  • Personne ${idx + 1} : ${profile.label}\n`;
                }
            });
        }
    }

    const totalEl = document.getElementById('total-price');
    const total = totalEl ? totalEl.innerText : "Dès 59 €";
    text += `\n=== TOTAL NET ESTIMÉ : ${total} ===`;
    return text;
}

// Données structurées de l'estimation, transmises au formulaire FocusDrive
function getEstimationData() {
    try {
        const totalEl = document.getElementById('total-price');
        const totalRaw = totalEl ? totalEl.innerText : '0';
        const total = parseInt(String(totalRaw).replace(/[^0-9]/g, ''), 10) || 0;

        const zone = getZoneInfo(state.detectedPostal, state.detectedCity, state.detectedDistance);
        const hasRoute = state.detectedDistance > 0 && state.detectedDuration > 0;
        const estimate = config.fallbackPostalEstimates[String(state.detectedPostal || '').trim()];
        const isFallback = zone.kind === 'fallback';
        const isQuote = isFallback && !hasRoute && estimate === undefined;
        const fb = isFallback && hasRoute ? getFallbackInfo(state.detectedDistance, state.detectedDuration) : null;

        const supplementsTotal = (state.participants || []).reduce((sum, p) => sum + getParticipantSupplement(p), 0);
        const participants = (state.participants || []).map((p) => {
            const profile = profiles[p.type] || {};
            return {
                label: profile.label || '',
                option: profile.supplement || 0,
                supplement: profile.supplement || 0
            };
        });

        return {
            version: 4,
            total: total,
            total_label: String(totalRaw).trim(),
            city: state.detectedCity || '',
            postal: state.detectedPostal || '',
            zone: zone.label,
            kind: zone.kind || 'zone',
            travel: 0,
            travel_label: isFallback ? 'Calcul au kilomètre' : 'Inclus dans le forfait',
            price_on_quote: isQuote,
            supplements_total: supplementsTotal,
            fallback: fb ? {
                forfait: fb.forfait,
                distance_km: fb.km,
                duration_min: fb.mn,
                km_cost: Number(fb.kmCost.toFixed(2)),
                time_cost: Number(fb.timeCost.toFixed(2)),
                prise_de_vue: fb.priseDeVue,
                subtotal: Number(fb.raw.toFixed(2)),
                rounded: fb.total
            } : null,
            persons: (state.participants || []).length,
            participants: participants
        };
    } catch (err) {
        console.error("Estimation structurée :", err);
        return null;
    }
}

// Open booking modal (FocusDrive integration)
function openBookingModal() {
    const modal = document.getElementById('booking-modal');
    if (!modal) return;

    const form = document.getElementById('booking-form');
    const successPanel = document.getElementById('booking-success');
    const errorBox = document.getElementById('booking-error');
    if (form) form.classList.remove('hidden');
    if (successPanel) successPanel.classList.add('hidden');
    if (errorBox) {
        errorBox.classList.add('hidden');
        errorBox.textContent = '';
    }

    try {
        // Récapitulatif de l'estimation affiché dans la modale
        const recapEl = document.getElementById('booking-recap-text');
        if (recapEl) {
            const totalEl = document.getElementById('total-price');
            const total = totalEl ? totalEl.innerText : '—';
            const first = state.participants[0] ? profiles[state.participants[0].type] : null;
            const extra = state.participants.length > 1 ? ` (+${state.participants.length - 1} pers.)` : '';
            recapEl.textContent = `${total} — ${state.detectedCity || '—'}${state.detectedPostal ? ` (${state.detectedPostal})` : ''} — ${first ? first.label : ''}${extra}`;
        }

        // Détail complet de la simulation transmis avec la demande
        const estimationInput = document.getElementById('booking-estimation');
        if (estimationInput && typeof getSummaryText === 'function') {
            estimationInput.value = getSummaryText();
        }

        // Version structurée (affichage propre côté FocusDrive)
        const estimationDataInput = document.getElementById('booking-estimation-data');
        if (estimationDataInput) {
            const estimationData = typeof getEstimationData === 'function' ? getEstimationData() : null;
            estimationDataInput.value = estimationData ? JSON.stringify(estimationData) : '';
        }

        // Pré-remplissage à partir du simulateur
        const typeSelect = document.getElementById('booking-type-demande');
        if (typeSelect) {
            const firstType = state.participants[0] ? state.participants[0].type : 'classic';
            const isBaby = ['newborn', 'baby', 'toddler'].indexOf(firstType) !== -1;
            typeSelect.value = isBaby ? 'domicile_bebe' : 'domicile_adulte';
        }
        const nbInput = document.getElementById('booking-nb-personnes');
        if (nbInput) nbInput.value = state.participants.length;
        const zipInput = document.getElementById('booking-code-postal');
        if (zipInput && state.detectedPostal) zipInput.value = state.detectedPostal;
        const cityInput = document.getElementById('booking-ville');
        if (cityInput && state.detectedCity) cityInput.value = state.detectedCity;
        const dateInput = document.getElementById('booking-date');
        if (dateInput) dateInput.min = new Date().toISOString().slice(0, 10);
    } catch (err) {
        console.error("Pré-remplissage du formulaire de réservation :", err);
    }

    modal.classList.remove('hidden');
    modal.style.display = 'flex';
}
window.openBookingModal = openBookingModal;

let bookingSubmitting = false;

function escapeBookingText(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

async function submitBookingForm(event) {
    if (event) event.preventDefault();
    const form = document.getElementById('booking-form');
    if (!form || bookingSubmitting) return false;

    const apiUrl = form.getAttribute('data-api-url');
    if (!apiUrl) return false;
    if (!form.checkValidity()) {
        form.reportValidity();
        return false;
    }

    bookingSubmitting = true;
    const submitBtn = document.getElementById('booking-submit');
    const errorBox = document.getElementById('booking-error');
    const successPanel = document.getElementById('booking-success');
    const originalBtn = submitBtn ? submitBtn.innerHTML : '';

    if (errorBox) {
        errorBox.classList.add('hidden');
        errorBox.textContent = '';
    }
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-60', 'cursor-not-allowed');
        submitBtn.innerHTML = 'Envoi en cours…';
    }

    // Rafraîchir l'estimation au moment de l'envoi (si le calcul a évolué)
    const estimationDataInput = document.getElementById('booking-estimation-data');
    if (estimationDataInput && typeof getEstimationData === 'function') {
        const estimationData = getEstimationData();
        estimationDataInput.value = estimationData ? JSON.stringify(estimationData) : '';
    }
    const estimationInput = document.getElementById('booking-estimation');
    if (estimationInput && typeof getSummaryText === 'function') {
        estimationInput.value = getSummaryText();
    }

    try {
        const response = await fetch(apiUrl, { method: 'POST', body: new FormData(form) });
        let data = null;
        try { data = await response.json(); } catch (e) { /* réponse non JSON */ }

        if (!response.ok || !data || data.ok !== true) {
            const message = data && data.error ? data.error : `Envoi impossible (erreur ${response.status}).`;
            throw new Error(message);
        }

        form.reset();
        form.classList.add('hidden');
        if (successPanel) successPanel.classList.remove('hidden');
        if (typeof window.trackGAEvent === 'function') {
            window.trackGAEvent('demande_rdv_envoyee', {
                method: 'focusdrive',
                city: state.detectedCity || '',
                postal: state.detectedPostal || ''
            });
        }
    } catch (err) {
        if (errorBox) {
            errorBox.innerHTML = '<strong>Votre demande n\'a pas pu être envoyée.</strong> '
                + escapeBookingText(err && err.message ? err.message : '')
                + ' <a href="tel:+33781757754" class="underline font-semibold">Appelez le 07 81 75 77 54</a> pour réserver votre créneau à domicile.';
            errorBox.classList.remove('hidden');
        }
    } finally {
        bookingSubmitting = false;
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.classList.remove('opacity-60', 'cursor-not-allowed');
            submitBtn.innerHTML = originalBtn;
        }
    }
    return false;
}
window.submitBookingForm = submitBookingForm;

function closeBookingModal() {
    const modal = document.getElementById('booking-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
    }
}
window.closeBookingModal = closeBookingModal;

// Keyboard accessibility: Escape key closes modal
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' || e.keyCode === 27) {
        closeBookingModal();
    }
});


// Booking on WhatsApp
function triggerWhatsAppBooking() {
    if (typeof window.trackGAEvent === 'function') {
        window.trackGAEvent('click_whatsapp', {
            button_location: 'simulator',
            link_url: 'https://wa.me/33781757754',
            page_path: window.location.pathname
        });
    }
    const bodyText = encodeURIComponent(
        `Bonjour Greg, je souhaite réserver une séance d'identité ${state.locationType === 'studio' ? 'au studio' : 'à domicile'}.\n\n` +
        getSummaryText() +
        `\n\nMerci de me recontacter pour bloquer la date de passage.`
    );
    window.location.href = `https://wa.me/33781757754?text=${bodyText}`;
}

function initSimulatorApp() {
    const nav = document.getElementById('main-nav') || document.querySelector('nav');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    // Navbar dynamique avec gestion du contraste
    if (nav && !nav.dataset.bound) {
        nav.dataset.bound = "true";
        const navLinksContainer = nav.querySelector('.nav-links-container');
        const logoText = nav.querySelector('.logo-text');
        const logoImg = nav.querySelector('.logo-img');

        const updateNavScroll = () => {
            if (window.scrollY > 20) {
                nav.classList.add('bg-white/95', 'backdrop-blur-md', 'shadow-lg', 'py-2');
                nav.classList.remove('bg-transparent', 'py-6', 'shadow-none');
                
                if (navLinksContainer) {
                    navLinksContainer.classList.add('text-gray-800');
                    navLinksContainer.classList.remove('text-white/90');
                }
                if (logoText) {
                    logoText.classList.add('text-dark');
                    logoText.classList.remove('text-white');
                }
                if (logoImg) {
                    logoImg.classList.remove('brightness-0', 'invert');
                }
                if (mobileMenuBtn) {
                    mobileMenuBtn.classList.add('text-gray-800');
                    mobileMenuBtn.classList.remove('text-white');
                }
            } else {
                nav.classList.remove('bg-white/95', 'backdrop-blur-md', 'shadow-lg', 'py-2');
                nav.classList.add('bg-transparent', 'py-6', 'shadow-none');
                
                if (navLinksContainer) {
                    navLinksContainer.classList.remove('text-gray-800');
                    navLinksContainer.classList.add('text-white/90');
                }
                if (logoText) {
                    logoText.classList.remove('text-dark');
                    logoText.classList.add('text-white');
                }
                if (logoImg) {
                    logoImg.classList.add('brightness-0', 'invert');
                }
                if (mobileMenuBtn) {
                    mobileMenuBtn.classList.remove('text-gray-800');
                    mobileMenuBtn.classList.add('text-white');
                }
            }
        };

        window.addEventListener('scroll', updateNavScroll);
        updateNavScroll();
    }

    // Menu Mobile handled via onclick="toggleMobileMenu(event)"
    if (mobileMenuBtn && !mobileMenuBtn.getAttribute("onclick")) {
        mobileMenuBtn.setAttribute("onclick", "toggleMobileMenu(event)");
    }

    // Bouton retour en haut (Back to Top)
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn && !backToTopBtn.dataset.bound) {
        backToTopBtn.dataset.bound = "true";
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.remove('opacity-0', 'invisible', 'pointer-events-none');
                backToTopBtn.classList.add('opacity-100', 'visible', 'pointer-events-auto');
            } else {
                backToTopBtn.classList.add('opacity-0', 'invisible', 'pointer-events-none');
                backToTopBtn.classList.remove('opacity-100', 'visible', 'pointer-events-auto');
            }
        });
        
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Intersection Observer pour les animations au défilement
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in-up');
                entry.target.style.opacity = 1;
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));

    // Init Simulator reading dynamic config attributes from container
    const funnel = document.getElementById('booking-funnel');
    if (funnel) {
        const defaultLoc = funnel.getAttribute('data-default-location') || 'home';
        const defaultCity = funnel.getAttribute('data-default-city');
        const defaultPostal = funnel.getAttribute('data-default-postal');
        const defaultLat = funnel.getAttribute('data-default-lat');
        const defaultLon = funnel.getAttribute('data-default-lon');
        const defaultProfile = funnel.getAttribute('data-default-profile');

        // Profil par défaut : les pages villes forcent 'classic' pour que le prix
        // affiché corresponde exactement à leur forfait (postalPrices = classic).
        // Les autres pages conservent le défaut global (bébé 3 mois-3 ans).
        if (defaultProfile && profiles[defaultProfile]) {
            state.participants[0].type = defaultProfile;
        }

        // Adresse de référence : évite un premier calcul (et un prix) erroné
        // avant que l'itinéraire par défaut de la page ne soit résolu.
        if (defaultCity) state.detectedCity = defaultCity;
        if (defaultPostal) state.detectedPostal = defaultPostal;

        if (defaultLoc === 'home' && defaultCity && defaultPostal && defaultLat && defaultLon) {
            // First render simple HTML UI
            selectLocationType('home');
            renderParticipantsUI();
            
            // Trigger routing and calculations
            selectAddress(parseFloat(defaultLat), parseFloat(defaultLon), defaultCity, defaultPostal, `${defaultCity} (${defaultPostal})`);
        } else {
            selectLocationType(defaultLoc);
            renderParticipantsUI();
        }
    } else {
        selectLocationType('home');
        renderParticipantsUI();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSimulatorApp);
} else {
    initSimulatorApp();
}
