import team1 from '../assets/img/team-1.jpg';
import team2 from '../assets/svg/team-2.svg';
import team3 from '../assets/svg/team-3.svg';
import team4 from '../assets/svg/team-4.svg';
import team5 from '../assets/svg/team-5.svg';
import team6 from '../assets/svg/team-6.svg';
import team7 from '../assets/svg/team-7.svg';
import team8 from '../assets/svg/team-8.svg';
import team9 from '../assets/svg/team-9.svg';
import doodleScribble from '../assets/svg/doodle-scribble.svg';
import doodleCrown from '../assets/svg/doodle-crown.svg';
import doodleStar from '../assets/svg/doodle-star.svg';
import doodleCircle from '../assets/svg/doodle-circle.svg';
import doodleRight from '../assets/svg/doodle-right.svg';
import doodleTriangle from '../assets/svg/doodle-triangle.svg';

const SERVICES = [
  'Corporate & Office Murals',
  'Restaurant, Café & Retail Spaces',
  'Graphic Design & Brand Identity',
  'Digital Art & Custom Illustration',
];

const DOODLES = [
  { modifier: 'scribble', src: doodleScribble },
  { modifier: 'crown', src: doodleCrown },
  { modifier: 'star', src: doodleStar },
  { modifier: 'circle', src: doodleCircle },
  { modifier: 'right', src: doodleRight },
  { modifier: 'triangle', src: doodleTriangle },
];

const TEAM_CELLS = [
  { src: team1, alt: 'Wild Catz mural artist seated in front of a studio graffiti wall' },
  { src: team2, alt: 'Wild Catz muralist character illustration holding a spray can' },
  { src: team3, alt: 'Wild Catz lead illustrator character with paintbrush' },
  { src: team4, alt: 'Wild Catz creative director character illustration' },
  { src: team5, alt: 'Wild Catz graphic designer character with sketchbook' },
  { src: team6, alt: 'Wild Catz digital artist character with stylus' },
  { src: team7, alt: 'Wild Catz lettering artist character with paint marker' },
  { src: team8, alt: 'Wild Catz spatial artist character with paint roller' },
  { src: team9, alt: 'Wild Catz studio mascot illustration wearing a pink crown' },
];

export default function Services() {
  return (
    <section className="services" id="services">
      <div className="services__top" id="about">
        <div className="services__intro">
          <h2>
            <span className="what">What</span>
            <span className="wedo">WE DO</span>
          </h2>
          <p className="services__why">ONE STUDIO COLLECTIVE. END-TO-END CREATIVE EXECUTION.</p>
          <ul className="services__list">
            {SERVICES.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
        </div>

        <p className="services__about">
          Wild Catz is a multidisciplinary creative studio crafting bespoke murals, digital art,
          illustration, and graphic design for corporate offices, restaurants, cafés, and retail
          spaces. From initial concept sketches to on-site installation, our artists deliver every
          medium under one roof.
        </p>
      </div>

      <div className="services__bottom">
        <p className="services__story">
          What began as independent freelance wall art has grown into Wild Catz—a collaborative
          studio of artists working together across large-scale murals, brand design, and custom
          illustration. Whether transforming a workspace or launching a hospitality venue, every
          project is executed by our core creative team.
        </p>

        <div className="team" id="team" aria-label="Wild Catz studio team">
          <div className="team__grid">
            {TEAM_CELLS.map((cell, i) => (
              <figure key={i}>
                <img src={cell.src} alt={cell.alt} loading="lazy" decoding="async" />
              </figure>
            ))}
          </div>
          {DOODLES.map(({ modifier, src }) => (
            <img
              key={modifier}
              className={`doodle doodle--${modifier}`}
              src={src}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
