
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

// Original financial config structure
const config = {
    // ---- MODELE TARIFAIRE (arbitrage proprietaire du 6 octobre 2026) -------------
    // Prix = 59 EUR = tarif minimum de déplacement à domicile
    // (inclut le déplacement minimum ; pas de facturation horaire)
    //      + supplement de profil (technicite : bebe, nourrisson, e-photo)
    //      + deplacement = km A/R x 0,40 EUR + minutes A/R x 35 EUR/h + stationnement
    // Toute modification doit etre repercutee dans data/communes.json (pages villes).
    // -----------------------------------------------------------------------------
    "priceStudio": 59,           // forfait minimum à domicile (ex-"prix de base")
    "travelPerKm": 0.40,         // cout vehicule au km (carburant, usure, assurance, decote)
    "travelPerHour": 35,         // valorisation du temps de trajet (59 % du tarif de pose)
    "parkingParis": 20,          // stationnement intra-muros (cout reel)
    // Stationnement reel par code postal (Paris + 92 ouest). Source : data/communes.json.
    "parkingByPostal": {
        "75000": 20, "92000": 20, "92100": 20, "92110": 20, "92200": 20,
        "92300": 20, "92400": 20, "92500": 20, "92600": 20, "92800": 20,
    },
    "freeTravelPostal": "93330", // seule commune sans frais de deplacement : le siege
    "roundUpTo": 10,             // arrondi commercial du deplacement (paliers de 10 EUR)
    "priceExtraPers": 20,
    "postalPrices": {
        "75000": 129,
        "77500": 79,
        "77600": 99,
        "78000": 149,
        "78100": 149,
        "92000": 149,
        "92100": 139,
        "92110": 129,
        "92200": 139,
        "92300": 129,
        "92400": 139,
        "92500": 149,
        "92600": 129,
        "92800": 139,
        "93100": 89,
        "93110": 79,
        "93160": 69,
        "93200": 109,
        "93220": 69,
        "93250": 69,
        "93270": 89,
        "93330": 59,
        "93600": 99,
        "94000": 99,
        "94100": 89,
        "94120": 79,
        "94130": 79,
        "94300": 89,
        "94500": 79,
    }
};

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
        // Défaut global : bébé 3 mois-3 ans, pour que l'estimation initiale (69 €)
        // corresponde au prix d'appel « dès 69 € » des pages d'accueil. Les pages
        // villes surchargent ce choix avec data-default-profile="classic".
        { id: 1, type: 'toddler' }
    ]
};

let participantCounter = 1;
let searchTimeout = null;

// Groupes de profils et tarifs classés par âges et par types
const profileGroups = [
    {
        groupLabel: "👶 Bébés & Nourrissons",
        profiles: [
            { key: 'newborn', label: "Nourrisson (3 jours à 1 mois)", price: 30, optionCost: 30, desc: "Prise de vue au rythme du nouveau-né" },
            { key: 'baby', label: "Bébé (1 à 3 mois)", price: 25, optionCost: 20, desc: "Prise de vue adaptée au rythme de bébé" },
            { key: 'toddler', label: "Bébé (3 mois à 3 ans)", price: 20, optionCost: 10, desc: "Prise de vue adaptée à la motricité de l'enfant" }
        ]
    },
    {
        groupLabel: "👤 Enfants & Adultes (+3 ans)",
        profiles: [
            { key: 'classic', label: "Adulte / Enfant +3 ans (Classique)", price: 10, optionCost: 0, desc: "Planche de 6 photos" },
            { key: 'ants', label: "Adulte / Enfant +3 ans (ANTS e-photo)", price: 15, optionCost: 10, desc: "Planche + Code e-photo" }
        ]
    },
    {
        groupLabel: "🌍 International & Spécifique",
        profiles: [
            { key: 'visa', label: "Visas Internationaux (USA, Inde, etc.)", price: 15, optionCost: 10, desc: "Format 5x5 cm / Spécifique" }
        ]
    }
];

