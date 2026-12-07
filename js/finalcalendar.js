const GOOGLE_APPS_SCRIPT_URL = window.ST_PATRICKS_CONFIG?.googleAppsScriptUrl || '';
const BUFFER_MINUTES = 30;

let reservationEvents = [];
let selectedYear = new Date().getFullYear();
let selectedMonth = new Date().getMonth();
let selectedDate = '';
let availabilityRequestId = 0;
const availabilityByMonth = new Map();
let pricing = {
    spaceHourlyRate: 0,
    services: [],
    bundles: [],
    drinks: [],
    minimumBookingHours: 3,
    reservationSettings: { workingHoursStart: 8, workingHoursEnd: 20, maxGuests: 300 }
};
const siteDateLocale = () => window.getSiteLocale?.() === 'pt' ? 'pt-PT' : 'en-GB';

document.addEventListener('DOMContentLoaded', async () => {
    await window.whenSiteLocaleReady?.();
    const showCalendar = document.getElementById('showCalendar');
    const hideCalendar = document.getElementById('hideCalendar');
    const calendarSection = document.getElementById('calendarSection');
    const form = document.getElementById('reservationForm');

    showCalendar?.addEventListener('click', event => {
        event.preventDefault();
        calendarSection.classList.add('is-visible');
        calendarSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        loadAvailability();
    });

    hideCalendar?.addEventListener('click', event => {
        event.preventDefault();
        calendarSection.classList.remove('is-visible');
    });

    document.getElementById('previousMonth')?.addEventListener('click', () => changeMonth(-1));
    document.getElementById('nextMonth')?.addEventListener('click', () => changeMonth(1));

    form?.addEventListener('input', updateEstimate);
    form?.addEventListener('change', updateEstimate);
    form?.addEventListener('submit', submitReservation);
    document.getElementById('serviceSelectionMode')?.addEventListener('change', renderServices);
    document.getElementById('houseDrinksToggle')?.addEventListener('change', toggleDrinks);
    document.getElementById('drinkSearch')?.addEventListener('input', renderDrinkItems);
    document.getElementById('closeBookingConfirmation')?.addEventListener('click', () => {
        document.getElementById('bookingConfirmation')?.close();
    });
    document.getElementById('bookingConfirmation')?.addEventListener('click', event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
    });
    renderCalendar();
    loadAvailability();
    await loadPricing();
    renderServices();
    renderDrinkItems();
    updateEstimate();
});

async function loadPricing() {
    try {
        if (!GOOGLE_APPS_SCRIPT_URL) throw new Error(t('appScriptMissing'));
        const response = await fetch(`${GOOGLE_APPS_SCRIPT_URL}?action=pricing&lang=${encodeURIComponent(window.getSiteLocale?.() || 'en')}`);
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.error || 'Pricing endpoint failed.');
        pricing = { ...pricing, ...data.pricing };
    } catch (error) {
        console.error(error);
        const status = document.getElementById('reservationStatus');
        if (status) {
            status.textContent = error.message || t('requestError');
            status.className = 'form-status error';
        }
    }
}

function syncGuestLimit() {
    const input = document.querySelector('#reservationForm [name="guests"]');
    const maximum = Number(pricing.reservationSettings?.maxGuests || 300);
    if (!input) return maximum;

    input.max = String(maximum);
    const hint = document.getElementById('guestLimitHint');
    if (hint) hint.textContent = t('maximumGuestsHint', { max: maximum });

    const guests = Number(input.value);
    const message = input.value && (!Number.isInteger(guests) || guests < 1)
        ? t('invalidGuestCount')
        : input.value && guests > maximum
            ? t('maximumGuestsError', { max: maximum })
            : '';
    input.setCustomValidity(message);
    return maximum;
}

