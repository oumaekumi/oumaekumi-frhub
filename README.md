# FrHub 法语自习室

[打开网站](https://oumaekumi.github.io/oumaekumi-frhub/) · [语音入门](https://oumaekumi.github.io/oumaekumi-frhub/#sounds) · [课程地图](https://oumaekumi.github.io/oumaekumi-frhub/#catalog) · [等级考试](https://oumaekumi.github.io/oumaekumi-frhub/#exam) · [学习方案与资料](STUDY.md) · [插画与语音说明](CREDITS.md)

FrHub 为中文母语者提供法语微课和自测。解压后保留 assets 文件夹与所有网页文件在同一级，双击 index.html 即可使用。无需编译，无需账号。发布到 GitHub Pages 时从 main 分支根目录提供静态文件。

## 从哪里开始

- 零基础先选「语音入门」，对比 tu 和 tout，再用 A1 第 1 课介绍自己。
- 「课程地图」含 6 级 48 课，合计 288 个词汇学习项、103 条对话台词和 48 个语法或表达要点。每节课有词汇、情景对话、语法、听写、口语与写作、随堂测验。完成 5 题中的 4 题即记为学完，另请自行完成开放式任务。
- 「专项训练」可按课选练习。点星标收藏，翻词卡后自评，复习间隔依次为 1、3、7、14、30 天。答错的测验题会保留到答对为止。点放大镜或按斜杠搜索。
- 「等级考试」提供 6 个级别的成人版官方样题入口、模拟成绩计算与每级 12 题的站内随机短测。短测从本站课程抽题，和随堂题有重合，不用于正式定级。
- 「资料库」提供 19 个外部入口。教材和考试资料以各出版或考试机构发布的版本为准。本站没有打包教材扫描件、书中音频或官方试卷。

## 学习记录与无障碍

点头像调整语速、每日目标或导出和导入 JSON。学习记录与草稿保存在当前浏览器 localStorage，不会跨设备或跨域同步。若从本地切到公开站点，请先在原页面导出再到新页面导入。备份含明文草稿，请勿公开。点火焰查看记录，进度环显示当日活跃分钟。

504 条合成示范音频按需读取。若加载失败，会尝试浏览器自带法语朗读。录音要求浏览器支持麦克风与 MediaRecorder，优先用 HTTPS 或 localhost。每段限时 2 分钟，离开课页后释放。口语和写作需自查或请求教师反馈。页面跟随系统的减少动态效果偏好。

## 维护

- index.html 与 style.css 定义入口和适配布局。app.js 处理界面、练习和存储。
- course.js 是自编课程，resources.js 管理分级指导与外部资料。
- audio.js 将文本对应到 assets 里的音频片段。修改法语句子时请同步维护索引与音频。
- 本站使用相对路径，可通过子路径 /oumaekumi-frhub/ 部署。GitHub Pages 请选 Settings → Pages → Deploy from a branch → main → / (root)。
