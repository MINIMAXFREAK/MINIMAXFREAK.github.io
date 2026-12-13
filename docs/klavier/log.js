// Übungsprotokoll: alles Gespielte wird in Supabase gespeichert.
// Von aussen kann nur geschrieben, nicht gelesen werden (Row Level Security).
const LOG = (() => {
  const URL_ = 'https://knuzeqrlqxithjtzhaht.supabase.co/rest/v1/klavier_log';
  const KEY = 'sb_publishable_zXFo_egksrcDN8Pw-eITpA_Uoe2KDPn';   // öffentlicher Schlüssel
  const QUEUE = 'klavier.queue';
  const visit = 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16));
  const started = Date.now();
  let events = [], sending = false;

  // Noch nicht Gesendetes bleibt gespeichert (z. B. ohne Internet)
  let queue = [];
  try { queue = JSON.parse(localStorage.getItem(QUEUE)) || []; } catch (e) {}
  const keep = () => { try { localStorage.setItem(QUEUE, JSON.stringify(queue.slice(-200))); } catch (e) {} };

  async function send() {
    if (sending) return;
    sending = true;
    try {
      while (queue.length) {
        const r = await fetch(URL_, { method: 'POST', keepalive: true,
          headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify(queue[0]) });
        // 400 = Eintrag ist ungültig und wird nie ankommen; alles andere später erneut versuchen
        if (!r.ok && r.status !== 400) break;
        queue.shift(); keep();
      }
    } catch (e) {}
    sending = false;
  }
  function add(kind, data) {
    queue.push({ visit, kind, data: Object.assign({ at: new Date().toISOString() }, data) });
    keep(); send();
  }
  function flush() {
    if (events.length) add('events', { started: new Date(started).toISOString(), events: events.splice(0) });
    else send();
  }
  setInterval(flush, 8000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);

  return {
    // [Millisekunden seit Seitenaufruf, Taste (MIDI), Anschlag (0 = losgelassen), Takt, Bewertung]
    note(pitch, velocity, bar, status) {
      events.push([Date.now() - started, pitch, velocity, bar || 0, status || '']);
      if (events.length >= 400) flush();
    },
    run(data) { flush(); add('run', data); },
  };
})();