function renderServices() {
    const container = document.getElementById('servicesPicker');
    const bundleContainer = document.getElementById('bundlePicker');
    const modeSelect = document.getElementById('serviceSelectionMode');
    const bundleIdInput = document.getElementById('selectedBundleId');
    if (!container || !bundleContainer || !modeSelect || !bundleIdInput) return;
    const activeServices = (pricing.services || []).filter(service => service.active !== false);
    const serviceIds = new Set(activeServices.map(service => service.id));
    const bundles = (pricing.bundles || []).filter(bundle =>
        bundle.active !== false &&
        Array.isArray(bundle.serviceIds) &&
        bundle.serviceIds.length > 0 &&
        bundle.serviceIds.every(id => serviceIds.has(id))
    );
    const selectedServices = new Map(
        [...container.querySelectorAll('select')].map(select => [select.name, select.value])
    );
    const bundleOption = modeSelect.querySelector('option[value="bundle"]');
    if (bundleOption) bundleOption.disabled = !bundles.length;
    if (modeSelect.value === 'bundle' && !bundles.length) modeSelect.value = 'custom';
    const isBundleMode = modeSelect.value === 'bundle';
    bundleContainer.hidden = !isBundleMode;
    container.hidden = isBundleMode;
    container.replaceChildren();
    bundleContainer.replaceChildren();

    activeServices.forEach(service => {
        const label = document.createElement('label');
        label.className = 'service-choice';
        const title = document.createElement('span');
        title.textContent = service.name;
        const select = document.createElement('select');
        select.name = service.id;
        [['no', t('no')], ['yes', t('yes')]].forEach(([value, text]) => select.add(new Option(text, value)));
        select.value = selectedServices.get(service.id) || 'no';
        label.append(title, select);
        container.appendChild(label);
    });

    if (!bundles.length) {
        const empty = document.createElement('p');
        empty.className = 'bundle-empty';
        empty.textContent = t('noBundlesAvailable');
        bundleContainer.appendChild(empty);
    }
    bundles.forEach(bundle => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'bundle-choice';
        button.dataset.bundleId = bundle.id;
        button.setAttribute('aria-pressed', bundleIdInput.value === bundle.id ? 'true' : 'false');
        const iconUrl = bundleIconUrl(bundle.iconName, bundle.iconColor);
        if (iconUrl) {
            const image = document.createElement('img');
            image.src = iconUrl;
            image.alt = '';
            image.onerror = () => { image.hidden = true; };
            button.appendChild(image);
        }
        const content = document.createElement('span');
        content.className = 'bundle-choice-content';
        const title = document.createElement('strong');
        title.textContent = bundle.name;
        const description = document.createElement('span');
        description.textContent = bundle.description || '';
        const serviceSummary = document.createElement('small');
        serviceSummary.textContent = `${t('includedServices')}: ${bundle.serviceIds
            .map(id => activeServices.find(service => service.id === id)?.name)
            .filter(Boolean)
            .join(', ')}`;
        content.append(title, description, serviceSummary);
        button.appendChild(content);
        button.addEventListener('click', () => {
            bundleIdInput.value = bundle.id;
            bundleContainer.querySelectorAll('.bundle-choice').forEach(choice => {
                choice.setAttribute('aria-pressed', choice.dataset.bundleId === bundle.id ? 'true' : 'false');
            });
            updateEstimate();
        });
        bundleContainer.appendChild(button);
    });
    updateEstimate();
}

function bundleIconUrl(name, color) {
    const identifier = String(name || '').trim().toLowerCase();
    const parts = identifier.split(':');
    const prefix = parts.length === 2 ? parts[0] : parts.length === 1 ? 'lucide' : '';
    const icon = parts.length === 2 ? parts[1] : parts.length === 1 ? parts[0] : '';
    const tint = String(color || '').trim().toUpperCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(prefix) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(icon) || !/^#[0-9A-F]{6}$/.test(tint)) return '';
    return 'https://api.iconify.design/' + encodeURIComponent(prefix) + '/' + encodeURIComponent(icon) + '.svg?color=' + encodeURIComponent(tint);
}

function toggleDrinks(event) {
    const enabled = event.target.value === 'yes';
    document.getElementById('drinksPicker').hidden = !enabled;
    document.querySelectorAll('.configured-drink[data-confirmed="false"]').forEach(row => {
        const unit = row.querySelector('[data-unit-select]');
        const quantity = row.querySelector('[data-quantity]');
        unit.disabled = !enabled;
        quantity.disabled = !enabled || !unit.value;
    });
    updateEstimate();
}

