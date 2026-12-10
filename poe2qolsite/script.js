let playerLevel = 20;
let currentDetailItem = null;

const cardHistory = [];

/* ==========================================================================
   NEW GUY CARD DATA
   ========================================================================== */

const newGuyCards = {
    armourEvasion: {
        question: "Does this piece have Armour AND Evasion on it?",
        image: "./images/armour-evasion-example.png",
        yes: "colour",
        no: "garbage"
    },

    colour: {
        question: "What colour is this item?",
        image: "./images/colour-example.png",
        buttons: [
            {
                text: "White",
                class: "white-btn",
                next: "whiteItem"
            },
            {
                text: "Blue",
                class: "blue-btn",
                next: "blueItem"
            },
            {
                text: "Yellow",
                class: "yellow-btn",
                next: "yellowItem"
            }
        ]
    },

    whiteItem: {
        question: "Is the item level 50+?",
        yes: "valuable",
        no: "garbage"
    },

    blueItem: {
        question: "Is the item level 50+?",
        yes: "valuable",
        no: "garbage"
    },

    yellowItem: {
        question: "Is the item level 50+?",
        yes: "valuable",
        no: "garbage"
    }
};

/* ==========================================================================
   PLAYER LEVEL
   ========================================================================== */

const playerLevelInput = document.getElementById("playerLevel");

if (playerLevelInput) {
    playerLevelInput.addEventListener("change", (e) => {
        playerLevel = parseInt(e.target.value) || 20;

        if (currentDetailItem) {
            showDetail(currentDetailItem);
        }
    });
}

/* ==========================================================================
   CARD RENDERING
   ========================================================================== */

function renderCard(cardId) {

    const card = newGuyCards[cardId];

    if (!card) {
        console.error(`Card "${cardId}" not found.`);
        return;
    }

    const container = document.getElementById("decisionCardContainer");

    let html = `
        <div class="decision-card" id="${cardId}">
            <h2 class="decision-question">
                ${card.question}
            </h2>
    `;

    if (card.image) {
        html += `
            <img
                src="${card.image}"
                alt=""
                class="decision-image">
        `;
    }

    html += `<div class="decision-buttons">`;

    if (card.buttons) {

        card.buttons.forEach(button => {

            html += `
                <button
                    class="decision-btn ${button.class}"
                    onclick="navigateTo('${button.next}')">

                    ${button.text}

                </button>
            `;
        });

    } else {

        html += `
            <button
                class="decision-btn yes-btn"
                onclick="navigateTo('${card.yes}')">

                YES

            </button>

            <button
                class="decision-btn no-btn"
                onclick="navigateTo('${card.no}')">

                NO

            </button>
        `;
    }

    html += `
            </div>

            <button
                class="back-card-btn"
                onclick="goBack()">

                ← Back

            </button>

        </div>
    `;

    container.innerHTML = html;
}

/* ==========================================================================
   NAVIGATION
   ========================================================================== */

function navigateTo(cardId) {

    const currentCard =
        document.querySelector("#decisionCardContainer .decision-card");

    if (currentCard) {
        cardHistory.push(currentCard.id);
    }

    if (cardId === "garbage") {

        document.getElementById("decisionCardContainer").innerHTML = "";

        document.getElementById("garbageCard").style.display = "block";

        return;
    }

    document.getElementById("garbageCard").style.display = "none";

    renderCard(cardId);
}

function goBack() {

    const previousCard = cardHistory.pop();

    if (!previousCard) {
        backToCategoryCard();
        return;
    }

  if (newGuyCards[previousCard]) {
    renderCard(previousCard);
  } else {
    backToCategoryCard();
  }
}

function goBackFromGarbage() {

    document.getElementById("garbageCard").style.display = "none";

    goBack();
}

/* ==========================================================================
   CATEGORY SELECTION
   ========================================================================== */

function startTree(category) {

    hideAllNewGuyCards();

    cardHistory.length = 0;

    switch (category) {

        case "armour":
            renderCard("armourEvasion");
            break;

        case "weapons":
            // renderCard("weaponStart");
            break;

        case "jewelry":
            // renderCard("jewelryStart");
            break;

        case "jewels":
            // renderCard("jewelStart");
            break;

        case "misc":
            // renderCard("miscStart");
            break;
    }
}

function backToCategoryCard() {

    hideAllNewGuyCards();

    document.getElementById("newGuyCategoryCard").style.display = "block";
}

function hideAllNewGuyCards() {

    document.querySelectorAll("#newGuyMode .decision-card")
        .forEach(card => {
            card.style.display = "none";
        });

    document.getElementById("decisionCardContainer").innerHTML = "";
}

/* ==========================================================================
   RESET
   ========================================================================== */

function resetNewGuyGuide() {

    cardHistory.length = 0;

    document.getElementById("garbageCard").style.display = "none";

    backToCategoryCard();
}

/* ==========================================================================
   MODE SWITCHING
   ========================================================================== */

function showMode(mode, button) {

    document.querySelectorAll(".mode-content")
        .forEach(section => section.classList.remove("active"));

    document.querySelectorAll(".mode-btn")
        .forEach(btn => btn.classList.remove("active"));

    button.classList.add("active");

    if (mode === "notNewGuy") {

        document
            .getElementById("notNewGuyMode")
            .classList.add("active");

    } else {

        document
            .getElementById("newGuyMode")
            .classList.add("active");
    }
}

const getWeaponStats = (weaponType, level) => {
    // Real PoE2 weapon base stats by level (from poe2db.tw)
    const baseWeapons = {
        'makeshift': { levels: [1, 4, 10, 16, 20, 26, 33, 38, 45, 50, 52, 56, 59, 62, 65, 67, 72, 77, 78, 79, 86], damages: [[7, 12], [8, 15], [11, 26], [12, 36], [9, 37], [12, 50], [14, 56], [18, 72], [20, 80], [21, 84], [19, 76], [25, 99], [23, 90], [27, 109], [28, 113], [30, 119], [31, 124], [32, 127], [28, 112], [29, 115], [33, 132]], aps: 1.6, crit: 5 },
        'crossbow': { levels: [1, 8, 14, 20, 28, 35, 42, 50, 58, 66, 75, 85], damages: [[5, 10], [8, 16], [10, 20], [12, 25], [16, 32], [20, 40], [24, 48], [28, 56], [32, 64], [36, 72], [40, 80], [45, 90]], aps: 1.5, crit: 6 },
        'bombardier': { levels: [33, 55], damages: [[14, 56], [21, 85]], aps: 1.65, crit: 5, extra: '+1 Grenade' }
    };
    
    const findStatByLevel = (base, level) => {
        let idx = 0;
        for (let i = base.levels.length - 1; i >= 0; i--) {
            if (base.levels[i] <= level) {
                idx = i;
                break;
            }
        }
        return base.damages[idx];
    };
    
    const base = baseWeapons[weaponType] || baseWeapons.makeshift;
    const [dmgMin, dmgMax] = findStatByLevel(base, level);
    return {
        damage: `${dmgMin}-${dmgMax}`,
        attackSpeed: base.aps.toFixed(2),
        critChance: `${base.crit}%`,
        ...(base.extra && { extra: base.extra })
    };
};

const getQuiverStats = (quiverType, level) => {
    const baseQuivers = {
        'phys': {
            physDmg: (level) => Math.floor(8 + level * 0.5),
            accuracy: (level) => ({
                min: Math.floor(11 + level * 2),
                max: Math.floor(32 + level * 3.5)
            })
        },
        'ele': {
            fireDmg: (level) => Math.floor(6 + level * 0.4),
            coldDmg: (level) => Math.floor(6 + level * 0.4),
            lightDmg: (level) => Math.floor(6 + level * 0.4)
        },
        'crit': {
            critChance: (level) => Math.floor(15 + level * 0.5),
            critMult: (level) => Math.floor(25 + level * 0.8)
        }
    };
    
    const quiver = baseQuivers[quiverType];
    if (quiverType === 'phys') {
        const accRange = quiver.accuracy(level);
        return {
            physDmg: `+${quiver.physDmg(level)}`,
            accuracy: `+(${accRange.min}—${accRange.max}) to Accuracy Rating`
        };
    } else if (quiverType === 'ele') {
        return {
            fireDmg: `+${quiver.fireDmg(level)} Fire`,
            coldDmg: `+${quiver.coldDmg(level)} Cold`,
            lightDmg: `+${quiver.lightDmg(level)} Lightning`
        };
    } else if (quiverType === 'crit') {
        return {
            critChance: `+${quiver.critChance(level)}%`,
            critMult: `+${quiver.critMult(level)}%`
        };
    }
};

