if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(registrations => {
        for (let registration of registrations) {
            registration.unregister(); // Force unregister old cached service worker
        }
    });
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js?v=4')
            .then(reg => {
                reg.update();
                console.log('New Map SW Registered!');
            });
    });
}
// State Management
let state = {
    monthlyBudget: parseFloat(localStorage.getItem('monthlyBudget')) || 250.00,
    bankedCoins: parseInt(localStorage.getItem('bankedCoins')) || 0,
    dailyCoins: parseInt(localStorage.getItem('dailyCoins')) || 10,
    spentToday: parseFloat(localStorage.getItem('spentToday')) || 0.00,
    monthSpent: parseFloat(localStorage.getItem('monthSpent')) || 0.00,
    day: parseInt(localStorage.getItem('day')) || 1,
    week: parseInt(localStorage.getItem('week')) || 1,
    isAmbushed: localStorage.getItem('isAmbushed') === 'true',
    activeTab: 'trail',
    vaultTab: 'common',
    treats: JSON.parse(localStorage.getItem('treats')) || {
        common: [{ id: 1, name: "â˜• Fancy Tavern Coffee / Ale" }, { id: 2, name: "ðŸª Shire Bakery Sweet" }],
        rare: [{ id: 3, name: "ðŸ• Takeaway Pizza Night" }, { id: 4, name: "ðŸŽ¬ Cinema Ticket" }],
        epic: [{ id: 5, name: "ðŸŽ Treat of Choice (Â£25 value)" }],
        legendary: [{ id: 6, name: "ðŸ‘‘ Epic Celebration Feast / Big Wishlist Item" }]
    },
    history: JSON.parse(localStorage.getItem('history')) || [],
    stats: JSON.parse(localStorage.getItem('stats')) || { camps: 0, banked: 0, ambushes: 0 }
};

function getDailyLimit() {
    return parseFloat((state.monthlyBudget / 30).toFixed(2));
}

const weekThemes = {
    1: { name: "The Shire âž” Bree", tavern: "ðŸ» The Prancing Pony", desc: "Roll 2 Dice at Bree for 10 Coins" },
    2: { name: "Bree âž” Rivendell", tavern: "ðŸ¡ The Last Homely House", desc: "Roll 2 Dice at Rivendell for 10 Coins" },
    3: { name: "Rivendell âž” Moria", tavern: "âš’ï¸ The Dwarrowdelf Tavern", desc: "Roll 2 Dice in Moria for 10 Coins" },
    4: { name: "Moria âž” Gondor / Mount Doom", tavern: "ðŸ”¥ Mount Doom / Gondor", desc: "Month-End Grand Roll! (3 Dice, 30 Coins)" }
};

// Landmarks coords on map SVG
const landmarkCoords = {
    1: { x: 45, y: 65 },   // Shire
    2: { x: 130, y: 55 },  // Bree
    3: { x: 205, y: 95 },  // Rivendell
    4: { x: 185, y: 155 }, // Moria
    5: { x: 260, y: 175 }, // Rohan
    6: { x: 325, y: 140 }, // Gondor
    7: { x: 355, y: 90 }   // Mt Doom
};

// DOM Elements
const locationBadge = document.getElementById('location-badge');
const dayNumEl = document.getElementById('day-num');
const weekLabel = document.getElementById('week-label');
const bankedCoinsEl = document.getElementById('banked-coins');
const dailyCoinsBadge = document.getElementById('daily-coins-badge');
const spentTodayEl = document.getElementById('spent-today');
const budgetTodayEl = document.getElementById('budget-today');
const progressFill = document.getElementById('progress-fill');
const mapAvatarGroup = document.getElementById('map-avatar-group');
const mapAvatar = document.getElementById('map-avatar');
const trailHighlight = document.getElementById('trail-highlight');
const questMessage = document.getElementById('quest-message');
const notificationBox = document.getElementById('notification-box');
const logCard = document.getElementById('log-card');

