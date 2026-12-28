import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";

import nextConfig from "../next.config";
import { education } from "../data/education";
import { experience } from "../data/experience";
import { hero } from "../data/hero";
import { proficiency } from "../data/proficiency";
import { projects } from "../data/projects";
import { skillGroups } from "../data/skills";
import { socialLinks } from "../data/social";
import { testimonials } from "../data/testimonials";

describe("Portfolio requirements", () => {
  it("uses static export settings required by Next.js deployment", () => {
    expect(nextConfig.output).toBe("export");
    expect(nextConfig.trailingSlash).toBe(true);
    expect(nextConfig.images?.unoptimized).toBe(true);
  });

  it("centralizes Prashant Singh portfolio content in data files", () => {
    expect(hero.name).toBe("PRASHANT");
    expect(hero.stats).toEqual([
      { value: 1000, suffix: "+", label: "Users Impacted" },
      { value: 7, suffix: "+", label: "Projects Built" },
      { value: 92, suffix: "%", label: "CV Model Precision" },
    ]);
    expect(socialLinks.github).toBe("https://github.com/bUNYrAbbito");
    expect(socialLinks.email).toBe("mailto:singhbunny116@gmail.com");
    expect(skillGroups.map((group) => group.title)).toEqual([
      "AI, ML & Generative AI",
      "API Integration & Databases",
      "Data Science & Analytics",
      "Cloud, Tools & Languages",
    ]);
    expect(
      skillGroups.flatMap((group) =>
        group.softwareSkills.map((skill) => skill.skillName),
      ),
    ).toEqual(
      expect.arrayContaining([
        "Python",
        "PyTorch",
        "TensorFlow",
        "Hugging Face",
        "Scikit-learn",
        "FastAPI",
        "Flask",
        "PostgreSQL",
        "MySQL",
        "MongoDB",
        "Pandas",
        "NumPy",
        "Streamlit",
        "AWS",
        "Docker",
        "Git",
      ]),
    );
    expect(proficiency).toEqual([
      { label: "Python & SQL Development", percentage: 92 },
      { label: "AI / ML, NLP & LLMs", percentage: 90 },
      { label: "REST API Integration (FastAPI / Flask)", percentage: 88 },
      { label: "Data Analysis & EDA", percentage: 88 },
      { label: "Cloud & Tools (AWS / Docker / Git)", percentage: 82 },
    ]);
    expect(education[0]).toMatchObject({
      schoolName: "Noida Institute of Engineering and Technology",
      subHeader: "Bachelor of Technology (B.Tech) in Artificial Intelligence",
      duration: expect.any(String),
    });
    expect(education.map((item) => item.schoolName)).toEqual([
      "Noida Institute of Engineering and Technology",
      "HCL GUVI",
      "Apna College",
      "Other Certifications",
    ]);
    expect(education[0].certificates).toBeUndefined();
    for (const item of education.slice(1)) {
      expect(item.certificates?.length).toBeGreaterThanOrEqual(1);
      for (const cert of item.certificates ?? []) {
        expect(
          existsSync(new URL(`../public${cert.image}`, import.meta.url)),
        ).toBe(true);
      }
    }
    expect(experience.length).toBeGreaterThanOrEqual(1);
    expect(testimonials).toEqual([]);
    expect(projects).toHaveLength(8);
    for (const project of projects) {
      expect(project.github).toMatch(/^https:\/\/github\.com\/bUNYrAbbito\//);
    }
    expect(projects[5]).toMatchObject({
      github: "https://github.com/bUNYrAbbito/TripoGo_",
      link: "https://tripo-8l7we94ad-bunyrabbitos-projects.vercel.app/listing",
    });
    expect(projects.slice(6).map((project) => project.github)).toEqual([
      "https://github.com/bUNYrAbbito/VisionIQ-AI",
      "https://github.com/bUNYrAbbito/Company-AI-Assistant--",
    ]);
  });

  it("keeps visual defaults brutalist and unrounded", async () => {
    const css = await import("node:fs/promises").then((fs) =>
      fs.readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    );

    expect(css).toContain("--terminal-signal: #FF3D00");
    expect(css).toContain("--radius: 0px");
    expect(css).toContain(".grid-overlay::before");
    expect(css).toContain(".glitch:hover::before");
    expect(css).toContain(".progress-brutalist");
  });

  it("uses consistent vertical rhythm between skill groups", async () => {
    const source = await import("node:fs/promises").then((fs) =>
      fs.readFile(
        new URL("../components/sections/SkillsSection.tsx", import.meta.url),
        "utf8",
      ),
    );

    expect(source).toContain("space-y-12 md:space-y-16");
  });

  it("stacks proficiency bars below the section heading in two columns", async () => {
    const source = await import("node:fs/promises").then((fs) =>
      fs.readFile(
        new URL("../components/sections/ProficiencySection.tsx", import.meta.url),
        "utf8",
      ),
    );

    expect(source).toContain('className="space-y-12"');
    expect(source).toContain('className="grid gap-8 md:grid-cols-2"');
    expect(source).not.toContain("md:grid-cols-[0.8fr_1.2fr]");
  });

  it("stretches project cards to consistent row heights", async () => {
    const [sectionSource, cardSource] = await Promise.all([
      import("node:fs/promises").then((fs) =>
        fs.readFile(
          new URL("../components/sections/ProjectsSection.tsx", import.meta.url),
          "utf8",
        ),
      ),
      import("node:fs/promises").then((fs) =>
        fs.readFile(
          new URL("../components/cards/ProjectCard.tsx", import.meta.url),
          "utf8",
        ),
      ),
    ]);

    expect(sectionSource).toContain('className="h-full"');
    expect(cardSource).toContain('className="flex h-full flex-col"');
  });

  it("keeps the contact avatar aligned responsively", async () => {
    const source = await import("node:fs/promises").then((fs) =>
      fs.readFile(
        new URL("../components/sections/ContactSection.tsx", import.meta.url),
        "utf8",
      ),
    );

    expect(source).toContain("md:items-center");
    expect(source).toContain("mx-auto");
    expect(source).toContain("md:ml-auto");
    expect(source).toContain("aspect-square");
    expect(source).toContain("sm:w-48");
    expect(source).toContain("md:w-56");
    expect(source).toContain("lg:w-64");
  });

  it("centers mobile hero text vertically without changing desktop alignment", async () => {
    const source = await import("node:fs/promises").then((fs) =>
      fs.readFile(
        new URL("../components/sections/HeroSection.tsx", import.meta.url),
        "utf8",
      ),
    );

    expect(source).toContain("justify-start");
    expect(source).toContain("my-auto");
    expect(source).toContain("pt-20");
    expect(source).toContain("md:min-h-screen");
    expect(source).toContain("md:justify-end");
    expect(source).toContain("md:my-0");
    expect(source).toContain("md:pt-24");
  });

  it("keeps decorative section wrapper numbers out of the content start area", async () => {
    const source = await import("node:fs/promises").then((fs) =>
      fs.readFile(
        new URL("../components/layout/SectionWrapper.tsx", import.meta.url),
        "utf8",
      ),
    );

    expect(source).toContain("top-3");
    expect(source).toContain("text-[48px]");
    expect(source).toContain("md:top-2");
    expect(source).toContain("md:text-[80px]");
    expect(source).toContain("aria-hidden");
  });

  it("keeps software skill badges focused and readable", () => {
    const badgeNames = skillGroups.flatMap((group) =>
      group.softwareSkills.map((skill) => skill.skillName),
    );
    const capabilityText = skillGroups
      .flatMap((group) => group.capabilities)
      .join(" ");

    expect(
      skillGroups.every((group) => group.softwareSkills.length <= 7),
    ).toBe(true);
    expect(badgeNames).not.toEqual(
      expect.arrayContaining([
        "REST APIs",
        "Generative AI",
        "RAG",
        "Prompt Engineering",
        "EDA",
      ]),
    );
    expect(capabilityText).toContain("REST APIs");
    expect(capabilityText).toContain("Generative AI");
    expect(capabilityText).toContain("RAG");
    expect(capabilityText).toContain("EDA");
  });

  it("uses matching company-specific logos for experience cards", () => {
    const expectedLogos = {
      "The Smart Bridge": "/img/icons/common/the_smart_bridge.svg",
    };

    for (const item of experience) {
      expect(item.companyLogo).toBe(
        expectedLogos[item.company as keyof typeof expectedLogos],
      );
      expect(
        existsSync(
          new URL(`../public${item.companyLogo}`, import.meta.url),
        ),
      ).toBe(true);
    }
  });

  it("provides a generated ATS-friendly resume PDF and download links", async () => {
    expect(hero.resumePdf).toBe("/Prashant_Singh_Resume.pdf");
    expect(
      existsSync(new URL(`../public${hero.resumePdf}`, import.meta.url)),
    ).toBe(true);

    const [heroSource, navSource, contactSource] = await Promise.all([
      import("node:fs/promises").then((fs) =>
        fs.readFile(
          new URL("../components/sections/HeroSection.tsx", import.meta.url),
          "utf8",
        ),
      ),
      import("node:fs/promises").then((fs) =>
        fs.readFile(
          new URL("../components/navigation/NavBar.tsx", import.meta.url),
          "utf8",
        ),
      ),
      import("node:fs/promises").then((fs) =>
        fs.readFile(
          new URL("../components/sections/ContactSection.tsx", import.meta.url),
          "utf8",
        ),
      ),
    ]);

    for (const source of [heroSource, navSource, contactSource]) {
      expect(source).toContain("hero.resumePdf");
      expect(source).toContain('download="Prashant_Singh_Resume.pdf"');
    }
  });

  it("includes the New Year fireworks event in the page shell", async () => {
    const shellSource = await import("node:fs/promises").then((fs) =>
      fs.readFile(
        new URL("../components/layout/PageShell.tsx", import.meta.url),
        "utf8",
      ),
    );

    expect(shellSource).toContain("NewYearFireworks");
  });
});