const getArmorStats = (armorType, level) => {
    const baseArmor = {
        'helmet': { 
            life: (level) => Math.floor(10 + level * 0.8),
            armor: (level) => Math.floor(5 + level * 0.6),
            evasion: (level) => Math.floor(5 + level * 0.5)
        },
        'gloves': {
            life: (level) => Math.floor(8 + level * 0.5),
            armor: (level) => Math.floor(4 + level * 0.5),
            evasion: (level) => Math.floor(4 + level * 0.4)
        },
        'chest': {
            life: (level) => Math.floor(15 + level * 1.2),
            armor: (level) => Math.floor(10 + level * 1),
            evasion: (level) => Math.floor(10 + level * 0.8),
            sockets: 3
        },
        'boots': {
            moveSpeed: (level) => Math.floor(10 + Math.min(5, level / 10)),
            armor: (level) => Math.floor(3 + level * 0.4),
            evasion: (level) => Math.floor(3 + level * 0.3)
        }
    };
    
    const armor = baseArmor[armorType];
    if (armorType === 'boots') {
        return {
            moveSpeed: `+${armor.moveSpeed(level)}%`,
            armor: `${armor.armor(level)}-${Math.floor(armor.armor(level) * 1.3)}`,
            evasion: `${armor.evasion(level)}-${Math.floor(armor.evasion(level) * 1.4)}`
        };
    } else if (armorType === 'chest') {
        return {
            life: `+${armor.life(level)}-${Math.floor(armor.life(level) * 1.2)}`,
            armor: `${armor.armor(level)}-${Math.floor(armor.armor(level) * 1.3)}`,
            evasion: `${armor.evasion(level)}-${Math.floor(armor.evasion(level) * 1.3)}`,
            sockets: 3
        };
    } else {
        return {
            life: `+${armor.life(level)}-${Math.floor(armor.life(level) * 1.1)}`,
            armor: `${armor.armor(level)}-${Math.floor(armor.armor(level) * 1.3)}`,
            evasion: `${armor.evasion(level)}-${Math.floor(armor.evasion(level) * 1.4)}`
        };
    }
};

const armourEvasionPercentTiers = {
  2:  { min: 15, max: 26 },
  16: { min: 27, max: 42 },
  33: { min: 43, max: 55 },
  46: { min: 56, max: 67 },
  54: { min: 68, max: 79 },
  60: { min: 80, max: 91 },
  65: { min: 92, max: 100 },
  75: { min: 101, max: 110 }
  };

const armourEvasionFlatTiers = {
  1:  { armor: { min: 9, max: 16 }, evasion: { min: 6, max: 10 } },
  16: { armor: { min: 17, max: 46 }, evasion: { min: 11, max: 41 } },
  33: { armor: { min: 47, max: 71 }, evasion: { min: 42, max: 64 } },
  46: { armor: { min: 72, max: 85 }, evasion: { min: 65, max: 78 } },
  54: { armor: { min: 86, max: 102 }, evasion: { min: 79, max: 94 } },
  60: { armor: { min: 103, max: 127 }, evasion: { min: 95, max: 119 } },
  65: { armor: { min: 128, max: 149 }, evasion: { min: 120, max: 141 } },
  75: { armor: { min: 150, max: 170 }, evasion: { min: 142, max: 161 } }
};

const getArmorRecommendedStats = (armorType, level) => {
    const resistanceTiers = {
        1: { min: 6, max: 10 },
        12: { min: 11, max: 15 },
        24: { min: 16, max: 20 },
        36: { min: 21, max: 25 },
        48: { min: 26, max: 30 },
        60: { min: 31, max: 35 },
        71: { min: 36, max: 40 },
        82: { min: 41, max: 45 }
    };

    const chaosResTiers = {
        16: { min: 4, max: 7 },
        30: { min: 8, max: 11 },
        44: { min: 12, max: 15 },
        56: { min: 16, max: 19 },
        68: { min: 20, max: 23 },
        81: { min: 24, max: 27 }
    };

    const movementSpeedTiers = {
        1: '10%',
        16: '15%',
        33: '20%',
        46: '25%',
        65: '30%',
        82: '35%'
    };

    const lifeTiers = {
        'helmets': [
            { level: 1, min: 10, max: 19 },
            { level: 6, min: 20, max: 29 },
            { level: 16, min: 30, max: 39 },
            { level: 24, min: 40, max: 59 },
            { level: 33, min: 60, max: 69 },
            { level: 38, min: 70, max: 84 },
            { level: 46, min: 85, max: 99 },
            { level: 54, min: 100, max: 119 },
            { level: 60, min: 120, max: 149 },
            { level: 65, min: 150, max: 174 }
        ],
        'gloves': [
            { level: 1, min: 10, max: 19 },
            { level: 6, min: 20, max: 29 },
            { level: 16, min: 30, max: 39 },
            { level: 24, min: 40, max: 59 },
            { level: 33, min: 60, max: 69 },
            { level: 38, min: 70, max: 84 },
            { level: 46, min: 85, max: 99 },
            { level: 54, min: 100, max: 119 },
            { level: 60, min: 120, max: 149 },
            { level: 65, min: 150, max: 174 }
        ],
        'chests': [
            { level: 1, min: 10, max: 19 },
            { level: 6, min: 20, max: 29 },
            { level: 16, min: 30, max: 39 },
            { level: 24, min: 40, max: 59 },
            { level: 33, min: 60, max: 69 },
            { level: 38, min: 70, max: 84 },
            { level: 46, min: 85, max: 99 },
            { level: 54, min: 100, max: 119 },
            { level: 60, min: 120, max: 149 },
            { level: 65, min: 150, max: 174 },
            { level: 70, min: 175, max: 189 },
            { level: 75, min: 190, max: 199 },
            { level: 80, min: 200, max: 214 }
        ],
        'boots': [
            { level: 1, min: 10, max: 19 },
            { level: 6, min: 20, max: 29 },
            { level: 16, min: 30, max: 39 },
            { level: 24, min: 40, max: 59 },
            { level: 33, min: 60, max: 69 },
            { level: 38, min: 70, max: 84 },
            { level: 46, min: 85, max: 99 },
            { level: 54, min: 100, max: 119 },
            { level: 60, min: 120, max: 149 },
        ]
    };

    const getMaxResistanceTier = (level) => {
        const tierLevels = Object.keys(resistanceTiers).map(Number).sort((a, b) => a - b);
        let maxTier = resistanceTiers[1];
        for (let t of tierLevels) {
            if (t <= level) maxTier = resistanceTiers[t];
            else break;
        }
        return maxTier;
    };

    const getMaxChaosTier = (level) => {
        const tierLevels = Object.keys(chaosResTiers).map(Number).sort((a, b) => a - b);
        let maxTier = null;
        for (let t of tierLevels) {
            if (t <= level) maxTier = chaosResTiers[t];
            else break;
        }
        return maxTier;
    };

    const getMaxMovementSpeedTier = (level) => {
        const tierLevels = Object.keys(movementSpeedTiers).map(Number).sort((a, b) => a - b);
        let maxTier = movementSpeedTiers[1];
        for (let t of tierLevels) {
            if (t <= level) maxTier = movementSpeedTiers[t];
            else break;
        }
        return maxTier;
    };

    const getLifeRange = (armorType, level) => {
        const scaling = lifeTiers[armorType] || [];
        let range = scaling[0];
        for (let r of scaling) {
            if (r.level <= level) range = r;
            else break;
        }
        return `${range.min}-${range.max}`;
    };

    const resTier = getMaxResistanceTier(level);
    const result = {};

    if (armorType === 'boots') {
        result['Life'] = getLifeRange('boots', level);
        result['Movement Speed'] = getMaxMovementSpeedTier(level);
        result['Cold Resistance'] = `${resTier.min}-${resTier.max}`;
        result['Fire Resistance'] = `${resTier.min}-${resTier.max}`;
        result['Lightning Resistance'] = `${resTier.min}-${resTier.max}`;
        const chaosTier = getMaxChaosTier(level);
        if (chaosTier) {
            result['Chaos Resistance'] = `${chaosTier.min}-${chaosTier.max}`;
        }
    } else if (armorType === 'chests') {
        result['Life'] = getLifeRange('chests', level);
        result['Cold Resistance'] = `${resTier.min}-${resTier.max}`;
        result['Fire Resistance'] = `${resTier.min}-${resTier.max}`;
        result['Lightning Resistance'] = `${resTier.min}-${resTier.max}`;
        const chaosTier = getMaxChaosTier(level);
        if (chaosTier) {
            result['Chaos Resistance'] = `${chaosTier.min}-${chaosTier.max}`;
        }
    } else if (armorType === 'gloves') {
        result['Life'] = getLifeRange('gloves', level);
        result['Cold Resistance'] = `${resTier.min}-${resTier.max}`;
        result['Fire Resistance'] = `${resTier.min}-${resTier.max}`;
        result['Lightning Resistance'] = `${resTier.min}-${resTier.max}`;
        const chaosTier = getMaxChaosTier(level);
        if (chaosTier) {
            result['Chaos Resistance'] = `${chaosTier.min}-${chaosTier.max}`;
        }
    } else if (armorType === 'helmets') {
        result['Life'] = getLifeRange('helmets', level);
        result['Cold Resistance'] = `${resTier.min}-${resTier.max}`;
        result['Fire Resistance'] = `${resTier.min}-${resTier.max}`;
        result['Lightning Resistance'] = `${resTier.min}-${resTier.max}`;
        const chaosTier = getMaxChaosTier(level);
        if (chaosTier) {
            result['Chaos Resistance'] = `${chaosTier.min}-${chaosTier.max}`;
        }
    }

    return result;
};

