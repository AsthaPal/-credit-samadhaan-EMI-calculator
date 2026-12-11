const emiForm = document.getElementById("emiForm");
const amountInput = document.getElementById("amount");
const rateInput = document.getElementById("rate");
const tenureInput = document.getElementById("tenure");
const errorMessage = document.getElementById("errorMessage");
const resultSection = document.getElementById("resultSection");
const calculateButton = document.getElementById("calculateButton");
const languageButton = document.getElementById("languageButton");
const themeButton = document.getElementById("themeButton");

let currentLanguage = "en";
let lastError = "";


function formatIndianInput(value, allowDecimal) {
   
    value = value.replace(/,/g, "").replace(/[^\d.-]/g, "");

    let parts = value.split(".");
    let number = parts[0];

    
    if (number.startsWith("-")) {
        number = "-" + number.slice(1).replace(/-/g, "");
    } else {
        number = number.replace(/-/g, "");
    }

    let result = number;

    if (number !== "" && number !== "-") {
        let isNegative = number.startsWith("-");
        let digits = isNegative ? number.slice(1) : number;

        result = Number(digits).toLocaleString("en-IN");

        if (isNegative) {
            result = "-" + result;
        }
    }

   
    if (allowDecimal && parts.length > 1) {
        result = result + "." + parts.slice(1).join("");
    }

    return result;
}

function enableIndianFormatting(input, allowDecimal) {
    input.addEventListener("input", function () {
        let oldPosition = input.selectionStart;
        let oldLength = input.value.length;

        input.value = formatIndianInput(input.value, allowDecimal);

        let diff = input.value.length - oldLength;
        let newPosition = Math.max(0, oldPosition + diff);
        input.setSelectionRange(newPosition, newPosition);
    });
}

enableIndianFormatting(amountInput, false);
enableIndianFormatting(rateInput, true);
enableIndianFormatting(tenureInput, false);


function getNumericValue(input) {
    return Number(input.value.replace(/,/g, ""));
}

function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
}


languageButton.addEventListener("click", function () {
    if (currentLanguage === "en") {
        currentLanguage = "hi";
    } else {
        currentLanguage = "en";
    }

    document.querySelectorAll("[data-en][data-hi]").forEach(function (element) {
        element.textContent = element.getAttribute("data-" + currentLanguage);
    });

    document.querySelectorAll("[data-placeholder-en][data-placeholder-hi]").forEach(function (input) {
        input.placeholder = input.getAttribute("data-placeholder-" + currentLanguage);
    });

    if (currentLanguage === "en") {
        languageButton.textContent = "हिन्दी";
    } else {
        languageButton.textContent = "English";
    }

    if (!resultSection.hidden) {
        updateLoanTip(getNumericValue(rateInput));
    }

    if (!errorMessage.hidden) {
        showError(lastError);
    }
});



themeButton.addEventListener("click", function () {
    document.body.classList.toggle("dark-theme");

    if (document.body.classList.contains("dark-theme")) {
        themeButton.textContent = "☀ Light";
    } else {
        themeButton.textContent = "🌙 Dark";
    }
});


function showError(error) {
    const messages = {
        empty: {
            en: "Please fill in all three fields.",
            hi: "कृपया तीनों फ़ील्ड भरें।"
        },
        amount: {
            en: "Please enter a valid loan amount.",
            hi: "कृपया सही लोन राशि दर्ज करें।"
        },
        rate: {
            en: "Please enter an interest rate between 0 and 30%.",
            hi: "कृपया 0 से 30% के बीच ब्याज दर दर्ज करें।"
        },
        tenure: {
            en: "Please enter a loan tenure between 1 and 30 years.",
            hi: "कृपया 1 से 30 वर्षों के बीच लोन की अवधि दर्ज करें।"
        }
    };

    lastError = error;
    errorMessage.textContent = messages[error][currentLanguage];
    errorMessage.hidden = false;
}

function updateLoanTip(annualRate) {
    const loanTip = document.getElementById("loanTip");

    if (annualRate === 0) {
        if (currentLanguage === "en") {
            loanTip.textContent = "There is no interest in this calculation, so you only repay the loan amount.";
        } else {
            loanTip.textContent = "इस गणना में कोई ब्याज नहीं है, इसलिए आपको केवल लोन की राशि चुकानी होगी।";
        }
    } else {
        if (currentLanguage === "en") {
            loanTip.textContent = "A longer loan tenure can reduce your monthly EMI, but it may increase the total interest you pay.";
        } else {
            loanTip.textContent = "लोन की अवधि बढ़ाने से मासिक EMI कम हो सकती है, लेकिन कुल ब्याज बढ़ सकता है।";
        }
    }
}


[amountInput, rateInput, tenureInput].forEach(function (input) {
    input.addEventListener("input", function () {
        calculateButton.disabled = false;
        resultSection.hidden = true;
        errorMessage.hidden = true;
    });
});


emiForm.addEventListener("submit", function (event) {
    event.preventDefault();

    resultSection.hidden = true;
    errorMessage.hidden = true;

    let principal = getNumericValue(amountInput);
    let annualRate = getNumericValue(rateInput);
    let years = getNumericValue(tenureInput);

    
    if (amountInput.value.trim() === "" || rateInput.value.trim() === "" || tenureInput.value.trim() === "") {
        showError("empty");
        return;
    }

    if (!Number.isSafeInteger(principal) || principal <= 0) {
        showError("amount");
        return;
    }

    if (isNaN(annualRate) || annualRate < 0 || annualRate > 30) {
        showError("rate");
        return;
    }

    if (!Number.isInteger(years) || years < 1 || years > 30) {
        showError("tenure");
        return;
    }

    
    let monthlyRate = annualRate / 12 / 100;
    let months = years * 12;
    let monthlyEMI;

    if (monthlyRate === 0) {
        monthlyEMI = principal / months;
    } else {
        let power = Math.pow(1 + monthlyRate, months);
        monthlyEMI = (principal * monthlyRate * power) / (power - 1);
    }

    let totalPayment = monthlyEMI * months;
    let totalInterest = totalPayment - principal;

    if (totalInterest < 0) {
        totalInterest = 0;
    }

    document.getElementById("emi").textContent = formatCurrency(monthlyEMI);
    document.getElementById("principal").textContent = formatCurrency(principal);
    document.getElementById("interest").textContent = formatCurrency(totalInterest);
    document.getElementById("loanAmount").textContent = formatCurrency(principal);
    document.getElementById("totalInterest").textContent = formatCurrency(totalInterest);
    document.getElementById("total").textContent = formatCurrency(totalPayment);

    let principalShare = (principal / totalPayment) * 100;

    document.getElementById("donutChart").style.background =
        "conic-gradient(var(--blue) 0% " + principalShare + "%, var(--yellow) " + principalShare + "% 100%)";

    updateLoanTip(annualRate);

    resultSection.hidden = false;
    calculateButton.disabled = true;
});