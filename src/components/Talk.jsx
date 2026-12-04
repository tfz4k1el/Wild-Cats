export default function Talk({ onNavigate }) {
  return (
    <section className="talk">
      <a className="talk__box" href="#contact" onClick={(e) => onNavigate?.('#contact', e)}>
        <span className="talk__title">LET’S TALK</span>
        <span className="talk__sub">Got a Project?</span>
      </a>
    </section>
  );
}
