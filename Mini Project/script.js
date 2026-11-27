// ============================================
// Bento
// Loads data.json, then builds every section.
// ============================================

const MEALS = ["breakfast", "lunch", "dinner"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

let messes = [];
let discounts = [];

// What the student has picked
let selectedMess = "";
let selectedMeals = ["lunch", "dinner"];
let selectedDays = 26;
let selectedDay = getTodayName();


// ============================================
// 1. SMALL HELPERS
// ============================================

function formatRupees(amount) {
    return "₹" + Math.round(amount).toLocaleString("en-IN");
}

function capitalize(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
}

function getTodayName() {
    // getDay() gives 0 for Sunday, so shift it to start the week on Monday
    const index = (new Date().getDay() + 6) % 7;
    return DAYS[index];
}

function getDateNumber(dayName) {
    const date = new Date();
    const difference = DAYS.indexOf(dayName) - DAYS.indexOf(getTodayName());
    date.setDate(date.getDate() + difference);
    return date.getDate();
}

function getMess(id) {
    return messes.find(function (mess) {
        return mess.id === id;
    });
}

function servesMeal(mess, meal) {
    return mess.prices[meal] !== undefined;
}

function getChosenMeals(mess) {
    return selectedMeals.filter(function (meal) {
        return servesMeal(mess, meal);
    });
}

function getDish(mess, day, meal) {
    const dayMenu = mess.menu[day];
    if (dayMenu && dayMenu[meal]) {
        return dayMenu[meal];
    }
    return "Menu not listed";
}

// The plan whose meals match what the student picked, if there is one
function getMatchingPlan(mess) {
    const chosen = getChosenMeals(mess);
    return mess.plans.find(function (plan) {
        return plan.meals.length === chosen.length && plan.meals.every(function (meal) {
            return chosen.includes(meal);
        });
    });
}


// ============================================
// 2. BILL CALCULATION
// ============================================

function getDiscount(days) {
    let best = null;
    discounts.forEach(function (rule) {
        if (days >= rule.minDays && (best === null || rule.percent > best.percent)) {
            best = rule;
        }
    });
    return best;
}

function getNextDiscount(days) {
    let next = null;
    discounts.forEach(function (rule) {
        if (days < rule.minDays && (next === null || rule.minDays < next.minDays)) {
            next = rule;
        }
    });
    return next;
}

function calculateBill(mess) {
    const meals = getChosenMeals(mess);
    let perDay = 0;
    meals.forEach(function (meal) {
        perDay += mess.prices[meal];
    });

    const subtotal = perDay * selectedDays;
    const discount = getDiscount(selectedDays);
    let saved = 0;
    if (discount) {
        saved = Math.round(subtotal * discount.percent / 100);
    }

    return {
        meals: meals,
        subtotal: subtotal,
        discount: discount,
        saved: saved,
        total: subtotal - saved
    };
}


// ============================================
// 3. HERO
// ============================================

function showHeroStats() {
    document.getElementById("todayName").textContent = getTodayName();
    document.getElementById("statMesses").textContent = messes.length;

    // Cheapest price of each meal across all messes
    let cheapestOverall = Infinity;
    MEALS.forEach(function (meal) {
        let cheapest = Infinity;
        messes.forEach(function (mess) {
            if (servesMeal(mess, meal) && mess.prices[meal] < cheapest) {
                cheapest = mess.prices[meal];
            }
        });
        document.getElementById("from" + capitalize(meal)).textContent = formatRupees(cheapest);
        cheapestOverall = Math.min(cheapestOverall, cheapest);
    });
    document.getElementById("statCheapest").textContent = formatRupees(cheapestOverall);

    let biggest = 0;
    discounts.forEach(function (rule) {
        biggest = Math.max(biggest, rule.percent);
    });
    document.getElementById("statDiscount").textContent = biggest + "%";
}


// ============================================
// 4. PICK YOUR MESS (the thali)
// ============================================

function showThali() {
    const thali = document.getElementById("thali");
    thali.querySelectorAll(".katori").forEach(function (katori) {
        katori.remove();
    });

    messes.forEach(function (mess, index) {
        const katori = document.createElement("button");
        katori.type = "button";
        katori.className = "katori katori-" + index;
        if (mess.id === selectedMess) {
            katori.classList.add("active");
        }
        katori.innerHTML = `<b>${mess.short}</b><span>${mess.cuisine}</span>`;
        katori.addEventListener("click", function () {
            selectMess(mess.id);
        });
        thali.appendChild(katori);
    });

    showMessDetail();
}

function showMessDetail() {
    const mess = getMess(selectedMess);
    const plan = getMatchingPlan(mess);
    const detail = document.getElementById("messDetail");

    let priceRows = "";
    MEALS.forEach(function (meal) {
        if (servesMeal(mess, meal)) {
            priceRows += `
                <div class="price-row">
                    <span class="meal-name">${capitalize(meal)}</span>
                    <span class="meal-time">${mess.timings[meal]}</span>
                    <span class="dots"></span>
                    <span class="meal-price">${formatRupees(mess.prices[meal])}</span>
                </div>`;
        } else {
            priceRows += `
                <div class="price-row not-served">
                    <span class="meal-name">${capitalize(meal)}</span>
                    <span class="meal-time">Not served</span>
                    <span class="dots"></span>
                    <span class="meal-price">—</span>
                </div>`;
        }
    });

    let tags = "";
    mess.tags.forEach(function (tag) {
        tags += `<span>${tag}</span>`;
    });

    detail.innerHTML = `
        <h3>${mess.name}</h3>
        <p class="mess-meta">${mess.type} · ${mess.cuisine} · ${mess.area}</p>
        <div class="tags">${tags}</div>
        <div class="price-board">${priceRows}</div>
        <div id="planList" class="plan-list"></div>`;

    // Plans are buttons, so they get click events
    const planList = document.getElementById("planList");
    mess.plans.forEach(function (p) {
        let perDay = 0;
        p.meals.forEach(function (meal) {
            perDay += mess.prices[meal];
        });

        const button = document.createElement("button");
        button.type = "button";
        button.className = "plan";
        if (plan && plan.id === p.id) {
            button.classList.add("active");
        }
        button.innerHTML = `
            <span class="diamond"></span>
            <span><b>${p.name}</b><small>${p.note}</small></span>
            <span class="plan-price">${formatRupees(perDay)}/day</span>`;
        button.addEventListener("click", function () {
            selectedMeals = p.meals.slice();
            showEverything();
        });
        planList.appendChild(button);
    });
}


// ============================================
// 5. BILL (controls + receipt)
// ============================================

function showBillControls() {
    const mess = getMess(selectedMess);

    const messBox = document.getElementById("billMess");
    messBox.innerHTML = "";
    messes.forEach(function (m) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "option";
        if (m.id === selectedMess) {
            button.classList.add("active");
        }
        button.textContent = m.short;
        button.addEventListener("click", function () {
            selectMess(m.id);
        });
        messBox.appendChild(button);
    });

    const mealBox = document.getElementById("billMeals");
    mealBox.innerHTML = "";
    MEALS.forEach(function (meal) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "option";
        if (!servesMeal(mess, meal)) {
            button.disabled = true;
            button.textContent = capitalize(meal);
        } else {
            button.textContent = capitalize(meal) + " · " + formatRupees(mess.prices[meal]);
            if (selectedMeals.includes(meal)) {
                button.classList.add("active");
            }
        }
        button.addEventListener("click", function () {
            toggleMeal(meal);
        });
        mealBox.appendChild(button);
    });

    // Highlight the quick-day button that matches the slider
    document.querySelectorAll("[onclick^='setDays']").forEach(function (button) {
        const value = parseInt(button.getAttribute("onclick").match(/\d+/)[0]);
        button.classList.toggle("active", value === selectedDays);
    });

    const range = document.getElementById("daysRange");
    range.value = selectedDays;
    // Colour the slider up to the thumb
    range.style.background = "linear-gradient(to right, #c92a63 " + ((selectedDays - 1) / 30 * 100) + "%, #d5ddd8 0)";
    document.getElementById("daysValue").textContent = selectedDays;
}

