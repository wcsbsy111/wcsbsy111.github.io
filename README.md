<div align="center">

<img src="images/brand/mark.svg" width="82" alt="Three blue waves forming a W">

# Academic Homepage

**English**　·　[简体中文](docs/README.zh-CN.md)

[Live site](https://wcsbsy111.github.io/)　·　[Publications](https://wcsbsy111.github.io/#publications)　·　[Field notes](https://wcsbsy111.github.io/blog.html)　·　[Travel map](https://wcsbsy111.github.io/#places)

</div>

A personal website for researchers who want to show both their published work and the questions they’re still exploring. The homepage pairs a short biography with papers and news. Longer notes, awards and service have their own pages.

**One layout for phones and desktops.** Readers can switch themes, swap line drawings for paper figures, explore photographs at full size, and zoom in on places you’ve visited.

## 01　Make it yours

Start with a fresh repository so you can choose exactly what to publish. Download the source ZIP, extract it, and keep the hidden `.github/` folder. Use Node.js 22 or later and Python 3 for the local preview. The build has no npm dependencies.

> [!IMPORTANT]
> The example CV, photographs, publications and personal details belong to their respective owners. Replace them with your own materials before uploading the project. Files committed to a public repository can remain in its history even after you remove them.

| Start here | What to change |
| :-- | :-- |
| [Site settings](content/site.json) | Your name, search description, portrait filename and alt text, CV filename and update month |
| [Profile](content/profile.html) | Your introduction, affiliations, email and social links. Keep the `@@…@@` placeholders. |
| [Portrait](images/profile/) · [PDFs](pdf/) | Add the files named in the settings. Use a square PNG for the portrait. |
| [Brand mark](images/brand/mark.svg) | Replace the header SVG and export the same artwork as [favicon.png](images/brand/favicon.png) on a 192 × 192 px square canvas. Keep its proportions. The build also creates the ICO file. |
| [Publications](content/publications.json) · [News](content/news.json) | Replace the sample entries. List the newest items first. |
| [Awards & service](content/awards.json) · [Posts](content/posts.json) · [Places](content/places.json) | Start with your own entries. An empty list is written as `[]`. |

## 02　Preview and publish

From the folder containing `build.cjs`, run

```sh
node build.cjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
```

Open [localhost:8000](http://127.0.0.1:8000/). Check the menu at a narrow width, open a post, and try the CV link. Rebuild after editing and refresh the page. Press **Ctrl+C** to stop the server.

1. Create a GitHub repository named `YOUR-USERNAME.github.io` for a personal homepage. Copy in your customized source files, including [the workflow](.github/workflows/publish.yml), on the `main` branch.
2. In **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source.
3. Open **Actions → Publish academic homepage → Run workflow** to start a build. Future commits to `main` trigger the same workflow automatically.

The public site is built in `_site/`. Edit the source files only. For an offline copy, run `node build.cjs --offline` and open the generated `*-offline.html` in a browser. It includes your CV and images.

## 03　Update your site

After setup, you can edit text directly on GitHub. Open the file, select the pencil icon and choose **Commit changes**. If you use a branch, merge it into `main`. Check the **build** and **deploy** jobs in **Actions**.

### Add a news item

Insert a row at the beginning of [news.json](content/news.json). Dates use `YYYY.MM`. Separate rows with commas and leave the final row without a trailing comma.

```json
[
  ["2027.02", "I presented a prototype at our lab seminar.", "🎤"],
  ["2027.01", "I joined the lab.", "🎓"]
]
```

### Add a paper

Copy a record in [publications.json](content/publications.json). Give it a unique lowercase `id`. Separate authors with a comma and a space. An asterisk marks equal contribution. Corresponding authors must match names in the author list. Your name in [site.json](content/site.json) determines which author appears in bold.

Upload `example.png` to [images/publications/](images/publications/) and set `"image": "example"`. New papers use their own figures. The interactive drawings for `hri` and `foam` are specific to the two sample papers.

### Write a post

Insert an object into [posts.json](content/posts.json). Keep published slugs stable so links to posts continue to work.

```json
{
  "slug": "paper-folds",
  "category": "Making",
  "title": "A fold that stays put",
  "lead": "How many times can I fold the same crease?",
  "art": "straw",
  "text": ["An observation.", {"h": "A second attempt"}, "What changed."]
}
```

For illustrations, add files under `images/blog/paper-folds/`. Follow [TearAway](images/blog/tearaway/) for the file layout. Each figure in the post has parallel lists of filenames, dimensions and alt text. Use lowercase filenames with digits or hyphens and a `.png` or `.jpeg` extension. The example post URL ends in `blog.html#blog/paper-folds`.

### Mark a place

Each [places.json](content/places.json) entry contains an English name, a local name, a country, latitude, longitude and an optional note. Use only locations you’re comfortable sharing.

```json
["Xiamen", "厦门", "China", 24.4798, 118.0894]
```

## 04　Go further

[Styles](src/styles/site.css) · [Templates](src/templates/) · [Interactions](src/scripts/) · [Build script](build.cjs)

For a failed build, open the first red step in **Actions**. Check JSON punctuation, duplicate IDs and the exact spelling of filenames, including capitalization. To undo a content edit, open **History** on that file and restore the last working text in a new commit.

Map geometry from [Natural Earth](https://www.naturalearthdata.com/). The line drawings are interactive illustrations, not experimental measurements.