const getWeaponRecommendedStats = (weaponType, level) => {
    const recommendedRanges = {
        'bombardier': {
            'Physical Damage': (level) => ({
                min: Math.floor(10 + level * 0.8),
                max: Math.floor(20 + level * 1.2)
            }),
            'Fire Damage': (level) => ({
                min: Math.floor(5 + level * 0.5),
                max: Math.floor(12 + level * 0.8)
            }),
            'Cold Damage': (level) => ({
                min: Math.floor(5 + level * 0.5),
                max: Math.floor(12 + level * 0.8)
            }),
            'Lightning Damage': (level) => ({
                min: Math.floor(2 + level * 0.3),
                max: Math.floor(8 + level * 0.6)
            })
        },
        'crossbow': {
            'Physical Damage': (level) => ({
                min: Math.floor(8 + level * 0.7),
                max: Math.floor(18 + level * 1.1)
            }),
            'Fire Damage': (level) => ({
                min: Math.floor(4 + level * 0.4),
                max: Math.floor(10 + level * 0.7)
            }),
            'Cold Damage': (level) => ({
                min: Math.floor(4 + level * 0.4),
                max: Math.floor(10 + level * 0.7)
            }),
            'Lightning Damage': (level) => ({
                min: Math.floor(1 + level * 0.2),
                max: Math.floor(6 + level * 0.5)
            })
        },
        'sword': {
            '% Increased Physical Damage': (level) => ({
                min: Math.floor(15 + level * 0.5),
                max: Math.floor(25 + level * 0.7)
            }),
            'Adds Physical Damage': (level) => ({
                min: Math.floor(8 + level * 0.6),
                max: Math.floor(18 + level * 1.0)
            }),
            'Attack Speed': (level) => ({
                min: Math.floor(4 + level * 0.2),
                max: Math.floor(8 + level * 0.3)
            }),
            '+Level to Melee Skills': (level) => ({
                min: 1,
                max: Math.floor(2 + Math.floor(level / 10))
            })
        },
        'quiver': {
            '+# to Damage': (level) => ({
                min: Math.floor(5 + level * 0.4),
                max: Math.floor(12 + level * 0.7)
            }),
            '+Accuracy Rating': (level) => ({
                min: Math.floor(11 + level * 2),
                max: Math.floor(32 + level * 3.5)
            })
        }
    };
    
    const ranges = recommendedRanges[weaponType] || {};
    const result = {};
    
    Object.entries(ranges).forEach(([stat, fn]) => {
        const range = fn(level);
        if (stat.includes('Physical Damage') || stat.includes('Attack Speed')) {
            result[stat] = stat.includes('%') ? `${range.min}%-${range.max}%` : `(${range.min}—${range.max})`;
        } else if (stat === '+Level to Melee Skills') {
            result[stat] = `+${range.min}—${range.max}`;
        } else if (stat.includes('Accuracy')) {
            result[stat] = `+(${range.min}—${range.max})`;
        } else if (stat.includes('Damage')) {
            result[stat] = `+(${range.min}—${range.max})`;
        } else {
            result[stat] = `Adds (${range.min}—${range.max})`;
        }
    });
    
    return result;
};

const getJewelryStats = (jewelType, level) => {
    const baseJewelry = {
        'ring_life': {
            life: (level) => Math.floor(5 + level * 0.4),
            resistance: (level) => Math.floor(10 + level * 0.5)
        },
        'ring_basic': {
            stat: (level) => Math.floor(3 + level * 0.2)
        },
        'amulet_spirit': {
            spirit: (level) => Math.floor(10 + level * 0.8)
        },
        'amulet_life': {
            life: (level) => Math.floor(8 + level * 0.5),
            resistance: (level) => Math.floor(12 + level * 0.6)
        },
        'belt_charm': {
            slots: 2
        }
    };
    
    const jewelry = baseJewelry[jewelType];
    if (jewelType === 'ring_life') {
        return {
            life: `+${jewelry.life(level)}`,
            resistance: `+${jewelry.resistance(level)}%`
        };
    } else if (jewelType === 'ring_basic') {
        return {
            stat: `+${jewelry.stat(level)}`
        };
    } else if (jewelType === 'amulet_spirit') {
        return {
            spirit: `+${jewelry.spirit(level)}`
        };
    } else if (jewelType === 'amulet_life') {
        return {
            life: `+${jewelry.life(level)}`,
            resistance: `+${jewelry.resistance(level)}%`
        };
    } else if (jewelType === 'belt_charm') {
        return {
            slots: jewelry.slots
        };
    }
};

const getRuneStats = (runeType, level) => {
    const baseRunes = {
        'iron_rune': {
            physDmg: (level) => Math.floor(5 + level * 0.5)
        },
        'glacial_rune': {
            coldRes: (level) => Math.floor(15 + level * 0.3)
        },
        'storm_rune': {
            lightRes: (level) => Math.floor(15 + level * 0.3)
        },
        'body_rune': {
            life: (level) => Math.floor(10 + level * 0.7)
        }
    };
    
    const rune = baseRunes[runeType];
    if (runeType === 'iron_rune') {
        return {
            physDmg: `+${rune.physDmg(level)}%`
        };
    } else if (runeType === 'glacial_rune') {
        return {
            coldRes: `+${rune.coldRes(level)}%`
        };
    } else if (runeType === 'storm_rune') {
        return {
            lightRes: `+${rune.lightRes(level)}%`
        };
    } else if (runeType === 'body_rune') {
        return {
            life: `+${rune.life(level)}`
        };
    }
};

const getCharmStats = (charmType, level) => {
    const baseCharms = {
        'thawing_charm': {
            freezeImmu: true
        },
        'stone_charm': {
            stunImmu: true
        },
        'sapphire_charm': {
            coldRes: (level) => Math.floor(20 + level * 0.5)
        },
        'ruby_charm': {
            fireRes: (level) => Math.floor(20 + level * 0.5)
        },
        'topaz_charm': {
            lightRes: (level) => Math.floor(20 + level * 0.5)
        }
    };
    
    const charm = baseCharms[charmType];
    if (charmType === 'thawing_charm') {
        return { freezeImmu: 'Yes' };
    } else if (charmType === 'stone_charm') {
        return { stunImmu: 'Yes' };
    } else if (charmType === 'sapphire_charm') {
        return { coldRes: `+${charm.coldRes(level)}%` };
    } else if (charmType === 'ruby_charm') {
        return { fireRes: `+${charm.fireRes(level)}%` };
    } else if (charmType === 'topaz_charm') {
        return { lightRes: `+${charm.lightRes(level)}%` };
    }
};

