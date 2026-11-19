import ClientChrome from "@/components/ui/ClientChrome";
import FloatingNav from "@/components/navigation/FloatingNav";
import Hero from "@/components/hero/Hero";
import Identity from "@/components/scenes/Identity";
import WhatIBuild from "@/components/scenes/WhatIBuild";
import ProjectsIntro from "@/components/projects/ProjectsIntro";
import ProjectScene from "@/components/projects/ProjectScene";
import TechIndex from "@/components/scenes/TechIndex";
import Experience from "@/components/scenes/Experience";
import Currently from "@/components/scenes/Currently";
import Contact from "@/components/contact/Contact";
import Footer from "@/components/ui/Footer";
import GrainOverlay from "@/components/motion/GrainOverlay";
import ScrollCommentary from "@/components/humor/ScrollCommentary";
import { projects } from "@/data/portfolio";

export default function Home() {
  return (
    <>
      <ClientChrome />

      <GrainOverlay />
      <ScrollCommentary />

      <FloatingNav />
      <div className="debug-notebook">
      <main>
        <Hero />
        <ProjectsIntro />
        {projects.map((p, i) => (
          <ProjectScene key={p.id} project={p} flip={i % 2 === 1} />
        ))}
        <Identity />
        <WhatIBuild />
        <TechIndex />
        <Experience />
        <Currently />
        <Contact />
      </main>
      <Footer />
      </div>
    </>
  );
}
