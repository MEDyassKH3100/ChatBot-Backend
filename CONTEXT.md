# CONTEXT.md - what this backend is

Verified against commit `4c271d9` on 2026-12-07. That commit moved the same application files to the repository root. Citations are `path:line` in the server tree. If this file and the code disagree, the code wins.

Noun sentences stay in this file. Walkable cards live in [map/AGENTS.md](map/AGENTS.md). This file does not repeat those cards. [AGENTS.md](AGENTS.md) routes.

## Inputs

- Reference (every run): `index.js`
- Reference (every run): `config/db.js`
- Reference (every run): `auth.js`
- Reference (every run): `adminauth.js`
- Reference (every run): `model/user.model.js`
- Reference (every run): `model/attestation.model.js`
- Reference (every run): `routers/user.router.js`
- Reference (every run): `routers/admin.router.js`
- Reference (every run): `routers/attestation.route.js`
- Reference (every run): `controller/user.controller.js`
- Reference (every run): `controller/admin.controller.js`
- Reference (every run): `controller/attestation.controller.js`
- Reference (every run): `package.json`
- Reference (every run): `templates/attestation.pdf`

Do NOT load: `node_modules/`, generated PDFs in `public/`, or `.cursor/skills/icm-architect/`.

## Universes

| Universe | What belongs |
|---|---|
| live | accounts, attestations, JWT gate, admin counts, both PDF writers, Gmail mail |
| leftover | `templates/demande_stage_template.pdf` (no JS path loads it); PDFs already sitting in `public/` |
| ghost | a Gemini chatbot, `src/controllers`, Message, Conversation; a Reclamation collection; User fields `name` and `activityLogs` |

## User

An ESPRIT account, student or admin. Code name: mongoose model `User` in [user.model.js](model/user.model.js).

The schema is strict because the product is a school directory: `email` must match `prenom.nom@esprit.tn`, `cin` and `identifiant` are required only when `role` is `user`, and `mdp` is hashed in a pre-save hook when it changes (`user.model.js:7-105`).

Loading the file registers two models on one schema. `db.model("user", ...)` runs, then `module.exports` is replaced by `mongoose.model("User", ...)` (`user.model.js:109-111`). Attestations join `User`, not `user` (`attestation.model.js:12`).

**Connected to:** [attestation.model.js](model/attestation.model.js) (`studentId`), [auth.js](auth.js) (token payload `{id, role}`), [admin.controller.js](controller/admin.controller.js) (counts by `role`).

**Hits:** [user.router.js](routers/user.router.js), [user.controller.js](controller/user.controller.js), the attestation pre-save that copies `prenom` and `nom` into `fullName`.

**Does not hit:** attestation `status`, either PDF template, the admin route list.

**Surfaces:** `/user` routes. Mail for signup verification and password OTP is sent by [mailer.js](mailer.js). Outside tests it reads `MAIL_USER` and `MAIL_PASS`. Tests use nodemailer's JSON transport. This file does not copy those values.

## Attestation

One stored document request. Code name: `Attestation` in [attestation.model.js](model/attestation.model.js). `type` is a free string. That string is how the admin board splits "réclamation" from "attestation de stage".

`status` is `En attente`, `Validé`, or `Refusé` (`attestation.model.js:21-25`). On save, `fullName` is rewritten from the joined user (`attestation.model.js:33-38`). Create still passes `req.user.prenom` (`attestation.controller.js:17`), but the JWT payload is only `{id, role}` (`user.controller.js:347-349`), so the hook is the name that sticks.

Create defaults `type` to `Reclamation` (`attestation.controller.js:18`). The stage-request writer saves `type` `Attestation de Stage` and `status` `Validé` (`attestation.controller.js:328-337`). Admin totals count those exact strings (`admin.controller.js:46` and `admin.controller.js:56`). A user list is filtered by `studentId`. Read, update, delete, and `generatePDF` answer 403 when the stored role is not `admin` and `studentId` is not the token account. The PDF check runs before `new PDFKit()`.

**Hits:** [attestation.route.js](routers/attestation.route.js), [attestation.controller.js](controller/attestation.controller.js), [admin.controller.js](controller/admin.controller.js), files written under `public/`.

**Does not hit:** password hashing, the JWT check in `auth.js`.

## Gate