// Mapping d'accès direct par identifiant — dérivé de profileGroups pour que le
// menu déroulant et le moteur de calcul ne puissent jamais diverger.
const profiles = {};
profileGroups.forEach(group => {
    group.profiles.forEach(p => {
        profiles[p.key] = { label: p.label, price: p.price, optionCost: p.optionCost, desc: p.desc };
    });
});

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
            state.detectedPostal = postcode || "75000";
            state.detectedCity = city || "Paris";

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
            state.detectedPostal = postcode || "75000";
            state.detectedCity = city || "Paris";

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
        state.detectedPostal = postcode || "75000";
        state.detectedCity = city || "Paris";
        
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
                selectOptions += `<option value="${item.key}" ${isSelected}>${item.label}</option>`;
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
    let travelCost = 0;
    let travelZoneName = "";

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

        const firstParticipant = state.participants[0];
        const firstProfile = profiles[firstParticipant.type];
        
        // Base cost at domicile is 59€
        finalPrice += config.priceStudio; 

        const firstLine = document.createElement('div');
        firstLine.className = "flex justify-between items-baseline text-gray-600";
        if (firstProfile.optionCost > 0) {
            firstLine.innerHTML = `<span>👤 Prise de vue principale (${firstProfile.label}) :</span> <strong class="text-dark">59 € <span class="text-brand">+${firstProfile.optionCost} €</span></strong>`;
            finalPrice += firstProfile.optionCost;
        } else {
            firstLine.innerHTML = `<span>👤 Prise de vue principale (${firstProfile.label}) :</span> <strong class="text-dark">59 €</strong>`;
        }
        recapPeopleList.appendChild(firstLine);

        // For extra people beyond the first one
        if (state.participants.length > 1) {
            for (let i = 1; i < state.participants.length; i++) {
                const nextPart = state.participants[i];
                const nextProfile = profiles[nextPart.type];
                
                let personCost = config.priceExtraPers + nextProfile.optionCost; // 15€ + specific profile cost
                finalPrice += personCost;

                const line = document.createElement('div');
                line.className = "flex justify-between items-baseline text-gray-600";
                line.innerHTML = `<span>👤 Personne sup. (${nextProfile.label}) :</span> <strong class="text-dark">${personCost} €</strong>`;
                recapPeopleList.appendChild(line);
            }
        }

        // Domicile travel calculations based on GPS detected coordinates
        const normalizedCity = state.detectedCity.toLowerCase();
        const normalizedPostal = state.detectedPostal;

        const forfaitPostal = config.postalPrices[normalizedPostal];
        const isNeuilly = normalizedCity.includes("neuilly-sur-marne") || normalizedPostal === "93330";

        if (forfaitPostal !== undefined) {
            // Forfait direct : le prix affiché sur la page ville et le prix calculé
            // ici proviennent de la même donnée (data/communes.json). Aucun écart possible.
            travelCost = forfaitPostal - config.priceStudio;
            travelZoneName = `${state.detectedCity} (${normalizedPostal}) — forfait déplacement inclus`;
        } else if (isNeuilly || state.detectedDistance === 0) {
            // Siège (déplacement inclus) ou itinéraire non calculé : aucun supplément appliqué
            travelCost = 0;
            travelZoneName = isNeuilly
                ? "Neuilly-sur-Marne (93330) — déplacement inclus"
                : "Déplacement inclus (itinéraire non calculé)";
        } else {
            // Meme modele que les forfaits : km A/R + temps de trajet A/R + stationnement
            const isParisZone = normalizedPostal.startsWith("75") || normalizedCity.includes("paris");
            const parking = config.parkingByPostal[normalizedPostal] !== undefined
                ? config.parkingByPostal[normalizedPostal]
                : (isParisZone ? config.parkingParis : 0);
            const travelRaw = (state.detectedDistance * 2 * config.travelPerKm)
                            + ((state.detectedDuration * 2 / 60) * config.travelPerHour)
                            + parking;
            travelCost = Math.ceil(travelRaw / config.roundUpTo) * config.roundUpTo;
            travelZoneName = `${state.detectedCity} (${state.detectedDistance.toFixed(1)} km et ${state.detectedDuration} min par trajet)`;
        }

        finalPrice += travelCost;

        setText('recap-travel-zone', travelZoneName);
        setText('recap-travel-price', travelCost === 0 ? "Offert" : `+${travelCost} €`);
    }

    const formattedTotal = `${finalPrice} €`;
    setText('total-price', formattedTotal);
    setText('sticky-price', formattedTotal);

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
        // DOMICILE TUNNELS: WhatsApp & Dynamic lead Form popup
        container.innerHTML = `
            <button type="button" onclick="triggerWhatsAppBooking()" class="w-full bg-[#25D366] hover:bg-[#20ba59] active:scale-98 text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-xs shadow-md shadow-emerald-600/10 min-h-[44px]">
                <i data-lucide="message-square" class="w-4 h-4 shrink-0"></i> Réserver par WhatsApp (Rapide)
            </button>
            ${document.getElementById('booking-modal')
                ? `<button type="button" onclick="openBookingModal()" class="w-full bg-brand hover:bg-orange-600 active:scale-98 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 text-xs shadow-sm min-h-[44px]">
                <i data-lucide="calendar" class="w-4 h-4 shrink-0"></i> Faire une demande de créneau
            </button>`
                : `<a href="/#booking-funnel" class="w-full bg-brand hover:bg-orange-600 active:scale-98 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 text-xs shadow-sm min-h-[44px]">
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
        let zoneEl = document.getElementById('recap-travel-zone');
        let zonePriceEl = document.getElementById('recap-travel-price');
        let zone = zoneEl ? zoneEl.innerText : (state.calculatedTravelZone || "Neuilly-sur-Marne");
        let zonePrice = zonePriceEl ? zonePriceEl.innerText : "Inclus";
        text += `- Lieu : À Domicile (Chez vous)\n`;
        text += `- Déplacement : ${zone} (${zonePrice})\n`;
        if (state.detectedDistance > 0) {
            text += `- Itinéraire GPS : ${state.detectedDistance.toFixed(1)} km (~${state.detectedDuration} min)\n`;
        }
        text += `- Nombre de sujets : ${state.participants ? state.participants.length : 1}\n`;
        
        // First participant
        if (state.participants && state.participants.length > 0) {
            const firstProfile = profiles[state.participants[0].type];
            if (firstProfile) {
                text += `  • Sujet 1 (Principal) : ${firstProfile.label} ➔ 59 €${firstProfile.optionCost > 0 ? ` (+ option ${firstProfile.optionCost} €)` : ''}\n`;
            }
            
            // Extra participants
            if (state.participants.length > 1) {
                for (let i = 1; i < state.participants.length; i++) {
                    const nextProfile = profiles[state.participants[i].type];
                    if (nextProfile) {
                        let personCost = (config.priceExtraPers || 15) + (nextProfile.optionCost || 0);
                        text += `  • Sujet ${i + 1} (Supplémentaire) : ${nextProfile.label} ➔ ${personCost} €\n`;
                    }
                }
            }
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
        const total = totalEl ? parseInt(String(totalEl.innerText).replace(/[^0-9]/g, ''), 10) || 0 : 0;
        if (!total) return null;

        const travelEl = document.getElementById('recap-travel-price');
        const travelLabel = travelEl ? travelEl.innerText.trim() : '';
        let travel = 0;
        if (travelLabel.indexOf('+') !== -1) {
            const match = travelLabel.match(/(\d+)/);
            if (match) travel = parseInt(match[1], 10) || 0;
        }

        const zoneEl = document.getElementById('recap-travel-zone');
        const participants = (state.participants || []).map((p) => {
            const profile = profiles[p.type] || {};
            return {
                label: profile.label || '',
                option: profile.optionCost || 0
            };
        });

        return {
            version: 1,
            total: total,
            city: state.detectedCity || '',
            postal: state.detectedPostal || '',
            zone: zoneEl ? zoneEl.innerText.trim() : '',
            travel: travel,
            travel_label: travelLabel,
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
                + ' <a href="https://studio.elit3.fr/focusdrive/demande-rdv.php?p=5" target="_blank" rel="noopener noreferrer" class="underline font-semibold">Réessayer sur le formulaire complet</a> ou appelez le <a href="tel:+33781757754" class="underline font-semibold">07 81 75 77 54</a>.';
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