const monthlyBudgetInput = document.getElementById('monthly-budget-input');
const setBudgetBtn = document.getElementById('set-budget-btn');
const dailyLimitDisplay = document.getElementById('daily-limit-display');
const monthSpentDisplay = document.getElementById('month-spent-display');

// Tavern Elements
const tavernTitle = document.getElementById('tavern-title');
const tavernDesc = document.getElementById('tavern-desc');
const rollDiceBtn = document.getElementById('roll-dice-btn');
const gameResult = document.getElementById('game-result');
const die1 = document.getElementById('die-1');
const die2 = document.getElementById('die-2');
const die3 = document.getElementById('die-3');

// Stats Elements
const statDaysCamped = document.getElementById('stat-days-camped');
const statCoinsEarned = document.getElementById('stat-coins-earned');
const statAmbushes = document.getElementById('stat-ambushes');
const ledgerHistoryList = document.getElementById('ledger-history-list');

function saveState() {
    localStorage.setItem('monthlyBudget', state.monthlyBudget);
    localStorage.setItem('bankedCoins', state.bankedCoins);
    localStorage.setItem('dailyCoins', state.dailyCoins);
    localStorage.setItem('spentToday', state.spentToday);
    localStorage.setItem('monthSpent', state.monthSpent);
    localStorage.setItem('day', state.day);
    localStorage.setItem('week', state.week);
    localStorage.setItem('isAmbushed', state.isAmbushed);
    localStorage.setItem('treats', JSON.stringify(state.treats));
    localStorage.setItem('history', JSON.stringify(state.history));
    localStorage.setItem('stats', JSON.stringify(state.stats));
}

function updateUI() {
    const dailyLimit = getDailyLimit();

    monthlyBudgetInput.value = state.monthlyBudget;
    dailyLimitDisplay.innerText = `Â£${dailyLimit.toFixed(2)}`;
    budgetTodayEl.innerText = `Â£${dailyLimit.toFixed(2)}`;
    monthSpentDisplay.innerText = `Â£${state.monthSpent.toFixed(2)}`;

    dayNumEl.innerText = state.day;
    weekLabel.innerText = `Week ${state.week}`;
    bankedCoinsEl.innerText = state.bankedCoins;
    spentTodayEl.innerText = `Â£${state.spentToday.toFixed(2)}`;
    dailyCoinsBadge.innerText = `${state.dailyCoins} ðŸª™ in Pouch`;

    // Stats
    statDaysCamped.innerText = state.stats.camps || 0;
    statCoinsEarned.innerText = state.stats.banked || 0;
    statAmbushes.innerText = state.stats.ambushes || 0;

    // Week Theme
    const theme = weekThemes[state.week] || weekThemes[1];
    locationBadge.innerText = `ðŸ“ ${theme.name}`;
    
    // Tavern tab dynamic updates
    if (state.week === 4 && state.day === 7) {
        tavernTitle.innerText = "ðŸŒ‹ Mount Doom (Month-End Game)";
        tavernDesc.innerText = "The Final Quest! Spend 30 Coins for 3 Dice Month-End Roll.";
        rollDiceBtn.innerText = "ðŸŽ² Roll at Mount Doom (Cost: 30 Coins)";
        die3.classList.remove('hidden');
    } else {
        tavernTitle.innerText = theme.tavern;
        tavernDesc.innerText = theme.desc;
        rollDiceBtn.innerText = `ðŸŽ² Roll Dice (Cost: 10 Coins)`;
        die3.classList.add('hidden');
    }

    // Progress Bar
    const remaining = Math.max(0, dailyLimit - state.spentToday);
    const percent = Math.min(100, (remaining / dailyLimit) * 100);
    progressFill.style.width = `${percent}%`;

    // Ambush / Safe Status
    if (state.isAmbushed) {
        progressFill.style.backgroundColor = "var(--crimson)";
        questMessage.innerHTML = `âš ï¸ Orc Ambush! Budget broken. Daily coins lost!`;
        dailyCoinsBadge.innerText = "0 ðŸª™ (Ambushed)";
        logCard.style.borderColor = "var(--crimson)";
    } else {
        progressFill.style.backgroundColor = "var(--forest-green)";
        questMessage.innerHTML = `Marching safely. Pouch: ${state.dailyCoins}/10 Coins`;
        logCard.style.borderColor = "var(--border-ink)";
    }

    renderMapAvatar();
    renderTreats();
    renderLedger();
}

