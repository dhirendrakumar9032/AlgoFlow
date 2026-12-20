# AlgoFlow Explorer

Open AlgoFlow-Explorer.html in a modern browser. For a local development server use Node 22.14 or newer, npm install and npm run dev. The standalone app needs no installation. Use the served build if a browser restricts local storage or worker execution for local files.

## First session

- Open Learn and select a category. Overview lists playable lessons and their prerequisites. Pattern Recognition presents scenarios and counterexamples.
- Open Two Sum II. Use Edit input to enter 1, 3, 4, 6, 8, 10 and target 12. Step through 11, 13, 11 and 12. The matching indices are 2 and 4.
- Choose Compare approaches for synchronized or solo playback. Open Visualize below the board to try the wrong pointer. For sorting, open Learn, Sorting, then any sort and select Compare approaches.
- Practice includes a prediction, missing code and a JavaScript exercise. Only run code you trust. Progress distinguishes finishing a trace from passing exercises.
- Use Space for play or pause, arrows for single steps, Home and End for endpoints, R to restart, / for search and Escape to exit focus mode.

## Build and verification

Run npm test, npm run lint and npm run build. Run npm run offline followed by node smoke.mjs to regenerate and test the standalone file. The offline build replaces the dist directory. Run npm run build last when preparing a hosted version.

See DSA_CURRICULUM.md, RESEARCH_SOURCES.md, IMPLEMENTATION_PLAN.md, VISUALIZATION_ARCHITECTURE.md, PROGRESS_TRACKER.md and CONTRIBUTING.md for the scope and maintenance notes. The current release contains a working subset of the full syllabus.
