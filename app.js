let state = {
    monthlyBudget: parseFloat(localStorage.getItem('monthlyBudget')) || 250.00,
    bankedCoins: parseInt(localStorage.getItem('bankedCoins')) || 0,
    dailyCoins: parseInt(localStorage.getItem('dailyCoins')) || 10,
    spentToday: parseFloat(localStorage.getItem('spentToday')) || 0.00,
    monthSpent: parseFloat(localStorage.getItem('monthSpent')) || 0.00,
    day: parseInt(localStorage.getItem('day')) || 1,
    week: parseInt(localStorage.getItem('week')) || 1,
    isAmbushed: localStorage.getItem('isAmbushed') === 'true',
    activeTab: 'common',
    treats: JSON.parse(localStorage.getItem('treats')) || {
        common: [{ id: 1, name: "â˜• Fancy Tavern Coffee / Ale" }, { id: 2, name: "ðŸª Shire Bakery Sweet" }],
        rare: [{ id: 3, name: "ðŸ• Takeaway Pizza Night" }, { id: 4, name: "ðŸŽ¬ Cinema Ticket" }],
        epic: [{ id: 5, name: "ðŸŽ Treat of Choice (Â£25 value)" }],
        legendary: [{ id: 6, name: "ðŸ‘‘ Epic Celebration Feast / Big Wishlist Item" }]
    }
};

function getDailyLimit() { return parseFloat((state.monthlyBudget / 30).toFixed(2)); }

const weekThemes = {
    1: { name: "The Shire âž” Bree", tavern: "ðŸ» The Prancing Pony", desc: "Roll 2 Dice at Bree for 10 Coins" },
    2: { name: "Bree âž” Rivendell", tavern: "ðŸ¡ The Last Homely House", desc: "Roll 2 Dice at Rivendell for 10 Coins" },
    3: { name: "Rivendell âž” Moria", tavern: "âš’ï¸ The Dwarrowdelf Tavern", desc: "Roll 2 Dice in Moria for 10 Coins" },
    4: { name: "Moria âž” Gondor / Mount Doom", tavern: "ðŸ”¥ Mount Doom / Gondor", desc: "Month-End Grand Roll! (3 Dice, 30 Coins)" }
};

const locationBadge = document.getElementById('location-badge');
const dayNumEl = document.getElementById('day-num');
const weekLabel = document.getElementById('week-label');
const bankedCoinsEl = document.getElementById('banked-coins');
const dailyCoinsBadge = document.getElementById('daily-coins-badge');
const spentTodayEl = document.getElementById('spent-today');
const budgetTodayEl = document.getElementById('budget-today');
const progressFill = document.getElementById('progress-fill');
const avatar = document.getElementById('avatar');
const questMessage = document.getElementById('quest-message');
const notificationBox = document.getElementById('notification-box');
const logCard = document.getElementById('log-card');
const monthlyBudgetInput = document.getElementById('monthly-budget-input');
const setBudgetBtn = document.getElementById('set-budget-btn');
const dailyLimitDisplay = document.getElementById('daily-limit-display');
const monthSpentDisplay = document.getElementById('month-spent-display');
const tavernTitle = document.getElementById('tavern-title');
const tavernDesc = document.getElementById('tavern-desc');
const rollDiceBtn = document.getElementById('roll-dice-btn');
const gameResult = document.getElementById('game-result');
const die1 = document.getElementById('die-1');
const die2 = document.getElementById('die-2');
const die3 = document.getElementById('die-3');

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
}

