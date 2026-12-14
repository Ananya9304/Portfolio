import FxProvider from "@/components/FxProvider";
import BackgroundScene from "@/components/BackgroundScene";
import Nav from "@/components/Nav";
import SectionIntro from "@/components/SectionIntro";
import Hero from "@/components/Hero";
import Techniques from "@/components/Techniques";
import Projects from "@/components/Projects";
import Leadership from "@/components/Leadership";
import Journey from "@/components/Journey";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <FxProvider>
      <BackgroundScene />
      <Nav />
      <Hero />
      <SectionIntro character="water"><Techniques /></SectionIntro>
      <SectionIntro character="volt"><Projects /></SectionIntro>
      <SectionIntro character="wind"><Leadership /></SectionIntro>
      <SectionIntro character="flame">
        <Journey />
        <Contact />
      </SectionIntro>
    </FxProvider>
  );
}