function showReceipt() {
    const mess = getMess(selectedMess);
    const bill = calculateBill(mess);
    const plan = getMatchingPlan(mess);

    document.getElementById("receiptName").textContent = mess.name;

    let planName = "No meals picked";
    if (plan) {
        planName = plan.name + " plan";
    } else if (bill.meals.length > 0) {
        planName = bill.meals.map(capitalize).join(" + ");
    }
    document.getElementById("receiptPlan").textContent = planName + " · " + selectedDays + " days";

    let lines = "";
    bill.meals.forEach(function (meal) {
        lines += `<div><span>${capitalize(meal)} ${formatRupees(mess.prices[meal])} × ${selectedDays}</span><span>${formatRupees(mess.prices[meal] * selectedDays)}</span></div>`;
    });
    if (bill.discount) {
        lines += `<div class="saving"><span>${bill.discount.label} discount ${bill.discount.percent}%</span><span>− ${formatRupees(bill.saved)}</span></div>`;
    }
    document.getElementById("receiptLines").innerHTML = lines;
    document.getElementById("receiptTotal").textContent = formatRupees(bill.total);

    const note = document.getElementById("receiptNote");
    const next = getNextDiscount(selectedDays);
    if (bill.meals.length === 0) {
        note.textContent = "Pick at least one meal.";
    } else if (next) {
        const more = next.minDays - selectedDays;
        note.textContent = "Eat " + more + " more day" + (more > 1 ? "s" : "") + " and save " + next.percent + "%.";
    } else {
        note.textContent = "You're getting the best discount: " + formatRupees(bill.saved) + " saved.";
    }

    showStub(mess, bill, planName);
}

