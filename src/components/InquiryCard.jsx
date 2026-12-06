import { useState } from 'react';

/**
 * Inquiry composer for Audio Lounge Studio sessions, concerts, and vocal classes.
 * Launches a pre-filled mailto draft without requiring a backend form endpoint.
 */
export function InquiryCard({ email, phoneDisplay }) {
  const [inquiryType, setInquiryType] = useState('Vocal Recording at Audio Lounge');
  const [name, setName] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = `[Inquiry] ${inquiryType} — ${name.trim() || 'New Inquiry'}`;
    const body = [
      `Inquiry Type: ${inquiryType}`,
      `Name / Organizer: ${name.trim() || 'Not specified'}`,
      `Preferred Date / Month: ${preferredDate.trim() || 'Flexible'}`,
      `Project / Event Notes: ${notes.trim() || 'None'}`,
    ].join('\n');

    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
    setStatusMessage(`Opened email draft to ${email} (or call ${phoneDisplay}).`);
  };

  return (
    <div className="site-inquiry-card">
      <div className="site-inquiry-head">
        <div>
          <strong>Send a Studio or Booking Inquiry</strong>
          <span className="site-inquiry-sub">
            Prepares an email draft to {email} · Direct phone: {phoneDisplay}
          </span>
        </div>
        <span className="site-ph-badge">Placeholder · Connect form backend or WhatsApp later</span>
      </div>

      <form className="site-inquiry-form" onSubmit={handleSubmit}>
        <select
          value={inquiryType}
          onChange={(e) => setInquiryType(e.target.value)}
          aria-label="Inquiry type"
        >
          <option>Vocal Recording at Audio Lounge</option>
          <option>Mix &amp; Master</option>
          <option>Choir / Ensemble Session</option>
          <option>Live Concert / Parish Booking</option>
          <option>Vocal Classes (Kottayam)</option>
        </select>
        <input
          type="text"
          placeholder="Your name / parish / organizer"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Preferred month or date"
          value={preferredDate}
          onChange={(e) => setPreferredDate(e.target.value)}
        />
        <input
          type="text"
          placeholder="Song, event, or session notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button type="submit">Compose Inquiry Email</button>
      </form>

      {statusMessage ? <p className="site-inquiry-status">{statusMessage}</p> : null}
    </div>
  );
}