function renderDrinkItems() {
    const container = document.getElementById('drinkItems');
    if (!container) return;
    const search = (document.getElementById('drinkSearch')?.value || '').toLowerCase();
    const drinks = (pricing.drinks || []).filter(drink => drink.showInEventPricing !== false);
    const matches = drinks.filter(drink => {
        const variants = drink.variants || [{ unit: drink.unit, unitLabel: drink.unit }];
        const searchable = `${drink.name} ${variants.map(variant => variant.unitLabel || variant.unit).join(' ')}`.toLowerCase();
        return searchable.includes(search);
    });
    container.replaceChildren();
    if (!matches.length) {
        const empty = document.createElement('p');
        empty.className = 'drink-search-empty';
        empty.textContent = t('noProductsFound');
        container.appendChild(empty);
        return;
    }
    matches.forEach(drink => {
        const option = document.createElement('button');
        option.type = 'button';
        option.className = 'drink-choice';
        option.textContent = drink.name;
        option.addEventListener('click', () => addDrinkRow(drink.id));
        container.appendChild(option);
    });
}

function addDrinkRow(drinkId) {
    const drink = availableDrinkById(drinkId);
    if (!drink) throw new Error('O produto selecionado já não está disponível.');
    const container = document.getElementById('configuredDrinks');
    const row = document.createElement('div');
    row.className = 'configured-drink';
    row.dataset.confirmed = 'false';
    row.dataset.productId = drink.id;
    const heading = document.createElement('strong');
    heading.className = 'configured-drink-name';
    heading.textContent = drink.name;
    const unitLabel = document.createElement('label');
    unitLabel.append(document.createTextNode(t('chooseUnit')));
    const unitSelect = document.createElement('select');
    unitSelect.dataset.unitSelect = '';
    unitSelect.setAttribute('aria-label', t('chooseUnit'));
    unitSelect.required = true;
    unitSelect.add(new Option(t('selectUnit'), ''));
    const variants = drink.variants || [{ unit: drink.unit, price: drink.price }];
    variants.forEach(variant => {
        unitSelect.add(new Option(
            `${variant.unitLabel || variant.unit} · ${Number(variant.price).toFixed(2)} €`,
            variant.unit
        ));
    });
    unitLabel.appendChild(unitSelect);

    const quantityLabel = document.createElement('label');
    quantityLabel.append(document.createTextNode(t('quantity')));
    const quantityInput = document.createElement('input');
    quantityInput.type = 'number';
    quantityInput.min = '1';
    quantityInput.step = '1';
    quantityInput.value = '1';
    quantityInput.disabled = true;
    quantityInput.required = true;
    quantityInput.dataset.quantity = '';
    quantityInput.setAttribute('aria-label', t('quantity'));
    quantityLabel.appendChild(quantityInput);

    const price = document.createElement('span');
    price.className = 'drink-price';
    const updatePrice = () => {
        const variant = variants.find(item => item.unit === unitSelect.value);
        const quantity = Number(quantityInput.value || 0);
        price.textContent = variant
            ? `${quantity} × ${Number(variant.price).toFixed(2)} € = ${(quantity * Number(variant.price)).toFixed(2)} €`
            : '';
        updateEstimate();
    };
    const confirmButton = document.createElement('button');
    confirmButton.type = 'button';
    confirmButton.className = 'confirm-drink-button';
    confirmButton.textContent = t('confirmProduct');
    confirmButton.addEventListener('click', () => {
        if (row.dataset.confirmed === 'true') {
            row.dataset.confirmed = 'false';
            unitSelect.disabled = false;
            quantityInput.disabled = !unitSelect.value;
            confirmButton.textContent = t('confirmProduct');
            updateEstimate();
            return;
        }
        if (!unitSelect.reportValidity()) return;
        quantityInput.disabled = false;
        if (!quantityInput.reportValidity()) return;
        row.dataset.confirmed = 'true';
        unitSelect.disabled = true;
        quantityInput.disabled = true;
        confirmButton.textContent = t('editProduct');
        updateEstimate();
    });
    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'remove-drink-button';
    removeButton.textContent = t('removeProduct');
    removeButton.addEventListener('click', () => {
        row.remove();
        updateEstimate();
    });

    unitSelect.addEventListener('change', () => {
        quantityInput.disabled = !unitSelect.value;
        updatePrice();
    });
    quantityInput.addEventListener('input', updatePrice);
    row.append(heading, unitLabel, quantityLabel, price, confirmButton, removeButton);
    container.appendChild(row);
    document.getElementById('drinkSearch').value = '';
    renderDrinkItems();
    updateEstimate();
    unitSelect.focus();
}