function renderMapAvatar() {
    // Current milestone and next milestone based on day & week
    const step = ((state.week - 1) * 7 + state.day - 1) / 27; // 0 to 1 across 28 days
    const totalPathLength = 28;
    
    // Animate map dots
    const weekIndex = state.week; // 1 to 4
    for (let i = 1; i <= 7; i++) {
        const dotEl = document.querySelector(`#lm-${i} .lm-dot`);
        if (dotEl) {
            if (i < weekIndex) {
                dotEl.setAttribute("fill", "var(--forest-green)");
                dotEl.setAttribute("r", "5");
            } else if (i === weekIndex) {
                dotEl.setAttribute("fill", "var(--ring-gold)");
                dotEl.setAttribute("r", "6");
            } else {
                dotEl.setAttribute("fill", "#c9931a");
                dotEl.setAttribute("r", "4");
            }
        }
    }

    // Position Avatar near active landmark
    const targetLandmark = landmarkCoords[weekIndex] || landmarkCoords[1];
    let offsetDaysX = (state.day - 1) * 2;
    let offsetDaysY = (state.day - 1) * 1.5;

    // Adjust small trail nudge based on day
    const targetX = targetLandmark.x + offsetDaysX;
    const targetY = targetLandmark.y - 15 + offsetDaysY;

    if (mapAvatarGroup) {
        mapAvatarGroup.setAttribute("transform", `translate(${targetX}, ${targetY})`);
    }
}

setBudgetBtn.addEventListener('click', () => {
    const val = parseFloat(monthlyBudgetInput.value);
    if (!isNaN(val) && val > 0) {
        state.monthlyBudget = val;
        saveState();
        updateUI();
        showNotification(`Monthly budget set to Â£${val}. Daily allowance is Â£${getDailyLimit().toFixed(2)}.`, "camp");
    }
});

function showNotification(text, type) {
    notificationBox.className = `notification-box ${type}`;
    notificationBox.innerText = text;
    notificationBox.classList.remove('hidden');
    setTimeout(() => { notificationBox.classList.add('hidden'); }, 4500);
}

