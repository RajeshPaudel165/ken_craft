import type { ArtKind } from "./site";

// Stock photos used as placeholders until KenCraft's own product photos arrive.
// Credits: public/photos/CREDITS.md.
export type Photo = { src: string; position: string };

const ph = (file: string, position = "50% 50%"): Photo => ({ src: `/photos/${file}`, position });

const ringStones = ph("ring-stones-white.jpg");
const ringSapphire = ph("ring-sapphire-white.jpg");
const ringPedestal = ph("ring-pedestal-cream.jpg", "50% 60%");
const ringDark = ph("ring-cluster-dark.jpg");
const pendantChain = ph("pendant-chain-white.jpg", "50% 78%");
const larimar = ph("larimar-pendant.jpg", "50% 65%");
const hoops = ph("hoops-blue.jpg");
const cz = ph("cz-wreath-black.jpg");
const chain = ph("chain-links-grey.jpg", "50% 20%");
const bracelet = ph("bracelet-hearts-white.jpg");

const byKind: Record<ArtKind, readonly Photo[]> = {
  ring: [ringStones, ringSapphire, ringPedestal, ringDark],
  pendant: [pendantChain, larimar],
  earrings: [hoops, cz],
  pearls: [cz, hoops],
  chain: [chain, pendantChain],
  heart: [bracelet, pendantChain],
  bracelet: [bracelet, chain],
};

const hash = (s: string) => [...s].reduce((n, c) => n + c.charCodeAt(0), 0);

// Picks a stable photo for a product: the same style always gets the same image.
export function photoFor(kind: ArtKind, seed: string, collection?: string): Photo {
  if (collection === "larimar" && (kind === "pendant" || kind === "earrings")) return larimar;
  if (collection === "cz" && kind !== "ring") return cz;
  const options = byKind[kind];
  return options[hash(seed) % options.length];
}