function availableDrinkById(id) {
    return (pricing.drinks || []).find(drink => drink.id === id && drink.showInEventPricing !== false);
}

function getMonthKey(year = selectedYear, month = selectedMonth) {
    return `${year}-${String(month + 1).padStart(2, '0')}`;
}

function isCurrentMonth() {
    const today = new Date();
    return selectedYear === today.getFullYear() && selectedMonth === today.getMonth();
}

async function loadAvailability() {
    const requestId = ++availabilityRequestId;
    const monthKey = getMonthKey();
    const calendarContainer = document.getElementById('calendarContainer');
    if (availabilityByMonth.has(monthKey)) {
        reservationEvents = availabilityByMonth.get(monthKey);
        renderCalendar();
        setAsyncLoading?.(calendarContainer, false);
        return;
    }
    if (!GOOGLE_APPS_SCRIPT_URL) {
        reservationEvents = [];
        renderCalendar();
        if (requestId === availabilityRequestId) setAsyncLoading?.(calendarContainer, false);
        document.getElementById('slotMessage').textContent = t('appScriptMissing');
        return;
    }

    setAsyncLoading?.(calendarContainer, true, t('checkingAvailability'));
    try {
        const params = new URLSearchParams({
            action: 'availability',
            year: String(selectedYear),
            month: String(selectedMonth)
        });
        const response = await fetch(`${GOOGLE_APPS_SCRIPT_URL}?${params}`);
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.error || t('availabilityError'));
        availabilityByMonth.set(monthKey, data.events || []);
        if (requestId === availabilityRequestId) {
            reservationEvents = availabilityByMonth.get(monthKey);
            renderCalendar();
        }
    } catch (error) {
        console.error(error);
        showCalendarMessage(t('availabilityError'));
    } finally {
        if (requestId === availabilityRequestId) setAsyncLoading?.(document.getElementById('calendarContainer'), false);
    }
}

async function submitReservation(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    const status = document.getElementById('reservationStatus');
    const payload = Object.fromEntries(new FormData(form).entries());
    payload.guests = Number(payload.guests);
    payload.locale = window.getSiteLocale?.() || 'en';
    const maximumGuests = syncGuestLimit();
    if (!Number.isInteger(payload.guests) || payload.guests < 1 || payload.guests > maximumGuests) {
        status.textContent = payload.guests > maximumGuests
            ? t('maximumGuestsError', { max: maximumGuests })
            : t('invalidGuestCount');
        status.className = 'form-status error';
        form.elements.guests.reportValidity();
        return;
    }
    if (payload.serviceSelectionMode === 'bundle' && !payload.bundleId) {
        status.textContent = t('chooseBundle');
        status.className = 'form-status error';
        document.getElementById('bundlePicker')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }
    const hasPendingDrinks = payload.houseDrinks === 'yes' &&
        document.querySelector('.configured-drink[data-confirmed="false"]');
    if (hasPendingDrinks) {
        status.textContent = t('confirmProductsBeforeSubmit');
        status.className = 'form-status error';
        hasPendingDrinks.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }
    payload.drinks = getSelectedDrinks();
    const estimate = calculateEstimate(payload);
    payload.estimatedTotal = estimate.total;
    if (!payload.date || !payload.startTime || !payload.endTime || !isSlotAvailable(payload.date, payload.startTime, payload.endTime)) {
        status.textContent = t('chooseDateTime');
        status.className = 'form-status error';
        return;
    }

    if (!GOOGLE_APPS_SCRIPT_URL) {
        status.textContent = t('appScriptMissing');
        status.className = 'form-status warning';
        return;
    }

    submitButton.disabled = true;
    status.textContent = t('sendingRequest');
    status.className = 'form-status';

    try {
        const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'createReservation', ...payload })
        });
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.error || t('requestError'));
        status.textContent = t('requestSent');
        status.className = 'form-status success';
        form.reset();
        renderServices();
        document.getElementById('drinkItems').replaceChildren();
        document.getElementById('configuredDrinks').replaceChildren();
        document.getElementById('drinksPicker').hidden = true;
        renderDrinkItems();
        updateEstimate();
        showBookingConfirmation(payload, estimate, data.reservation);
        await loadAvailability();
    } catch (error) {
        console.error(error);
        status.textContent = error.message || t('requestError');
        status.className = 'form-status error';
    } finally {
        submitButton.disabled = false;
    }
}

