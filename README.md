# YYLOGS 官网

直接在浏览器打开 `index.html` 即可预览。也可以在本目录运行 `python -m http.server 8765 --bind 127.0.0.1`，访问本机 8765 端口。无需安装网页依赖或构建。

- `index.html`：首页、安装包直链和交互报告预览。
- `report.html`：独立战斗报告；使用 `report-layout.js`、`dashboard.js` 和 `sample-data.js`。
- `changelog.html`：正式公告中的版本历史。
- `download.html`：1.84 r5 安装包的 GH‑Proxy、GitHub 直连和 QQ 群文件入口。
- `downloads.json`：`download_page` 配置网页安装包按钮，`asset_base_url` 配置新客户端优先使用的文件目录，两项当前均走 GH‑Proxy 自建节点 IPv4（`cdn.gh-proxy.org`）。客户端在检查和下载时各读取一次配置，官网线路不可用时回退到内置 GH‑Proxy 和 GitHub 直连。
- `styles.css`、`site.js`：响应布局、导航与玻璃光效；支持系统减少动态效果设置。
- `assets/`：正式软件图标、Inter 字体及其许可。

只换客户端节点时，修改 `asset_base_url` 即可，使用以 `/` 结尾且没有查询或片段的 HTTPS 目录，也支持 GH‑Proxy 形式的 GitHub Release 目录。换仓库时，把同一发布的签名清单 `YYLOGS_Packet_Update.json`、对应完整安装包和可选增量包原样放入新目录，并核对新地址能匿名下载。若网页按钮也要切换，同步修改 `download_page` 及网页默认链接；换版本时同步更新版本文案。
