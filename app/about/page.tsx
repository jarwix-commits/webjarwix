import AboutView from "./AboutView";
import { getSiteSection } from "@/lib/cms";

export const revalidate = 60;

export default async function AboutPage() {
  const data = await getSiteSection("about.page");
  return <AboutView data={data} />;
}
