![gophish logo](https://raw.github.com/gophish/gophish/master/static/images/gophish_purple.png)

Gophish 中英双语汉化版 (Bilingual Edition)
=====================================

[![GitHub release](https://img.shields.io/github/v/release/IKUN-PEPE/gophish?color=blue&label=Release)](https://github.com/IKUN-PEPE/gophish/releases)
[![Build Status](https://github.com/IKUN-PEPE/gophish/actions/workflows/release.yml/badge.svg)](https://github.com/IKUN-PEPE/gophish/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> 本项目为开源钓鱼演练框架 **Gophish** 的**中英双语汉化增强版**。
> 致力于为国内安全团队、红蓝对抗渗透测试人员及企业安全意识培训提供开箱即用、友好易用的中文 Web 控制台界面，并支持随时无缝切换中英文。

---

## 🌟 核心特性 (Features)

- 🇨🇳 **全面中文化**：覆盖 Web 管理端所有页面，包括仪表盘 (Dashboard)、钓鱼活动 (Campaigns)、用户与群组 (Users & Groups)、邮件模板 (Email Templates)、钓鱼着陆页 (Landing Pages)、发信配置 (Sending Profiles)、Webhooks 及系统配置 (Settings) 等。
- 🔄 **中英双语一键切换**：在顶部导航栏提供「中文 / En」语言切换按钮，支持即时热切换，并自动持久化保存到浏览器本地缓存。
- 📊 **图表与表格全面适配**：集成中文 DataTables 分页搜索包及动态弹窗、通知消息中文化。
- 🛠️ **预配置远程监听**：管理后台默认监听 `0.0.0.0:3333`，方便直接部署在远程 VPS 或内网测试服务器。
- 🚀 **全平台预编译发布**：支持 Linux (64/32bit)、Windows (64bit)、macOS 全平台开箱即用。

---

## 🚀 快速开始 (Quick Start)

### 方式一：下载预编译版本（推荐）

直接前往 [Releases 页面](https://github.com/IKUN-PEPE/gophish/releases) 下载对应系统的预编译压缩包：

#### 🐧 Linux (Ubuntu / CentOS / Debian)
```bash
# 1. 下载解压最新版本 (以 v0.12.1-zh 为例)
wget https://github.com/IKUN-PEPE/gophish/releases/download/v0.12.1-zh/gophish-v0.12.1-zh-linux-64bit.zip
unzip gophish-v0.12.1-zh-linux-64bit.zip -d /opt/gophish/
cd /opt/gophish

# 2. 赋予执行权限并设置初始管理员密码 (强烈推荐预设，避免翻控制台)
chmod +x gophish
export GOPHISH_INITIAL_ADMIN_PASSWORD="YourSecurePassword123"

# 3. 启动服务
./gophish
```

#### 🪟 Windows
1. 在 [Releases](https://github.com/IKUN-PEPE/gophish/releases) 下载 `gophish-v0.12.1-zh-windows-64bit.zip` 并解压。
2. 双击运行 `gophish.exe`（或者在 PowerShell 中通过 `$env:GOPHISH_INITIAL_ADMIN_PASSWORD="YourPassword123"; .\gophish.exe` 启动）。

---

## 🔑 登录与使用

- **后台访问地址**：`https://<你的服务器IP或127.0.0.1>:3333`（由于使用自签名证书，请在浏览器中点击高级 -> 继续访问）。
- **默认用户名**：`admin`
- **默认密码**：
  - 如果通过 `GOPHISH_INITIAL_ADMIN_PASSWORD` 环境变量指定过密码，请输入你指定的密码；
  - 若未指定，请查看初次启动时终端输出的一次性 16 位随机密码（如 `Please login with the username admin and the password xxxxxxxx`）。
- **语言切换**：登录成功后，点击页面右上角导航栏中的 **「中文 / En」** 即可自由切换。

---

## 🛠️ 从源码编译 (Build From Source)

如需自行修改二次开发，请确保环境拥有 **Go 1.22+** 以及支持 CGO 的 C 编译器（GCC）：

```bash
git clone https://github.com/IKUN-PEPE/gophish.git
cd gophish
go build -v -o gophish
```

---

## 📜 许可证 (License)

本项目基于 [MIT License](LICENSE) 开源，原项目版权归 [Jordan Wright](https://github.com/gophish/gophish) 及 Gophish 贡献者所有。

---

<details>
<summary><b>English Description (Original README)</b></summary>

### Gophish: Open-Source Phishing Toolkit

[Gophish](https://getgophish.com) is an open-source phishing toolkit designed for businesses and penetration testers. It provides the ability to quickly and easily setup and execute phishing engagements and security awareness training.

#### Install
Installation of Gophish is dead-simple - just download and extract the zip containing the [release for your system](https://github.com/IKUN-PEPE/gophish/releases/), and run the binary.

#### Documentation
Documentation can be found on [getgophish.com/documentation](http://getgophish.com/documentation).

</details>

