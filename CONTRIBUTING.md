# Contributing

Thanks for helping build the collection! This repository stores finished packs as `.zip` files,
each in its own folder with preview pictures and a page describing it.

## Adding a pack

1. **Fork** this repository.
2. Create a folder for your pack in `packs/`, named in lowercase with dashes after the agency and
   train, e.g. `packs/amtrak-acela/`. Put in it:

   ```
   packs/amtrak-acela/
   ├── amtrak-acela-pack.zip   the resource pack itself (exactly one zip per folder)
   ├── thumbnail.png           the cover picture for the website (required)
   ├── README.md               a page describing the pack (template below)
   └── preview-*.png           more pictures: in-game screenshots or renders
   ```

   - **thumbnail.png** is the pack's card on the [website](https://tonyd365.github.io/American-MTR-Resourcepacks/) and the big picture at the top of
     its page. Use a **16:9** picture, e.g. 1280 × 720, showing the train from the front corner.
     It can also be `thumbnail.jpg` or `thumbnail.webp`.
   - The website shows your `README.md` as the pack's page. Its **first heading** becomes the title,
     and its **first paragraph** becomes the short description on the card, so keep that paragraph
     to one or two sentences.
   - Keep pictures reasonably small: PNG or JPG, under about 1 MB each.
3. Add one row for it to the **Packs** table in the main `README.md`, linking to your folder.
4. Open a **pull request** that says:
   - which trains are included, and which agency and era they come from;
   - which MTR version you tested on.

To update an existing pack, replace the zip in its folder, update its page and pictures if needed,
and describe what changed in the pull request.

### Pack page template

Copy this into your folder's `README.md` and fill it in:

```markdown
# <Agency> <Train>

One or two sentences: which trains these are and where they run.

**Download:** [<file>.zip](<file>.zip). On that page, click the **Download raw file** button (⬇).

**Works with:** MTR <version> or newer

![Main picture](preview-main.png)

## Vehicles

| In MTR's vehicle list | What it is |
|---|---|
| <vehicle name> | <short description> |

How to put them together into a typical train.

## Features

- What is modelled: interior, cab, displays, sounds, lights.

![More pictures](preview-inside.png)

## Credits

- Models, textures and pack: <your name>
- Any third-party material, with its author, link and license.

Unofficial fan work, not affiliated with <agency>.
```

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

A maintainer checks the following, then tries the pack:
- the zip opens and contains valid MTR files;
- the folder has its thumbnail, page and pictures, and they look right on the website.
Small fixes may be requested before merging. Please be patient: this is a hobby project.

## Requesting a train

You don't have to build anything to help. Open an **issue** titled
`Request: <agency> <train>`, e.g. `Request: Metra MP36PH`, and include photos or links to
reference pictures.

## Be kind

Be respectful in issues and reviews. Everyone here is doing this for fun.