function showBookingConfirmation(payload, estimate, reservation) {
    const dialog = document.getElementById('bookingConfirmation');
    const details = document.getElementById('confirmationDetails');
    const breakdown = document.getElementById('confirmationBreakdown');
    details.replaceChildren();
    breakdown.replaceChildren();

    const reference = document.createElement('div');
    const referenceLabel = document.createElement('span');
    referenceLabel.textContent = `${t('reservationReference')}: `;
    const referenceValue = document.createElement('strong');
    referenceValue.textContent = reservation.id;
    reference.append(referenceLabel, referenceValue);

    const date = document.createElement('div');
    date.textContent = `${t('date')}: ${new Date(`${payload.date}T12:00:00`).toLocaleDateString(siteDateLocale())}`;
    const time = document.createElement('div');
    time.textContent = `${t('startTime')}: ${payload.startTime} · ${t('endTime')}: ${payload.endTime}`;
    const guests = document.createElement('div');
    guests.textContent = `${t('expectedGuests')}: ${payload.guests}`;
    details.append(reference, date, time, guests);

    renderEstimateSections(breakdown, estimate);
    if (!dialog.open) dialog.showModal();
}

function calculateEstimate(values) {
    const start = values.startTime || '00:00';
    const end = values.endTime || start;
    const hours = getDurationMinutes(start, end) / 60;
    const guests = Number(values.guests || 0);
    const hourlyRate = getHourlyRate(values.date, values.startTime);
    const space = hours * hourlyRate;
    const selectedDrinks = getSelectedDrinks();
    const drinks = selectedDrinks.reduce((sum, drink) => sum + drink.quantity * drink.price, 0);
    const serviceMode = values.serviceSelectionMode === 'bundle' ? 'bundle' : 'custom';
    const bundle = serviceMode === 'bundle'
        ? (pricing.bundles || []).find(item => item.id === values.bundleId && item.active !== false)
        : null;
    const bundleServiceIds = new Set(bundle?.serviceIds || []);
    const services = (pricing.services || []).filter(service =>
        service.active !== false &&
        (serviceMode === 'bundle' ? bundleServiceIds.has(service.id) : values[service.id] === 'yes')
    ).map(service => {
        const quantity = service.pricingMode === 'per_person'
            ? guests
            : service.pricingMode === 'per_hour'
                ? hours
                : 1;
        const unitPrice = Number(service.price);
        return {
            label: service.name,
            amount: quantity * unitPrice,
            quantity,
            unitPrice,
            detail: `${Number.isInteger(quantity) ? quantity : quantity.toFixed(1)} × ${unitPrice.toFixed(2)} €`
        };
    });
    const serviceTotal = services.reduce((sum, service) => sum + service.amount, 0);
    const drinkItems = selectedDrinks.map(drink => {
        const product = (pricing.drinks || []).find(item => item.id === drink.id);
        return {
            label: product ? `${product.name} (${drink.unitLabel || drink.unit})` : `${drink.id} (${drink.unit})`,
            amount: drink.quantity * drink.price,
            quantity: drink.quantity,
            unitPrice: drink.price,
            detail: `${drink.quantity} × ${drink.price.toFixed(2)} €`
        };
    });
    const sections = [{
        title: t('spaceSection'),
        total: space,
        items: [{
            label: t('spaceUsage'),
            amount: space,
            detail: `${hours.toFixed(1)} × ${hourlyRate.toFixed(2)} €`
        }]
    }];
    if (bundle || services.length || serviceMode === 'custom') {
        sections.push({
            title: bundle ? `${t('bundle')}: ${bundle.name}` : t('customServices'),
            total: serviceTotal,
            items: services
        });
    }
    if (drinkItems.length) {
        sections.push({
            title: t('drinksSection'),
            total: drinks,
            items: drinkItems
        });
    }
    return {
        total: space + serviceTotal + drinks,
        hours,
        sections
    };
}

