# Contributing to Qraft

Start with the [local setup](README.md#run-locally), [engineering guide](docs/README.md) and [project conventions](AGENTS.md). Use [sample files](examples) or synthetic data. For security reports follow [SECURITY.md](SECURITY.md).

## Make a focused change

- **Payloads** need a stable ID, typed schema, validation, encoder, safe preview and editor. Add a parser where meaningful. Keep serialization in the codec and cover known values with tests.
- **Barcodes** need a catalog entry, input constraints, a renderer mapping and explicit print, text and decoder capabilities. Document limitations and include an independent round trip wherever possible.
- **Interface changes** should include desktop, narrow and mobile screenshots. Check both themes, focus, keyboard navigation and reduced motion.
- **Dependencies** should solve a specific limitation of the current stack. Load heavy engines on demand and check route budgets. Keep library-specific options inside adapters.

## Before opening a pull request

Add regression coverage for changed behavior. Run `pnpm verify` and `pnpm test:e2e`. Document any checks that require physical equipment. Update the relevant user documentation and explain architectural changes.

Use a short conventional commit title such as `fix: preserve quiet zones in PDF sheets`. Include the user-visible result, testing evidence and any trade-offs in the PR.

Contributions to Qraft use the [MIT License](LICENSE). Keep attribution and license terms for third-party assets.
