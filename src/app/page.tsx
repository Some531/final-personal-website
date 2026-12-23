import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";

export default function Home() {
  return (
    <main className="overflow-x-clip">
      <Hero />
      <div className="mx-auto max-w-5xl px-6">
        <About />
        <Projects />
        <Experience />
        <Skills />
        <Contact />
      </div>
    </main>
  );
}