function renderEstimateSections(container, estimate) {
    container.replaceChildren();
    estimate.sections.forEach(section => {
        const sectionElement = document.createElement('section');
        sectionElement.className = 'estimate-section';
        const heading = document.createElement('div');
        heading.className = 'estimate-section-heading';
        const title = document.createElement('strong');
        title.textContent = section.title;
        const subtotal = document.createElement('strong');
        subtotal.textContent = `${section.total.toFixed(2)} €`;
        heading.append(title, subtotal);
        sectionElement.appendChild(heading);
        section.items.forEach(item => {
            const line = document.createElement('div');
            line.className = 'estimate-item';
            const copy = document.createElement('span');
            copy.className = 'estimate-item-copy';
            const label = document.createElement('span');
            label.textContent = item.label;
            copy.appendChild(label);
            if (item.detail) {
                const detail = document.createElement('small');
                detail.textContent = item.detail;
                copy.appendChild(detail);
            }
            const amount = document.createElement('strong');
            amount.textContent = `${item.amount.toFixed(2)} €`;
            line.append(copy, amount);
            sectionElement.appendChild(line);
        });
        container.appendChild(sectionElement);
    });
    const total = document.createElement('div');
    total.className = 'estimate-grand-total';
    const totalLabel = document.createElement('span');
    totalLabel.textContent = t('orderTotal');
    const totalAmount = document.createElement('strong');
    totalAmount.textContent = `${estimate.total.toFixed(2)} €`;
    total.append(totalLabel, totalAmount);
    container.appendChild(total);
}

function getHourlyRate(date, startTime) {
    if (!date || !startTime || !Array.isArray(pricing.rules)) return Number(pricing.spaceHourlyRate || 0);
    const weekday = new Date(`${date}T12:00:00`).getDay();
    const start = toMinutes(startTime);
    const matching = pricing.rules.filter(rule => {
        const weekdays = Array.isArray(rule.weekdays) ? rule.weekdays : [];
        const scheduleMatches = rule.matchType === 'date'
            ? rule.date === date
            : rule.matchType === 'weekdays' &&
                (!weekdays.length || weekdays.includes(weekday));
        return rule.active !== false && scheduleMatches &&
            start >= toMinutes(rule.startTime || '00:00') && start <= toMinutes(rule.endTime || '23:59');
    });
    matching.sort((a, b) => Number(b.priority || 0) - Number(a.priority || 0));
    return matching.length ? Number(matching[0].hourlyRate) : Number(pricing.spaceHourlyRate || 0);
}

function getSelectedDrinks() {
    if (document.getElementById('houseDrinksToggle')?.value !== 'yes') return [];
    return [...document.querySelectorAll('.configured-drink[data-confirmed="true"]')].map(row => {
        const id = row.dataset.productId;
        const unit = row.querySelector('[data-unit-select]').value;
        const quantity = Number(row.querySelector('[data-quantity]').value || 0);
        const product = availableDrinkById(id);
        const variant = (product?.variants || [{ unit: product?.unit, price: product?.price }])
            .find(item => item.unit === unit);
        return {
            id,
            unit,
            unitLabel: variant?.unitLabel || unit,
            quantity,
            price: Number(variant?.price || 0)
        };
    }).filter(drink => drink.id && drink.unit && drink.quantity > 0);
}

function updateEstimate() {
    const form = document.getElementById('reservationForm');
    const target = document.getElementById('estimateTotal');
    if (!form || !target) return;
    syncGuestLimit();
    const estimate = calculateEstimate(Object.fromEntries(new FormData(form).entries()));
    target.textContent = `${estimate.total.toFixed(2)} €`;
    document.getElementById('estimateHours').textContent = `${estimate.hours.toFixed(1)} ${t('hoursShort')}`;
    const dateValue = form.elements.date.value;
    const startTime = form.elements.startTime.value;
    const endTime = form.elements.endTime.value;
    document.getElementById('estimateDate').textContent = dateValue
        ? new Date(`${dateValue}T12:00:00`).toLocaleDateString(siteDateLocale(), { day: 'numeric', month: 'long', year: 'numeric' })
        : '—';
    document.getElementById('estimateTime').textContent = startTime && endTime
        ? `${startTime} – ${endTime}`
        : startTime || '—';
    const breakdown = document.getElementById('estimateBreakdown');
    renderEstimateSections(breakdown, estimate);
}