function toggleMeal(meal) {
    if (selectedMeals.includes(meal)) {
        selectedMeals = selectedMeals.filter(function (m) {
            return m !== meal;
        });
    } else {
        selectedMeals.push(meal);
    }
    // Keep breakfast, lunch, dinner in order
    selectedMeals = MEALS.filter(function (m) {
        return selectedMeals.includes(m);
    });
    showEverything();
}

function setDays(value) {
    selectedDays = value;
    showBillControls();
    showReceipt();
    saveSelection();
}


// ============================================
// 6. WEEKLY MENU
// ============================================

function showWeek() {
    const mess = getMess(selectedMess);
    document.getElementById("weekTitle").textContent = "Seven days at " + mess.short + ".";

    const stamps = document.getElementById("stamps");
    stamps.innerHTML = "";
    DAYS.forEach(function (day) {
        const stamp = document.createElement("button");
        stamp.type = "button";
        stamp.className = "stamp";
        if (day === selectedDay) {
            stamp.classList.add("active");
        }
        const top = day === getTodayName() ? "Today" : day.slice(0, 3);
        stamp.innerHTML = `<small>${top}</small><b>${getDateNumber(day)}</b>`;
        stamp.addEventListener("click", function () {
            selectedDay = day;
            showWeek();
        });
        stamps.appendChild(stamp);
    });

    let rows = "";
    MEALS.forEach(function (meal) {
        if (servesMeal(mess, meal)) {
            rows += `
                <div class="menu-row">
                    <span class="menu-meal">${capitalize(meal)}<small>${mess.timings[meal]}</small></span>
                    <span class="menu-dish">${getDish(mess, selectedDay, meal)}</span>
                    <span class="menu-price">${formatRupees(mess.prices[meal])}</span>
                </div>`;
        }
    });
    document.getElementById("menuRows").innerHTML = rows;
}


// ============================================
// 7. SIGN UP
// ============================================

