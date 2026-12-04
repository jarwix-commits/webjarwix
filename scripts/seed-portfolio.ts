import { prisma } from "../lib/prisma";
import "dotenv/config";

const projects = [
  {
    title: "NexGen Analytics Platform",
    description:
      "A complete AI-driven analytics dashboard giving enterprises real-time predictive insights on customer behavior.",
    imageUrl: "/generated_image/webp/data-sphere.webp",
    featured: true,
  },
  {
    title: "Vanguard Digital Campaign",
    description:
      "A comprehensive high-converting digital marketing campaign resulting in a 400% ROI over six months.",
    imageUrl:
      "/generated_image/webp/lone-figure-holding-single-glowing-megaphone-dark-background-amber-beam-of-light-minimal.webp",
    featured: false,
  },
  {
    title: "Equinox Brand Design",
    description:
      "Complete identity architecture and brand positioning for a luxury fintech startup.",
    imageUrl:
      "/generated_image/webp/single-glowing-letterform-carved-in-dark-stone-wall-amber-backlight-vast-empty-space.webp",
    featured: false,
  },
  {
    title: "Omni Automation Engine",
    description:
      "A custom internal robotic process automation system saving 10,000+ human hours annually.",
    imageUrl:
      "/generated_image/webp/single-robot-hand-reaching-toward-one-point-of-amber-light-in-dark-void-minimal.webp",
    featured: true,
  },
  {
    title: "Horizon Strategy & Insights",
    description:
      "Deep data strategy mapping to uncover a $50M untargeted market segment for an enterprise retailer.",
    imageUrl:
      "/generated_image/webp/tiny-person-floating-in-dark-galaxy-of-sparse-amber-light-particles-minimal-vast-space.webp",
    featured: false,
  },
  {
    title: "Apex Creative Direction",
    description:
      "Multi-platform visual storytelling blending 3D rendering with live-action for a global product launch.",
    imageUrl:
      "/generated_image/webp/artist-standing-before-single-enormous-blank-canvas-glowing-amber-dark-studio-minimal.webp",
    featured: false,
  },
];

async function main() {
  console.log("Seeding portfolio projects...");

  await prisma.project.deleteMany();

  for (const project of projects) {
    const p = await prisma.project.create({
      data: project,
    });
    console.log(`Created project: ${p.title}`);
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
