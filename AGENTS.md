# AGENTS.md - where to go in this backend

Express API for ESPRIT accounts and attestation documents. The server is the repository root (`index.js`). What the code is, and what a change hits, lives in [CONTEXT.md](CONTEXT.md). How a person runs it lives in [README.md](README.md).

## Names

| When someone says | It is |
|---|---|
| ChatBot | this API. The tree has no chat handler, Gemini client, Message type, or Conversation type. |
| Réclamation | an `Attestation` with `type` `Reclamation`. There is no Reclamation model. |
| User | mongoose model `User`. Loading the model file also registers a model named `user`. |
| Demande de stage | an `Attestation` with `type` `Attestation de Stage`, drawn on `templates/attestation.pdf`. |

## Where things live

| Path | What it holds |
|---|---|
| `CONTEXT.md` | nouns, verbs, and first-order hits |
| `map/` | noms, verbes, impact. Entrée : [map/AGENTS.md](map/AGENTS.md). |
| `README.md` | clone, install, run |
| `index.js`, `config/`, `controller/`, `model/`, `routers/` | the server. Edit code here. |
| `.cursor/skills/icm-architect/` | the method behind this layout |
| `_tools/links.py` | checks that links in these markdown files resolve |

## Route by task

| If | Go to | Then stop at |
|---|---|---|
| what something is, or what a change hits | [CONTEXT.md](CONTEXT.md) | that noun's Hits list |
| run or install | [README.md](README.md) | the server listening |
| change an account rule | `model/user.model.js` | the route in `routers/user.router.js` |
| change a document or a PDF | `model/attestation.model.js` | `controller/attestation.controller.js` |
| change an admin count | `controller/admin.controller.js` | the route in `routers/admin.router.js` |
| change who may call a route | the router that mounts it | `auth.js` or `adminauth.js` only when the check itself changes |
| change the test harness | [docs/testing/test-environment.md](docs/testing/test-environment.md) | `tests/` |

## The one rule

If this file or `CONTEXT.md` disagrees with the source tree, the code wins. Update `CONTEXT.md` in the same change. Leave mail credentials in `controller/user.controller.js`; do not copy them here.
