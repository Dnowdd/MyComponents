import Gallery from "./gallery";
import { loadGallery } from "@/lib/gallery";

export default async function Home() {
  return <Gallery gallery={await loadGallery()} />;
}
