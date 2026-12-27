# Yufeng Wang

[Homepage](https://wcsbsy111.github.io/) · [Publications](https://wcsbsy111.github.io/#publications) · [Blog](https://wcsbsy111.github.io/blog.html) · [Awards & Activities](https://wcsbsy111.github.io/awards.html)

## 更新网站

打开下表中的文件，点击铅笔进行编辑。点 **Commit changes**，填写简短说明，提交到 `main`。在 [Actions](https://github.com/wcsbsy111/wcsbsy111.github.io/actions) 查看最新一次发布。构建和部署都出现绿色对勾后，刷新主页。如果使用分支，请先合并到 `main`。

| 内容 | 编辑位置 |
| --- | --- |
| 简介、邮箱、社交链接、页脚更新时间 | [index.html](index.html) |
| 论文、新闻、奖项与学术服务 | [data.json](data.json) 中的 `papers`、`updates`、`awards`、`activities` |
| 博客 | [posts.json](posts.json) |
| 足迹 | [places.json](places.json) 中的英文名、当地名称、国家、纬度、经度、可选备注 |
| 照片、论文图与博客插图 | [imag](imag/) |
| 简历 | 上传同名的 `Yufeng_CV.pdf` 到仓库根目录，发布前检查公开信息 |
| 字体、间距、响应式与深色模式 | [site.css](site.css) |

### 添加一条新闻

编辑 `data.json`，在 `"updates": [` 后面、第一条旧新闻前插入一行。下面的日期与文字仅作格式示范。新条目后面的逗号用于与旧条目分隔。

```json
["2027.01", "I presented my work at our lab seminar.", "🎤"],
```

列表按文件顺序展示。月份固定为两位数。JSON 使用英文双引号，不要在最后一项后面加逗号。

### 添加一篇博客

在 `posts.json` 的数组开头插入下列对象，用逗号隔开下一篇。修改 `slug` 时使用唯一的小写英文、数字或短横线。已发布的文章保留原 slug，以免旧链接失效。

```json
{
  "slug": "a-new-note",
  "category": "Making",
  "title": "A new note",
  "lead": "A short introduction.",
  "art": "straw",
  "text": ["First paragraph.", {"h": "What I noticed"}, "Second paragraph."]
}
```

插图可参考 TearAway 的 `images`、`dimensions` 和 `altText`。先将图片上传到 `imag/`，再在正文填写文件名。博客配图支持小写字母、数字、短横线及 .png 或 .jpeg 扩展名。文章链接为 `blog.html#blog/a-new-note`。

### 添加论文或替换图片

复制 `papers` 中的一条记录，更新标题、作者、会议、链接和唯一的 `id`。`authors` 用英文逗号加空格分隔，`corresponding` 中的姓名应与作者列表一致。将新论文的 PNG 文件先上传至 `imag/`，再将不带扩展名的文件名填入 `image`。保留已有的 `hri` 和 `foam` 编号以匹配交互线稿。更新头像可直接替换 `imag/Yufeng.png`。

## 本地预览与恢复

在仓库根目录使用 Node.js 22 或更新版本。无需安装任何 npm 包。

```sh
node build.cjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
```

在浏览器中访问 http://127.0.0.1:8000/ 。修改源文件后重新执行构建命令。按 Ctrl+C 停止预览。运行 `node build.cjs --offline` 可额外生成一个内嵌图片和简历的独立 HTML 文件。

仓库根目录的 `index.html` 是模板。保留其中的 `@@…@@` 标记。GitHub Actions 只将生成的 `_site/` 发布到网站。Pages 的 Source 保持为 **GitHub Actions**。

若构建失败，点击失败的步骤查看文件名与错误位置。要撤销一次文字修改，可以在文件的 **History** 中打开上个正常版本，复制内容回当前文件，提交修正。无需删除仓库或强制推送。

地图数据来自 [Natural Earth](https://www.naturalearthdata.com/)。论文线稿是交互示意图。
