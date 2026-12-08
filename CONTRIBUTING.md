# Contributing

Thanks for helping build the collection! This repository stores finished packs as `.zip` files,
each in its own folder with preview pictures and a page describing it.

## Adding a pack

1. **Fork** this repository.
2. Create a folder for your pack in `packs/` that follows the **[folder format](#folder-format)** below
   exactly. The website reads these files by name, so a pack in the wrong format won't show up.
3. Add one row for it to the **Packs** table in the main `README.md`, linking to your folder.
4. Open a **pull request** that says:
   - which trains are included, and which agency, country and era they come from;
   - which MTR version you tested on.

To update an existing pack, replace the zip in its folder, update its page and pictures if needed,
and describe what changed in the pull request.

## Folder format

Every pack is **one folder directly inside `packs/`**, with these files directly inside it:

```
packs/
└── <folder-name>/
    ├── <name>.zip          required  the resource pack, exactly one zip
    ├── thumbnail.png       required  16:9 cover picture (.png, .jpg or .webp)
    ├── README.md           required  the pack's page, starting with its metadata block
    └── <any-name>.png      optional  more pictures used in README.md
```

A real example from this repository:

```
packs/
└── go-transit/
    ├── go-train-pack.zip
    ├── thumbnail.png
    ├── README.md
    ├── preview-trains.png
    └── preview-interior.png
```

### Rules

| What | Rule | Example |
|---|---|---|
| Folder name | Lowercase letters, digits and dashes only, after the agency and train. No spaces. | `amtrak-acela`, `metra-mp36ph` |
| Zip | **Exactly one** `.zip` in the folder, named in lowercase with dashes. `pack.mcmeta` must be at the root of the zip, not inside an extra folder. | `amtrak-acela-pack.zip` |
| Thumbnail | Named exactly `thumbnail.png`, `thumbnail.jpg` or `thumbnail.webp`, in lowercase. A **16:9** picture, e.g. 1280 × 720, showing the train from the front corner. It becomes the pack's card on the [website](https://tonyd365.github.io/World-MTR-Resourcepacks/) and the big picture at the top of its page. | `thumbnail.png` |
| Page | Named exactly `README.md`. It starts with the **[metadata block](#metadata)**. Its **first `#` heading** becomes the title, and its **first paragraph** becomes the short description on the card, so keep that paragraph to one or two sentences. Use the [template](#pack-page-template) below. | `README.md` |
| Other pictures | Any lowercase name, linked from `README.md` with a relative path such as `![Inside](preview-inside.png)`. PNG, JPG or WebP. | `preview-inside.png` |
| Sizes | Pictures under about 1 MB each. | |
| Subfolders | **None.** Everything sits directly in the pack's folder. | |

### Metadata

Every `README.md` starts with a metadata block between two `---` lines. The website uses it for the
pack's version, author, filters and compatibility box. GitHub shows it as a small table at the top of the page.

```yaml
---
name: Amtrak Acela
author: "@your-github-name"
version: 1.0.0
country: United States
city: Boston – Washington
agency: Amtrak
short: ACELA
color: "#1d5aa6"
tags: [High-speed rail, Intercity]
minecraft: [1.21.4]
mtr: 4.0.5
license: CC BY-NC-SA 4.0
---
```

| Field | Required | What it is |
|---|---|---|
| `name` | yes | The pack's name, shown as its title. |
| `author` | yes | Who made it: **a GitHub account**, written `"@username"` with the quotes. The website shows its name and picture and links to it. Several authors: `["@one", "@two"]`. A plain name that is not a GitHub account is not accepted. |
| `version` | yes | The pack's version, e.g. `1.0.0`. Raise it whenever you update the zip: the last number for fixes, the middle one for new features. |
| `country` | yes | Country the trains run in, in English, e.g. `Canada`, `Japan`. Used by the country filter. |
| `city` | no | City or region. |
| `agency` | yes | Railway or transit agency. |
| `short` | no | The pack's line label, 1 to 5 letters or digits, shown in a round badge like a line on a transit map. Defaults to the agency's initials. |
| `color` | no | The pack's line colour, as `"#rrggbb"` with the quotes: usually the agency's or train's main colour. Defaults to a colour picked from the name. |
| `tags` | yes | One or more of: `Commuter rail`, `Subway`, `Streetcar`, `Light rail`, `Intercity`, `High-speed rail`, `Locomotives`, `Freight`, `Bilevel`. Ask in your pull request if you need a new one. |
| `minecraft` | yes | Minecraft versions you tested on. |
| `mtr` | yes | Lowest MTR version it works with. |
| `license` | no | Leave as `CC BY-NC-SA 4.0`. |

### Common mistakes

| Wrong | Why | Right |
|---|---|---|
| `packs/amtrak-acela-pack.zip` | The zip is not in its own folder. | `packs/amtrak-acela/amtrak-acela-pack.zip` |
| `packs/Amtrak Acela/` | Capital letters and spaces. | `packs/amtrak-acela/` |
| `packs/amtrak/acela/...` | The folder is nested one level too deep. | `packs/amtrak-acela/...` |
| `packs/amtrak-acela/images/thumbnail.png` | The thumbnail is in a subfolder. | `packs/amtrak-acela/thumbnail.png` |
| `Thumbnail.PNG`, `cover.png` | Wrong name: the website won't find it. | `thumbnail.png` |
| `readme.txt` | The page must be Markdown named `README.md`. | `README.md` |
| README without the `---` block | The pack shows up without author, version or filters. | Start `README.md` with the [metadata block](#metadata). |
| `author: Tony` | Not a GitHub account. | `author: "@your-github-name"` |
| Two zips in one folder | The website can only offer one download per pack. | One pack per folder: split them into two folders. |

### Pack page template

Copy this into your folder's `README.md` and fill it in:

```markdown
---
name: <Agency> <Train>
author: "@<your-github-name>"
version: 1.0.0
country: <Country>
agency: <Agency>
tags: [<Tag>]
minecraft: [<version>]
mtr: <version>
---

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

An automatic check runs on every pull request. It fails if a pack folder breaks the
[folder format](#folder-format), if the metadata block is missing a field, or if an `author` is not a
GitHub account. You can run it yourself with `python3 .github/scripts/check_packs.py`.

Then a maintainer checks the following and tries the pack:
- the zip opens and contains valid MTR files;
- the folder has its thumbnail, page and pictures, and they look right on the website.
Small fixes may be requested before merging. Please be patient: this is a hobby project.

## Requesting a train

You don't have to build anything to help. Open an **issue** titled
`Request: <agency> <train>`, e.g. `Request: Metra MP36PH`, and include photos or links to
reference pictures.

## Be kind

Be respectful in issues and reviews. Everyone here is doing this for fun.