function renderMap() {
    const dotsContainer = document.getElementById('milestone-dots');
    dotsContainer.innerHTML = '';
    for (let i = 1; i <= 7; i++) {
        const dot = document.createElement('div');
        dot.className = `dot ${i <= state.day ? 'active' : ''}`;
        dotsContainer.appendChild(dot);
    }
    const percentage = ((state.day - 1) / 6) * 85 + 5;
    avatar.style.left = `${percentage}%`;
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

    const theme = weekThemes[state.week] || weekThemes[1];
    locationBadge.innerText = `ðŸ“ ${theme.name}`;
    
    if (state.week === 4 && state.day === 7) {
        tavernTitle.innerText = "ðŸ”¥ Mount Doom (Month-End Game)";
        tavernDesc.innerText = "The Final Quest! Spend 30 Coins for 3 Dice Month-End Roll.";
        rollDiceBtn.innerText = "ðŸŽ² Roll at Mount Doom (Cost: 30 Coins)";
        die3.classList.remove('hidden');
    } else {
        tavernTitle.innerText = theme.tavern;
        tavernDesc.innerText = theme.desc;
        rollDiceBtn.innerText = "ðŸŽ² Roll Dice (Cost: 10 Coins)";
        die3.classList.add('hidden');
    }

    const remaining = Math.max(0, dailyLimit - state.spentToday);
    const percent = Math.min(100, (remaining / dailyLimit) * 100);
    progressFill.style.width = `${percent}%`;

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

    renderMap();
    renderTreats();
}

setBudgetBtn.addEventListener('click', () => {
    const val = parseFloat(monthlyBudgetInput.value);
    if (!isNaN(val) && val > 0) {
        state.monthlyBudget = val;
        saveState();
        updateUI();
        showNotification(`Monthly budget updated to Â£${val}. Daily limit: Â£${getDailyLimit().toFixed(2)}.`, "camp");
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
            showNotification(`âš ï¸ ORC AMBUSH! Spent Â£${cost.toFixed(2)} on "${what}". Total Â£${state.spentToday.toFixed(2)} exceeds Â£${dailyLimit.toFixed(2)}! All coins lost today.`, "ambush");
        } else {
            showNotification(`Spent Â£${cost.toFixed(2)} on "${what}". 1 Coin lost. Remaining: Â£${(dailyLimit - state.spentToday).toFixed(2)}.`, "spent");
        }
    }

    costInput.value = '';
    whatInput.value = '';
    saveState();
    updateUI();
});

document.getElementById('make-camp-btn').addEventListener('click', () => {
    if (state.isAmbushed) {
        alert("Making Camp after an Ambush. Rest up, clean slate tomorrow!");
        state.day = state.day >= 7 ? 1 : state.day + 1;
        state.spentToday = 0;
        state.dailyCoins = 10;
        state.isAmbushed = false;
    } else {
        const banked = state.dailyCoins;
        state.bankedCoins += banked;
        alert(`ðŸ•ï¸ Camp Secured! You safely banked ${banked} Silver Coins to your chest!`);
        state.day = state.day >= 7 ? 1 : state.day + 1;
        state.spentToday = 0;
        state.dailyCoins = 10;
        state.isAmbushed = false;
    }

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

    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const diceGlyphs = ["âš€", "âš", "âš‚", "âšƒ", "âš„", "âš…"];

    setTimeout(() => {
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
        }
        saveState();
        updateUI();
    }, 800);
});

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.activeTab = btn.dataset.tier;
        renderTreats();
    });
});

function renderTreats() {
    const list = document.getElementById('treat-list');
    list.innerHTML = '';
    const items = state.treats[state.activeTab] || [];
    if (items.length === 0) {
        list.innerHTML = `<div class="section-desc" style="text-align: center; margin-top: 8px;">No treats in this tier.</div>`;
        return;
    }
    items.forEach(t => {
        const item = document.createElement('div');
        item.className = 'treat-item';
        item.innerHTML = `<span>${t.name}</span><button class="delete-treat-btn" onclick="deleteTreat('${state.activeTab}', ${t.id})">Ã—</button>`;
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
        state.treats[state.activeTab].push({ id: Date.now(), name });
        input.value = '';
        saveState();
        renderTreats();
    }
});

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

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('SW Registered!', reg))
            .catch(err => console.error('SW Failed!', err));
    });
}