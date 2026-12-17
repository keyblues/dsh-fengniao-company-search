![风鸟企业查询 · DeepSeek Harness 插件](assets/readme-cover.webp)

# 风鸟企业查询

[![npm 版本](https://img.shields.io/npm/v/dsh-fengniao-company-search?style=flat-square)](https://www.npmjs.com/package/dsh-fengniao-company-search)
[![MIT 许可证](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

在 DeepSeek Harness（DSH）对话里，用中文企业名称查询工商登记、股东、高管、对外投资、工商变更及司法与经营风险。Agent 通过风鸟（Riskbird）定位企业主体，可按单维度查询或一键生成多维尽调报告。检索结果、结构化企业档案和风险明细均可在对话卡片中直接展开查看。

*Riskbird company lookup for DeepSeek Harness. Find Chinese companies by name, inspect 11 individual dimensions, or generate multi-dimension due-diligence dossiers with structured UI cards and quota-saving response caching.*

## 快速开始

适用 DSH `>=0.1.7-rc.1 <0.4.0-0`。插件需要 Node.js 20 或更高版本，使用 DSH 自带的运行环境即可。

1. 在 DSH 打开「插件 → 添加插件 → 安装第三方插件」，在「包名或地址」中填写 `dsh-fengniao-company-search`。
2. 登录风鸟，在「账户设置 → API Key」生成个人 API Key。[风鸟 Web](https://www.riskbird.com)
3. 打开 DSH 的「插件 → 风鸟企业查询」，粘贴 Key；可先点击「测试连接」验证输入框中的 Key，再点击「保存」写入本机 Harness 凭据库（页面只显示掩码和尾号）。
4. 在对话中提出查询，例如「帮我做一下腾讯科技（深圳）有限公司的工商及风险尽调」。

> 旧版仅通过 `FN_API_KEY` 配置的用户，升级后需在插件页重新保存 API Key。

### 其他安装方式

- **指定 npm 版本**可填写 `dsh-fengniao-company-search@<版本>`。
- **GitHub 源码**可填写仓库地址，或填写克隆后目录的绝对路径。[GitHub 仓库](https://github.com/keyblues/dsh-fengniao-company-search)
- **离线安装**可填写下载后的 `.tgz` 文件绝对路径。[GitHub Releases](https://github.com/keyblues/dsh-fengniao-company-search/releases)

如果更新后 DSH 提示重启，重启后会加载新版插件。[DSH 插件管理文档](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/boot/plugin-manager/README.zh.md)

## 查询工具

| Agent 工具 | 输入 | 返回 |
| --- | --- | --- |
| `fengniao_search_company` | `keyword`（中文名称/简称），可选 `refresh` | 最多 20 个候选，包含企业名称、`entid`、经营状态、法定代表人及原始记录 |
| `fengniao_company_dimension` | `entid`、`dimension`，可选 `companyName`、`refresh` | 单个维度的状态 `state`、记录数 `recordCount`、上游数据 `data` 与结构化卡片摘要 |
| `fengniao_company_report` | `entid`，可选 `preset` 或 `dimensions`、`companyName`、`refresh` | 汇总多个维度的尽调报告与概览表；支持并发控制与异常熔断 |

### 报告预设（`preset`）

- `basic`（默认）：`basic_info`、`shareholders`、`executives`
- `ownership`：`basic_info`、`shareholders`、`executives`、`investments`、`changes`
- `risk`：`executed`、`dishonest`、`limit_consumption`、`abnormal_operation`、`serious_illegal`、`admin_penalty`
- `full`：全部 11 个维度

### 支持的查询维度

| `dimension` | 查询内容 | 风鸟接口版本码 |
| --- | --- | --- |
| `basic_info` | 企业基本信息 | `B1` |
| `shareholders` | 企业股东信息 | `B2` |
| `executives` | 企业高级职员 | `B3` |
| `investments` | 企业对外投资 | `B4` |
| `changes` | 企业工商变更 | `B5` |
| `executed` | 被执行人 | `C2` |
| `dishonest` | 失信被执行人 | `C3` |
| `limit_consumption` | 限制高消费 | `C4` |
| `abnormal_operation` | 经营异常 | `D1` |
| `serious_illegal` | 严重违法 | `D2` |
| `admin_penalty` | 行政处罚 | `D11` |

## 额度保护与缓存

- **短时响应缓存**：成功响应默认在内存中缓存 10 分钟（`cacheTtlMs`），同进程重复查询同一企业维度不再消耗风鸟接口额度；需要强制实时拉取时可在工具参数中传 `refresh: true`。保存或清除 Key 时缓存会自动清空。
- **并发去重（Singleflight）**：同一请求同时发起多次查询时，仅发送一次上游 HTTP 请求。
- **失败不自动重试 & 批量熔断**：避免重复扣减每日额度；批量报告遇到接口码 `9999`（Key 无效或额度耗尽）或 `8888`（参数错误）时立即熔断剩余队列并保留已成功结果。

## 进阶配置

如需覆盖默认值，可在 DSH profile 的 `cordis.patch.yml` 中为 `fengniao-company-search` 设置以下配置项：

| 配置项 | 默认值 | 用途 |
| --- | --- | --- |
| `apiKey` | 空 | 直接配置的 API Key，优先于 Harness 凭据库 |
| `credentialRef` | `FENGNIAO_API_KEY` | Harness 解析的凭据引用名，也是插件页保存 Key 的位置 |
| `baseUrl` | `https://m.riskbird.com/prod-qbb-api` | 风鸟接口地址，联调时可覆盖（仅允许 HTTPS 或本机回环 HTTP） |
| `timeoutMs` | `30000` | 单次请求超时，范围为 `5000`–`120000` 毫秒 |
| `cacheTtlMs` | `600000` | 成功响应缓存时长，范围为 `0`–`3600000` 毫秒（`0` 关闭缓存） |

风鸟接口要求通过请求 URL 的 `apikey` 参数传递 Key；插件会在抛出的错误信息中对 Key 进行脱敏，但上游或代理的访问日志仍可能记录完整 URL。

## 常见问题

- **配置接口不可达**：等 DSH Web 服务启动后点击卡片上的「重试」或刷新插件详情页。
- **接口码 `9999`**：Key 无效或已达每日调用上限。在风鸟「账户设置 → API Key」核对 Key 与剩余额度。
- **接口码 `8888`**：`entid` 或查询参数有误。重新检索企业获取最新 `entid`。

## 开发与发布

```text
src/shared/   # Host 与 Client 共享的维度目录、数据解析与结构化预览提取器
src/host/     # 配置校验、凭据读写、缓存/熔断客户端、工具注册、设置路由
src/client/   # i18n、主题 CSS、配置卡片与三类对话工具卡片
scripts/      # 零依赖打包脚本 build-client.mjs -> client.js
```

开发调试与测试命令：

```sh
npm run build:client   # 从 src/client/ + src/shared/ 生成 client.js
npm test               # 运行全部单元测试与打包同步检查
```

推送与 `package.json` 版本匹配的 `v*` 标签后，GitHub Actions 会运行打包校验与全部测试，通过 npm Trusted Publishing 发布，并将 `.tgz` 附到 GitHub Release。[发布工作流](.github/workflows/publish.yml)

## 许可证

[MIT](LICENSE) © keyblues