function renderCalendar() {
    const calendar = document.getElementById('calendar');
    if (!calendar) return;
    calendar.innerHTML = '';
    const previousMonthButton = document.getElementById('previousMonth');
    if (previousMonthButton) previousMonthButton.disabled = isCurrentMonth();
    document.getElementById('calendarMonthLabel').textContent = new Date(selectedYear, selectedMonth).toLocaleDateString(siteDateLocale(), { month: 'long', year: 'numeric' });
    const weekdayLabels = window.getSiteLocale?.() === 'pt' ? ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    weekdayLabels.forEach(day => {
        const cell = document.createElement('div');
        cell.className = 'cell header-cell';
        cell.textContent = day;
        calendar.appendChild(cell);
    });
    const firstDay = new Date(selectedYear, selectedMonth, 1).getDay();
    const days = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    for (let blank = 0; blank < firstDay; blank++) {
        const empty = document.createElement('div');
        empty.className = 'calendar-empty';
        calendar.appendChild(empty);
    }
    for (let day = 1; day <= days; day++) {
        const date = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const cell = document.createElement('button');
        const unavailable = isDateUnavailable(date);
        cell.type = 'button';
        const hasEvents = reservationEvents.some(event => {
            if (event.full) return event.date === date;
            const { start: dayStart, end: dayEnd } = getLocalDayBounds(date);
            const start = event.start ? new Date(event.start).getTime() : dayStart;
            const end = event.end ? new Date(event.end).getTime() : dayEnd;
            return start < dayEnd && end > dayStart;
        });
        cell.className = `cell ${unavailable ? 'booked' : hasEvents ? 'half-booked' : 'available'}`;
        cell.textContent = day;
        cell.disabled = unavailable;
        cell.title = unavailable ? t('unavailable') : hasEvents ? t('partlySelected') : t('selectDay');
        if (!unavailable) cell.addEventListener('click', () => selectDate(date));
        if (date === selectedDate) cell.classList.add('selected');
        calendar.appendChild(cell);
    }
}

function changeMonth(offset) {
    if (offset < 0 && isCurrentMonth()) return;
    selectedMonth += offset;
    if (selectedMonth < 0) { selectedMonth = 11; selectedYear--; }
    if (selectedMonth > 11) { selectedMonth = 0; selectedYear++; }
    renderCalendar();
    loadAvailability();
}

function isDateUnavailable(date) {
    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    return date < todayString ||
        reservationEvents.some(item => item.date === date && item.full) ||
        reservationEvents.some(item => item.date === date && item.start && item.end && getAvailableSlots(date).length === 0);
}

function getAvailableSlots(date) {
    const durationHours = Number(pricing.minimumBookingHours || 2);
    const { opening, closing } = getOperatingWindow();
    if (reservationEvents.some(event => event.full && event.date === date)) return [];
    const { start: dayStart, end: dayEnd } = getLocalDayBounds(date);
    const dayEvents = reservationEvents.filter(event => {
        const start = event.start ? new Date(event.start).getTime() : dayStart;
        const end = event.end ? new Date(event.end).getTime() : dayEnd;
        return start < dayEnd && end > dayStart;
    }).map(event => ({
        start: new Date(event.start).getTime(),
        end: new Date(event.end).getTime()
    }));
    const slots = [];
    for (let minutes = opening * 60; minutes < 24 * 60 && minutes <= closing * 60 - durationHours * 60; minutes += 60) {
        const start = localDateTimeAtMinutes(date, minutes);
        const end = localDateTimeAtMinutes(date, minutes + durationHours * 60);
        if (!dayEvents.some(event => start.getTime() < event.end + BUFFER_MINUTES * 60000 && end.getTime() > event.start - BUFFER_MINUTES * 60000)) {
            slots.push({ start: minutesToTime(minutes % (24 * 60)), end: minutesToTime((minutes + durationHours * 60) % (24 * 60)) });
        }
    }
    return slots;
}

