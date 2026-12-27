<div align="center">

<img src="../images/brand/mark.svg" width="82" alt="三条蓝色波浪组成的 W 标志">

# 个人学术主页模板

[English](../README.md)　·　**简体中文**

[示例首页](https://wcsbsy111.github.io/)　·　[论文列表](https://wcsbsy111.github.io/#publications)　·　[博客](https://wcsbsy111.github.io/blog.html)　·　[旅行足迹](https://wcsbsy111.github.io/#places)

</div>

这套模板适合想在个人主页上同时展示学术成果和日常思考的研究者。首页介绍你是谁、正在做什么，以及最近的论文和动态。较长的制作笔记、获奖经历与学术服务都有独立页面。

手机和电脑共用同一套布局。读者可以切换日夜模式、查看论文原图、放大博客照片，也可以在地图上探索你去过的地方。

## 01　换成自己的内容

建议下载源码 ZIP，在本地解压后先替换个人资料，再上传到自己的新仓库。请保留隐藏的 `.github/` 文件夹。预览时需要 Node.js 22 或更高版本和 Python 3，无需安装 npm 依赖。

> [!IMPORTANT]
> 示例中的简历、照片、论文和个人资料归各自权利人所有。请在首次上传前换成自己的材料，并确认简历里的联系方式适合公开。已经提交到公开仓库的文件即使删除，也可能留在历史记录中。

| 想改什么 | 从哪里开始 |
| :-- | :-- |
| [基本信息](../content/site.json) | 姓名、搜索摘要、头像文件名与描述、简历文件名、页脚更新时间 |
| [个人介绍](../content/profile.html) | 研究方向、教育经历、邮箱和社交链接。保留 `@@…@@` 标记 |
| [头像](../images/profile/) · [简历](../pdf/) | 上传与基本信息里同名的文件。头像建议使用正方形 PNG |
| [网站标志](../images/brand/mark.svg) | 更换导航栏 SVG 后，将同一标志等比居中导出为 192 × 192 像素的 [favicon.png](../images/brand/favicon.png)，用于浏览器标签页和搜索结果。构建时会自动生成 ICO 文件。 |
| [论文](../content/publications.json) · [动态](../content/news.json) | 把最新条目放在前面，网页按文件顺序展示 |
| [奖项与学术服务](../content/awards.json) · [博客](../content/posts.json) · [足迹](../content/places.json) | 替换为自己的记录，暂时没有内容的列表可以填 `[]` |

## 02　本地预览与上线

进入包含 `build.cjs` 的项目目录，运行下面两条命令。

```sh
node build.cjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
```

打开 [localhost:8000](http://127.0.0.1:8000/)，把窗口缩窄试试手机菜单，点开一篇文章并检查简历链接。每次修改后重新运行构建命令并刷新。按 **Ctrl+C** 可停止预览。

1. 新建名为 `你的用户名.github.io` 的 GitHub 仓库，将改好的源码和[发布配置](../.github/workflows/publish.yml)一起上传至 `main` 分支。
2. 在 **Settings → Pages → Build and deployment** 里把 Source 设为 **GitHub Actions**。
3. 打开 **Actions → Publish academic homepage → Run workflow**，首次手动运行。以后每次提交到 `main` 都会自动构建、发布。

网站生成在 `_site/` 里，平时只改源码。需要离线版时，运行 `node build.cjs --offline`，用浏览器打开生成的 `*-offline.html`。文件里已经包含图片和简历。

## 03　日常更新

部署完成后，可以直接在 GitHub 网页上编辑。打开文件，点击铅笔，改好后点 **Commit changes**。如果使用分支，请合并到 `main`。在 **Actions** 中检查 **build** 和 **deploy** 是否都显示绿色对勾。

### 添加一条动态

在 [news.json](../content/news.json) 数组最前面插入一行。月份使用两位数，条目之间用英文逗号隔开，最后一条后面不加逗号。

```json
[
  ["2027.02", "I presented a prototype at our lab seminar.", "🎤"],
  ["2027.01", "I joined the lab.", "🎓"]
]
```

### 添加一篇论文

在 [publications.json](../content/publications.json) 中复制一条记录，换成唯一的小写 `id`。作者之间用英文逗号和空格分隔，姓名后的星号表示共同贡献。`corresponding` 填通讯作者，拼写与作者列表保持一致。[site.json](../content/site.json) 中的姓名决定哪位作者会加粗。

将 `example.png` 上传到 [images/publications/](../images/publications/)，再填写 `"image": "example"`。新论文默认展示自己的配图，`hri` 和 `foam` 是示例论文专用的交互线稿编号。

### 写一篇博客

把下面的对象插入 [posts.json](../content/posts.json) 数组，与相邻文章用逗号隔开。每篇文章的 `slug` 要唯一。发布后尽量保持不变，方便读者通过原链接访问。

```json
{
  "slug": "paper-folds",
  "category": "Making",
  "title": "一道不会弹回的折痕",
  "lead": "同一道折痕，究竟能折多少次？",
  "art": "straw",
  "text": ["一个小观察。", {"h": "第二次尝试"}, "这次发生了什么变化。"]
}
```

这篇文章的插图应放进 `images/blog/paper-folds/`。可以参考 [TearAway 的图片目录](../images/blog/tearaway/)，在文章的每个插图条目中按同一顺序填写文件名、尺寸和替代文字。文件名使用小写字母、数字、短横线，扩展名用 `.png` 或 `.jpeg`。这篇示例文章的网址以 `blog.html#blog/paper-folds` 结尾。

### 添加一个足迹

[places.json](../content/places.json) 的顺序是英文名、当地名称、国家、纬度、经度，最后还可以附上一句随笔。只填写你愿意公开的地点。

```json
["Xiamen", "厦门", "China", 24.4798, 118.0894]
```

## 04　调整外观与排查问题

[页面样式](../src/styles/site.css) · [页面模板](../src/templates/) · [交互脚本](../src/scripts/) · [构建脚本](../build.cjs)

如果构建失败，在 **Actions** 打开第一个标红的步骤。先检查 JSON 标点、重复的编号，以及文件名的大小写。若要撤销一次内容修改，在该文件的 **History** 中打开上个可用版本，把内容复制回来，重新提交即可。

地图轮廓来自 [Natural Earth](https://www.naturalearthdata.com/)。论文线稿用于交互演示，不代表实验测量结果。
