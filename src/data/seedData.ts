/**
 * seedData.ts — Re-exports UI constants only.
 *
 * The SEED_STATE (demo data) has been removed.
 * All application state is now served by the Express backend API
 * backed by MongoDB Atlas (see /backend).
 *
 * @deprecated Import directly from './uiConstants' in new code.
 */
export { HERO_SLIDES, DEFAULT_AVATAR_URL, MODULE_THUMBNAILS } from './uiConstants';
