const SOCIALS = [
  { label: 'Facebook', icon: '#i-facebook' },
  { label: 'Instagram', icon: '#i-instagram' },
  { label: 'Pinterest', icon: '#i-pinterest' },
];

export default function SocialLinks({ className = '' }) {
  return (
    <div className={className ? `socials ${className}` : 'socials'}>
      {SOCIALS.map(({ label, icon }) => (
        <a key={label} href="#" aria-label={label}>
          <svg viewBox="0 0 24 24">
            <use href={icon} />
          </svg>
        </a>
      ))}
    </div>
  );
}