const getJewelStats = (jewelType, level) => {
    const baseJewels = {
        'ruby': {
            life: (level) => Math.floor(10 + level * 0.6),
            fireDmg: (level) => Math.floor(8 + level * 0.5),
            description: 'Mercenary (Explosives)'
        },
        'emerald': {
            life: (level) => Math.floor(10 + level * 0.6),
            physDmg: (level) => Math.floor(12 + level * 0.7),
            attackSpeed: (level) => Math.floor(5 + level * 0.2),
            description: 'Duelist (Whirlwind)'
        },
        'sapphire': {
            life: (level) => Math.floor(12 + level * 0.7),
            coldRes: (level) => Math.floor(20 + level * 0.4),
            evasion: (level) => Math.floor(10 + level * 0.5),
            description: 'Universal (Defense)'
        }
    };
    
    const jewel = baseJewels[jewelType];
    if (jewelType === 'ruby') {
        return {
            life: `+${jewel.life(level)}`,
            fireDmg: `+${jewel.fireDmg(level)} Fire Damage`,
            extra: jewel.description
        };
    } else if (jewelType === 'emerald') {
        return {
            life: `+${jewel.life(level)}`,
            physDmg: `+${jewel.physDmg(level)} Physical Damage`,
            attackSpeed: `+${jewel.attackSpeed(level)}% Attack Speed`,
            extra: jewel.description
        };
    } else if (jewelType === 'sapphire') {
        return {
            life: `+${jewel.life(level)}`,
            coldRes: `+${jewel.coldRes(level)}% Cold Resistance`,
            evasion: `+${jewel.evasion(level)} Evasion`,
            extra: jewel.description
        };
    }
};

