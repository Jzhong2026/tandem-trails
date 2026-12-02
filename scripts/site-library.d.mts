import type { createGameServer } from '../src/server/game-server.js';

export function mountSiteLibrary(server: ReturnType<typeof createGameServer>): void;
