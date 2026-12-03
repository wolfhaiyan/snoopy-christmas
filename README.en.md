# Snoopy Christmas · Original colorful edition

[Open this edition](https://wolfhaiyan.github.io/snoopy-christmas/) · [中文](README.md)

A blue-purple winter night with warm gold reflections, vintage colored ornaments and twinkling highlights. Snoopy, the doghouse, colored lights and snow remain in the scenery behind the tree.

The current greeting uses title `Merry Christmas` and message `oceanedgen`. Photos are the three original sample images: `photos: []` in `gift.json` selects `preload.fallbackImages` from `js/config.js`.

## Two independent editions

- [Original colorful edition](https://wolfhaiyan.github.io/snoopy-christmas/) — [repository](https://github.com/wolfhaiyan/snoopy-christmas).
- [Dream-blue edition](https://wolfhaiyan.github.io/snoopy-christmas-blue/) — [repository](https://github.com/wolfhaiyan/snoopy-christmas-blue).

This repository publishes the **original colorful edition**. Each repository deploys independently. Visitors do not need a GitHub account, and your computer does not need to stay on.

## Run locally

Open a terminal in the directory containing `index.html` and `gift.json`, then run:

```powershell
python -m http.server 8000
```

Open [http://localhost:8000/](http://localhost:8000/). Do not double-click `index.html`. A directory listing usually means the server was started in the parent directory; restart it in the project directory.

This version loads Three.js and MediaPipe from a CDN and may load external sample photos. Access to those resources is required.

## Controls

- Click 「打开冬日回忆」 on the greeting card to enter the scene and attempt playback of configured music.
- Drag with a mouse or one finger to rotate; use the wheel or pinch to zoom.
- 「聚合」 gathers the tree; 「散开」 scatters it. 「看照片」 focuses a random photo; photos are also clickable.
- 「♫ 音乐」 toggles the configured audio.
- With camera permission and a successfully loaded model, a fist gathers the tree, an open palm scatters it, and a pinch focuses a photo. Mouse, touch and buttons are also available.

## Temporary visitor editing

Both online editions use `"shared": false`, exposing the same editing controls as local mode. No GitHub login is required:

1. Enter the scene and open 「编辑礼物」.
2. Edit the cover title and message.
3. Use 「替换全部照片（最多40张）」 to replace the current photos with up to 40 images. Wait for processing to finish; click a thumbnail to remove it.
4. Use 「替换背景音乐」 for a browser-supported audio file, such as MP3, or 「移除音乐」 to clear it.
5. Click 「应用到当前页面」 to apply the photos and text to the current page. 「预览文字」 reopens the greeting to preview the text; 「♫ 音乐」 controls playback.

Changes stay in the current page only. **Reloading restores `Merry Christmas` / `oceanedgen` and the original sample photos.** Edits do not write to GitHub or affect other visitors. `Select Files` / `Select Folder` temporarily add photos to the current scene.

## Export your configuration

- 「下载编辑配置」 downloads `gift.json` with `shared: false`, retaining visitor editing, like the current live sites.
- 「下载分享配置」 downloads `gift.json` with `shared: true`, hiding editing controls. Use the editable configuration if friends should be able to make temporary edits too.

Exported configurations embed the selected photos and music together with the title and message. Downloading a configuration saves a copy for you; it does not change the live site's defaults.

To load it in your own local project, replace the project-root `gift.json` and reload. Keep the exact filename; rename downloads such as `gift (1).json` before replacing the file.

Configuration fields are `title`, `message`, `photos`, `music` and `shared`. This edition manages photos through `gift.json`; the upstream `images/manifest.json` instructions do not directly apply.

## Update the live site's defaults

With repository write access:

1. Edit the page and use 「下载编辑配置」 to keep temporary visitor editing enabled.
2. Replace this project's `gift.json`, then commit it and any other changed project files to `main` in [this repository](https://github.com/wolfhaiyan/snoopy-christmas), or upload the updated files through GitHub.
3. Wait for `Deploy to GitHub Pages` to succeed in [Actions](https://github.com/wolfhaiyan/snoopy-christmas/actions), then check [this edition's link](https://wolfhaiyan.github.io/snoopy-christmas/). Force-refresh if needed.

The repositories deploy independently. Update the other repository too if both editions should use the same default content. Ordinary visitor edits do not submit files to either repository.

## Appearance files

- `js/config.js`: background, base palette and device quality tiers.
- `js/tree.js`: ornament materials, star, glints and dust.
- `js/scene.js`: lighting, `toneMappingExposure` and Bloom.
- `js/winter-scenery.js` and `assets/winter-foreground.webp`: doghouse scenery behind the tree.
- `winter.css`: greeting card, editor and bottom controls.

## Credits and license

Adapted from [Timo8848/gesture-Christmas_tree-3d_with_photo](https://github.com/Timo8848/gesture-Christmas_tree-3d_with_photo), retaining its [MIT LICENSE](LICENSE). Animation references, photos and music remain the property of their respective rights holders; the code license does not grant rights to those assets.
