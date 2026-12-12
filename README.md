# Ayush Singh Rathore · Product Designer

A responsive React and TypeScript portfolio with a four-project showcase and an original interactive chrome sculpture. Fonts, artwork, and the downloadable résumé are served locally.

## Run

Use Node.js 22 or later. Install the locked dependencies with `npm ci`, then start the local site with `npm run dev`.

`npm run build` type-checks the app and produces the static site in `dist/`. Use `npm run preview` to inspect that build. Project cards open Behance in the same tab. Older `#/work/<id>` bookmarks redirect to the corresponding Behance destination.

## Edit content

- Update contact details, education, and experience in `src/data/profile.json`. Each entry in `roles` takes `organization`, `title`, `dates`, and an optional `description`. The timeline displays entries in array order.
- Edit project titles, categories, tags, and individual `behanceUrl` gallery links in `src/data/projects.ts`. A project without a gallery URL links to the Behance profile in `src/data/profile.json`.
- The original illustrative dashboard and mobile previews are in `src/components/ProductArt.tsx`.
- Replace the PDF at `public/ayush-singh-rathore-resume.pdf` or update `scripts/generate-resume.py` and run it with Python and ReportLab. It reads the contact details from the shared profile file.

## Artwork

The production sculpture is prebuilt. Regenerate the mesh, studio material, lightweight WebP stills, and social preview with `python scripts/generate-sculpture.py` after installing the JavaScript dependencies, NumPy, and Pillow. The ASR letter outlines are shared with the site wordmark in `src/art/mark.json`.

Desktop browsers with hardware WebGL load the mesh on demand. Touch, reduced-motion, and WebGL-unavailable devices use the matching still. The sculpture supports pointer drag and arrow keys. Home resets the orientation.
