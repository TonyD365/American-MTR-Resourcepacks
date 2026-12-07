# Contributing

Thanks for helping build the collection! This repository only stores finished packs as `.zip` files.

## Adding a pack

1. **Fork** this repository.
2. Add your pack as a single zip in `packs/`, named in lowercase with dashes, e.g.
   `packs/amtrak-acela-pack.zip`.
3. Add one row for it to the **Packs** table in `README.md`.
4. Open a **pull request** that says:
   - which trains are included, and which agency and era they come from;
   - which MTR, Minecraft and loader versions you tested on;
   - one or two in-game screenshots.

To update an existing pack, replace its zip and describe what changed.

## Requirements

Your pack must:

- **Be a valid resource pack.** The zip has `pack.mcmeta` at its root, not inside an extra folder.
- **Work in game.** You loaded it with F3 + T, placed the train, rode it, and walked through the
  doors and cars without getting stuck.
- **Use its own namespace.** Put files under a folder named after your pack, e.g.
  `assets/mtr/amtrak_acela/`, and give vehicles unique ids, e.g. `amtrak_acela_cab`, so packs
  don't overwrite each other.
- **Contain only material you are allowed to share:**
  - your own models, textures and sounds; or
  - material under an open license that allows sharing and modification, credited in a
    `CREDITS.txt` inside the zip.
  - **No** sounds ripped from games, train simulators, paid add-ons or copyrighted videos without
    permission. **No** models taken from other people's packs without their permission.
- **Be free.** No paywalls, ads or "early access" links.
- **Accept the license.** By submitting, you agree to release your own work under
  **CC BY-NC-SA 4.0**.

Logos and agency names may be used to make the trains look right, but don't present the pack
as official.

## Review

A maintainer checks that the zip opens and contains valid MTR files, then tries the pack.
Small fixes may be requested before merging. Please be patient: this is a hobby project.

## Requesting a train

You don't have to build anything to help. Open an **issue** titled
`Request: <agency> <train>`, e.g. `Request: Metra MP36PH`, and include photos or links to
reference pictures.

## Be kind

Be respectful in issues and reviews. Everyone here is doing this for fun.
