document.addEventListener('DOMContentLoaded', loadPublicReservationSettings);

async function loadPublicReservationSettings() {
    const row = document.querySelector('[data-service-phone-row]');
    const link = document.querySelector('[data-service-phone-link]');
    const number = document.querySelector('[data-service-phone]');
    const phoneError = document.querySelector('[data-service-phone-error]');
    const termsError = document.querySelector('[data-public-terms-error]');
    const additionalInfoError = document.querySelector('[data-additional-info-error]');
    const additionalInfoContainer = document.querySelector('[data-additional-info]');
    const additionalInfoSection = document.querySelector('[data-additional-info-section]');
    const scriptUrl = window.ST_PATRICKS_CONFIG?.googleAppsScriptUrl;

    if (!row || !link || !number || !phoneError) return;

    row.hidden = true;
    number.textContent = '';
    link.removeAttribute('href');
    phoneError.hidden = true;
    if (termsError) termsError.hidden = true;
    if (additionalInfoError) additionalInfoError.hidden = true;
    if (additionalInfoContainer) additionalInfoContainer.hidden = true;
    if (additionalInfoSection) additionalInfoSection.hidden = false;

    let termsLoaded = false;
    let additionalInfoLoaded = false;
    try {
        await window.whenSiteLocaleReady?.();
        if (!scriptUrl) throw new Error('Google Apps Script URL is not configured.');

        const endpoint = new URL(scriptUrl);
        endpoint.searchParams.set('action', 'pricing');
        endpoint.searchParams.set('lang', window.getSiteLocale?.() || 'pt');
        const response = await fetch(endpoint);
        const data = await response.json();
        if (!response.ok || !data.ok) {
            throw new Error(data.error || 'Could not load public pricing settings.');
        }

        const settings = data.pricing?.reservationSettings || {};
        renderPublicTerms(settings);
        termsLoaded = true;

        renderPublicAdditionalInfo(settings.additionalInfo);
        additionalInfoLoaded = true;
        if (additionalInfoError) additionalInfoError.hidden = true;

        const phone = String(settings.servicePhone || '').trim();
        const telephoneUri = phone.replace(/[^\d+]/g, '');
        if (!/^\+?\d{7,15}$/.test(telephoneUri)) {
            throw new Error('The configured service phone number is invalid.');
        }

        link.href = `tel:${telephoneUri}`;
        number.textContent = phone;
        row.hidden = false;
        phoneError.hidden = true;
    } catch (error) {
        console.error('Could not load public reservation settings.', error);
        row.hidden = true;
        number.textContent = '';
        link.removeAttribute('href');
        phoneError.hidden = false;
        if (!termsLoaded && termsError) termsError.hidden = false;
        if (!additionalInfoLoaded && additionalInfoError) additionalInfoError.hidden = false;
    }
}

function renderPublicAdditionalInfo(info) {
    const container = document.querySelector('[data-additional-info]');
    if (!container) return false;

    const lines = Array.isArray(info)
        ? info.map(line => String(line || '').trim()).filter(Boolean)
        : [];
    container.replaceChildren(...lines.map(value => {
        const line = document.createElement('p');
        line.textContent = value;
        return line;
    }));
    const hasContent = lines.length > 0;
    container.hidden = !hasContent;
    const section = document.querySelector('[data-additional-info-section]');
    if (section) section.hidden = !hasContent;
    return hasContent;
}

function renderPublicTerms(settings) {
    const card = document.querySelector('[data-public-terms]');
    const spaceList = document.querySelector('[data-space-rules]');
    const emptySpace = document.querySelector('[data-space-rules-empty]');
    const refundList = document.querySelector('[data-refund-rules]');
    const emptyRefund = document.querySelector('[data-refund-policy-empty]');
    if (!card || !spaceList || !emptySpace || !refundList || !emptyRefund) return;

    const locale = String(window.getSiteLocale?.() || 'pt').toLowerCase().split('-')[0];
    const spaceRules = Array.isArray(settings.spaceRules) ? settings.spaceRules : [];
    const refundRules = Array.isArray(settings.refundRules) ? settings.refundRules : [];
    spaceList.replaceChildren(...spaceRules.map(rule => {
        const item = document.createElement('li');
        item.textContent = rule.translations?.[locale] || rule[locale] ||
            rule.translations?.pt || rule.pt ||
            rule.translations?.en || rule.en || '';
        return item;
    }));
    emptySpace.hidden = spaceRules.length > 0;

    const orderedRefundRules = [...refundRules].sort((a, b) => b.hoursBefore - a.hoursBefore);
    refundList.replaceChildren(...orderedRefundRules.map(rule => {
        const item = document.createElement('li');
        const hours = formatRefundThreshold(rule.hoursBefore, locale);
        item.textContent = rule.hoursBefore === 0
            ? window.t('refundAnytime', {percent:rule.refundPercent})
            : window.t('refundRule', {hours, percent:rule.refundPercent});
        return item;
    }));
    if (orderedRefundRules.length && orderedRefundRules[orderedRefundRules.length - 1].hoursBefore > 0) {
        const fallback = document.createElement('li');
        fallback.textContent = window.t('refundFallback', {
            hours:formatRefundThreshold(orderedRefundRules[orderedRefundRules.length - 1].hoursBefore, locale)
        });
        refundList.appendChild(fallback);
    }
    emptyRefund.hidden = refundRules.length > 0;
    card.hidden = spaceRules.length === 0 && refundRules.length === 0;
}

function formatRefundThreshold(hours, locale) {
    if (hours % 24 === 0) {
        const days = hours / 24;
        return locale === 'en'
            ? `${hours} hours (${days} days)`
            : `${hours} horas (${days} dias)`;
    }
    return locale === 'en' ? `${hours} hours` : `${hours} horas`;
}
