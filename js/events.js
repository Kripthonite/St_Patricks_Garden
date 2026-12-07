




var showEvents = document.getElementById('showEvents');
var hideEvents = document.getElementById('hideEvents');
var eventList = document.getElementById('eventList');
var EVENTS_API_URL = window.ST_PATRICKS_CONFIG?.googleAppsScriptUrl || '';

document.addEventListener('DOMContentLoaded', async () => {
    await window.whenSiteLocaleReady?.();
    setAsyncLoading?.(eventList, true, t('loadingEvents'));
    if (!EVENTS_API_URL) {
        setAsyncLoading?.(eventList, false);
        eventList.innerHTML = `<p class="calendar-message">${t('configureEvents')}</p>`;
        return;
    }
    try {
        const response = await fetch(`${EVENTS_API_URL}?action=publicEvents&lang=${encodeURIComponent(window.getSiteLocale?.() || 'en')}`);
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.error || t('eventsError'));
        const events = data.events || [];
        if (!events.length) {
            setAsyncLoading?.(eventList, false);
            eventList.innerHTML = `<p class="calendar-message">${t('noEvents')}</p>`;
            return;
        }
        setAsyncLoading?.(eventList, false);
        populateEventList(events
            .sort((first, second) => String(first.start).localeCompare(String(second.start)))
            .map(event => ({
            title: event.title,
                date: event.allDay
                    ? formatAllDayDate(event.start)
                    : `${new Date(event.start).toLocaleString('pt-PT')} - ${new Date(event.end).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}`,
                description: event.description,
                imageUrl: event.imageUrl,
                allDay: event.allDay,
                eventId: event.eventId
            })));
        preloadEventFlyers(events);
    } catch (error) {
        console.error(error);
        setAsyncLoading?.(eventList, false);
        eventList.innerHTML = `<p class="calendar-message">${t('eventsError')}</p>`;
    }
});

function formatAllDayDate(dateValue) {
    const match = String(dateValue || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return String(dateValue || '');
    return `${match[3]}/${match[2]}/${match[1]}`;
}

function preloadEventFlyers(events) {
    events.forEach(event => {
        if (!event.imageUrl) return;
        const image = new Image();
        image.src = event.imageUrl;
    });
}


function treatEvents(globalEvents) {
    // Perform any necessary transformations or treatments to the globalEvents array
    return globalEvents.map(event => ({
        title: event.summary,
        date: event.start.dateTime || event.start.date,
        description: event.description || ''
    }));
}


showEvents.addEventListener('click', function () {
    document.getElementById('eventsSection').classList.add('is-visible');
    document.getElementById('eventsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

hideEvents.addEventListener('click', function () {
    document.getElementById('eventsSection').classList.remove('is-visible');
});



 
function createEventCard(event) {
    const eventCard = document.createElement('div');
    eventCard.classList.add('event-card');
    const imageUrl = event.imageUrl || '../assets/images/events/pub_event.jpg';
    if (imageUrl) {
        const flyer = document.createElement('img');
        flyer.className = 'event-card-flyer';
        flyer.src = imageUrl;
        flyer.alt = t('eventFlyerAlt', { title: event.title });
        flyer.loading = 'eager';
        flyer.addEventListener('click', () => openEventFlyer(event));
        eventCard.appendChild(flyer);
    } else {
        const flyerPlaceholder = document.createElement('div');
        flyerPlaceholder.className = 'event-card-flyer event-card-flyer-placeholder';
        flyerPlaceholder.innerHTML = `<span class="event-placeholder-mark">✦</span><span>${t('flyerSoon')}</span>`;
        eventCard.appendChild(flyerPlaceholder);
    }

    const content = document.createElement('div');
    content.className = 'event-card-content';
    const eyebrow = document.createElement('div');
    eyebrow.className = 'event-card-eyebrow';
    eyebrow.innerHTML = `<span class="event-card-dot"></span><span>${t('gardenName')}</span>`;
    const eventTitle = document.createElement('h3');
    eventTitle.textContent = event.title;

    const eventDate = document.createElement('div');
    eventDate.className = 'event-card-date';
    eventDate.innerHTML = `<span class="event-card-calendar-icon">◆</span><span>${event.date}</span>`;

    const eventDescription = document.createElement('p');
    eventDescription.className = 'event-card-description';
    eventDescription.textContent = event.description;

    const flyerButton = document.createElement('button');
    flyerButton.type = 'button';
    flyerButton.className = 'event-flyer-button';
    flyerButton.textContent = t('viewEventImage');
    flyerButton.disabled = false;
    flyerButton.addEventListener('click', () => openEventFlyer(event));
    content.appendChild(eyebrow);
    content.appendChild(eventTitle);
    content.appendChild(eventDate);
    if (event.description) content.appendChild(eventDescription);
    content.appendChild(flyerButton);
    eventCard.appendChild(content);

    return eventCard;
}

function openEventFlyer(event) {
    const imageUrl = event.imageUrl || '../assets/images/events/pub_event.jpg';
    let modal = document.getElementById('eventFlyerModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'eventFlyerModal';
        modal.className = 'modal event-flyer-modal';
        modal.innerHTML = `<button class="close" type="button" aria-label="${t('closeFlyer')}">&times;</button><div class="event-flyer-view"><img class="event-flyer-full" alt=""><div class="event-flyer-caption"></div></div>`;
        modal.querySelector('.close').addEventListener('click', () => { modal.style.display = 'none'; });
        modal.addEventListener('click', (clickEvent) => { if (clickEvent.target === modal) modal.style.display = 'none'; });
        document.body.appendChild(modal);
    }
    modal.querySelector('.event-flyer-full').src = imageUrl;
    modal.querySelector('.event-flyer-full').alt = t('eventFlyerAlt', { title: event.title });
    modal.querySelector('.event-flyer-caption').textContent = `${event.title} · ${event.date}`;
    modal.style.display = 'block';
}

function populateEventList(events) {
    const eventList = document.getElementById('eventList');
    eventList.innerHTML = '<div class="events-carousel"><button class="events-carousel-control previous" type="button" aria-label="Evento anterior">&#10094;</button><div class="events-carousel-viewport"><div class="events-carousel-track"></div></div><button class="events-carousel-control next" type="button" aria-label="Próximo evento">&#10095;</button></div>';
    const track = eventList.querySelector('.events-carousel-track');

    events.forEach(event => {
        const eventCard = createEventCard(event);
        track.appendChild(eventCard);
    });
    let currentIndex = 0;
    const cards = [...track.children];
    const move = direction => {
        currentIndex = Math.max(0, Math.min(currentIndex + direction, cards.length - 1));
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
    };
    eventList.querySelector('.previous').addEventListener('click', () => move(-1));
    eventList.querySelector('.next').addEventListener('click', () => move(1));
    const updateControls = () => {
        eventList.querySelector('.previous').disabled = currentIndex === 0;
        eventList.querySelector('.next').disabled = currentIndex === cards.length - 1;
    };
    updateControls();
    eventList.querySelector('.previous').addEventListener('click', updateControls);
    eventList.querySelector('.next').addEventListener('click', updateControls);
}