const itemDatabase = {
  armor: [
    { id: 'helm_hybrid', name: 'Helmet', icon: '🪖', affixes: ['+Life', '+Armor', '+Evasion'], getStats: (level) => getArmorStats('helmet', level) },
    { id: 'gloves_hybrid', name: 'Gloves', icon: '🥊', affixes: ['+Life', '+Armor', '+Evasion'], getStats: (level) => getArmorStats('gloves', level) },
    { id: 'chest_hybrid', name: 'Armor', icon: '🛡️', affixes: ['+Life', '+Armor', '+Evasion', '3 Sockets'], getStats: (level) => getArmorStats('chest', level) },
    { id: 'boots_speed', name: 'Boots', icon: '👢', affixes: ['+Movement Speed', '+Armor', '+Evasion'], getStats: (level) => getArmorStats('boots', level) },
  ],
  gloves: [
    { id: 'ringmail_gauntlets', name: 'Ringmail Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 6, armorType: 'gloves', baseArmor: 14, baseEvasion: 11, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'layered_gauntlets', name: 'Layered Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 16, armorType: 'gloves', baseArmor: 27, baseEvasion: 23, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'doubled_gauntlets', name: 'Doubled Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 33, armorType: 'gloves', baseArmor: 49, baseEvasion: 43, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'plate_gauntlets', name: 'Plate Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 45, armorType: 'gloves', baseArmor: 64, baseEvasion: 58, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'burnished_gauntlets', name: 'Burnished Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 52, armorType: 'gloves', baseArmor: 73, baseEvasion: 66, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'ancient_gauntlets', name: 'Ancient Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 70, armorType: 'gloves', baseArmor: 89, baseEvasion: 81, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'ornate_gauntlets', name: 'Ornate Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 65, armorType: 'gloves', baseArmor: 89, baseEvasion: 81, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'grand_manchettes', name: 'Grand Manchettes', icon: '🥊', affixes: ['+Armor', '+Evasion', '+Energy Shield'], levelReq: 65, armorType: 'gloves', baseArmor: 60, baseEvasion: 54, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'ironmail_gauntlets', name: 'Ironmail Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 45, armorType: 'gloves', baseArmor: 64, baseEvasion: 58, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'captain_gauntlets', name: 'Captain Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 51, armorType: 'gloves', baseArmor: 72, baseEvasion: 65, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'steelmail_gauntlets', name: 'Steelmail Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 65, armorType: 'gloves', baseArmor: 89, baseEvasion: 81, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'zealot_gauntlets', name: 'Zealot Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 59, armorType: 'gloves', baseArmor: 82, baseEvasion: 74, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'commander_gauntlets', name: 'Commander Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 70, armorType: 'gloves', baseArmor: 94, baseEvasion: 85, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'cultist_gauntlets', name: 'Cultist Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 75, armorType: 'gloves', baseArmor: 98, baseEvasion: 90, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'blacksteel_gauntlets', name: 'Blacksteel Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion'], levelReq: 80, armorType: 'gloves', baseArmor: 103, baseEvasion: 94, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_ringmail_gauntlets', name: 'Runeforged Ringmail Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 6, armorType: 'gloves', baseArmor: 14, baseEvasion: 11, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_layered_gauntlets', name: 'Runeforged Layered Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 16, armorType: 'gloves', baseArmor: 27, baseEvasion: 23, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_doubled_gauntlets', name: 'Runeforged Doubled Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 33, armorType: 'gloves', baseArmor: 49, baseEvasion: 43, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_plate_gauntlets', name: 'Runeforged Plate Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 45, armorType: 'gloves', baseArmor: 64, baseEvasion: 58, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_grand_manchettes', name: 'Runeforged Grand Manchettes', icon: '🥊', affixes: ['+Armor', '+Evasion', '+Energy Shield', 'Rune Ward'], levelReq: 65, armorType: 'gloves', baseArmor: 15, baseEvasion: 14, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_zealot_gauntlets', name: 'Runeforged Zealot Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 59, armorType: 'gloves', baseArmor: 78, baseEvasion: 71, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_steelmail_gauntlets', name: 'Runeforged Steelmail Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 65, armorType: 'gloves', baseArmor: 84, baseEvasion: 76, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_commander_gauntlets', name: 'Runeforged Commander Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 70, armorType: 'gloves', baseArmor: 66, baseEvasion: 60, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_cultist_gauntlets', name: 'Runeforged Cultist Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 75, armorType: 'gloves', baseArmor: 82, baseEvasion: 81, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_blacksteel_gauntlets', name: 'Runeforged Blacksteel Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 80, armorType: 'gloves', baseArmor: 36, baseEvasion: 33, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_ringmail_gauntlets', name: 'Runemastered Ringmail Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 38, armorType: 'gloves', baseArmor: 44, baseEvasion: 39, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_layered_gauntlets', name: 'Runemastered Layered Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 38, armorType: 'gloves', baseArmor: 52, baseEvasion: 47, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_doubled_gauntlets', name: 'Runemastered Doubled Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 55, armorType: 'gloves', baseArmor: 61, baseEvasion: 56, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_plate_gauntlets', name: 'Runemastered Plate Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 55, armorType: 'gloves', baseArmor: 69, baseEvasion: 63, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_burnished_gauntlets', name: 'Runemastered Burnished Gauntlets', icon: '🥊', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 52, armorType: 'gloves', baseArmor: 36, baseEvasion: 33, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_grand_manchettes', name: 'Runemastered Grand Manchettes', icon: '🥊', affixes: ['+Armor', '+Evasion', '+Energy Shield', 'Rune Ward'], levelReq: 65, armorType: 'gloves', baseArmor: 30, baseEvasion: 27, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
  ],
  helmets: [
    { id: 'brimmed_helm', name: 'Brimmed Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 5, armorType: 'helmets', baseArmor: 26, baseEvasion: 20, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'guarded_helm', name: 'Guarded Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 11, armorType: 'helmets', baseArmor: 42, baseEvasion: 34, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'visored_helm', name: 'Visored Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 18, armorType: 'helmets', baseArmor: 54, baseEvasion: 46, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'cowled_helm', name: 'Cowled Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 26, armorType: 'helmets', baseArmor: 80, baseEvasion: 70, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'shielded_helm', name: 'Shielded Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 33, armorType: 'helmets', baseArmor: 97, baseEvasion: 87, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'closed_helm', name: 'Closed Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 45, armorType: 'helmets', baseArmor: 128, baseEvasion: 115, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'decorated_helm', name: 'Decorated Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 52, armorType: 'helmets', baseArmor: 146, baseEvasion: 132, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'nomad_helm', name: 'Nomad Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 45, armorType: 'helmets', baseArmor: 128, baseEvasion: 115, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'engraved_helm', name: 'Engraved Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 48, armorType: 'helmets', baseArmor: 136, baseEvasion: 122, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'soldier_helm', name: 'Soldier Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 51, armorType: 'helmets', baseArmor: 143, baseEvasion: 129, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'cabaliat_helm', name: 'Cabaliat Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 54, armorType: 'helmets', baseArmor: 151, baseEvasion: 137, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'gallant_helm', name: 'Gallant Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 65, armorType: 'helmets', baseArmor: 179, baseEvasion: 163, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'ancient_visor', name: 'Ancient Visor', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 65, armorType: 'helmets', baseArmor: 179, baseEvasion: 163, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'warded_helm', name: 'Warded Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 65, armorType: 'helmets', baseArmor: 179, baseEvasion: 163, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'cryptic_helm', name: 'Cryptic Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 70, armorType: 'helmets', baseArmor: 188, baseEvasion: 171, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'champion_helm', name: 'Champion Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 75, armorType: 'helmets', baseArmor: 197, baseEvasion: 179, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'gladiatorial_helm', name: 'Gladiatorial Helm', icon: '🪖', affixes: ['+Armor', '+Evasion'], levelReq: 80, armorType: 'helmets', baseArmor: 206, baseEvasion: 187, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_brimmed_helm', name: 'Runeforged Brimmed Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 5, armorType: 'helmets', baseArmor: 26, baseEvasion: 20, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_guarded_helm', name: 'Runeforged Guarded Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 11, armorType: 'helmets', baseArmor: 42, baseEvasion: 34, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_visored_helm', name: 'Runeforged Visored Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 16, armorType: 'helmets', baseArmor: 54, baseEvasion: 46, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_cowled_helm', name: 'Runeforged Cowled Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 28, armorType: 'helmets', baseArmor: 80, baseEvasion: 70, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_shielded_helm', name: 'Runeforged Shielded Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 33, armorType: 'helmets', baseArmor: 97, baseEvasion: 87, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_closed_helm', name: 'Runeforged Closed Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 45, armorType: 'helmets', baseArmor: 128, baseEvasion: 115, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_cabaliat_helm', name: 'Runeforged Cabaliat Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 54, armorType: 'helmets', baseArmor: 121, baseEvasion: 109, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_warded_helm', name: 'Runeforged Warded Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 65, armorType: 'helmets', baseArmor: 172, baseEvasion: 156, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_cryptic_helm', name: 'Runeforged Cryptic Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 70, armorType: 'helmets', baseArmor: 154, baseEvasion: 140, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_champion_helm', name: 'Runeforged Champion Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 75, armorType: 'helmets', baseArmor: 186, baseEvasion: 169, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_gladiatorial_helm', name: 'Runeforged Gladiatorial Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 80, armorType: 'helmets', baseArmor: 86, baseEvasion: 78, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_armoured_cap', name: 'Runemastered Armoured Cap', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 65, armorType: 'helmets', baseArmor: 178, baseEvasion: 178, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_brimmed_helm', name: 'Runemastered Brimmed Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 38, armorType: 'helmets', baseArmor: 44, baseEvasion: 38, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_cowled_helm', name: 'Runemastered Cowled Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 40, armorType: 'helmets', baseArmor: 104, baseEvasion: 93, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_decorated_helm', name: 'Runemastered Decorated Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 65, armorType: 'helmets', baseArmor: 161, baseEvasion: 146, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_shielded_helm', name: 'Runemastered Shielded Helm', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 55, armorType: 'helmets', baseArmor: 107, baseEvasion: 97, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_ancient_visor', name: 'Runemastered Ancient Visor', icon: '🪖', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 65, armorType: 'helmets', baseArmor: 168, baseEvasion: 153, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
  ],
  boots: [
    { id: 'mail_sabatons', name: 'Mail Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 6, armorType: 'boots', baseArmor: 22, baseEvasion: 17, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'braced_sabatons', name: 'Braced Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 16, armorType: 'boots', baseArmor: 41, baseEvasion: 35, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'stacked_sabatons', name: 'Stacked Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 33, armorType: 'boots', baseArmor: 73, baseEvasion: 65, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'covered_sabatons', name: 'Covered Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 45, armorType: 'boots', baseArmor: 96, baseEvasion: 86, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'riedle_sabatons', name: 'Riedle Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 52, armorType: 'boots', baseArmor: 109, baseEvasion: 99, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'bold_sabatons', name: 'Bold Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 65, armorType: 'boots', baseArmor: 134, baseEvasion: 122, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'soldiering_sabatons', name: 'Soldiering Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 45, armorType: 'boots', baseArmor: 96, baseEvasion: 86, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'goldwork_sabatons', name: 'Goldwork Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 51, armorType: 'boots', baseArmor: 107, baseEvasion: 97, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'bastion_sabatons', name: 'Bastion Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 59, armorType: 'boots', baseArmor: 123, baseEvasion: 111, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'veteran_sabatons', name: 'Veteran Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 65, armorType: 'boots', baseArmor: 134, baseEvasion: 122, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'noble_sabatons', name: 'Noble Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 70, armorType: 'boots', baseArmor: 141, baseEvasion: 128, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'fortress_sabatons', name: 'Fortress Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 75, armorType: 'boots', baseArmor: 147, baseEvasion: 134, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'blacksteel_sabatons', name: 'Blacksteel Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion'], levelReq: 80, armorType: 'boots', baseArmor: 154, baseEvasion: 140, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'grand_cuisses', name: 'Grand Cuisses', icon: '👢', affixes: ['+Armor', '+Evasion', '+Energy Shield'], levelReq: 65, armorType: 'boots', baseArmor: 89, baseEvasion: 81, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_mail_sabatons', name: 'Runeforged Mail Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 6, armorType: 'boots', baseArmor: 22, baseEvasion: 17, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_braced_sabatons', name: 'Runeforged Braced Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 16, armorType: 'boots', baseArmor: 41, baseEvasion: 35, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_stacked_sabatons', name: 'Runeforged Stacked Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 33, armorType: 'boots', baseArmor: 73, baseEvasion: 65, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_covered_sabatons', name: 'Runeforged Covered Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 45, armorType: 'boots', baseArmor: 96, baseEvasion: 86, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_bastion_sabatons', name: 'Runeforged Bastion Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 59, armorType: 'boots', baseArmor: 118, baseEvasion: 107, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_veteran_sabatons', name: 'Runeforged Veteran Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 65, armorType: 'boots', baseArmor: 133, baseEvasion: 121, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_noble_sabatons', name: 'Runeforged Noble Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 70, armorType: 'boots', baseArmor: 95, baseEvasion: 87, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_fortress_sabatons', name: 'Runeforged Fortress Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 75, armorType: 'boots', baseArmor: 129, baseEvasion: 117, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_blacksteel_sabatons', name: 'Runeforged Blacksteel Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 80, armorType: 'boots', baseArmor: 64, baseEvasion: 59, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_mail_sabatons', name: 'Runemastered Mail Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 38, armorType: 'boots', baseArmor: 50, baseEvasion: 44, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_braced_sabatons', name: 'Runemastered Braced Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 38, armorType: 'boots', baseArmor: 66, baseEvasion: 59, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_stacked_sabatons', name: 'Runemastered Stacked Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward', '5% Increased Movement Speed'], levelReq: 40, armorType: 'boots', baseArmor: 177, baseEvasion: 155, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_covered_sabatons', name: 'Runemastered Covered Sabatons', icon: '👢', affixes: ['+Armor', '+Evasion', 'Rune Ward', '5% Increased Movement Speed'], levelReq: 55, armorType: 'boots', baseArmor: 69, baseEvasion: 63, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_grand_cuisses', name: 'Runemastered Grand Cuisses', icon: '👢', affixes: ['+Armor', '+Evasion', '+Energy Shield', 'Rune Ward'], levelReq: 65, armorType: 'boots', baseArmor: 45, baseEvasion: 41, recommendedStats: ['Life', 'Movement Speed', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
  ],
  chests: [
    { id: 'chain_mail', name: 'Chain Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 1, armorType: 'chests', baseArmor: 8, baseEvasion: 7, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'rogue_armour', name: 'Rogue Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 5, armorType: 'chests', baseArmor: 13, baseEvasion: 11, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'vagabond_armour', name: 'Vagabond Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 11, armorType: 'chests', baseArmor: 18, baseEvasion: 15, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'cloaked_mail', name: 'Cloaked Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 26, armorType: 'chests', baseArmor: 24, baseEvasion: 20, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'scale_mail', name: 'Scale Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 37, armorType: 'chests', baseArmor: 32, baseEvasion: 27, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'ancestral_mail', name: 'Ancestral Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 50, armorType: 'chests', baseArmor: 42, baseEvasion: 35, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'gladiator_armour', name: 'Gladiator Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 58, armorType: 'chests', baseArmor: 54, baseEvasion: 45, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'ring_mail', name: 'Ring Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 45, armorType: 'chests', baseArmor: 42, baseEvasion: 35, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'scoundrel_armour', name: 'Scoundrel Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 48, armorType: 'chests', baseArmor: 207, baseEvasion: 187, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'warfarer_armour', name: 'Warfarer Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 51, armorType: 'chests', baseArmor: 218, baseEvasion: 197, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'trailblazer_armour', name: 'Trailblazer Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 59, armorType: 'chests', baseArmor: 249, baseEvasion: 226, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'dastard_armour', name: 'Dastard Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 65, armorType: 'chests', baseArmor: 303, baseEvasion: 270, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'shrouded_mail', name: 'Shrouded Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 70, armorType: 'chests', baseArmor: 273, baseEvasion: 248, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'shrouded_mail_cold', name: 'Shrouded Mail (Cold)', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 70, armorType: 'chests', baseArmor: 273, baseEvasion: 248, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'shrouded_mail_lightning', name: 'Shrouded Mail (Lightning)', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 70, armorType: 'chests', baseArmor: 273, baseEvasion: 248, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'death_mail', name: 'Death Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 75, armorType: 'chests', baseArmor: 313, baseEvasion: 285, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'thane_mail', name: 'Thane Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion'], levelReq: 80, armorType: 'chests', baseArmor: 273, baseEvasion: 248, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_chain_mail', name: 'Runeforged Chain Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 1, armorType: 'chests', baseArmor: 8, baseEvasion: 7, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_rogue_armour', name: 'Runeforged Rogue Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 11, armorType: 'chests', baseArmor: 83, baseEvasion: 53, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_vagabond_armour', name: 'Runeforged Vagabond Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 16, armorType: 'chests', baseArmor: 83, baseEvasion: 71, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_cloaked_mail', name: 'Runeforged Cloaked Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 26, armorType: 'chests', baseArmor: 121, baseEvasion: 107, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_explorer_armour', name: 'Runeforged Explorer Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 33, armorType: 'chests', baseArmor: 149, baseEvasion: 132, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_scale_mail', name: 'Runeforged Scale Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 37, armorType: 'chests', baseArmor: 164, baseEvasion: 147, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_ancestral_mail', name: 'Runeforged Ancestral Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 50, armorType: 'chests', baseArmor: 214, baseEvasion: 194, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_slayer_armour', name: 'Runeforged Slayer Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 73, armorType: 'chests', baseArmor: 218, baseEvasion: 199, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_sacrificial_regalia', name: 'Runeforged Sacrificial Regalia', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 65, armorType: 'chests', baseArmor: 200, baseEvasion: 182, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_sacrificial_regalia_corruption', name: 'Runeforged Sacrificial Regalia (Corruption)', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 72, armorType: 'chests', baseArmor: 273, baseEvasion: 248, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_martyred_mail', name: 'Runeforged Martyred Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 54, armorType: 'chests', baseArmor: 221, baseEvasion: 200, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_trailblazer_armour', name: 'Runeforged Trailblazer Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 59, armorType: 'chests', baseArmor: 199, baseEvasion: 181, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_dastard_armour', name: 'Runeforged Dastard Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 65, armorType: 'chests', baseArmor: 180, baseEvasion: 164, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_shrouded_mail', name: 'Runeforged Shrouded Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 70, armorType: 'chests', baseArmor: 245, baseEvasion: 223, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_shrouded_mail_cold', name: 'Runeforged Shrouded Mail (Cold)', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 70, armorType: 'chests', baseArmor: 245, baseEvasion: 223, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_shrouded_mail_lightning', name: 'Runeforged Shrouded Mail (Lightning)', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 70, armorType: 'chests', baseArmor: 245, baseEvasion: 223, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_death_mail', name: 'Runeforged Death Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 75, armorType: 'chests', baseArmor: 120, baseEvasion: 109, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runeforged_thane_mail', name: 'Runeforged Thane Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 80, armorType: 'chests', baseArmor: 267, baseEvasion: 243, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_chain_mail', name: 'Runemastered Chain Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 38, armorType: 'chests', baseArmor: 151, baseEvasion: 135, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_rogue_armour', name: 'Runemastered Rogue Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 38, armorType: 'chests', baseArmor: 118, baseEvasion: 105, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_vagabond_armour', name: 'Runemastered Vagabond Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 38, armorType: 'chests', baseArmor: 143, baseEvasion: 128, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_cloaked_mail', name: 'Runemastered Cloaked Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 40, armorType: 'chests', baseArmor: 114, baseEvasion: 102, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_explorer_armour', name: 'Runemastered Explorer Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 55, armorType: 'chests', baseArmor: 199, baseEvasion: 180, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_scale_mail', name: 'Runemastered Scale Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 55, armorType: 'chests', baseArmor: 187, baseEvasion: 170, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_ancestral_mail', name: 'Runemastered Ancestral Mail', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 65, armorType: 'chests', baseArmor: 191, baseEvasion: 174, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_heroic_armour', name: 'Runemastered Heroic Armour', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 55, armorType: 'chests', baseArmor: 136, baseEvasion: 124, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_grand_regalia', name: 'Runemastered Grand Regalia', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 65, armorType: 'chests', baseArmor: 145, baseEvasion: 132, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
    { id: 'runemastered_sacrificial_regalia', name: 'Runemastered Sacrificial Regalia', icon: '🛡️', affixes: ['+Armor', '+Evasion', 'Rune Ward'], levelReq: 65, armorType: 'chests', baseArmor: 136, baseEvasion: 124, recommendedStats: ['Life', 'Cold Resistance', 'Fire Resistance', 'Lightning Resistance', 'Chaos Resistance'] },
  ],
  weapons: [
    { id: 'bombardier_crossbow', name: 'Bombardier Crossbow', icon: '🏹', affixes: ['Phys Damage', 'Attack Speed', '+1 Grenade'], getStats: (level) => getWeaponStats('bombardier', level), recommendedStats: ['Physical Damage', 'Fire Damage', 'Cold Damage', 'Lightning Damage'] },
    { id: 'crossbow_base', name: 'Crossbow', icon: '🏹', affixes: ['Phys Damage', 'Attack Speed', '+Crit Chance'], getStats: (level) => getWeaponStats('crossbow', level), recommendedStats: ['Physical Damage', 'Fire Damage', 'Cold Damage', 'Lightning Damage'] },
    { id: 'two_hand_sword', name: 'Two-Handed Sword', icon: '⚔️', affixes: ['Phys Dmg', 'Attack Speed'], getStats: (level) => getWeaponStats('makeshift', level), recommendedStats: ['% Increased Physical Damage', 'Adds Physical Damage', 'Attack Speed', '+Level to Melee Skills'] },
    { id: 'quiver', name: 'Quiver', icon: '📦', affixes: ['+Damage', '+Accuracy'], getStats: (level) => getQuiverStats('phys', level), recommendedStats: ['+# to Damage', '+Accuracy Rating'] },
  ],
  jewelry: [
    { id: 'ring', name: 'Ring', icon: '💍', affixes: ['+Life', '+Resistance'], getStats: (level) => getJewelryStats('ring_life', level) },
    { id: 'amulet', name: 'Amulet', icon: '🔗', affixes: ['+Life', 'Resistance'], getStats: (level) => getJewelryStats('amulet_life', level) },
    { id: 'belt', name: 'Belt', icon: '⌛', affixes: ['+Charm Slots'], getStats: (level) => getJewelryStats('belt_charm', level) },
  ],
  jewels: [
    { id: 'ruby_jewel', name: 'Ruby', icon: '❤️', affixes: ['+Fire Dmg', '+Life'], getStats: (level) => getJewelStats('ruby', level) },
    { id: 'emerald_jewel', name: 'Emerald', icon: '💚', affixes: ['+Phys Dmg', '+Attack Speed', '+Life'], getStats: (level) => getJewelStats('emerald', level) },
    { id: 'sapphire_jewel', name: 'Sapphire', icon: '💙', affixes: ['+Cold Res', '+Evasion', '+Life'], getStats: (level) => getJewelStats('sapphire', level) },
  ],
  misc: [
    { id: 'artificer_orb', name: "Artificer's Orb", icon: '🎨', affixes: ['Add Socket', 'Rune Socket'] },
    { id: 'transmutation', name: 'Orb of Transmutation', icon: '🔄', affixes: ['Makes Magic', 'Crafting'] },
    { id: 'augmentation', name: 'Orb of Augmentation', icon: '➕', affixes: ['Adds Modifier', 'Crafting'] },
    { id: 'alteration', name: 'Orb of Alteration', icon: '♻️', affixes: ['Reroll Mods', 'Crafting'] },
    { id: 'regal', name: 'Regal Orb', icon: '👑', affixes: ['Magic → Rare', 'Adds Modifier'] },
    { id: 'alchemy', name: 'Orb of Alchemy', icon: '⚗️', affixes: ['Makes Rare', 'Crafting'] },

    { id: 'chaos', name: 'Chaos Orb', icon: '🌀', affixes: ['Reroll Rare Item', 'Crafting'] },
    { id: 'exalted', name: 'Exalted Orb', icon: '⭐', affixes: ['Adds Random Modifier', 'High Value'] },
    { id: 'divine', name: 'Divine Orb', icon: '💎', affixes: ['Reroll Modifier Values', 'Very High Value'] },

    { id: 'vaal', name: 'Vaal Orb', icon: '🩸', affixes: ['Corrupt Item', 'Cannot Be Modified'] },

    { id: 'orb_of_chance', name: 'Orb of Chance', icon: '🎲', affixes: ['Upgrade Normal Item', 'Chance for Unique'] },
    { id: 'orb_of_annulment', name: 'Orb of Annulment', icon: '❌', affixes: ['Remove Random Modifier'] },

    { id: 'jewellers_orb', name: 'Jeweller\'s Orb', icon: '💍', affixes: ['Modify Sockets'] },
    { id: 'orb_of_fusing', name: 'Orb of Fusing', icon: '🔗', affixes: ['Link Sockets'] },

    { id: 'armourer_scrap', name: "Armourer's Scrap", icon: '🛡️', affixes: ['Quality to Armour'] },
    { id: 'blacksmith_whetstone', name: "Blacksmith's Whetstone", icon: '⚒️', affixes: ['Quality to Weapon'] },

    { id: 'glassblower_bauble', name: "Glassblower's Bauble", icon: '🧪', affixes: ['Quality to Flask'] },
    { id: 'gemcutters_prism', name: "Gemcutter's Prism", icon: '💠', affixes: ['Quality to Skill Gem'] },

    { id: 'iron_rune', name: 'Iron Rune', icon: '🔴', affixes: ['+% Phys Dmg', 'Rune'], getStats: (level) => getRuneStats('iron_rune', level) },
    { id: 'body_rune', name: 'Body Rune', icon: '💚', affixes: ['+Life', 'Rune'], getStats: (level) => getRuneStats('body_rune', level) },
    { id: 'glacial_rune', name: 'Glacial Rune', icon: '❄️', affixes: ['+Cold Res', 'Rune'], getStats: (level) => getRuneStats('glacial_rune', level) },
    { id: 'storm_rune', name: 'Storm Rune', icon: '⚡', affixes: ['+Lightning Res', 'Rune'], getStats: (level) => getRuneStats('storm_rune', level) },
    { id: 'desert_rune', name: 'Desert Rune', icon: '🔥', affixes: ['+Fire Res', 'Rune'], getStats: (level) => getRuneStats('desert_rune', level) },
    { id: 'mountain_rune', name: 'Mountain Rune', icon: '⛰️', affixes: ['+Armour', 'Rune'], getStats: (level) => getRuneStats('mountain_rune', level) },
    { id: 'vision_rune', name: 'Vision Rune', icon: '🎯', affixes: ['+Accuracy', 'Rune'], getStats: (level) => getRuneStats('vision_rune', level) },
    { id: 'mind_rune', name: 'Mind Rune', icon: '🧠', affixes: ['+Mana', 'Rune'], getStats: (level) => getRuneStats('mind_rune', level) },
    { id: 'rebirth_rune', name: 'Rebirth Rune', icon: '🔄', affixes: ['+Life Recovery', 'Rune'], getStats: (level) => getRuneStats('rebirth_rune', level) },
    { id: 'inspiration_rune', name: 'Inspiration Rune', icon: '✨', affixes: ['+Spirit', 'Rune'], getStats: (level) => getRuneStats('inspiration_rune', level) },
    { id: 'stone_rune', name: 'Stone Rune', icon: '🪨', affixes: ['+Stun Threshold', 'Rune'], getStats: (level) => getRuneStats('stone_rune', level) },
    { id: 'river_rune', name: 'River Rune', icon: '🌊', affixes: ['+Mana Recovery', 'Rune'], getStats: (level) => getRuneStats('river_rune', level) },
    { id: 'time_rune', name: 'Time Rune', icon: '⌛', affixes: ['+Cooldown Recovery', 'Rune'], getStats: (level) => getRuneStats('time_rune', level) },
    { id: 'breach_rune', name: 'Breach Rune', icon: '💜', affixes: ['+Chaos Resistance', 'Rune'], getStats: (level) => getRuneStats('breach_rune', level) },
    
    { id: 'thawing_charm', name: 'Thawing Charm', icon: '🧊', affixes: ['Prevents Freeze', 'Survival'], getStats: (level) => getCharmStats('thawing_charm', level) },
    { id: 'stone_charm', name: 'Stone Charm', icon: '🪨', affixes: ['Prevents Stun', 'Survival'], getStats: (level) => getCharmStats('stone_charm', level) },
    { id: 'sapphire_charm', name: 'Sapphire Charm', icon: '💙', affixes: ['+Cold Res', 'Charm'], getStats: (level) => getCharmStats('sapphire_charm', level) },
    { id: 'ruby_charm', name: 'Ruby Charm', icon: '❤️', affixes: ['+Fire Res', 'Charm'], getStats: (level) => getCharmStats('ruby_charm', level) },
    { id: 'topaz_charm', name: 'Topaz Charm', icon: '💛', affixes: ['+Lightning Res', 'Charm'], getStats: (level) => getCharmStats('topaz_charm', level) },

    { id: 'uncut_skill_gem', name: 'Uncut Skill Gem', icon: '💠', affixes: ['Choose New Skill', 'Always Check']},
    { id: 'uncut_spirit_gem', name: 'Uncut Spirit Gem', icon: '✨', affixes: ['Choose Spirit Skill', 'Always Check']},
  ]
};

let currentCategory = null;
let currentArmorType = null;
let hideRuneforged = true;
let hideRunemastered = true;

function getItems() {
    return itemDatabase[currentCategory] || [];
}

function renderGrid() {
    const grid = document.getElementById('itemGrid');
    grid.innerHTML = '';
    const playerLevel = parseInt(document.getElementById('playerLevel').value) || 1;
    
    if (currentCategory === 'armor') {
        const grid2 = document.createElement('div');
        grid2.className = 'grid';
        
        if (currentArmorType) {
            const items = itemDatabase[currentArmorType] || [];
            items.forEach(item => {
                // Check filters
                if (hideRuneforged && item.id.includes('runeforged')) return;
                if (hideRunemastered && item.id.includes('runemastered')) return;
                
                // Only show items within player level range
                if (item.levelReq && item.levelReq <= playerLevel) {
                    const card = document.createElement('div');
                    card.className = 'item-card';
                    card.onclick = () => showDetail(item);
                    card.innerHTML = `
                        <div class="item-icon">${item.icon}</div>
                        <div class="item-name">${item.name}</div>
                        <div class="item-level">Lvl ${item.levelReq}</div>
                    `;
                    grid2.appendChild(card);
                }
            });
        }
        
        grid.appendChild(grid2);
    } else {
        const grid2 = document.createElement('div');
        grid2.className = 'grid';
        const items = getItems();
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'item-card';
            card.onclick = () => showDetail(item);
            card.innerHTML = `
                <div class="item-icon">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                ${item.rarity ? `<div class="item-rarity">${item.rarity}</div>` : ''}
            `;
            grid2.appendChild(card);
        });
        grid.appendChild(grid2);
    }
}
function showDetail(item) {
    const itemLevel = item.levelReq || 1
    currentDetailItem = item;

    document.getElementById('gridView').classList.remove('active');
    document.getElementById('detailView').classList.add('active');

    document.getElementById('detailIcon').textContent = item.icon;
    document.getElementById('detailName').textContent = item.name;
    document.getElementById('detailCategory').textContent = '';

    let affixesHtml = ``;

    if (item.baseArmor !== undefined && item.baseEvasion !== undefined) {
        affixesHtml += `
        <div class="affixes">
            <div class="affix-title">Base Values</div>
            <ul class="affix-list">
                <li>Armor: ${item.baseArmor}</li>
                <li>Evasion: ${item.baseEvasion}</li>
            </ul>
        </div>
        `;
    }

    // ===== NEW ARMOUR / EVASION MAX ROLL CALCULATION =====

    if (
        item.baseArmor !== undefined &&
        item.baseEvasion !== undefined
    ) {
        let percentTier = null;
        let flatTier = null;

        Object.keys(armourEvasionPercentTiers)
            .map(Number)
            .sort((a, b) => a - b)
            .forEach(level => {
                if (itemLevel >= level) {
                    percentTier = armourEvasionPercentTiers[level];
                }
            });

        Object.keys(armourEvasionFlatTiers)
            .map(Number)
            .sort((a, b) => a - b)
            .forEach(level => {
                if (itemLevel >= level) {
                    flatTier = armourEvasionFlatTiers[level];
                }
            });

        if (percentTier && flatTier) {
            const maxArmor = Math.floor(
                (item.baseArmor + flatTier.armor.max) *
                (1 + percentTier.max / 100)
            );

            const maxEvasion = Math.floor(
                (item.baseEvasion + flatTier.evasion.max) *
                (1 + percentTier.max / 100)
            );

            affixesHtml += `
            <div class="affixes" style="border-left: 4px solid #9d7a4f; background: rgba(157, 122, 79, 0.1);">
                <div class="affix-title">Max Modifier Rolls</div>
                <ul class="affix-list" style="color: #9d7a4f;">
                    <li>+${percentTier.max}% Armour & Evasion</li>
                    <li>+${flatTier.armor.max} Armour</li>
                    <li>+${flatTier.evasion.max} Evasion</li>
                    <li><strong>Max Armour: ${maxArmor}</strong></li>
                    <li><strong>Max Evasion: ${maxEvasion}</strong></li>
                </ul>
            </div>
            `;
        }
    }
    // ===== EXISTING CODE CONTINUES =====

    const isWeapon = currentCategory === 'weapons';

    if (item.recommendedStats && item.armorType) {
        const recommendedRanges =
            getArmorRecommendedStats(item.armorType, itemLevel);

        affixesHtml += `
        <div class="affixes" style="border-left: 4px solid #d1a65d; background: rgba(209, 166, 93, 0.1);">
            <div class="affix-title">Recommended Stats 🎯</div>
            <ul class="affix-list" style="color: #d1a65d;">
                ${item.recommendedStats.map(stat => {
                    const range = recommendedRanges[stat];
                    return `<li>${stat}${range ? ': ' + range : ''}</li>`;
                }).join('')}
            </ul>
        </div>
        `;
    }
    else if (item.recommendedStats &&
        (item.id === 'bombardier_crossbow' ||
         item.id === 'crossbow_base')) {

        const weaponType =
            item.id === 'bombardier_crossbow'
                ? 'bombardier'
                : 'crossbow';

        const recommendedRanges =
            getWeaponRecommendedStats(weaponType, itemLevel);

        affixesHtml = ``;

        affixesHtml += `
        <div class="affixes" style="border-left: 4px solid #7db8ff;">
            <div class="affix-title">Recommended Stats 🎯</div>
            <ul class="affix-list">
                ${item.recommendedStats.map(stat => {
                    const range = recommendedRanges[stat];
                    return `<li>✓ ${stat}${range ? ': ' + range : ''}</li>`;
                }).join('')}
            </ul>
        </div>
        `;
    }
    else if (item.recommendedStats &&
             item.id === 'two_hand_sword') {

        const recommendedRanges =
            getWeaponRecommendedStats('sword', itemLevel);

        affixesHtml = ``;

        affixesHtml += `
        <div class="affixes" style="border-left: 4px solid #7db8ff;">
            <div class="affix-title">Recommended Stats 🎯</div>
            <ul class="affix-list">
                ${item.recommendedStats.map(stat => {
                    const range = recommendedRanges[stat];
                    return `<li>✓ ${stat}${range ? ': ' + range : ''}</li>`;
                }).join('')}
            </ul>
        </div>
        `;
    }
    else if (item.recommendedStats &&
             item.id === 'quiver') {

        const recommendedRanges =
            getWeaponRecommendedStats('quiver', itemLevel);

        affixesHtml = ``;

        affixesHtml += `
        <div class="affixes" style="border-left: 4px solid #7db8ff;">
            <div class="affix-title">Recommended Stats 🎯</div>
            <ul class="affix-list">
                ${item.recommendedStats.map(stat => {
                    const range = recommendedRanges[stat];
                    return `<li>✓ ${stat}${range ? ': ' + range : ''}</li>`;
                }).join('')}
            </ul>
        </div>
        `;
    }
    else if (item.recommendedStats) {
        affixesHtml += `
        <div class="affixes" style="border-left: 4px solid #d1a65d; background: rgba(209, 166, 93, 0.1);">
            <div class="affix-title">Recommended Stats 🎯</div>
            <ul class="affix-list" style="color: #d1a65d;">
                ${item.recommendedStats
                    .map(stat => `<li>✓ ${stat}</li>`)
                    .join('')}
            </ul>
        </div>
        `;
    }

    if (item.getStats && !isWeapon) {
        const stats = item.getStats(itemLevel);

        const statLines = Object.entries(stats).map(([key, value]) => {
            if (key === 'extra') {
                return `<li style="color: #d1a65d; font-weight: bold;">${value}</li>`;
            }

            const displayNames = {
                damage: 'Physical Damage',
                attackSpeed: 'Attack Speed',
                critChance: 'Crit Chance',
                life: 'Life',
                armor: 'Armor',
                evasion: 'Evasion',
                moveSpeed: 'Movement Speed',
                sockets: 'Sockets',
                resistance: 'Resistance',
                stat: 'Stat Bonus',
                spirit: 'Spirit',
                slots: 'Charm Slots',
                physDmg: 'Physical Damage',
                coldRes: 'Cold Resistance',
                lightRes: 'Lightning Resistance',
                fireRes: 'Fire Resistance',
                freezeImmu: 'Freeze Immunity',
                stunImmu: 'Stun Immunity'
            };

            const displayName =
                displayNames[key] ||
                key.charAt(0).toUpperCase() + key.slice(1);

            return `<li>${displayName}: ${value}</li>`;
        }).join('');

        affixesHtml += `
        <div class="affixes" style="border-left: 4px solid #7db8ff;">
            <div class="affix-title">Stat Ranges (Level ${itemLevel})</div>
            <ul class="affix-list">
                ${statLines}
            </ul>
        </div>
        `;
    }

    document.getElementById('detailAffixes').innerHTML = affixesHtml;
}

function performSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    
    if (!searchTerm) {
        alert('Please enter an item name to search');
        return;
    }
    
    let foundItem = null;
    
    for (const category in itemDatabase) {
        const items = itemDatabase[category];
        for (const item of items) {
            if (item.name.toLowerCase().includes(searchTerm)) {
                foundItem = item;
                break;
            }
        }
        if (foundItem) break;
    }
    
    if (foundItem) {
        showDetail(foundItem);
    } else {
        alert('❌ Item not found in database\n\n🆘 ASK FOR HELP');
        document.getElementById('searchInput').value = '';
    }
}

document.getElementById('searchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        performSearch();
    }
});

function showGrid() {
    document.getElementById('detailView').classList.remove('active');
    document.getElementById('gridView').classList.add('active');
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentCategory = e.target.dataset.category;
        
        // Show/hide armor subtabs
        const armorSubtabs = document.getElementById('armorSubtabs');
        if (currentCategory === 'armor') {
            armorSubtabs.style.display = 'flex';
            // Reset to first armor type
            document.querySelectorAll('.armor-subtab-btn').forEach(b => b.classList.remove('active'));
            document.querySelector('[data-armor-type="helmets"]').classList.add('active');
            currentArmorType = 'helmets';
        } else {
            armorSubtabs.style.display = 'none';
        }
        
        renderGrid();
        showGrid();
    });
});