document.getElementById('add-spend-btn').addEventListener('click', () => {
    const costInput = document.getElementById('spend-cost');
    const whatInput = document.getElementById('spend-what');
    const cost = parseFloat(costInput.value);
    const what = whatInput.value.trim() || "Provisions";
    const dailyLimit = getDailyLimit();

    if (isNaN(cost) || cost <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    if (state.isAmbushed) {
        state.spentToday += cost;
        state.monthSpent += cost;
        showNotification(`Logged Â£${cost.toFixed(2)} (${what}). Day is already ambushed.`, "ambush");
    } else {
        state.spentToday += cost;
        state.monthSpent += cost;
        state.dailyCoins = Math.max(0, state.dailyCoins - 1);

        if (state.spentToday > dailyLimit) {
            state.isAmbushed = true;
            state.dailyCoins = 0;
            state.stats.ambushes = (state.stats.ambushes || 0) + 1;
            showNotification(`âš ï¸ ORC AMBUSH! Spent Â£${cost.toFixed(2)} on "${what}". Total Â£${state.spentToday.toFixed(2)} exceeds Â£${dailyLimit.toFixed(2)}! All coins lost today.`, "ambush");
        } else {
            showNotification(`Spent Â£${cost.toFixed(2)} on "${what}". 1 Coin lost. Remaining: Â£${(dailyLimit - state.spentToday).toFixed(2)}.`, "spent");
        }
    }

    // Add to history
    state.history.unshift({
        type: 'spend',
        text: `Spent Â£${cost.toFixed(2)}: ${what}`,
        date: new Date().toLocaleDateString()
    });
    if (state.history.length > 20) state.history.pop();

    costInput.value = '';
    whatInput.value = '';
    saveState();
    updateUI();
});

document.getElementById('make-camp-btn').addEventListener('click', () => {
    if (state.isAmbushed) {
        alert("Making Camp after an Ambush. Rest up, clean slate tomorrow!");
        state.history.unshift({ type: 'camp', text: `ðŸ•ï¸ Camped at Day ${state.day} after Orc Ambush (0 Coins banked)`, date: new Date().toLocaleDateString() });
    } else {
        const banked = state.dailyCoins;
        state.bankedCoins += banked;
        state.stats.camps = (state.stats.camps || 0) + 1;
        state.stats.banked = (state.stats.banked || 0) + banked;
        alert(`ðŸ•ï¸ Camp Secured! You safely banked ${banked} Silver Coins to your chest!`);
        state.history.unshift({ type: 'camp', text: `ðŸ•ï¸ Secured Camp: Banked +${banked} Coins`, date: new Date().toLocaleDateString() });
    }

    state.day = state.day >= 7 ? 1 : state.day + 1;
    state.spentToday = 0;
    state.dailyCoins = 10;
    state.isAmbushed = false;

    if (state.day === 1) {
        state.week = state.week >= 4 ? 1 : state.week + 1;
        alert(`ðŸŒ Week Complete! Moving to Week ${state.week}: ${weekThemes[state.week].name}!`);
        if (state.week === 1) state.monthSpent = 0;
    }

    saveState();
    updateUI();
});

document.getElementById('undo-btn').addEventListener('click', () => {
    if (confirm("Reset today's spending to Â£0?")) {
        state.monthSpent = Math.max(0, state.monthSpent - state.spentToday);
        state.spentToday = 0;
        state.dailyCoins = 10;
        state.isAmbushed = false;
        saveState();
        updateUI();
    }
});

rollDiceBtn.addEventListener('click', () => {
    const isMountDoom = (state.week === 4 && state.day === 7);
    const cost = isMountDoom ? 30 : 10;

    if (state.bankedCoins < cost) {
        alert(`You need ${cost} Coins! You only have ${state.bankedCoins}.`);
        return;
    }

    if (isMountDoom && state.monthSpent > state.monthlyBudget) {
        alert("âš ï¸ You exceeded your monthly budget! Mount Doom is closed to overspenders.");
        return;
    }

    state.bankedCoins -= cost;
    gameResult.classList.remove('hidden');
    gameResult.innerHTML = "ðŸŽ² Rolling dice across the tavern floor...";

    // Shake animation
    die1.classList.add('rolling');
    die2.classList.add('rolling');
    if (isMountDoom) die3.classList.add('rolling');

    setTimeout(() => {
        die1.classList.remove('rolling');
        die2.classList.remove('rolling');
        if (isMountDoom) die3.classList.remove('rolling');

        const d1 = Math.floor(Math.random() * 6) + 1;
        const d2 = Math.floor(Math.random() * 6) + 1;
        const diceGlyphs = ["âš€", "âš", "âš‚", "âšƒ", "âš„", "âš…"];

        die1.innerText = diceGlyphs[d1 - 1];
        die2.innerText = diceGlyphs[d2 - 1];

        if (isMountDoom) {
            const d3 = Math.floor(Math.random() * 6) + 1;
            die3.innerText = diceGlyphs[d3 - 1];
            const total = d1 + d2 + d3;
            const matches = state.treats.legendary;
            const reward = matches.length > 0 ? matches[Math.floor(Math.random() * matches.length)].name : "Grand Reward of Choice!";
            
            gameResult.innerHTML = `
                <div style="color: var(--ring-gold); font-weight: bold; font-size: 1.1rem;">ðŸŒ‹ MOUNT DOOM CONQUERED!</div>
                <div>Rolled: ${d1} + ${d2} + ${d3} = <strong>${total}</strong></div>
                <div style="color: var(--forest-green); margin-top: 6px;">
                    ðŸ‘‘ You earned Legendary Spoils:<br>âœ¨ <strong>${reward}</strong> âœ¨
                </div>
            `;
            state.history.unshift({ type: 'tavern', text: `ðŸŒ‹ Conquered Mount Doom! Won: ${reward}`, date: new Date().toLocaleDateString() });
        } else {
            const total = d1 + d2;
            let tier = "common";
            if ([3, 4, 10, 11].includes(total)) {
                tier = "rare";
            } else if ([2, 12].includes(total)) {
                tier = "epic";
            }
            const matches = state.treats[tier];
            const reward = matches.length > 0 ? matches[Math.floor(Math.random() * matches.length)].name : "A free beverage!";
            
            gameResult.innerHTML = `
                <div>Rolled: ${d1} + ${d2} = <strong>${total}</strong></div>
                <div style="color: var(--forest-green); margin-top: 6px;">
                    ðŸŽ‰ Won a <strong>${tier.toUpperCase()}</strong> Treat:<br>âœ¨ <strong>${reward}</strong> âœ¨
                </div>
            `;
            state.history.unshift({ type: 'tavern', text: `ðŸŽ² Tavern Roll: ${total} (${tier.toUpperCase()}) -> ${reward}`, date: new Date().toLocaleDateString() });
        }
        saveState();
        updateUI();
    }, 800);
});

// Navigation Bottom Tabs
document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));

        btn.classList.add('active');
        const tabId = btn.dataset.tab;
        document.getElementById(`tab-${tabId}`).classList.add('active');
        state.activeTab = tabId;
    });
});

