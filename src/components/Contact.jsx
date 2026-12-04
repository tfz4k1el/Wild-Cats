import { useState } from 'react';
import SocialLinks from './SocialLinks.jsx';
import doodleScribble from '../assets/svg/doodle-scribble.svg';
import doodleStar from '../assets/svg/doodle-star.svg';

const FIELDS = [
  {
    name: 'name',
    label: 'Your name',
    placeholder: 'HELLO, MY NAME IS',
    rows: 3,
    required: true,
    viewBox: '0 0 360 220',
    shadowPath: 'M15 21 L353 11 L358 212 L21 217 Z',
    mainPath: 'M7 13 L347 4 L353 205 L14 213 Z',
  },
  {
    name: 'company',
    label: 'Company name',
    placeholder: 'MY COMPANY NAME IS',
    rows: 3,
    required: false,
    viewBox: '0 0 360 220',
    shadowPath: 'M12 16 L356 23 L348 215 L16 208 Z',
    mainPath: 'M5 8 L350 15 L342 209 L9 201 Z',
  },
  {
    name: 'contact',
    label: 'How to contact you',
    placeholder: 'YOU CAN CONTACT ME....',
    rows: 3,
    required: true,
    viewBox: '0 0 360 220',
    shadowPath: 'M18 14 L352 18 L357 205 L12 217 Z',
    mainPath: 'M11 6 L346 10 L353 197 L5 212 Z',
  },
  {
    name: 'project',
    label: 'About your project',
    placeholder: 'NOW, A LITTLE ABOUT MY PROJECT....',
    rows: 4,
    wide: true,
    required: true,
    viewBox: '0 0 980 240',
    shadowPath: 'M18 22 L332 14 L692 22 L976 16 L968 232 L646 237 L296 229 L14 235 Z',
    mainPath: 'M8 13 L322 5 L682 13 L970 7 L962 223 L638 230 L288 220 L5 228 Z',
  },
];

const RECIPIENT_EMAIL = 'wellinthatcase@gmail.com';
const SUBJECT = 'New Project Inquiry — Wild Catz';

function buildBrief(data) {
  return [
    `Name: ${data.name.trim()}`,
    `Company: ${data.company.trim() || 'N/A'}`,
    `Contact: ${data.contact.trim()}`,
    '',
    data.project.trim(),
  ].join('\n');
}

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    contact: '',
    project: '',
  });
  const [errors, setErrors] = useState({});
  const [submittedBrief, setSubmittedBrief] = useState('');
  const [copied, setCopied] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: false }));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    for (const field of FIELDS) {
      if (field.required && !formData[field.name].trim()) {
        nextErrors[field.name] = true;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const brief = buildBrief(formData);
    setSubmittedBrief(brief);
    setCopied(false);

    // Trigger native mailto without navigating away from the React app
    const mailtoUrl = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(brief)}`;
    const link = document.createElement('a');
    link.href = mailtoUrl;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(submittedBrief);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  const hasErrors = Object.values(errors).some(Boolean);
  const mailtoUrl = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(submittedBrief)}`;
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(RECIPIENT_EMAIL)}&su=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(submittedBrief)}`;

  return (
    <section className="contact" id="contact">
      <div className="contact__info">
        <h3>ADDRESS</h3>
        <p>
          Rajesh Bhuwan, <br />
          K B Patil Rd, <br />
          Kissan Ngr No1, <br />
          Thane (W)
        </p>
        <h3>PHONE</h3>
        <p><a href="tel:0222673481">0222673481</a></p>
        <h3>EMAIL</h3>
        <p><a href="mailto:wellinthatcase@gmail.com">wellinthatcase@gmail.com</a></p>
        <h3>SOCIALS</h3>
        <SocialLinks />
        <button className="contact__cta" type="submit" form="contact-form">[Let’s Talk]</button>
      </div>

      <div className="contact__stage">
        <img className="contact__doodle contact__doodle--scribble" src={doodleScribble} alt="" />
        <img className="contact__doodle contact__doodle--star" src={doodleStar} alt="" />

        {submittedBrief ? (
          <div className="contact__sent" role="status" aria-live="polite">
            <svg className="contact__shape" viewBox="0 0 980 480" preserveAspectRatio="none" aria-hidden="true">
              <path
                className="contact__shape-shadow contact__shape-shadow--active"
                d="M18 22 L490 10 L972 20 L960 462 L460 472 L12 458 Z"
              />
              <path
                className="contact__shape-stroke contact__shape-stroke--active"
                d="M8 12 L482 4 L962 12 L950 452 L452 462 L4 448 Z"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="contact__sent-body">
              <span className="contact__sent-tag">[ INQUIRY READY ]</span>
              <h4>Thanks, {formData.name.trim()} — let’s make something bold.</h4>
              <p>
                Your mail app should open with your project brief pre-filled for{' '}
                <strong>{RECIPIENT_EMAIL}</strong>. If you use webmail or didn’t see a popup, send
                it in one click below:
              </p>
              <pre className="contact__sent-preview">{submittedBrief}</pre>
              <div className="contact__sent-actions">
                <a className="contact__action contact__action--primary" href={gmailUrl} target="_blank" rel="noopener noreferrer">
                  Send via Gmail
                </a>
                <button type="button" className="contact__action" onClick={handleCopy}>
                  {copied ? 'Copied Brief!' : 'Copy Brief'}
                </button>
                <a className="contact__action" href={mailtoUrl}>
                  Open Mail App
                </a>
                <button
                  type="button"
                  className="contact__action contact__action--ghost"
                  onClick={() => setSubmittedBrief('')}
                >
                  Edit Message
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form className="contact__form" id="contact-form" onSubmit={handleSubmit} noValidate>
            {FIELDS.map(({ name, label, placeholder, rows, wide, viewBox, shadowPath, mainPath }) => {
              const isError = Boolean(errors[name]);
              return (
                <label
                  key={name}
                  className={[
                    'contact__field',
                    wide ? 'wide' : '',
                    isError ? 'contact__field--error' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <svg className="contact__shape" viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true">
                    <path className="contact__shape-shadow" d={shadowPath} />
                    <path
                      className="contact__shape-stroke"
                      d={mainPath}
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  <span className="sr-only">{label}</span>
                  <textarea
                    name={name}
                    placeholder={placeholder}
                    rows={rows}
                    value={formData[name]}
                    onChange={handleChange}
                    aria-invalid={isError}
                  />
                </label>
              );
            })}

            {hasErrors && (
              <p className="contact__error" role="alert">
                Please fill in your name, how to reach you, and a short note about your project.
              </p>
            )}

            <button className="contact__submit-mobile" type="submit">
              [Send Project Brief]
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
