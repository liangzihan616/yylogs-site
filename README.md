# YYLOGS 官网

直接在浏览器打开 `index.html` 即可预览。也可以在本目录运行 `python -m http.server 8765 --bind 127.0.0.1`，访问本机 8765 端口。无需安装网页依赖或构建。

- `index.html`：首页、安装包直链和交互报告预览。
- `report.html`：独立战斗报告；使用 `report-layout.js`、`dashboard.js` 和 `sample-data.js`。
- `changelog.html`：正式公告中的版本历史。
- `download.html`：1.84 r5 安装包的 GH‑Proxy、GitHub 直连和 QQ 群文件入口。
- `downloads.json`：`download_page` 配置网页安装包按钮，目前是 GitHub Release 附件的 GH‑Proxy 自建节点 IPv4（`cdn.gh-proxy.org`）直链；`asset_base_url` 是客户端的备用 HTTPS 文件目录，须以 `/` 结尾，且不带查询参数。
- `styles.css`、`site.js`：响应布局、导航与玻璃光效；支持系统减少动态效果设置。
- `assets/`：正式软件图标、Inter 字体及其许可。

切换备用仓库时，把同一发布的签名清单 `YYLOGS_Packet_Update.json`、对应完整安装包和可选增量包原样放入新的公开目录，文件名须与签名清单一致。先核对新地址可匿名下载，再更新 `downloads.json` 的两项地址。`download_page` 使用完整安装包直链，换版本时同步修改首页和下载页里的默认链接和版本文案；`asset_base_url` 使用能直接下载文件的目录。
