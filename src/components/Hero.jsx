import heroBg from '../assets/svg/hero-bg.svg';
import heroMural from '../assets/img/hero-mural.jpg';
import heroTee from '../assets/img/hero-tee.jpg';
import heroHoodie from '../assets/img/hero-hoodie.jpg';

export default function Hero() {
  return (
    <section className="hero" aria-label="Wild Catz featured creative studio work">
      <h1 className="sr-only">
        Wild Catz Creative Studio — Commercial Murals, Digital Art, Illustration &amp; Graphic Design
      </h1>
      <div className="hero__art">
        <img className="hero__bg" src={heroBg} alt="" decoding="async" />
        <img
          className="hero__photo hero__photo--mural"
          src={heroMural}
          alt="Large-scale custom mural painted by the Wild Catz studio team"
          decoding="async"
        />
        <img
          className="hero__photo hero__photo--tee"
          src={heroTee}
          alt="Custom graffiti graphic apparel designed by Wild Catz"
          decoding="async"
        />
        <img
          className="hero__photo hero__photo--hoodie"
          src={heroHoodie}
          alt="Hand-lettered streetwear graphic hoodie by Wild Catz"
          decoding="async"
        />
      </div>
      <p className="hero__tagline">
        A creative studio built on <br />
        bold murals, collaboration, <br />
        and visual storytelling.
      </p>
      <p className="hero__scroll">SCROLL TO EXPLORE</p>
    </section>
  );
}