document.querySelectorAll('.armor-subtab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.armor-subtab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentArmorType = e.target.dataset.armorType;
        renderGrid();
        showGrid();
    });
});

renderGrid();

// Level controls
function updateLevelDisplay() {
    const level = parseInt(document.getElementById('playerLevel').value);
    document.getElementById('levelDisplay').textContent = level;
    renderGrid();
    
    // If detail view is open, refresh it
    const detailView = document.getElementById('detailView');
    if (detailView && detailView.classList.contains('active') && currentDetailItem) {
        showDetail(currentDetailItem);
    }
}

function increaseLevel() {
    const input = document.getElementById('playerLevel');
    const current = parseInt(input.value);
    if (current < 82) {
        input.value = current + 1;
        updateLevelDisplay();
    }
}

function decreaseLevel() {
    const input = document.getElementById('playerLevel');
    const current = parseInt(input.value);
    if (current > 1) {
        input.value = current - 1;
        updateLevelDisplay();
    }
}

// Filter toggle functions
function toggleRuneforged() {
    hideRuneforged = !hideRuneforged;
    const btn = document.getElementById('runeforgedBtn');
    btn.classList.toggle('active');
    btn.textContent = hideRuneforged ? 'Hide Runeforged' : 'Show Runeforged';
    renderGrid();
}

function toggleRunemastered() {
    hideRunemastered = !hideRunemastered;
    const btn = document.getElementById('runemasteredBtn');
    btn.classList.toggle('active');
    btn.textContent = hideRunemastered ? 'Hide Runemastered' : 'Show Runemastered';
    renderGrid();
}

// Initialize level display on page load
document.getElementById('levelDisplay').textContent = document.getElementById('playerLevel').value;
