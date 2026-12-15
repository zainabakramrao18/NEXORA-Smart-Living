# NEXORA Smart Living

**Intelligence Begins at Home.** A CASPAM MATH 461 individual website competition project for Zainab Akram, BS Mathematics, Semester VII, Bahauddin Zakariya University, Multan. Roll number pending.

NEXORA combines an original virtual smart residence with interactive machine learning education. Read a formulation and numerical example, change data or model parameters, inspect a prediction, and see how a household application responds.

## Run locally

Use Node 22.12+ (Node 24 tested).

```sh
npm ci
npm test
npm run lint
npm run dev
npm run build
npm run preview
# In another terminal, with Chromium available:
npm run test:browser
```

The Vercel project uses Vite, source at the repository root, `npm ci`, `npm run build`, and `dist`. All client routes use hash URLs. The competition features and photo demo run without API credentials or sign-in. Runtime assets are bundled or served locally. The optional live image-editing API runs as a Vercel Node function.

## NEXORA AI photo studio

Open [AI Room Redesign](https://nexora-smart-living.vercel.app/#/redesign). Switch among five prepared comparisons and 15 styles. Upload a JPEG, WebP or PNG to edit its colors locally. The browser re-encodes the original without camera metadata. A brush limits the local color adjustment to selected pixels. You can save the latest design in this browser or download it. Changing furniture, architectural elements, and layout in an uploaded photograph requires live image editing.

The local assistant reads style, room, palette and budget details from a brief. Recommended packages select from the existing concept catalog with maximum budgets of 55%, 82% and 100% of the selected amount. Product matches are based on room category and budget. Images can contain furniture without a catalog counterpart. The store is a demo and processes no orders or payments.

For optional live editing, set the following **server-side** environment variables in the Vercel project and redeploy. Use Vercel Dev to exercise the function locally. Vite by itself serves the demo.

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | API project credential with access and billing for GPT Image |
| `NEXORA_DESIGN_CODE` | Separate private studio access code of at least 24 characters |
| `OPENAI_IMAGE_MODEL` | Optional supported image edit model. Defaults to `gpt-image-1.5`. |

Use a dedicated API project and a constrained budget. Protect and rotate the studio code. For broad public rollout, add account-based or per-user quotas. The code is checked on the server and should only be shared with authorized testers. Each live edit sends the image and prompts to OpenAI and uses metered API quota. Review the [API pricing](https://openai.com/api/pricing/) and [image editing documentation](https://developers.openai.com/api/docs/guides/image-generation) before enabling it. A mask guides the model and exact preservation of windows, walls, and structure needs visual review. The server does not persist the upload. Local saves are browser-specific and can be removed through site data controls.

The floor plan tool keeps the uploaded image on-device and draws a rectangular outline from entered measurements. The villa is a procedural Three.js model with physically based materials, surface color textures, bump mapping and material-specific roughness, detailed custom geometry and virtual appliance animations. It does not reconstruct geometry from the uploaded floor plan. Selected appliance hotspots link to the catalog. Future real-device work must replace virtual state with an authenticated integration and authoritative telemetry.

The energy page calculates appliance cost at an assumed flat tariff and a daily and cumulative billing-period forecast. The automation comparison holds runtimes fixed and changes appliance intensity by preset. Its daily solar netting and billing totals are illustrative.

## Project map

| Location | Purpose |
| --- | --- |
| `src/main.jsx` | Navigation, homepage, Judge Mode, student information |
| `src/course.js`, `src/Academic.jsx`, `src/Foundation.jsx` | All 19 topics, 40 questions, 19 Python examples, mathematics lab |
| `src/ml.js`, `src/experiments.js` | Numerical models, evaluation, seeded experiments |
| `src/Scene.jsx` | Numerical 3D plots with Canvas projection |
| `src/VillaScene.jsx`, `src/villa-world.js`, `src/villa-design.js` | PBR WebGL villa, camera views, device animation, room presets, and natural-language design brief parser |
| `src/Data.jsx`, `src/Applied.jsx`, `src/Face.jsx` | Data Studio, EnergyBrain, Presence AI, Model Arena, What-if, Vision AI |
| `src/Redesign.jsx`, `src/design-data.js`, `api/redesign.js` | Photo studio, comparisons, local catalog and palette guidance, optional OpenAI editing |
| `src/Living.jsx` and `src/home-state.js` | Habitat, styling, virtual devices, energy, Multan, store and checkout |
| `scripts/train.py`, `public/data` | Reproducible scikit-learn training and browser model exports |
| `tests` | Numerical tests and browser smoke checks |

## Academic coverage

The website exposes the 17 required content sections through commercial navigation, a research sidebar and Academy navigation. The gallery includes 2D model plots and six 3D mathematics views. The computational labs contain adjustable models and animation frames generated by the same model states used to produce the displayed results. Judge Mode links to evidence for each rubric item and provides a 16-step demonstration sequence. No self-assigned judge score is reported.

Begin with Habitat and the Command Centre, change a device and compare Energy Intelligence. Then move a kNN query across a decision boundary, rotate the PCA axes, replay linear descent, and compare EnergyBrain validation and test metrics.

## Reproduce models

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/train.py
```

The script retrieves the original three UCI archives, or reads them from `--cache`, and regenerates the browser data fixtures. The result can differ slightly with different library versions. The recorded exports were created with scikit-learn 1.8.0.

EnergyBrain predicts appliance Wh for one ten-minute interval. Starting from 19,735 chronological observations, it drops the first six after forming 10- and 60-minute lags and uses successive 65% training, 15% validation and 20% test partitions (rounded at split boundaries). Within the ordered protocol, measured earlier target values are available at inference. Temperature, humidity and cyclical time add context. The linear model's scaler is fitted on training only. Random forest was selected by validation RMSE. On the later test period linear regression achieved smaller RMSE, illustrating the effect of time and model choice. The site reports actual computed MAE, RMSE, R² and train/validation/test boundaries. No model is claimed to be validated locally in Multan.

Presence AI uses UCI's original training file and reports the fitted five-feature logistic model against original test file 2 at threshold 0.5. The browser Model Arena occupancy experiment uses common train-fitted light and CO₂ features for six retrained models on systematic subsets. The separate k-means comparison uses synthetic profiles and distinguishes inertia within feature spaces from comparisons across different dimensions.

The face lab uses local Tiny Face Detector inference with user-selected images, genuine candidate detections, adjustable size and thresholds, and cross-window IoU suppression. Its Python lesson shows a separate OpenCV cascade implementation. User images are never transmitted or retained by the app.

## Verification and rubric evidence

Competition site: [NEXORA Smart Living](https://nexora-smart-living.vercel.app/). Entry point for judges: [Judge Mode](https://nexora-smart-living.vercel.app/#/judge).

- The production build completed, and 19 numerical, redesign and API tests passed. Chromium smoke checks exercised 33 primary routes, all 19 topic pages, and six 3D mathematical views.
- Browser flows passed for shared appliance state, villa camera modes, styling undo/redo, natural-language design briefs, room design saving, store checkout, dataset preprocessing and PCA, all three Arena experiments, trained EnergyBrain model selection, quiz feedback, mobile navigation, and the interactive WebGL fallback.
- Vision AI detected one actual face in the bundled NASA example and displayed the real result. Actual performance on other images varies.
- Gallery links show 13 interactive 2D views, six interactive mathematical 3D views, and ten substantive algorithm animations. The Simulation Laboratory provides 12 computational exercises, including Vision AI and EnergyBrain. The What-if Playground exposes 14 numerical comparison scenarios and links to a fifteenth live image-threshold comparison.
- Research pages expose six working digital artifacts, three documented real datasets, three model comparison experiments, 40 questions and 19 runnable Python examples.

The villa redesign uses procedural furniture with rounded geometry, material textures, local image assets, and programmatic transitions. Original AI-generated architectural examples and style boards are distributed under `public/media/redesign` for this project. The room comparison slider interpolates material colors and positions. Furniture presets and accessories switch at the midpoint. The numerical 3D charts use perspective projection with axis labels and do not depend on WebGL.

## Data and mathematical references

All three UCI datasets are released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Browser CSVs are systematically sampled from the original archives. EnergyBrain fits and evaluates using the full eligible dataset.

- Luis Candanedo, *Appliances Energy Prediction*, UCI (2017), [DOI 10.24432/C5VC8G](https://doi.org/10.24432/C5VC8G).
- Georges Hebrail and Alice Berard, *Individual Household Electric Power Consumption*, UCI (2006), [DOI 10.24432/C58K54](https://doi.org/10.24432/C58K54).
- Luis Candanedo, *Occupancy Detection*, UCI (2016), [DOI 10.24432/C5X01N](https://doi.org/10.24432/C5X01N).
- CASPAM, *Machine Learning Website Competition Student Instructions*, MATH 461, Fall 2026.
- James, Witten, Hastie, Tibshirani et al., [*An Introduction to Statistical Learning*](https://www.statlearning.com/).
- Deisenroth, Faisal and Ong, [*Mathematics for Machine Learning*](https://mml-book.github.io/).
- [Scikit-learn user guide](https://scikit-learn.org/stable/user_guide.html).

Dependencies and visual attribution. React, Vite, Three.js, KaTeX, Lucide, ml-matrix, Papa Parse, and Highlight.js are listed in the lockfile. Inter, Space Grotesk, Cormorant Garamond and JetBrains Mono are bundled through Fontsource under their project font licenses. The original procedural residence and WebGL furnishings are original procedural models. The editorial architectural and catalog concept images were generated for this project and stored as optimized WebP assets. They are distinct from the live 3D model. The Vision AI example photo of Eileen Collins is a NASA image redistributed as the [scikit-image astronaut sample](https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut) and converted to WebP. The MIT-licensed [@vladmandic/face-api](https://github.com/vladmandic/face-api) Tiny Face Detector files are included under `public/face`.

## Limitations and commercial assumptions

The smart home, prices, checkout, styles, environmental readings and Multan conditions are virtual or illustrative. The project makes no physical device connections, accepts no money, and uses estimated flat-rate tariffs. Browser schedules require the app to be open and use Asia/Karachi time. LocalStorage persists the virtual home, shopping cart, designs and quiz state per browser. The virtual device state is separated from future integration adapters in `home-state.js`; authentication and physical device control would be a separate integration.

The home is an original predefined layout. Interior customization operates on procedural objects and material presets. The WebGL villa uses approximation geometry, textured PBR materials, an environment map, shader-driven pool ripples and simple local lights. It is a walkthrough model with per-room movement boundaries, not a surveyed or construction-ready model. The local stylist parses supported room, style, budget and preference terms and runs weighted nearest-neighbor matching on synthetic references. Uploaded images stay in the tab and are sampled for color; layout and dimensions are supplied by the user. Energy forecasting is rolling one-step for a Belgian building. Occupancy training data is from one office. A new deployment should verify both models using representative observations and calibration, account for privacy, and consider physical safety constraints.

## AI-use declaration

ChatGPT assisted with requirements organization, architecture, code, visual generation, educational drafts, training scripts, testing and deployment. The model metrics come from actual executions on the cited datasets. The face detector uses credited pretrained weights. Reproduce the computations and verify claims directly using this repository and the live labs.

**Student contribution statement (editable):** Zainab should document her actual concept development, design decisions, source verification, testing and changes here before submitting. No original-contribution claims have been filled in on her behalf.
