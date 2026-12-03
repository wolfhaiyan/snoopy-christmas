# Snoopy Christmas · 原彩色版

[打开原彩色版](https://wolfhaiyan.github.io/snoopy-christmas/) · [English](README.en.md)

蓝紫冬夜背景，搭配金色反光、复古彩色灯球和星芒闪烁。 树底保留史努比、小屋、彩灯和积雪背景。

当前开场标题为 `Merry Christmas`，祝福文字为 `oceanedgen`。照片使用原项目的三张示例图片；`gift.json` 中的 `photos: []` 表示回退到 `js/config.js` 的 `preload.fallbackImages`。

## 两个独立版本

- [原彩色版](https://wolfhaiyan.github.io/snoopy-christmas/)：[snoopy-christmas 仓库](https://github.com/wolfhaiyan/snoopy-christmas)。
- [梦幻蓝色版](https://wolfhaiyan.github.io/snoopy-christmas-blue/)：[snoopy-christmas-blue 仓库](https://github.com/wolfhaiyan/snoopy-christmas-blue)。

本仓库对应**原彩色版**。两个网站独立部署；修改本仓库不会自动更新另一个版本。朋友无需登录 GitHub，也无需保持本地电脑开机。

## 本地启动

下载本仓库后，在包含 `index.html` 和 `gift.json` 的项目目录打开终端，执行：

```powershell
python -m http.server 8000
```

浏览器打开 [http://localhost:8000/](http://localhost:8000/)。不要直接双击 `index.html`。如果显示文件目录列表，请进入含 `index.html` 的项目目录后重新启动服务器。

当前版本通过 CDN 加载 Three.js 和 MediaPipe，并可能加载外部示例照片，需要能够访问这些资源。

## 操作方式

- 点击贺卡中的「打开冬日回忆」，进入圣诞树场景；如有背景音乐，将尝试开始播放。
- 鼠标拖拽或单指滑动旋转，滚轮或双指缩放。
- 底部「聚合」「散开」切换粒子形态；「看照片」随机放大一张照片，也可以直接点击树上的照片。
- 底部「♫ 音乐」切换已配置音频的播放状态。
- 允许摄像头且手势模型加载成功后，握拳聚合、张手散开、捏合放大照片。鼠标、触屏和底部按钮也可用于操作。

## 访客临时修改照片、贺卡和音乐

两个线上版本都开启编辑模式，默认 `"shared": false`。朋友可以直接操作，不需要登录 GitHub：

1. 打开贺卡，点击底部「编辑礼物」。
2. 修改封面标题和祝福文字。
3. 点击「替换全部照片（最多40张）」，多选照片，等待处理完成。点击缩略图可删除对应照片。
4. 如需音乐，点击「替换背景音乐」选择 MP3 等浏览器支持的音频；也可点击「移除音乐」。
5. 点击「应用到当前页面」，照片会直接替换到当前圣诞树上。使用「预览文字」可以重新打开贺卡查看文案；「♫ 音乐」控制播放和暂停。

这些修改只作用于当前页面，**刷新后恢复 `Merry Christmas` / `oceanedgen` 和原项目示例照片**，不会写回 GitHub，也不会改变其他访客看到的内容。右上角 `Select Files` / `Select Folder` 可以临时向当前场景添加照片。

## 下载配置，保存自己的版本

- 「下载编辑配置」导出 `shared: false` 的 `gift.json`，保留访客编辑入口，和当前线上模式一致。
- 「下载分享配置」导出 `shared: true` 的 `gift.json`，隐藏编辑入口；希望朋友也能临时编辑时，请使用编辑配置。

导出的配置包含标题、祝福语、照片和音乐。照片和音乐以内嵌数据保存在文件中；需要自行保留时，下载配置即可。下载不会自动修改网站的默认内容。

在自己的本地项目中，用下载文件替换项目根目录的 `gift.json`，然后刷新页面。保持文件名准确；若下载成 `gift (1).json`，替换前应重命名为 `gift.json`。

配置字段 `title`、`message`、`photos`、`music`、`shared` 分别控制标题、祝福语、照片、音频和是否隐藏编辑入口。本改造版通过 `gift.json` 管理照片，不能照搬上游的 `images/manifest.json` 教程。

## 更新 GitHub 分享页面的默认内容

拥有仓库写入权限时，可以永久修改网站默认内容：

1. 在页面中编辑好素材，点击「下载编辑配置」，保持访客可临时编辑。
2. 用下载文件替换本项目的 `gift.json`，将配置及其他实际修改的项目文件提交到[本仓库](https://github.com/wolfhaiyan/snoopy-christmas)的 `main` 分支。也可以在 GitHub 仓库页面上传更新后的文件。
3. 等待 [Actions](https://github.com/wolfhaiyan/snoopy-christmas/actions) 中的 `Deploy to GitHub Pages` 成功，再打开[本版本分享链接](https://wolfhaiyan.github.io/snoopy-christmas/)检查；若仍显示旧版，可强制刷新。

两个仓库独立部署。想让另一个版本使用相同默认素材，需要在对应仓库也更新 `gift.json`。普通访客在网页中的操作不会自动提交文件。

## 配色与亮度文件

- `js/config.js`：背景与基础配色、设备画质档位。
- `js/tree.js`：球体材质、星星、闪光及星尘。
- `js/scene.js`：灯光、`toneMappingExposure` 曝光和 Bloom 辉光。
- `js/winter-scenery.js` 与 `assets/winter-foreground.webp`：树后方的小屋背景。
- `winter.css`：贺卡、编辑器和底部按钮样式。

## 来源与许可

基于 [Timo8848/gesture-Christmas_tree-3d_with_photo](https://github.com/Timo8848/gesture-Christmas_tree-3d_with_photo) 修改，保留原项目 [MIT LICENSE](LICENSE)。动画参考素材、照片和音乐的权利归各自权利人；代码许可证不代表获得这些素材的授权。