function showStub(mess, bill, planName) {
    document.getElementById("stub").innerHTML = `
        <div>
            <p class="kicker">Your plan</p>
            <p class="stub-mess">${mess.name}</p>
            <p class="stub-small">${planName} · ${selectedDays} days</p>
        </div>
        <div>
            <p class="stub-amount">${formatRupees(bill.total)}</p>
            <p class="stub-small">this month, paid at the mess</p>
            <a href="#bill" class="stub-link">Change plan</a>
        </div>`;
}

const nameRegex = /^[A-Za-z]+(?:\s[A-Za-z]+)*$/;
const mobileRegex = /^[6-9]\d{9}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

document.getElementById("signupForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const email = document.getElementById("email").value.trim();
    let isValid = true;

    document.querySelectorAll(".error").forEach(function (error) {
        error.textContent = "";
    });

    if (fullName === "") {
        document.getElementById("nameError").textContent = "Full name is required.";
        isValid = false;
    } else if (!nameRegex.test(fullName)) {
        document.getElementById("nameError").textContent = "Use letters and single spaces only.";
        isValid = false;
    }

    if (!mobileRegex.test(mobile)) {
        document.getElementById("mobileError").textContent = "Enter a 10-digit number starting with 6, 7, 8 or 9.";
        isValid = false;
    }

    if (!emailRegex.test(email)) {
        document.getElementById("emailError").textContent = "Enter an email like you@example.com.";
        isValid = false;
    }

    const mess = getMess(selectedMess);
    if (getChosenMeals(mess).length === 0) {
        document.getElementById("nameError").textContent = "Pick at least one meal in the bill section first.";
        isValid = false;
    }

    if (isValid) {
        document.getElementById("signupForm").style.display = "none";
        const confirmation = document.getElementById("confirmation");
        confirmation.style.display = "block";
        confirmation.innerHTML = `
            <p class="kicker">Confirmed</p>
            <h3>You're in, ${fullName.split(" ")[0]}.</h3>
            <p>Show this at ${mess.name} on your first day. Pay the mess directly.</p>`;
    }
});


// ============================================
// 8. SAVE AND LOAD THE SELECTION (localStorage)
// ============================================

function saveSelection() {
    const selection = { mess: selectedMess, meals: selectedMeals, days: selectedDays };
    try {
        localStorage.setItem("bentoSelection", JSON.stringify(selection));
    } catch (err) {
        // Storage can be blocked (private window). The page still works.
    }
}

function loadSelection() {
    try {
        const saved = JSON.parse(localStorage.getItem("bentoSelection"));
        if (saved && getMess(saved.mess)) {
            selectedMess = saved.mess;
            selectedMeals = saved.meals;
            selectedDays = saved.days;
        }
    } catch (err) {
        // Ignore a broken or missing saved value
    }
}


// ============================================
// 9. SELECT A MESS / REDRAW EVERYTHING
// ============================================

function selectMess(id) {
    selectedMess = id;
    const mess = getMess(id);
    // If the new mess serves none of the picked meals, use its first plan
    if (getChosenMeals(mess).length === 0) {
        selectedMeals = mess.plans[0].meals.slice();
    }
    showEverything();
}

function showEverything() {
    showThali();
    showBillControls();
    showReceipt();
    showWeek();
    saveSelection();
}


// ============================================
// 10. LOAD data.json AND START
// ============================================

async function loadData() {
    try {
        const response = await fetch("data.json");
        if (!response.ok) {
            throw new Error("Could not load data.json");
        }
        const data = await response.json();
        messes = data.messes;
        discounts = data.discounts;
        selectedMess = messes[0].id;

        loadSelection();
        showHeroStats();
        showEverything();
    } catch (err) {
        const error = document.getElementById("loadError");
        error.style.display = "block";
        error.textContent = "Menus could not be loaded. Open the site through a local server (for example VS Code Live Server). Browsers block fetch() on file:// pages.";
    }
}

document.getElementById("daysRange").addEventListener("input", function () {
    setDays(parseInt(this.value));
});

loadData();