function selectDate(date) {
    selectedDate = date;
    document.getElementById('reservationDate').value = date;
    document.getElementById('selectedDateLabel').textContent = new Date(`${date}T12:00:00`).toLocaleDateString(siteDateLocale(), { weekday: 'long', day: 'numeric', month: 'long' });
    renderCalendar();
    const container = document.getElementById('timeSlots');
    container.innerHTML = '';
    const startSelect = document.createElement('select');
    const endSelect = document.createElement('select');
    startSelect.id = 'interactiveStart';
    endSelect.id = 'interactiveEnd';
    startSelect.innerHTML = `<option value="">${t('startTime')}</option>`;
    const { opening, closing } = getOperatingWindow();
    const minimumMinutes = (pricing.minimumBookingHours || 3) * 60;
    for (let minutes = opening * 60; minutes < 24 * 60 && minutes <= closing * 60 - minimumMinutes; minutes += 30) {
        const value = minutesToTime(minutes % (24 * 60));
        if (isSlotAvailable(date, value, minutesToTime((minutes + minimumMinutes) % (24 * 60)))) {
            startSelect.add(new Option(value, value));
        }
    }
    endSelect.innerHTML = `<option value="">${t('endTime')}</option>`;
    const refreshEndTimes = () => {
        endSelect.innerHTML = `<option value="">${t('endTime')}</option>`;
        if (!startSelect.value) return;
        const start = toMinutes(startSelect.value);
        const latestEnd = getOperatingWindow().closing * 60;
        for (let absoluteMinutes = start + (pricing.minimumBookingHours || 3) * 60; absoluteMinutes <= latestEnd; absoluteMinutes += 30) {
            const value = minutesToTime(absoluteMinutes % (24 * 60));
            if (isSlotAvailable(date, startSelect.value, value)) endSelect.add(new Option(value, value));
        }
    };
    const syncTime = () => {
        document.getElementById('startTime').value = startSelect.value;
        document.getElementById('endTime').value = endSelect.value;
        updateEstimate();
    };
    startSelect.addEventListener('change', () => { refreshEndTimes(); syncTime(); });
    endSelect.addEventListener('change', syncTime);
    container.append(startSelect, endSelect);
    document.getElementById('slotMessage').textContent = startSelect.options.length > 1
        ? t('minimumBooking', { hours: pricing.minimumBookingHours || 3 })
        : t('noStartTime');
}

function minutesToTime(minutes) {
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function isSlotAvailable(date, startTime, endTime) {
    if (!startTime || !endTime) return false;
    const startMinutes = toMinutes(startTime);
    const endMinutes = toMinutes(endTime);
    const { opening, closing } = getOperatingWindow();
    const absoluteStart = startMinutes;
    if (absoluteStart < opening * 60 ||
        absoluteStart + getDurationMinutes(startTime, endTime) > closing * 60 ||
        getDurationMinutes(startTime, endTime) < (pricing.minimumBookingHours || 3) * 60) return false;
    const start = localDateTimeAtMinutes(date, startMinutes);
    const end = localDateTimeAtMinutes(date, startMinutes + getDurationMinutes(startTime, endTime));
    return !reservationEvents.some(event => {
        const eventStart = event.start ? new Date(event.start) : new Date(`${date}T00:00:00`);
        const eventEnd = event.end ? new Date(event.end) : new Date(`${date}T23:59:59`);
        return start.getTime() < eventEnd.getTime() + BUFFER_MINUTES * 60000 &&
            end.getTime() > eventStart.getTime() - BUFFER_MINUTES * 60000;
    });
}

function getLocalDayBounds(date) {
    const [year, month, day] = date.split('-').map(Number);
    return {
        start: new Date(year, month - 1, day).getTime(),
        end: new Date(year, month - 1, day + 1).getTime()
    };
}

function localDateTimeAtMinutes(date, minutes) {
    const [year, month, day] = date.split('-').map(Number);
    const result = new Date(year, month - 1, day);
    result.setMinutes(minutes);
    return result;
}

function getOperatingWindow() {
    const settings = pricing.reservationSettings || {};
    const opening = Number(settings.workingHoursStart ?? 8);
    const closingTime = Number(settings.workingHoursEnd ?? 20);
    const closing = closingTime <= opening ? closingTime + 24 : closingTime;
    return { opening, closing };
}

function showCalendarMessage(message) {
    const calendar = document.getElementById('calendar');
    if (calendar) calendar.innerHTML = `<p class="calendar-message">${message}</p>`;
}

function toMinutes(value) {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
}

function getDurationMinutes(startTime, endTime) {
    const start = toMinutes(startTime);
    const end = toMinutes(endTime);
    return (end < start ? end + 24 * 60 : end) - start;
}
