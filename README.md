<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:1d8a3c,100:d3141d&height=150&section=header&text=Developed%20by%20Syed%20Muhammad%20Tayyab&fontSize=26&fontColor=ffffff&fontAlignY=36&animation=fadeIn" width="100%" alt="Developed by Syed Muhammad Tayyab"/>

# STQA Final Project

**One food-ordering app in two versions, checked by the same automated tests.**

<a href="https://syed-muhammad-tayyab.github.io/STQA-Final-Project/project/"><img src="docs/assets/open-project.svg" width="49%" alt="Open Project"/></a>
<a href="https://syed-muhammad-tayyab.github.io/STQA-Final-Project/with-bugs/"><img src="docs/assets/open-with-bugs.svg" width="49%" alt="Open With Bugs"/></a>

[![Test and deploy](https://github.com/Syed-Muhammad-Tayyab/STQA-Final-Project/actions/workflows/pages.yml/badge.svg)](https://github.com/Syed-Muhammad-Tayyab/STQA-Final-Project/actions/workflows/pages.yml)

<img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5"/> <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3"/> <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"/> <img src="https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white" alt="Jest"/> <img src="https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" alt="ESLint"/> <img src="https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge" alt="Playwright"/>

**[🌐 Live site](https://syed-muhammad-tayyab.github.io/STQA-Final-Project/)** · **[🐞 Bug list](BUGS.md)** · **[📄 Report](reports/STQA_Final_Project_Report.docx)** · **[🚀 Run it](#-run-it)**

<img src="docs/screenshots/landing.jpg" width="92%" alt="Landing page with a green Project half and a red With Bugs half"/>

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [🟢🔴 The two versions](#-the-two-versions)
- [🐞 The bugs](#-the-bugs)
- [🤖 Automation](#-automation)
- [🧪 Labs](#-labs)
- [📸 Gallery](#-gallery)
- [🧰 Tech stack](#-tech-stack)
- [📂 Project structure](#-project-structure)
- [🚀 Run it](#-run-it)
- [🗺️ Roadmap](#%EF%B8%8F-roadmap)
- [❓ FAQ](#-faq)
- [👨‍💻 Developer](#-developer)

</details>

## 🟢🔴 The two versions

| | 🟢 Project | 🔴 With Bugs |
|---|:--:|:--:|
| Folder | [`project/`](project) | [`with-bugs/`](with-bugs) |
| Unit tests | 83 of 83 pass | 79 of 83 pass |
| Browser tests | 29 of 29 pass | 24 of 29 pass |
| Planted bugs | 0 | 5 |

Both are the CRAVE. street-food site: search the menu, log in, fill a bag, apply a coupon and place a demo order. The demo login is `syed@crave.example` / `Crave@123`.

## 🐞 The bugs

<details>
<summary><b>Show the five bugs (spoilers)</b></summary>

| ID | Bug | Found by |
|---|---|---|
| WB-01 | Age 18 is rejected | Boundary value analysis |
| WB-02 | Members lose their 5% when they use a coupon | Decision table |
| WB-03 | An empty bag can be ordered | Basis path testing |
| WB-04 | A delivered order can be cancelled | State transition testing |
| WB-05 | The Subscribe button cannot be clicked | Browser testing |

[BUGS.md](BUGS.md) has the steps, expected and actual results, code and screenshots.

</details>

## 🤖 Automation

Every push to `main` starts this workflow:

```mermaid
flowchart LR
    A[Push] --> B[ESLint]
    B --> C[Jest and coverage]
    C --> D[Browser tests<br/>on both versions]
    D --> E{Project clean and<br/>all 5 bugs found?}
    E -- Yes --> F[Publish site with<br/>new results]
    E -- No --> G[Stop]
```

`npm run verify` is the gate. It fails if the Project version has any failing test, if a planted bug is missed, or if the With Bugs version fails a test that is not listed in [`bugs.json`](bugs.json). It also writes the results on the landing page and in [BUGS.md](BUGS.md).

## 🧪 Labs

| Lab | Technique | Function | Project | With Bugs |
|:--:|---|---|:--:|:--:|
| 1 | Equivalence partitioning and boundary values | `validateAge`, `validatePassword`, `validateQuantity` | 🟢 | 🔴 WB-01 |
| 2 | Decision table | `calculateDiscount` | 🟢 | 🔴 WB-02 |
| 3 | Basis paths, coverage and order states | `canPlaceOrder`, `getOrderStatusTransition` | 🟢 | 🔴 WB-03, WB-04 |
| 4 | Static analysis and review | All files | 🟢 | 🟢 ESLint finds none of the bugs |
| 5 | Unit testing | `js/app.js` | 🟢 100% statements, 98.61% branches | 🔴 4 tests fail |

## 📸 Gallery

| 🟢 Project | 🔴 With Bugs |
|:--:|:--:|
| <img src="docs/screenshots/project.jpg" alt="Project home page"/> | <img src="docs/screenshots/with-bugs.jpg" alt="With Bugs home page"/> |
| **Age 18 is accepted** | **Age 18 is rejected** |
| <img src="results/screenshots/project/TC-09.jpg" alt="Account created"/> | <img src="results/screenshots/with-bugs/TC-09.jpg" alt="Age error"/> |
| **An empty bag is blocked** | **An empty order is placed** |
| <img src="results/screenshots/project/TC-11.jpg" alt="Empty bag message"/> | <img src="results/screenshots/with-bugs/TC-11.jpg" alt="Order for Rs. 0"/> |
| **A delivered order is final** | **A delivered order can be cancelled** |
| <img src="results/screenshots/project/TC-24.jpg" alt="Delivered order"/> | <img src="results/screenshots/with-bugs/TC-24.jpg" alt="Cancel button on a delivered order"/> |

<div align="center">
<img src="docs/screenshots/phone-landing.jpg" width="30%" alt="Landing page on a phone"/> <img src="docs/screenshots/phone-project.jpg" width="30%" alt="Project on a phone"/>
</div>

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| Site | HTML5, CSS3 and plain JavaScript, no build step |
| Unit tests | Jest 29 |
| Browser tests | Playwright with Chromium |
| Static analysis | ESLint 9 |
| Automation | GitHub Actions and GitHub Pages |

## 📂 Project structure

```text
📦 STQA-Final-Project
 ┣ 📄 index.html          the green and red choice, with live results
 ┣ 📂 project             🟢 finished app
 ┣ 📂 with-bugs           🔴 same app with 5 planted bugs
 ┣ 📄 bugs.json           the planted bugs and the tests that must catch them
 ┣ 📄 BUGS.md             bug report, written by npm run verify
 ┣ 📂 tests               app.test.js (Jest), browser/checks.js (Playwright)
 ┣ 📂 scripts             unit.js, verify.js
 ┣ 📂 results             test results and a screenshot of every browser test
 ┣ 📂 reports             Word report and its figures
 ┣ 📂 assets              images and fonts
 ┗ 📂 .github             automation workflow
```

## 🚀 Run it

Open `index.html` in Chrome or Edge to use the site. For the tests, install Node.js LTS and run:

```bash
npm install
npx playwright install chromium
npm run all
```

| Command | What it does |
|---|---|
| `npm test` | Unit tests on Project |
| `npm run test:bugs` | Unit tests on With Bugs. Four failures are expected |
| `npm run test:coverage` | Coverage of `project/js/app.js` |
| `npm run test:browser` | Browser tests on both versions |
| `npm run lint` | ESLint |
| `npm run verify` | Check that the planted bugs are found and write the results |
| `npm run all` | Everything above except `test:bugs` |

If PowerShell blocks `npm`, use Command Prompt.

## 🗺️ Roadmap

- [x] All five STQA labs
- [x] Project and With Bugs versions
- [x] Automatic tests, results and deployment
- [ ] Server-side login and orders
- [ ] Unit tests for `js/ui.js`

## ❓ FAQ

<details><summary><b>Why do tests fail in the With Bugs version?</b></summary>
Its bugs are deliberate. A failing test there means that the test did its job.
</details>

<details><summary><b>How do I add another bug?</b></summary>
Change the code in <code>with-bugs/</code>, describe it in <code>bugs.json</code> and run <code>npm run all</code>.
</details>

## 🤝 Contributing, license and credits

See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), the [MIT License](LICENSE) and [CREDITS.md](CREDITS.md).

## 👨‍💻 Developer

<div align="center">

<img src="https://github.com/Syed-Muhammad-Tayyab.png" width="110" alt="Syed Muhammad Tayyab"/>

### Syed Muhammad Tayyab
**BSCS, Information Security · FUUAST Islamabad**

<a href="https://github.com/Syed-Muhammad-Tayyab"><img src="https://img.shields.io/badge/GitHub-Syed--Muhammad--Tayyab-181717?style=for-the-badge&logo=github" alt="GitHub"/></a>

Developed by [Syed Muhammad Tayyab](https://syed-m-tayyab-portfolio.netlify.app/)

</div>
