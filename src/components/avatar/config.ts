/**
 * To use a real 3D model of yourself, export a rigged half-body or full-body GLB
 * (e.g. from Avaturn, a Mixamo-rigged scan, or a 3D artist), compress it
 * (`npx gltfpack -i me.glb -o public/avatar/ayush.glb -cc`) and set the path here.
 * Leave it null to use the built-in stylised 3D character.
 */
export const AVATAR_MODEL_URL: string | null = null

/** Still shown where WebGL is unavailable. */
export const AVATAR_POSTER = '/avatar/avatar-color.webp'

/** Short, contextual lines. Kept factual and friendly. */
export const AVATAR_COPY = {
  hover: 'Hi, I’m Ayush. Click to say hello.',
  welcomeTitle: 'Welcome — nice to meet you.',
  welcomeBody: 'I design calm, usable products for complex work. My selected projects are a good place to start.',
  sections: {
    work: 'Here’s some of my recent work.',
    about: 'A little about how I think and work.',
    skills: 'The craft behind the work.',
    experience: 'Where I’ve been learning and building.',
    contact: 'Thanks for stopping by — let’s talk!',
  } as Record<string, string>,
  dockClick: 'Hi again! Want to get in touch?',
}
