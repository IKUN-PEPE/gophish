![gophish logo](static/images/gophish_purple.png)

# Gophish Enterprise (企业商用重构版)

[![Release](https://img.shields.io/github/v/release/IKUN-PEPE/gophish?color=2563EB&label=Release)](https://github.com/IKUN-PEPE/gophish/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/IKUN-PEPE/gophish/ci.yml?label=CI)](https://github.com/IKUN-PEPE/gophish/actions)
[![Go 1.23+](https://img.shields.io/badge/Go-1.23%2B%20(CGO%3D0)-00ADD8)](go.mod)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **Gophish Enterprise** 是在开源安全意识演练框架 Gophish 基础上全面面向**企业级商用交付**重构升级的版本：零 CGO 纯 Go 静态编译、企业级安全加固、一键生成高管安全评估报告、合规审计日志、SMTP/DNS 发信诊断、全新深浅双色现代控制台及中英双语支持。

---

## 核心企业能力

### 1. 架构与可靠性升级
- **纯 Go 零 CGO 编译（`CGO_ENABLED=0`）**：使用 `modernc.org/sqlite` 与兼容旧库 `goose_db_version` 的纯 Go 迁移引擎，无需安装 GCC/MinGW，一条命令跨平台编译 Linux (`amd64`/`arm64`)、Windows (`amd64`) 与 macOS (Intel / Apple Silicon)。
- **数据库高性能优化**：SQLite 自动启用 `WAL` 日志模式、`busy_timeout=5000ms` 和外键约束；MySQL 自动配置生产连接池；仪表盘统计全面重构为单次 `GROUP BY` 批量聚合查询，彻底消除 N+1 查询瓶颈。
- **全链路生命周期与优雅停机**：监听 `SIGINT` 与 `SIGTERM`（完美适配 Docker / Kubernetes / Systemd），有序关闭 Admin/Landing 服务、限流器清理协程、后台发信 Worker、IMAP 监控与数据库连接池。
- **高可靠队列与 Webhook**：发信 Worker 具备最大并发信号量与指数退避重连机制；Webhook 推送具备有界并发与 5xx/网络故障自动重试。
- **12-Factor 环境变量配置**：所有配置项均支持 `GOPHISH_*` 环境变量覆盖，启动阶段自动执行配置完整性校验。

### 2. 企业级安全与合规
- **OWASP 安全响应头**：全局注入 `Content-Security-Policy`、`X-Frame-Options`、`X-Content-Type-Options`、`Referrer-Policy`、`Permissions-Policy` 以及 HTTPS 下的 `Strict-Transport-Security`。
- **请求防护与会话加固**：全局 Panic 恢复中间件、可配置请求体大小上限（防内存 OOM DoS）、`X-Request-Id` 全链路追踪、持久化 Cookie 签名/加密密钥（`GOPHISH_ADMIN_SESSION_KEY`）、`SameSite=Lax` 与 `HttpOnly`，以及锁定账号实时拦截（Web + API 同步生效）。
- **合规安全审计日志 (`/audit`)**：自动记录登录成功/失败、退出、密码变更、API 密钥重置、用户增删改与切换身份、演练战役创建/完成/删除等关键操作，支持筛选与带 UTF-8 BOM 的 Excel 兼容 CSV 导出。

### 3. 商用交付与运维工具
- **高管安全意识评估报告 (`/api/campaigns/{id}/report`)**：一键生成中英双语可打印 PDF / HTML / JSON 评估报告，内置**安全韧性评分（0–100 / A–F 等级）**、转化漏斗、部门/岗位风险排行、定向整改建议及隐私脱敏明细表。
- **SMTP 连通性与 SPF/DMARC 诊断 (`/api/smtp/test_connection`)**：在发信配置弹窗内一键检测 SMTP 握手延迟、账号认证，并自动查询发信域名的 **MX / SPF / DMARC** 记录。
- **自托管交互式 API 文档 (`/api-docs` & `/api/openapi.json`)**：内网离线可用，支持导出 OpenAPI 3.0.3 规范及在线联调 GET 接口。
- **云原生探针与系统监控**：提供 `/healthz`（存活探针）、`/readyz`（数据库就绪探针）及管理员专用的 `/api/system/status` 实时运行时遥测面板。

### 4. 全新商用现代界面
- 支持 **浅色商务 / 深色专业 / 跟随系统** 三态主题切换（含 Highcharts 图表联动与防闪屏）。
- 完整 **简体中文 / 英文** 双语界面与本地化时间/表格/富文本编辑器。
- **零外部 CDN 阻塞**：移除外部 Google Fonts 依赖，内网及弱网环境毫秒级首屏加载。

---

## 快速部署

### 方式一：Docker Compose（推荐）
```bash
git clone https://github.com/IKUN-PEPE/gophish.git
cd gophish

# 可选：预设管理员初始密码与持久会话密钥
export GOPHISH_INITIAL_ADMIN_PASSWORD="ChangeMeStrongPass!2026"
export GOPHISH_ADMIN_SESSION_KEY="$(openssl rand -hex 32)"
export GOPHISH_ADMIN_CSRF_KEY="$(openssl rand -hex 32)"

docker compose up -d --build
```
如需使用 MySQL 8 作为数据库后端，可启用 `--profile mysql`。

### 方式二：Linux Systemd 生产部署
仓库内置了加固版 Systemd 服务文件 [`deploy/gophish.service`](deploy/gophish.service) 与 Nginx 反向代理模板 [`deploy/nginx.conf`](deploy/nginx.conf)：
```bash
sudo useradd -r -s /sbin/nologin gophish
sudo mkdir -p /opt/gophish /etc/gophish
# 解压发行包到 /opt/gophish 后：
sudo chown -R gophish:gophish /opt/gophish
sudo cp deploy/gophish.service /etc/systemd/system/gophish.service
sudo systemctl daemon-reload
sudo systemctl enable --now gophish
```

### 方式三：从源码极速构建（无需 GCC）
要求：**Go 1.22+**、**Node.js 18+**（仅修改前端静态资源时需要）：
```bash
# 1. 构建并压缩前端静态资源（esbuild，耗时 < 200ms）
npm install
npm run build

# 2. 编译纯 Go 静态二进制文件
CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o gophish .

# 3. 运行测试套件
CGO_ENABLED=0 go test ./...
```

---

## 常用环境变量（12-Factor）

| 环境变量 | 说明 | 示例值 |
|---|---|---|
| `GOPHISH_INITIAL_ADMIN_PASSWORD` | 首次启动初始 `admin` 密码 | `StrongPass!2026` |
| `GOPHISH_ADMIN_LISTEN_URL` | 管理后台监听地址 | `0.0.0.0:3333` |
| `GOPHISH_ADMIN_SESSION_KEY` | 持久化会话密钥（重启不掉登录态） | 32+ 字节随机字符串 |
| `GOPHISH_ADMIN_CSRF_KEY` | 持久化 CSRF 密钥 | 32+ 字节随机字符串 |
| `GOPHISH_ADMIN_CORS_ORIGINS` | 限制 API 允许的跨域来源（逗号分隔） | `https://sec.example.com` |
| `GOPHISH_PHISH_LISTEN_URL` | 演练落地页监听地址 | `0.0.0.0:80` |
| `GOPHISH_DB_NAME` | 数据库类型（`sqlite3` / `mysql`） | `sqlite3` |
| `GOPHISH_DB_PATH` | 数据库文件路径或 MySQL DSN | `/opt/gophish/data/gophish.db` |
| `GOPHISH_LOG_FORMAT` | 日志格式（`text` / `json`） | `json` |
| `GOPHISH_LOG_LEVEL` | 日志级别（`debug`/`info`/`warn`/`error`） | `info` |

---

## 合规声明

本软件仅限用于**已获得明确书面授权**的企业安全意识评估、防钓鱼演练及安全教育培训。使用者须遵守所在地法律法规与企业安全合规政策。基于 [MIT License](LICENSE) 开源。
