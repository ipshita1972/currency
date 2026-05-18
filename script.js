const OPEN_ER_API_URL = "https://open.er-api.com/v6/latest";
const FRANKFURTER_API_URL = "https://api.frankfurter.app/latest";
let dropdowns, btn, form, fromCurr, toCurr, msg;

window.addEventListener("DOMContentLoaded", () => {
    dropdowns = document.querySelectorAll(".dropdown select");
    btn = document.querySelector("#exchangeBtn");
    form = document.querySelector("form");
    fromCurr = document.querySelector(".from select");
    toCurr = document.querySelector(".to select");
    msg = document.querySelector(".msg");

    // to track down all country codes
    for (let select of dropdowns) {
        for (let currCode in countryList) {
            let newOption = document.createElement("option");
            newOption.innerText = currCode;
            newOption.value = currCode;
            if (select.name === "from" && currCode === "USD") {
                newOption.selected = "selected";
            } else if (select.name === "to" && currCode === "INR") {
                newOption.selected = "selected";
            }
            select.append(newOption);
        }
        select.addEventListener("change", (evt) => {
            updateFlag(evt.target);
            updateExchangeRate();
        });
    }

    if (form) {
        form.addEventListener("submit", (evt) => {
            evt.preventDefault();
            updateExchangeRate();
        });
    }

    if (btn) {
        btn.addEventListener("click", (evt) => {
            evt.preventDefault();
            updateExchangeRate();
        });
    }

    updateExchangeRate();
});

const updateExchangeRate = async () => {
    let amount = document.querySelector(".amount input");
    let amtVal = Number(amount.value);
    if (!amtVal || amtVal < 0) {
        amtVal = 1;
        amount.value = "1";
    }
    const from = fromCurr.value;
    const to = toCurr.value;
    msg.innerText = "Fetching exchange rate...";

    const fetchOpenErApi = async () => {
        const URL = `${OPEN_ER_API_URL}/${from}`;
        const response = await fetch(URL);
        if (!response.ok) {
            throw new Error(`OpenER fetch failed: ${response.status}`);
        }
        const data = await response.json();
        if (data.result !== "success" || !data.rates) {
            throw new Error(`OpenER invalid response`);
        }
        const rate = data.rates[to];
        if (rate === undefined) {
            throw new Error(`OpenER rate not found for ${to}`);
        }
        return rate;
    };

    const fetchFrankfurterApi = async () => {
        const URL = `${FRANKFURTER_API_URL}?from=${from}&to=${to}`;
        const response = await fetch(URL);
        if (!response.ok) {
            throw new Error(`Frankfurter fetch failed: ${response.status}`);
        }
        const data = await response.json();
        if (!data.rates || data.rates[to] === undefined) {
            throw new Error(`Frankfurter rate not found for ${to}`);
        }
        return data.rates[to];
    };

    try {
        let rate;
        try {
            rate = await fetchOpenErApi();
        } catch (primaryError) {
            console.warn("OpenER API failed, trying Frankfurter API...", primaryError);
            rate = await fetchFrankfurterApi();
        }
        const finalAmount = (amtVal * rate).toFixed(4);
        msg.innerText = `${amtVal} ${from} = ${finalAmount} ${to}`;
    } catch (error) {
        console.error(error);
        msg.innerText = `Unable to fetch rate for ${from} → ${to}: ${error.message}`;
    }
};

const updateFlag = (element) => {
    let currCode = element.value;
    let countryCode = countryList[currCode];
    let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`;
    let img = element.parentElement.querySelector("img");
    img.src = newSrc;
};

