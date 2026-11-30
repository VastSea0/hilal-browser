import { Android } from "../home/Android";
import { Bangs } from "../home/Bangs";
import { Boosts } from "../home/Boosts";
import { Details } from "../home/Details";
import { Faq } from "../home/Faq";
import { Film } from "../home/Film";
import { Gallery } from "../home/Gallery";
import { GetHilal } from "../home/GetHilal";
import { Hero } from "../home/Hero";
import { Privacy } from "../home/Privacy";
import { Updates } from "../home/Updates";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Film />
      <Boosts />
      <Gallery />
      <Bangs />
      <Privacy />
      <Details />
      <Android />
      <Updates />
      <GetHilal />
      <Faq />
    </>
  );
}