// Treat Vault Tabs
document.querySelectorAll('.vault-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.vault-tabs .tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.vaultTab = btn.dataset.tier;
        renderTreats();
    });
});

function renderTreats() {
    const list = document.getElementById('treat-list');
    list.innerHTML = '';
    const items = state.treats[state.vaultTab] || [];
    if (items.length === 0) {
        list.innerHTML = `<div class="section-desc" style="text-align: center; margin-top: 8px;">No treats in this tier.</div>`;
        return;
    }
    items.forEach(t => {
        const item = document.createElement('div');
        item.className = 'treat-item';
        item.innerHTML = `<span>${t.name}</span><button class="delete-treat-btn" onclick="deleteTreat('${state.vaultTab}', ${t.id})">Ã—</button>`;
        list.appendChild(item);
    });
}

window.deleteTreat = function(tier, id) {
    state.treats[tier] = state.treats[tier].filter(t => t.id !== id);
    saveState();
    renderTreats();
};

document.getElementById('add-treat-btn').addEventListener('click', () => {
    const input = document.getElementById('new-treat-name');
    const name = input.value.trim();
    if (name) {
        state.treats[state.vaultTab].push({ id: Date.now(), name });
        input.value = '';
        saveState();
        renderTreats();
    }
});

function renderLedger() {
    ledgerHistoryList.innerHTML = '';
    if (state.history.length === 0) {
        ledgerHistoryList.innerHTML = `<div class="empty-history">No entries recorded in the chronicle yet.</div>`;
        return;
    }
    state.history.forEach(item => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `<span>${item.text}</span><span style="color: #887;">${item.date}</span>`;
        ledgerHistoryList.appendChild(div);
    });
}

// Test Controls
document.getElementById('force-next-day').addEventListener('click', () => {
    state.day = state.day >= 7 ? 1 : state.day + 1;
    state.spentToday = 0;
    state.dailyCoins = 10;
    state.isAmbushed = false;
    if (state.day === 1) state.week = state.week >= 4 ? 1 : state.week + 1;
    saveState();
    updateUI();
});

document.getElementById('force-next-week').addEventListener('click', () => {
    state.week = state.week >= 4 ? 1 : state.week + 1;
    state.day = 1;
    state.spentToday = 0;
    state.dailyCoins = 10;
    state.isAmbushed = false;
    saveState();
    updateUI();
});

updateUI();