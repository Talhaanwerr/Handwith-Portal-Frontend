/** A promise that resolves after `ms` — for the paced steps of a round's script
 *  (a round guards its own "still here?" flag after each await). */
export const wait = (ms: number): Promise<void> => new Promise<void>((r) => setTimeout(r, ms));
