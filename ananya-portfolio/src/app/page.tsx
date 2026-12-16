import FxProvider from "@/components/FxProvider";
import BackgroundScene from "@/components/BackgroundScene";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Techniques from "@/components/Techniques";
import Projects from "@/components/Projects";
import Journey from "@/components/Journey";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <FxProvider>
      <BackgroundScene />
      <Nav />
      <Hero />
      <Techniques />
      <Projects />
      <Journey />
      <Contact />
    </FxProvider>
  );
}
