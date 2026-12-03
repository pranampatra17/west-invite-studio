
'use client';

import { useEffect, useRef, useState } from 'react';

type Props = {
  data: any;
};

export default function PublicInvitation({ data }: Props) {
  const [opened, setOpened] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  const photos: string[] = Array.isArray(data.gallery_images)
    ? data.gallery_images
        .map((item: any) => typeof item === 'string' ? item : item?.url)
        .filter(Boolean)
    : [];

  const allPhotos = photos.length
    ? photos
    : data.cover_image ? [data.cover_image] : [];

  useEffect(() => {
  setNow(Date.now());

  const timer = window.setInterval(() => {
    setNow(Date.now());
  }, 1000);

  return () => window.clearInterval(timer);
}, []);

  useEffect(() => {
    if (!opened || allPhotos.length < 2 || !playing) return;
    const timer = window.setInterval(() => {
      setSlide(current => (current + 1) % allPhotos.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [opened, playing, allPhotos.length]);

  async function openInvitation() {
    setOpened(true);
    if (data.music_url && audioRef.current) {
      try {
        await audioRef.current.play();
      } catch {
        setPlaying(false);
      }
    }
  }

  function toggleMusic() {
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      audioRef.current.pause();
      setPlaying(false);
    }
  }

  function addToCalendar() {
    if (!data.event_date) return;

    const date = data.event_date.replaceAll('-', '');
    const time = (data.event_time || '18:00').replace(':', '') + '00';
    const start = `${date}T${time}`;
    const endDate = new Date(`${data.event_date}T${data.event_time || '18:00'}:00`);
    endDate.setHours(endDate.getHours() + 3);

    const end = [
      endDate.getFullYear(),
      String(endDate.getMonth() + 1).padStart(2, '0'),
      String(endDate.getDate()).padStart(2, '0')
    ].join('') + 'T' +
    String(endDate.getHours()).padStart(2, '0') +
    String(endDate.getMinutes()).padStart(2, '0') + '00';

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${data.bride_name} & ${data.groom_name} Wedding`,
      `LOCATION:${data.venue || ''}, ${data.city || ''}`,
      'DESCRIPTION:Wedding celebration invitation',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wedding-invitation.ics';
    link.click();
    URL.revokeObjectURL(url);
  }

  const target = data.event_date
    ? new Date(`${data.event_date}T${data.event_time || '00:00'}:00`).getTime()
    : null;

  const remaining = target && now !== null
  ? Math.max(0, target - now)
  : 0;
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  return (
    <main className="cinematic-invite">

      {data.music_url && (
        <audio ref={audioRef} src={data.music_url} loop preload="none" />
      )}

      {!opened && (
        <section className="envelope-screen">
          <div className="envelope-heading">
            <span>YOU ARE CORDIALLY INVITED</span>
            <h2>A Celebration of Love</h2>
            <p>We have something special for you</p>
          </div>

          <button className="envelope-button" onClick={openInvitation}>
            <div className="envelope">
              <div className="envelope-back"></div>
              <div className="envelope-letter">
                <span>THE WEDDING INVITATION</span>
                <b>{data.bride_name}</b>
                <i>&</i>
                <b>{data.groom_name}</b>
                <small>WITH LOVE</small>
              </div>
              <div className="envelope-flap"></div>
              <div className="envelope-front"></div>
              <div className="envelope-seal">✦</div>
            </div>
            <span className="open-invitation">OPEN INVITATION <span>↗</span></span>
          </button>

          <p className="envelope-footer">MADE WITH LOVE · WEST INVITE STUDIO</p>
        </section>
      )}

      <div className={`invitation-reveal ${opened ? 'revealed' : ''}`}>

        <header className="cinematic-hero"
          style={data.cover_image ? {
            backgroundImage: `linear-gradient(#24141966,#24141999),url("${data.cover_image}")`
          } : {}}>
          <div className="hero-inner">
            <span className="hero-kicker">TOGETHER WITH THEIR FAMILIES</span>
            <div className="hero-ornament">✦</div>
            <p className="hero-intro">Joyfully invite you to celebrate the wedding of</p>
            <h1>{data.bride_name}<em>&</em>{data.groom_name}</h1>
            <div className="hero-ornament">❀</div>
            <p className="hero-date">
              {data.event_date
                ? new Date(data.event_date + 'T00:00:00').toLocaleDateString(
                    'en-IN',
                    { day: 'numeric', month: 'long', year: 'numeric' }
                  )
                : ''}
            </p>
            <span className="hero-location">{data.city || ''}</span>
            <div className="scroll-cue">SCROLL TO EXPLORE ↓</div>
          </div>
        </header>

        <section className="cinematic-section welcome-section">
          <span className="cinematic-label">WITH THE BLESSINGS OF OUR FAMILIES</span>
          <div className="section-flower">❀</div>
          <h2>Two hearts,<br /><em>one beautiful journey.</em></h2>
          <p>{data.family_message}</p>
          {data.story && <blockquote>“{data.story}”</blockquote>}
        </section>

        {target && (
          <section className="countdown-section">
            <span className="cinematic-label">THE COUNTDOWN BEGINS</span>
            <h2>Until we say <em>I do</em></h2>
            <div className="countdown-grid">
              {[
                [days, 'DAYS'],
                [hours, 'HOURS'],
                [minutes, 'MINUTES'],
                [seconds, 'SECONDS']
              ].map(([value, label]) => (
                <div className="countdown-unit" key={label}>
                  <b>{value}</b>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.functions?.length > 0 && (
          <section className="cinematic-section functions-section">
            <span className="cinematic-label">JOIN US FOR THE CELEBRATIONS</span>
            <h2>Wedding <em>Festivities</em></h2>
            <div className="function-list">
              {data.functions.map((f: any, i: number) => (
                <article className="function-card" key={i}>
                  <span className="function-number">0{i + 1}</span>
                  <div>
                    <h3>{f.name}</h3>
                    <p>{[f.date, f.time, f.venue].filter(Boolean).join(' · ')}</p>
                  </div>
                  <span className="function-flower">✦</span>
                </article>
              ))}
            </div>
          </section>
        )}

        {allPhotos.length > 0 && (
          <section className="gallery-section">
            <span className="cinematic-label">A GLIMPSE INTO OUR WORLD</span>
            <h2>Our <em>Moments</em></h2>
            <p>Every picture holds a little piece of our story.</p>

            <div className="cinematic-gallery">
              {allPhotos.map((photo, i) => (
                <div
                  key={i}
                  className={`gallery-photo ${slide === i ? 'active' : ''}`}
                  style={{ backgroundImage: `url("${photo}")` }}
                />
              ))}
              <span className="gallery-counter">
                {String(slide + 1).padStart(2, '0')} / {String(allPhotos.length).padStart(2, '0')}
              </span>
            </div>

            <div className="gallery-controls">
              <button onClick={() => setSlide(s => (s - 1 + allPhotos.length) % allPhotos.length)}>←</button>
              <button onClick={() => setPlaying(p => !p)}>
                {playing ? 'PAUSE' : 'PLAY'}
              </button>
              <button onClick={() => setSlide(s => (s + 1) % allPhotos.length)}>→</button>
            </div>
          </section>
        )}

        {data.venue && (
          <section className="cinematic-section venue-section">
            <span className="cinematic-label">WE WOULD LOVE TO SEE YOU</span>
            <h2>The <em>Wedding Venue</em></h2>
            <div className="venue-ornament">✦</div>
            <h3>{data.venue}</h3>
            <p>{data.city}</p>
            {data.maps_url && (
              <a href={data.maps_url} target="_blank" rel="noreferrer" className="cinematic-button">
                GET DIRECTIONS ↗
              </a>
            )}
          </section>
        )}

        {data.calendar_enabled !== false && (
          <section className="calendar-section">
            <span className="cinematic-label">SAVE THE DATE</span>
            <h2>Be there for our <em>special day</em></h2>
            <button className="cinematic-button" onClick={addToCalendar}>
              ADD TO CALENDAR +
            </button>
          </section>
        )}

        <footer className="cinematic-footer">
          <div className="section-flower">❀</div>
          <p>With love, and the blessings of our families</p>
          <h2>We can't wait to celebrate with you.</h2>
          <span>CRAFTED WITH LOVE</span>
          <b>WEST FILMMAKER STUDIO</b>
        </footer>

        {data.music_url && (
          <button className="music-toggle" onClick={toggleMusic}>
            {playing ? '♫' : '♪'}
          </button>
        )}
      </div>
    </main>
  );
}
