import bandSvg from '../assets/svg/band.svg';
import projectCaps from '../assets/img/project-caps.jpg';
import projectStorefront from '../assets/img/project-storefront.jpg';
import projectTable from '../assets/img/project-table.jpg';

const PROJECTS = [
  {
    id: 1,
    burstClass: 'burst',
    shadowTransform: 'translate(-34 40)',
    image: projectCaps,
    alt: 'Retail cap display wall with custom graffiti art and stickers by Wild Catz',
    title: 'Streetwear Retail Wall',
    description:
      'Hand-painted mural backdrop and custom sticker-art installation turning an independent retail cap wall into an immersive brand centerpiece.',
  },
  {
    id: 2,
    burstClass: 'burst burst--pink',
    shadowTransform: 'translate(-24 42)',
    image: projectStorefront,
    alt: 'Café storefront featuring a full-facade illustrated character mural by Wild Catz',
    title: 'Café Facade Mural',
    description:
      'Full-facade illustrated character mural transforming a neighbourhood café entrance into a recognizable street landmark that drives foot traffic.',
  },
  {
    id: 3,
    burstClass: 'burst',
    shadowTransform: 'translate(-34 40)',
    image: projectTable,
    alt: 'Commercial showroom concrete table with bespoke hand-lettered graffiti art',
    title: 'Workspace & Showroom Art',
    description:
      'Bespoke typographic lettering and layered surface art pairing raw industrial interiors with cohesive studio art direction.',
  },
];

export default function Projects({ onNavigate }) {
  return (
    <section className="projects" id="projects" aria-label="Selected client projects">
      <img className="band band--1" src={bandSvg} alt="" />
      <svg className="band band--2" viewBox="0 0 1879 674" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0L1757 156L1879 596L0 674Z" />
      </svg>

      {PROJECTS.map(({ id, burstClass, shadowTransform, image, alt, title, description }) => (
        <article key={id} className={`project project--${id}`}>
          <svg className={burstClass} viewBox="0 0 768 532" role="img" aria-label={alt}>
            <use className="burst__shadow" href="#burst-shape" transform={shadowTransform} />
            <image href={image} width="768" height="532" clipPath="url(#burst-clip)" />
          </svg>
          <div className="project__text">
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
        </article>
      ))}

      <a
        className="see-all"
        href="#/projects"
        onClick={(e) => onNavigate?.('#/projects', e)}
      >
        <span className="see-all__fill" aria-hidden="true" />
        <span className="see-all__label">SEE ALL</span>
      </a>
    </section>
  );
}
