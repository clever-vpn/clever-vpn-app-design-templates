# App Studio 设计模板库

App Studio 的官方**设计模板**。这里放的是设计源（HTML/CSS/JS、图片、字体、预览），不是 App 实现代码。

模板在 App Studio 的「生成」页里被选用；选用后复制成该草稿的一个设计包版本，再由现有 `生成代码` 流程按当前 App 的 runtime、品牌和设置实现。

## 目录

```
templates.json                 模板清单
templates/<id>/design/         设计包源文件
templates/<id>/preview.png     选择模板时的预览图
scripts/validate.mjs           清单/目录校验
```

`templates.json` 每条记录：

| 字段 | 说明 |
|---|---|
| `id` | 模板 ID，必须唯一，只用小写字母/数字/连字符 |
| `version` | 模板版本；内容改动时递增 |
| `name` | 展示名称 |
| `description` | 一句话说明 |
| `tags` | 展示标签 |
| `design` | 设计源目录，必须在 `templates/` 下 |
| `preview` | 预览图路径 |

模板设计目录中的 `handoff.json` 是**可选的移植清单**：声明 CSS/图标/字体的确定性复制、目标页与基础 App 页面的对应。它不含实现代码，也不执行模板脚本；App Studio 在生成前按它把基础运行时脚本注入页面。没有该文件时仍走普通的设计生成流程。

## 当前模板

- **Ink Dashboard**：纸面墨色 + 信号蓝，连接状态放在第一屏。
- **Ink Night**：同一设计的深色版本。

每个模板包含设计源内的 5 屏：连接 / 线路 / 套餐 / 账户 / 设置，以及 `tokens.css`、`app.css`、`icons.svg`、`ui.js`、字体、设计设置和 `handoff.json` 移植清单。

## 官方模板规则

- 模板是**设计包**，不放 `app/web` 实现代码、平台 SDK、窗口外壳或运行脚本。
- 品牌中立：不出现某个客户、租户或私有品牌名；文案用通用 VPN 文案，品牌文字由生成时的当前 App 替换。
- 不包含租户数据、密钥或内部设计资料。
- 设计源只作为设计输入；App Studio 不执行模板里的脚本。
- 图片/字体随模板交付；字体许可见 [FONT-LICENSES.md](FONT-LICENSES.md)。
- 模板内容改动要提升 `version`；已有设计包版本不变。

## 增加模板

1. 把设计源放进 `templates/<id>/design/`；预览图放 `templates/<id>/preview.png`。
2. 在 `templates.json` 加一条记录。
3. 运行 `node scripts/validate.mjs`。
4. 提交 PR；由维护者合并。

App Studio 通过服务端拉取本仓库的 ref（默认 `main`，生产可固定 tag）并缓存；用户不用访问 GitHub。模板数据格式见 `clever-vpn-docs` 的 `shared/design-template-repo.md` 契约。

## 字体许可

Space Grotesk 和 JetBrains Mono 以 SIL Open Font License 1.1 分发；详见 [FONT-LICENSES.md](FONT-LICENSES.md)。