[auth.js](auth.js) reads `Authorization: Bearer`, verifies it, and sets `req.user` to the payload. [adminauth.js](adminauth.js) reloads `User.role` and requires `admin`. It does not verify a token. A missing `req.user` throws `TypeError` before the query. Routers that need an admin call `auth`, then `adminauth` (`admin.router.js:6`). `addAdmin` and `banUser` reload the stored role inside the controller.

`GET /user` (`getAll`) requires a bearer token (`user.router.js`). A stored `admin` sees every public account. Any other role sees only the token account.

**Hits:** every route that passes `auth` or `adminauth`.

**Does not hit:** `config/db.js`, PDF template bytes.

## Server

[index.js](index.js) listens on port `3000` only when it is the process entry point. `/favicon.ico` requires a bearer token. `/public/:name` requires a bearer token, then serves `favicon.ico` to that account, and serves any other file only when the stored `pdfPath` is that file name and the stored role is `admin` or the account owns the attestation. `pdfPath` is the file name, not a disk path. A failed save deletes the new file. JSON bodies are limited to 100kb. Helmet sets API headers and does not choose a CORS origin. No client origin is decided, so there is no allowlist. The process mounts `/user`, `/attestation`, and `/admin`. Requiring [db.js](config/db.js) connects to `mongodb://localhost:27017/owner` when `NODE_ENV` is not `test` (`config/db.js:3-12`). Tests use a temporary database named `esprit-test`. See [test-environment.md](docs/testing/test-environment.md).

`npm run dev` runs `node --env-file=.env` through nodemon. `package.json` has no `start` script. Login and forgot-password accept an email only when it matches the school pattern before `findOne`. Production rate-limit keys include the route.

## PDF

Two writers, two libraries.

- `POST /attestation/generate-pdf/:id` builds a PDFKit file, `public/attestation_<timestamp>.pdf`, titled "Attestation de Réussite" (`attestation.controller.js:168-190`). The year string is printed as stored (`attestation.controller.js:185`). The success URL uses the request host (`attestation.controller.js:194`).
- `POST /attestation/generate-stage-request-pdf` loads [templates/attestation.pdf](templates/attestation.pdf) with pdf-lib (`attestation.controller.js:226`), writes `public/attestation_de_stage<timestamp>.pdf`, stores the attestation, and downloads the file.

`templates/demande_stage_template.pdf` is leftover. No application file reads it.

**Hits:** `public/` and, for the stage writer, the Attestation collection.

**Does not hit:** the other writer. Changing the pdf-lib letter does not change the PDFKit "Attestation de Réussite" page.

## Verbs

| Movement | Route | Code |
|---|---|---|
| register, verify email, login, profile, OTP reset, add admin, ban | `/user` | [user.router.js](routers/user.router.js) |
| create and edit a document, list PDFs, both PDF writers | `/attestation` | [attestation.route.js](routers/attestation.route.js) |
| counts, activity list, query filters | `/admin` | [admin.router.js](routers/admin.router.js) |

`GET /admin/total-clients` counts every user (`admin.controller.js:8`). `GET /admin/total-users` counts `role: "user"` (`admin.controller.js:27`). `GET /admin/activities` projects `name` and `activityLogs` (`admin.controller.js:66`); those paths are not on the User schema. `filter-users` and `filter-attestations` pass `req.query` straight to `find`.

## If you are changing

| Change | Open | Leave closed |
|---|---|---|
| a User field or the email rule | `user.model.js`, then `user.controller.js` | PDF templates |
| the word Réclamation or Attestation de Stage | create (`attestation.controller.js:18`), the stage save (`:332`), both admin counts | the User schema |
| who may call a route | that router, then `auth.js` or `adminauth.js` | `config/db.js` |
| the stage letter | `templates/attestation.pdf` and `generateStageRequestPDF` | `generatePDF` (PDFKit) |
| the réussite PDF | `generatePDF` | `templates/attestation.pdf` |
| how the process starts | `package.json` scripts and `index.js` | the noun schemas |
| install instructions | [README.md](README.md) only | this file |

## Check

Open one citation at the repository root and confirm the line still matches this page. From the repo root, `python3 -I _tools/links.py` must report `0 broken`.

## Surfaces outside this tree

MongoDB database `owner` on `localhost:27017`. A Flutter client was named in the previous README and is not referenced by this tree. Route paths are a public contract until that client is confirmed. Nothing in the repo lists a deploy host or a scheduled job.
