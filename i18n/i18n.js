(function () {
    const i18nScriptUrl = document.currentScript?.src;
    const translations = {
        pt: {
            language: 'Idioma',
            languagePortuguese: 'Português (Portugal)',
            languageEnglish: 'English',
            siteTitle: "St. Patrick's Irish Pub",
            navGarden: 'Jardim',
            navMenu: 'Menu',
            navEvents: 'Eventos',
            navInfo: 'Informações',
            navOpenMenu: 'Abrir menu de navegação',
            navCloseMenu: 'Fechar menu de navegação',
            footerRights: 'Todos os direitos reservados.',
            homeEyebrow: 'Aveiro · Desde 2002',
            homeTitle: 'Uma verdadeira receção irlandesa.',
            homeDescription: 'Boas cervejas, música ao vivo e noites longas no coração de Aveiro. Puxe uma cadeira e fique mais um pouco.',
            homeMenuButton: 'Explorar o jardim',
            homeImageAlt: "Interior do St. Patrick's Irish Pub",
            locationTitle: 'Onde estamos?',
            contactTitle: 'Informações de contacto',
            servicePhoneUnavailable: 'O número de telemóvel não está disponível neste momento.',
            additionalInfoUnavailable: 'Não foi possível carregar a informação adicional.',
            spaceRulesTitle: 'Regras do Espaço',
            spaceRulesEmpty: 'Sem regras adicionais configuradas.',
            refundPolicyTitle: 'Condições de reembolso',
            refundPolicyEmpty: 'As condições de reembolso ainda não estão configuradas.',
            refundRule: '{percent}% de reembolso se cancelar pelo menos {hours} antes do início.',
            refundAnytime: 'Antes do início da reserva: {percent}% de reembolso.',
            refundFallback: 'Com menos de {hours} antes do início: 0% de reembolso.',
            venueCancellationRefund: 'Se o espaço cancelar: 100% do valor pago.',
            paymentAcceptance: 'O pagamento da reserva implica a aceitação das Regras do Espaço e das condições de reembolso.',
            publicPolicyError: 'Não foi possível carregar as Regras do Espaço e as condições de reembolso.',
            additionalTitle: 'Informação adicional',
            gardenBack: 'Voltar ao pub',
            gardenKicker: 'A sala ao ar livre',
            gardenTitle: 'Encontre-nos<br><em>no jardim.</em>',
            gardenDescription: 'Um recanto verde para tardes longas, cervejas frescas e noites sem pressa.',
            gardenOpenAir: 'Ao ar livre',
            gardenLiveNights: 'Noites com música',
            gardenGoodPints: 'Boas cervejas',
            gardenName: "Jardim do St. Patrick's",
            seeSpace: 'Ver o espaço',
            gallery: 'Galeria',
            whatsOn: 'O que acontece',
            events: 'Eventos',
            takeLook: 'Dar uma vista de olhos',
            morePhotos: 'Mais fotografias',
            planVisit: 'Planear a sua visita',
            availability: 'Disponibilidade',
            whatsOnKicker: '02 · O que acontece',
            whatsOnTitle: 'Há sempre<br><em>algo a acontecer.</em>',
            closeSection: 'Fechar secção',
            planVisitKicker: '04 · Planear a sua visita',
            planVisitTitle: 'Encontre o seu lugar<br><em>no jardim.</em>',
            previousMonth: 'Mês anterior',
            nextMonth: 'Mês seguinte',
            chooseDate: 'Escolha uma data',
            selectAvailableDay: 'Selecione um dia disponível',
            chooseGreenDay: 'Escolha um dia verde para definir a hora de início e fim.',
            available: 'Disponível',
            unavailable: 'Indisponível',
            partlyAvailable: 'Parcialmente disponível',
            requestSpace: 'Pedir o espaço',
            gatheringTitle: 'Conte-nos sobre<br><em>o seu evento.</em>',
            approvalNote: 'Este é um pedido sujeito a aprovação. O proprietário confirmará a reserva final.',
            name: 'Nome',
            email: 'Email',
            phone: 'Telefone',
            expectedGuests: 'Número de convidados',
            maximumGuestsHint: 'Máximo por reserva: {max}',
            maximumGuestsError: 'O máximo permitido por reserva é {max} pessoas.',
            invalidGuestCount: 'Indique um número inteiro de pessoas.',
            startTime: 'Hora de início',
            endTime: 'Hora de fim',
            catering: 'Catering',
            serviceSelectionMode: 'Serviços para a festa',
            customServicesOption: 'Escolher serviços manualmente',
            bundleOption: 'Escolher um bundle de festa',
            chooseBundle: 'Escolha um bundle de festa para continuar.',
            noBundlesAvailable: 'Ainda não há bundles de festa disponíveis.',
            includedServices: 'Serviços incluídos',
            bundle: 'Bundle',
            customServices: 'Serviços personalizados',
            spaceSection: 'Espaço',
            drinksSection: 'Bebidas',
            houseDrinks: 'Bebidas da casa',
            yes: 'Sim',
            no: 'Não',
            searchDrinks: 'Pesquisar bebidas',
            drinkSearchPlaceholder: 'Cerveja, vinho, whisky...',
            chooseUnit: 'Unidade',
            quantity: 'Quantidade',
            selectUnit: 'Escolha uma unidade',
            drinkSelectionInstructions: 'Escolha uma bebida nos resultados, selecione a unidade e a quantidade e confirme-a para a incluir. Pode repetir para pedir outras bebidas.',
            noProductsFound: 'Não foram encontradas bebidas.',
            confirmProduct: 'Confirmar bebida',
            confirmProductsBeforeSubmit: 'Confirme ou remova cada bebida configurada antes de enviar o pedido.',
            editProduct: 'Editar',
            removeProduct: 'Remover',
            dj: 'DJ',
            soundSystem: 'Sistema de som',
            cleaning: 'Serviço de limpeza',
            description: 'Descrição',
            descriptionPlaceholder: 'Indique qualquer informação útil sobre o seu evento',
            estimatedTotal: 'Total estimado',
            dummyPricing: '(preços indicativos)',
            spaceUsage: 'Utilização do espaço',
            hoursShort: 'h',
            receiptKicker: 'Estimativa',
            receiptTitle: 'Resumo do pedido',
            orderTotal: 'Total do pedido',
            confirmationKicker: 'Pedido recebido',
            bookingSentTitle: 'Obrigado pelo seu pedido.',
            bookingSentMessage: 'A sua pré-reserva foi enviada e aguarda validação do proprietário. Este resumo apresenta valores estimados.',
            reservationReference: 'Referência',
            closeConfirmation: 'Fechar',
            requestDate: 'Pedir esta data',
            skip: 'Saltar',
            videoUnsupported: 'O seu navegador não suporta vídeo.',
            date: 'Data',
            bookingTime: 'Horário',
            menuLoading: 'A carregar o menu...',
            menuUnavailable: 'O menu não está disponível de momento.',
            menuEmpty: 'Não existem produtos disponíveis de momento.',
            menuError: 'Não foi possível carregar o menu de momento.',
            loadingEvents: 'A procurar os próximos eventos...',
            configureEvents: 'Configure o Google Apps Script para mostrar os eventos do pub.',
            noEvents: 'Não existem eventos públicos publicados de momento.',
            eventsError: 'Não foi possível carregar os eventos do pub.',
            flyerSoon: 'Flyer em breve',
            viewEventImage: 'Ver imagem do evento',
            closeFlyer: 'Fechar flyer',
            eventFlyerAlt: 'Flyer de {title}',
            loadingPhotos: 'A carregar fotografias...',
            noPhotos: 'Ainda não existem fotografias nesta pasta.',
            photosError: 'Não foi possível carregar as fotografias.',
            loading: 'A carregar...',
            checkingAvailability: 'A verificar disponibilidade...',
            availabilityError: 'Não foi possível carregar a disponibilidade. Tente novamente mais tarde.',
            chooseDateTime: 'Escolha uma data e um horário disponível no calendário.',
            appScriptMissing: 'O formulário está pronto. Configure o URL do Google Apps Script antes de aceitar reservas.',
            sendingRequest: 'A verificar disponibilidade e a criar o pedido de reserva...',
            requestSent: 'Pedido enviado. O espaço ficará reservado no calendário para validação do proprietário.',
            requestError: 'Não foi possível criar a reserva.',
            minimumBooking: 'Mínimo de {hours} horas. Escolha o seu intervalo exato.',
            noStartTime: 'Não existe uma hora de início válida neste dia.',
            selectDay: 'Selecionar dia',
            partlySelected: 'Parcialmente disponível'
        },
        en: {
            language: 'Language',
            languagePortuguese: 'Portuguese (Portugal)',
            languageEnglish: 'English',
            siteTitle: "St. Patrick's Irish Pub",
            navGarden: 'Garden',
            navMenu: 'Menu',
            navEvents: 'Events',
            navInfo: 'Info',
            navOpenMenu: 'Open navigation menu',
            navCloseMenu: 'Close navigation menu',
            footerRights: 'All rights reserved.',
            homeEyebrow: 'Aveiro · Since 2002',
            homeTitle: 'A proper Irish welcome.',
            homeDescription: 'Good pints, live music, and late evenings in the heart of Aveiro. Pull up a chair and stay awhile.',
            homeMenuButton: 'Explore the Garden',
            homeImageAlt: "Inside St. Patrick's Irish Pub",
            locationTitle: 'Where Are We Located?',
            contactTitle: 'Contact Information',
            servicePhoneUnavailable: 'The service phone number is currently unavailable.',
            additionalInfoUnavailable: 'Could not load the additional information.',
            spaceRulesTitle: 'Space Rules',
            spaceRulesEmpty: 'No additional rules configured.',
            refundPolicyTitle: 'Refund Conditions',
            refundPolicyEmpty: 'Refund conditions have not been configured yet.',
            refundRule: '{percent}% refund if you cancel at least {hours} before the start.',
            refundAnytime: 'Before the booking starts: {percent}% refund.',
            refundFallback: 'Less than {hours} before the start: 0% refund.',
            venueCancellationRefund: 'If the space cancels: 100% of the amount paid.',
            paymentAcceptance: 'Paying for the booking means accepting the Space Rules and refund conditions.',
            publicPolicyError: 'Could not load the Space Rules and refund conditions.',
            additionalTitle: 'Additional Information',
            gardenBack: 'Back to pub',
            gardenKicker: 'The outdoor room',
            gardenTitle: 'Meet us in<br><em>the garden.</em>',
            gardenDescription: 'A leafy corner for long afternoons, cold pints and evenings that take their time.',
            gardenOpenAir: 'Open air',
            gardenLiveNights: 'Live nights',
            gardenGoodPints: 'Good pints',
            gardenName: "St. Patrick's Garden",
            seeSpace: 'See the space',
            gallery: 'Gallery',
            whatsOn: "What's on",
            events: 'Events',
            takeLook: 'Take a look',
            morePhotos: 'More photos',
            planVisit: 'Plan your visit',
            availability: 'Availability',
            whatsOnKicker: '02 · What\'s on',
            whatsOnTitle: 'Something is always<br><em>happening.</em>',
            closeSection: 'Close section',
            planVisitKicker: '04 · Plan your visit',
            planVisitTitle: 'Find your spot<br><em>in the garden.</em>',
            previousMonth: 'Previous month',
            nextMonth: 'Next month',
            chooseDate: 'Choose a date',
            selectAvailableDay: 'Select an available day',
            chooseGreenDay: 'Choose a green day to set your start and end time.',
            available: 'Available',
            unavailable: 'Unavailable',
            partlyAvailable: 'Partially available',
            requestSpace: 'Request the space',
            gatheringTitle: 'Tell us about<br><em>your gathering.</em>',
            approvalNote: 'This is a request for approval. The owner will confirm the final booking.',
            name: 'Name',
            email: 'Email',
            phone: 'Phone',
            expectedGuests: 'Expected guests',
            maximumGuestsHint: 'Maximum per booking: {max}',
            maximumGuestsError: 'The maximum allowed per booking is {max} guests.',
            invalidGuestCount: 'Enter a whole number of guests.',
            startTime: 'Start time',
            endTime: 'End time',
            catering: 'Catering',
            serviceSelectionMode: 'Party services',
            customServicesOption: 'Choose services manually',
            bundleOption: 'Choose a party bundle',
            chooseBundle: 'Choose a party bundle to continue.',
            noBundlesAvailable: 'There are no party bundles available yet.',
            includedServices: 'Included services',
            bundle: 'Bundle',
            customServices: 'Custom services',
            spaceSection: 'Space',
            drinksSection: 'Drinks',
            houseDrinks: 'House drinks',
            yes: 'Yes',
            no: 'No',
            searchDrinks: 'Search drinks',
            drinkSearchPlaceholder: 'Beer, wine, whiskey...',
            chooseUnit: 'Unit',
            quantity: 'Quantity',
            selectUnit: 'Choose a unit',
            drinkSelectionInstructions: 'Choose a drink from the results, select its unit and quantity, then confirm it to include it. Repeat to request more drinks.',
            noProductsFound: 'No drinks found.',
            confirmProduct: 'Confirm drink',
            confirmProductsBeforeSubmit: 'Confirm or remove each configured drink before sending the request.',
            editProduct: 'Edit',
            removeProduct: 'Remove',
            dj: 'DJ',
            soundSystem: 'Sound system',
            cleaning: 'Cleaning service',
            description: 'Description',
            descriptionPlaceholder: 'Tell us anything useful about your event',
            estimatedTotal: 'Estimated total',
            dummyPricing: '(indicative pricing)',
            spaceUsage: 'Space usage',
            hoursShort: 'hrs',
            receiptKicker: 'Estimate',
            receiptTitle: 'Order summary',
            orderTotal: 'Order total',
            confirmationKicker: 'Request received',
            bookingSentTitle: 'Thank you for your request.',
            bookingSentMessage: 'Your pre-booking has been sent and is awaiting the owner’s review. This summary shows estimated prices.',
            reservationReference: 'Reference',
            closeConfirmation: 'Close',
            requestDate: 'Request this date',
            skip: 'Skip',
            videoUnsupported: 'Your browser does not support the video tag.',
            date: 'Date',
            bookingTime: 'Time',
            menuLoading: 'Loading the menu...',
            menuUnavailable: 'The menu is not available at the moment.',
            menuEmpty: 'There are no products available at the moment.',
            menuError: 'The menu could not be loaded at the moment.',
            loadingEvents: 'Looking for upcoming events...',
            configureEvents: 'Configure Google Apps Script to show the pub events.',
            noEvents: 'There are no public events published at the moment.',
            eventsError: 'The pub events could not be loaded.',
            flyerSoon: 'Flyer coming soon',
            viewEventImage: 'View event image',
            closeFlyer: 'Close flyer',
            eventFlyerAlt: 'Flyer for {title}',
            loadingPhotos: 'Loading photos...',
            noPhotos: 'There are no photos in this folder yet.',
            photosError: 'The photos could not be loaded.',
            loading: 'Loading...',
            checkingAvailability: 'Checking availability...',
            availabilityError: 'Availability could not be loaded. Please try again later.',
            chooseDateTime: 'Choose an available date and time in the calendar.',
            appScriptMissing: 'The form is ready. Configure the Google Apps Script URL before accepting bookings.',
            sendingRequest: 'Checking availability and creating the booking request...',
            requestSent: 'Request sent. The space will be held in the calendar for owner approval.',
            requestError: 'The booking request could not be created.',
            minimumBooking: 'Minimum booking: {hours} hours. Choose your exact interval.',
            noStartTime: 'No valid start time on this day.',
            selectDay: 'Select day',
            partlySelected: 'Partially available'
        }
    };

    let availableLanguages = Object.keys(translations).map(code => ({code, name: code.toUpperCase()}));
    let supportedLocales = availableLanguages.map(language => language.code);
    const storedLocale = localStorage.getItem('stPatricksLocale');
    const browserLocale = (navigator.languages || [navigator.language || 'en'])
        .map(locale => String(locale).toLowerCase().split('-')[0])
        .find(locale => supportedLocales.includes(locale)) || 'en';
    let locale = storedLocale || browserLocale;
    let resolveLocaleReady;
    const localeReady = new Promise(resolve => { resolveLocaleReady = resolve; });

    function translate(key, values = {}) {
        let value = translations[locale]?.[key] || translations.en[key] || key;
        return Object.entries(values).reduce((result, [name, replacement]) => result.replace(`{${name}}`, replacement), value);
    }

    function applyTranslations() {
        document.documentElement.lang = locale === 'pt' ? 'pt-PT' : locale;
        document.querySelectorAll('[data-i18n]').forEach(element => {
            element.innerHTML = translate(element.dataset.i18n);
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            element.placeholder = translate(element.dataset.i18nPlaceholder);
        });
        document.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
            element.setAttribute('aria-label', translate(element.dataset.i18nAriaLabel));
        });
        document.querySelectorAll('[data-i18n-title]').forEach(element => {
            if (element.tagName === 'TITLE') element.textContent = translate(element.dataset.i18nTitle);
            else element.title = translate(element.dataset.i18nTitle);
        });
        const selector = document.querySelector('[data-language-selector]');
        if (selector) selector.value = locale;
        window.dispatchEvent(new CustomEvent('stPatricksLanguageChanged', { detail: { locale } }));
    }

    function addLanguageSelector() {
        const footer = document.querySelector('footer .container');
        if (!footer || footer.querySelector('[data-language-selector]')) return;
        const wrapper = document.createElement('label');
        wrapper.className = 'language-selector';
        wrapper.innerHTML = `<span data-i18n="language"></span><select data-language-selector aria-label="Language">${availableLanguages.map(language => `<option value="${language.code}">${language.name}</option>`).join('')}</select>`;
        footer.appendChild(wrapper);
        wrapper.querySelector('select').addEventListener('change', event => {
            locale = supportedLocales.includes(event.target.value) ? event.target.value : 'en';
            localStorage.setItem('stPatricksLocale', locale);
            window.location.reload();
        });
    }

    function setSharedHeaderLinks(header) {
        const siteRoot = new URL('../', i18nScriptUrl);
        const links = {
            home: 'homepage.html',
            garden: 'pages/garden.html',
            menu: 'pages/menu.html',
            events: 'pages/garden.html#eventsSection',
            info: 'pages/info.html'
        };
        header.querySelectorAll('[data-site-link]').forEach(link => {
            link.href = new URL(links[link.dataset.siteLink], siteRoot).href;
        });
        header.querySelectorAll('[data-garden-vine]').forEach(vine => {
            vine.src = new URL('../assets/images/garden-nav-vine.svg', i18nScriptUrl).href;
        });
        const image = header.querySelector('[data-site-logo]');
        const fallback = header.querySelector('[data-site-logo-fallback]');
        if (image && fallback) {
            image.addEventListener('load', () => {
                image.hidden = false;
                fallback.hidden = true;
            }, { once: true });
            image.addEventListener('error', () => {
                image.hidden = true;
                fallback.hidden = false;
                console.warn('Não foi possível carregar o logótipo local do site.');
            }, { once: true });
            image.src = new URL('../assets/logo/logo_st_patricks_transparente.png', i18nScriptUrl).href;
        }

        const container = header.querySelector('.container');
        const navigation = header.querySelector('[data-site-navigation]');
        const menuButton = header.querySelector('[data-mobile-menu-toggle]');
        const backdrop = header.querySelector('[data-mobile-menu-backdrop]');
        if (!container || !navigation || !menuButton || !backdrop) return;

        const setMenuOpen = (open, restoreFocus = false) => {
            container.classList.toggle('is-menu-open', open);
            backdrop.hidden = !open;
            document.body.classList.toggle('mobile-menu-open', open);
            menuButton.setAttribute('aria-expanded', String(open));
            menuButton.setAttribute(
                'aria-label',
                translate(open ? 'navCloseMenu' : 'navOpenMenu'),
            );
            if (restoreFocus) {
                (open ? navigation.querySelector('a') : menuButton)?.focus();
            }
        };

        menuButton.addEventListener('click', () => {
            setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true', true);
        });
        backdrop.addEventListener('click', () => setMenuOpen(false, true));
        navigation.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => setMenuOpen(false));
        });
        header.addEventListener('keydown', event => {
            if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
                setMenuOpen(false, true);
            }
        });
        window.addEventListener('resize', () => {
            if (window.innerWidth > 455) setMenuOpen(false);
        });
    }

    async function loadSharedComponents() {
        if (!i18nScriptUrl) throw new Error('Não foi possível determinar a localização do componente de footer.');
        const components = [
            {selector: '[data-site-header]', path: '../components/header.html'},
            {selector: '[data-site-footer]', path: '../components/footer.html'}
        ];
        await Promise.all(components.map(async component => {
            const host = document.querySelector(component.selector);
            if (!host) return;
            const response = await fetch(new URL(component.path, i18nScriptUrl));
            if (!response.ok) throw new Error(`Não foi possível carregar ${component.path} (${response.status}).`);
            host.innerHTML = await response.text();
            if (component.selector === '[data-site-header]') setSharedHeaderLinks(host);
            const year = host.querySelector('[data-current-year]');
            if (year) year.textContent = String(new Date().getFullYear());
        }));
    }

    window.t = translate;
    window.getSiteLocale = () => locale;
    window.getSupportedLocales = () => [...supportedLocales];
    window.whenSiteLocaleReady = () => localeReady;
    document.addEventListener('DOMContentLoaded', async () => {
        const apiUrl = window.ST_PATRICKS_CONFIG?.googleAppsScriptUrl;
        if (apiUrl) {
            try {
                const response = await fetch(`${apiUrl}?action=languages`);
                const data = await response.json();
                if (response.ok && data.ok && Array.isArray(data.languages)) {
                    availableLanguages = data.languages;
                    supportedLocales = availableLanguages.map(language => language.code);
                    if (storedLocale) {
                        if (!supportedLocales.includes(locale)) locale = 'pt';
                    } else {
                        locale = supportedLocales.includes(browserLocale) ? browserLocale : 'pt';
                    }
                }
            } catch (error) {
                console.warn('Não foi possível carregar os idiomas dinâmicos.', error);
            }
        }
        try {
            await loadSharedComponents();
        } catch (error) {
            console.error(error);
        }
        addLanguageSelector();
        applyTranslations();
        resolveLocaleReady();
    });
})();
