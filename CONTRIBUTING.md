# Contributing

Thanks for helping build the collection! This repository stores finished packs as `.zip` files,
each in its own folder with preview pictures and a page describing it.

## Adding a pack

1. **Fork** this repository.
2. Create a folder for your pack in `packs/` that follows the **[folder format](#folder-format)** below
   exactly. The website reads these files by name, so a pack in the wrong format won't show up.
3. Add one row for it to the **Packs** table in the main `README.md`, linking to your folder.
4. Run `python3 .github/scripts/make_sitemap.py` so search engines find your pack's page, and commit `docs/sitemap.xml`.
5. Open a **pull request** that says:
   - what the pack adds (vehicles, eye candy, signs...), and where and from which era they come;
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
| Folder name | Lowercase letters, digits and dashes only, after the agency and train. No spaces. | `db-ice4`, `jr-east-e235` |
| Zip | **Exactly one** `.zip` in the folder, named in lowercase with dashes. `pack.mcmeta` must be at the root of the zip, not inside an extra folder. | `db-ice4-pack.zip` |
| Thumbnail | Named exactly `thumbnail.png`, `thumbnail.jpg` or `thumbnail.webp`, in lowercase. A **16:9** picture, e.g. 1280 × 720, showing the train from the front corner, or the objects in a scene. It becomes the pack's card on the [website](https://tonyd365.github.io/World-MTR-Resourcepacks/) and the big picture at the top of its page. | `thumbnail.png` |
| Page | Named exactly `README.md`. It starts with the **[metadata block](#metadata)**. Its **first `#` heading** becomes the title, and its **first paragraph** becomes the short description on the card, so keep that paragraph to one or two sentences. Use the [template](#pack-page-template) below. | `README.md` |
| Other pictures | Any lowercase name, linked from `README.md` with a relative path such as `![Inside](preview-inside.png)`. PNG, JPG or WebP. | `preview-inside.png` |
| Sizes | Pictures under about 1 MB each. | |
| Subfolders | **None.** Everything sits directly in the pack's folder. | |

### Metadata

Every `README.md` starts with a metadata block between two `---` lines. The website uses it for the
pack's version, author, filters and compatibility box. GitHub shows it as a small table at the top of the page.

```yaml
---
name: DB ICE 4
author: "@your-github-name"
version: 1.0.0
type: vehicles
country: Germany
agency: Deutsche Bahn
short: ICE
color: "#ec0016"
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
| `type` | yes | What the pack adds: `vehicles` (trains, trams and other vehicles), `eyecandy` (decorative objects: station furniture, platform equipment, street details), `signs` (station and route signs), `rails` (custom rails and track) or `other`. The website groups packs by it. |
| `country` | for vehicles | Country the vehicles or objects come from, in English, e.g. `Canada`, `Japan`. Used by the country filter. Leave it out for packs that aren't from one place. |
| `city` | no | City or region. |
| `agency` | for vehicles | Railway or transit agency. |
| `short` | no | 1 to 5 letters or digits for the pack's badge, shown when it has no picture. Defaults to the agency's or name's initials. |
| `color` | no | The badge's colour, as `"#rrggbb"` with the quotes. Defaults to a colour picked from the name. |
| `tags` | yes | One or more that describe it. Vehicles: `Commuter rail`, `Subway`, `Streetcar`, `Light rail`, `Intercity`, `High-speed rail`, `Locomotives`, `Freight`, `Bilevel`. Eye candy and signs: `Station`, `Platform`, `Street`, `Signage`, `Lighting`, `Decoration`. Ask in your pull request if you need a new one. |
| `minecraft` | yes | Minecraft versions you tested on. |
| `mtr` | yes | Lowest MTR version it works with. |
| `license` | no | Leave as `CC BY-NC-SA 4.0`. |

### Common mistakes

| Wrong | Why | Right |
|---|---|---|
| `packs/db-ice4-pack.zip` | The zip is not in its own folder. | `packs/db-ice4/db-ice4-pack.zip` |
| `packs/DB ICE 4/` | Capital letters and spaces. | `packs/db-ice4/` |
| `packs/db/ice4/...` | The folder is nested one level too deep. | `packs/db-ice4/...` |
| `packs/db-ice4/images/thumbnail.png` | The thumbnail is in a subfolder. | `packs/db-ice4/thumbnail.png` |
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
type: <vehicles, eyecandy, signs, rails or other>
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
- **Work in game.** You loaded it with F3 + T and tried everything it adds. For vehicles: you placed
  the train, rode it, and walked through the doors and cars without getting stuck. For eye candy and
  signs: you placed each one and checked it from every side.
- **Use its own namespace.** Put files under a folder named after your pack, e.g.
  `assets/mtr/db_ice4/`, and give vehicles and objects unique ids, e.g. `db_ice4_cab`, so packs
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

Logos and agency names may be used to make vehicles and signs look right, but don't present the pack
as official.

## Review

An automatic check runs on every pull request. It fails if a pack folder breaks the
[folder format](#folder-format), if the metadata block is missing a field, or if an `author` is not a
GitHub account. You can run it yourself with `python3 .github/scripts/check_packs.py`.

Then a maintainer checks the following and tries the pack:
- the zip opens and contains valid MTR files;
- the folder has its thumbnail, page and pictures, and they look right on the website.
Small fixes may be requested before merging. Please be patient: this is a hobby project.

## Requesting an add-on

You don't have to build anything to help. Open an **issue** titled
`Request: <what you'd like>`, e.g. `Request: JR East E235` or `Request: Tokyo Metro station signs`,
and include photos or links to reference pictures.

## Be kind

Be respectful in issues and reviews. Everyone here is doing this for fun.
