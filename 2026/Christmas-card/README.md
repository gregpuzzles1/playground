# A Christmas Blessing

A Christmas greeting from Greg, with Luke 2:11 (NKJV) and an instrumental setting of Silent Night.

## Explore the Nativity

Drag with a mouse or swipe with a finger to orbit. Use a wheel, pinch or the plus and minus keys to zoom. The arrow keys change the view and Home returns to the opening composition. Tab to any control, then use Space or Enter to activate it.

The camera slowly resumes moving after about six seconds of inactivity. Pause keeps the camera and animation still while leaving manual controls available. Reduced-motion visitors start paused. The sound control operates independently and starts muted. On devices without native fullscreen support the fullscreen button hides the lettering for an unobstructed scene.

## Run locally

From the directory containing index.html, run the following command with Python 3 installed.

    python3 -m http.server 8000

On Windows you can also use the following command.

    py -m http.server 8000

Visit http://localhost:8000/ in a browser. Loading the HTML directly from the filesystem can block ES modules.

## GitHub Pages

The GitHub Actions workflow deploys this directory to https://gregpuzzles1.github.io/playground/2026/Christmas-card/ when it changes on `main`. It can also be run manually from the Actions tab. There is no build step or package installation.

GitHub Pages publishes one artifact for the whole repository. To add another site, include its directory in the same workflow's Pages content and update the workflow's path triggers; a separate Pages deployment would replace the existing sites.

The sharing metadata in index.html points to that address. If you publish a separate copy, replace every occurrence of https://gregpuzzles1.github.io/playground/2026/Christmas-card with the full address of the new site, omitting the trailing slash. Keep the slash after the address in the existing markup.

## Project guide

- index.html contains the greeting, Scripture, signature, social tags and controls.
- card.css handles typography, display cutouts, orientation and responsive layout.
- app.js connects OrbitControls, motion preferences, scene playback and input.
- studio.js defines procedural modeling, texture and geometry batching helpers.
- scene.js assembles the scene and lighting.
- family.js, animals.js, stable.js and night.js contain the original 3D geometry and animation.
- sound.js synthesizes an original arrangement of Franz Xaver Gruber's Silent Night (1818) using Web Audio. No recording streams from an external service.
- stills.js loads camera renders of this same model from assets/views and assets/mobile on browsers without WebGL 2. Rotation there uses 36 preset angles, with zoom and ambient light effects. Regenerate those views if you change the models and need the fallback to match.
- The sharing image is a separate illustration. The interactive scene is generated at runtime.

## Credits

Three.js r180, OrbitControls, RoundedBoxGeometry and BufferGeometryUtils are distributed under the MIT license in vendor/three-LICENSE.txt. Great Vibes, Allura and EB Garamond are bundled with their font licenses under assets.

Scripture taken from the New King James Version®. Copyright © 1982 by Thomas Nelson. All rights reserved.
