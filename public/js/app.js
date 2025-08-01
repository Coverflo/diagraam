/*
 * Client‑side logic for the Diagraam conference schedule.
 *
 * This script fetches the list of events from the server, groups them by
 * date, and renders them into responsive card grids. It also provides
 * simple search and day‑filtering functionality, and includes a heart
 * icon on each card to mark favourites (purely visual – no persistence).
 */

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  const dayFilter   = document.getElementById('dayFilter');
  const container   = document.getElementById('eventsContainer');

  let allEvents = [];
  let filteredEvents = [];

  // Fetch events from the API on page load
  fetch('/api/events')
    .then((res) => res.json())
    .then((data) => {
      allEvents = data;
      filteredEvents = allEvents;
      render();
    })
    .catch((err) => {
      console.error('Erreur lors du chargement des événements', err);
      container.innerHTML = '<p>Impossible de charger les événements. Veuillez réessayer plus tard.</p>';
    });

  // Attach listeners for search and day filtering
  searchInput.addEventListener('input', () => {
    filterEvents();
    render();
  });

  dayFilter.addEventListener('change', () => {
    filterEvents();
    render();
  });

  /**
   * Filter the events array based on the search term and selected day.
   */
  function filterEvents() {
    const term = searchInput.value.trim().toLowerCase();
    const day  = dayFilter.value;
    filteredEvents = allEvents.filter((ev) => {
      // Filter by day
      const matchDay = day === 'all' || ev.date === day;
      // Filter by search term in title or description
      const inTitle  = ev.title.toLowerCase().includes(term);
      const inDesc   = ev.description.toLowerCase().includes(term);
      return matchDay && (inTitle || inDesc);
    });
  }

  /**
   * Render the filtered events grouped by date into the DOM.
   */
  function render() {
    // Clear existing content
    container.innerHTML = '';

    if (!filteredEvents.length) {
      container.innerHTML = '<p>Aucun événement ne correspond à votre recherche.</p>';
      return;
    }

    // Group by date
    const groups = {};
    for (const ev of filteredEvents) {
      if (!groups[ev.date]) groups[ev.date] = [];
      groups[ev.date].push(ev);
    }

    // Sort dates chronologically
    const sortedDates = Object.keys(groups).sort();

    for (const date of sortedDates) {
      const daySection = document.createElement('section');
      daySection.className = 'day-section';
      const heading = document.createElement('h2');
      heading.className = 'day-heading';
      heading.textContent = formatDateLabel(date);
      daySection.appendChild(heading);

      // Sort events by start time
      const eventsForDay = groups[date].sort((a, b) => {
        return a.start_time.localeCompare(b.start_time);
      });

      const grid = document.createElement('div');
      grid.className = 'event-grid';
      for (const event of eventsForDay) {
        const card = buildEventCard(event);
        grid.appendChild(card);
      }
      daySection.appendChild(grid);
      container.appendChild(daySection);
    }
  }

  /**
   * Build a single event card element.
   *
   * @param {Object} event – The event data
   * @returns {HTMLElement}
   */
  function buildEventCard(event) {
    const card = document.createElement('div');
    card.className = 'event-card';

    // Heart button
    const heartBtn = document.createElement('button');
    heartBtn.className = 'heart-button';
    heartBtn.type = 'button';
    heartBtn.innerHTML = `
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M12.1 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41 0.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.65 11.54l-1.45 1.31z"/>
      </svg>`;
    heartBtn.addEventListener('click', (e) => {
      e.currentTarget.classList.toggle('favorited');
    });
    card.appendChild(heartBtn);

    // Time
    const time = document.createElement('div');
    time.className = 'event-time';
    time.textContent = `${event.start_time} – ${event.end_time}`;
    card.appendChild(time);

    // Title
    const title = document.createElement('div');
    title.className = 'event-title';
    title.textContent = event.title;
    card.appendChild(title);

    // Location
    if (event.location) {
      const loc = document.createElement('div');
      loc.className = 'event-location';
      loc.textContent = event.location;
      card.appendChild(loc);
    }

    // Description – truncated to 200 characters for readability
    const desc = document.createElement('div');
    desc.className = 'event-description';
    const maxLength = 200;
    let text = event.description || '';
    if (text.length > maxLength) {
      text = text.slice(0, maxLength).trim() + '…';
    }
    desc.textContent = text;
    card.appendChild(desc);

    return card;
  }

  /**
   * Convert a date string (YYYY‑MM‑DD) into a friendly label in French.
   *
   * @param {string} dateStr – Date in ISO format
   * @returns {string}
   */
  function formatDateLabel(dateStr) {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const [y, m, d] = parts;
    const date = new Date(Number(y), Number(m) - 1, Number(d));
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    // Use French locale; fallback to default if unsupported
    try {
      return date.toLocaleDateString('fr-FR', options);
    } catch {
      return dateStr;
    }
  }
});