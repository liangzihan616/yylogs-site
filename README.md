# YYLOGS 官网

直接在浏览器打开 `index.html` 即可预览。也可以在本目录运行 `python -m http.server 8765 --bind 127.0.0.1`，访问本机 8765 端口。无需安装网页依赖或构建。

- `index.html`：首页和交互报告预览。
- `report.html`：独立战斗报告；使用 `report-layout.js`、`dashboard.js` 和 `sample-data.js`。
- `changelog.html`：正式公告中的版本历史。
- `download.html`：正式 QQ 群文件下载入口。
- `styles.css`、`site.js`：响应布局、导航与玻璃光效；支持系统减少动态效果设置。
- `assets/`：正式软件图标、Inter 字体及其许可。

展示数据取自一场已保存的「沉棺泊梦 · 寄棺主」战斗。网页仅包含匿名后的参战人数、汇总伤害、血量趋势及部分技能和状态轨道。曲线按五秒区间统计可定位伤害，减益剩余时间按该次观测区间显示。网页不连接本地采集器，也不包含原始战斗记录。

部署到 GitHub Pages 时，将此目录内容上传到网站仓库的发布目录，保留 `.nojekyll`。页面链接均为相对路径，可以部署到项目子路径。
