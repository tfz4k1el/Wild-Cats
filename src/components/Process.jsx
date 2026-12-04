const PROCESS_STEPS = [
  {
    id: 'scout-sketch',
    step: '01',
    tag: 'DISCOVERY',
    title: 'CONCEPT & WALL PREP',
    description:
      'Site walk, wall measurements, custom moodboards, and hand-drawn scale mockups built around your space.',
    image:
      'https://images.pexels.com/photos/17719817/pexels-photo-17719817.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Spray paint cans lined up beside an urban mural wall during project preparation',
    imagePosition: 'center center',
    slotClass: 'process__tile--1',
    boxStyle: {
      '--pt-left': '0%',
      '--pt-width': '36.1%',
      '--pt-clip': 'polygon(0% 0%, 100% 0%, 83.4% 100%, 0% 100%)',
    },
  },
  {
    id: 'stencil-paint',
    step: '02',
    tag: 'EXECUTION',
    title: 'STENCIL & PAINT',
    description:
      'Surface priming, hand-cut stencils, aerosol fades, and layered brushwork executed live by our crew.',
    image:
      'https://images.pexels.com/photos/9311560/pexels-photo-9311560.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Close-up of a gloved muralist spraying dark aerosol paint onto a wall',
    imagePosition: 'center 35%',
    slotClass: 'process__tile--2',
    boxStyle: {
      '--pt-left': '30.9%',
      '--pt-width': '38.2%',
      '--pt-clip': 'polygon(15.7% 0%, 100% 0%, 84.3% 100%, 0% 100%)',
    },
  },
  {
    id: 'seal-reveal',
    step: '03',
    tag: 'HANDOVER',
    title: 'SEAL & REVEAL',
    description:
      'Weatherproof UV topcoats, sharp edge detailing, and final lighting walk-through ready for opening day.',
    image:
      'https://images.pexels.com/photos/11696469/pexels-photo-11696469.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Finished cafe interior featuring a completed vibrant wall mural',
    imagePosition: 'center center',
    slotClass: 'process__tile--3',
    boxStyle: {
      '--pt-left': '63.9%',
      '--pt-width': '36.1%',
      '--pt-clip': 'polygon(16.6% 0%, 100% 0%, 100% 100%, 0% 100%)',
    },
  },
];

export default function Process() {
  return (
    <section className="process" aria-label="The process">
      <div className="process__header">
        <span className="process__eyebrow">[ HOW WE WORK ]</span>
        <h2 className="process__title">THE PROCESS</h2>
      </div>

      <div className="process__track">
        {PROCESS_STEPS.map(({ id, step, tag, title, description, image, alt, imagePosition, slotClass, boxStyle }) => (
          <article key={id} className={`process__tile ${slotClass}`} style={boxStyle}>
            <div className="process__tile-stencil">
              <img
                className="process__tile-img"
                src={image}
                alt={alt}
                style={{ objectPosition: imagePosition }}
                loading="lazy"
                decoding="async"
              />
              <div className="process__tile-scrim" aria-hidden="true" />
              <div className="process__tile-content">
                <span className="process__tile-step">
                  {step} // {tag}
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
