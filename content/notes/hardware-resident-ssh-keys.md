---
title: 硬件级 SSH 密钥实战指南：告别磁盘私钥，全面转向安全飞地
date: 2026-11-26
tags:
  - network
  - security
  - macos
  - linux
description: 系统梳理完全脱离磁盘私钥的三类硬件级 SSH 密钥方案：YubiKey (FIDO2 ed25519-sk)、Linux TPM 2.0 (ssh-tpm-agent) 与 macOS 原生 Apple Secure Enclave (sc_auth)，涵盖无人值守配置、合盖模式陷阱与多密钥冗余防锁死原则。
source: https://blog.infected.systems/posts/2026-11-03-i-deleted-all-my-ssh-keys/
---

在常规工程实践中，工程师习惯于利用 `ssh-keygen` 生成诸如 Ed25519 的私钥文件（详见 [[ssh]] 与 [[ssh-key-types-comparison]]）并辅以口令（Passphrase）保护存放在 `~/.ssh/` 目录下。然而，即使经过 bcrypt 与 AES 加密，私钥一旦通过 `ssh-agent` 解密便会常驻主机内存（RAM），且磁盘密钥文件本身始终存在物理拷贝和泄露风险。

基于安全工程师 Alex Haydock 的一线实践经验，本文系统梳理了如何借助物理安全飞地（Secure Enclaves）彻底消除本地磁盘上暴露的任何私钥材质——在不引入臃肿第三方工具的前提下，实现 **YubiKey**、**TPM 2.0** 与 **Apple Secure Enclave** 三大硬件平台的原生级 SSH 认证体系。

> [!note] 核心主旨
> 将 SSH 私钥材质永久封存于不可导出的专用硬件安全芯片（Hardware-backed Enclaves）中：本地磁盘仅保留公钥与「密钥句柄（Key Handle）」或经硬件密封的密文；即便磁盘或 Root 权限遭到物理镜像窃取，缺少对应物理硬件设备，私钥依然绝对不可用、不可盗取。

---

## 全景图：三大硬件级 SSH 密钥对比与工作流

```mermaid
flowchart TD
    Root["SSH 密钥硬件化托管目标：告别磁盘明文私钥"]

    Root --> M1["方案一：YubiKey (FIDO2)<br/>跨平台物理便携密钥"]
    Root --> M2["方案二：TPM 2.0 (ssh-tpm-agent)<br/>Linux 主板自带可信模块"]
    Root --> M3["方案三：Apple Secure Enclave<br/>macOS Sequoia+ 原生内置"]

    subgraph M1_D["YubiKey 机制"]
        M1_K["密钥真正驻留硬件芯片<br/>(Device-resident)"]
        M1_F["磁盘仅存 Handle 句柄<br/>(ed25519-sk)"]
        M1_T["验证：物理轻触电容触摸区<br/>(支持 no-touch-required)"]
    end

    subgraph M2_D["TPM 2.0 机制"]
        M2_K["硬件绑定密钥密文<br/>(Device-bound)"]
        M2_F["磁盘存加密态 .tpm 文件<br/>由主板 TPM 解密封"]
        M2_T["代理：ssh-tpm-agent 接管<br/>SSH_AUTH_SOCK"]
    end

    subgraph M3_D["Secure Enclave 机制"]
        M3_K["密钥永不离开苹果芯片飞地<br/>(p-256-ne 不可导出)"]
        M3_F["原生命令 sc_auth 创建<br/>无需第三方 GUI 工具"]
        M3_T["验证：Touch ID 指纹触发<br/>环境变量 SSH_SK_PROVIDER"]
    end

    M1 --> M1_D
    M2 --> M2_D
    M3 --> M3_D
```

### 全方案多维度横向对比表

| 评估维度              | YubiKey（FIDO2 `-sk`）                        | TPM 2.0（`ssh-tpm-agent`）                           | Apple Secure Enclave                                 |
| :-------------------- | :-------------------------------------------- | :--------------------------------------------------- | :--------------------------------------------------- |
| **底层属性分类**      | 硬件常驻凭证（Device-resident）               | 硬件绑定凭证（Device-bound）                         | 硬件常驻凭证（Device-resident）                      |
| **加密算法**          | `ed25519-sk`                                  | `ecdsa`（经 TPM 密封封装）                           | `ecdsa-sk`（P-256 不可导出曲线 `p-256-ne`）          |
| **磁盘落盘文件**      | 仅索引句柄（无密钥材质）                      | 加密状态的 `.tpm` 私钥文件（由 TPM 芯片解密）        | 仅索引句柄（无密钥材质）                             |
| **额外依赖软件**      | **无**（OpenSSH 8.2+ 原生支持，可选 `ykman`） | **需要**（极简 Go 程序 `ssh-tpm-agent`）             | **无**（macOS Sequoia+ 原生 `sc_auth` 与内置驱动库） |
| **物理在场确认**      | 需轻触 YubiKey（支持配置免触）                | 支持 PIN 码或无 PIN 免密自动化                       | 强制 Touch ID 生物识别（或配置 `-t none`）           |
| **无人值守/脚本场景** | 需签发 `-O no-touch-required` 且目标端配合    | 原生兼容，无 PIN 密钥绑定固定 `IdentityAgent` Socket | 支持但默认受限于合盖模式无 Touch ID                  |
| **硬件成本**          | 高（需额外购置多把备用 YubiKey）              | **零额外成本**（现代主板普遍自带 TPM 2.0）           | **零额外成本**（Apple Silicon Mac 原生内置）         |

---

## 核心机制与三大方案实战拆解

### 1. 威胁模型与设计概念：硬件常驻 vs. 硬件绑定

1. **为什么传统口令加密还不够彻底**：
   - 传统 `~/.ssh/id_ed25519` 文件虽可用口令加密保护磁盘静态存储，但在输入一次口令交由 `ssh-agent` 托管后，解密后的明文私钥会滞留在系统内存（RAM）中，存在被特权进程提取的风险；
   - 硬件级密钥将私钥签名计算完全限制在独立协处理器内部执行，操作系统内核甚至 Root 用户永远无法从外部读取私钥原始字节（Non-exportable）。
2. **「硬件常驻（Device-resident）」与「硬件绑定（Device-bound）」的区别**：
   - **Device-resident**（YubiKey、Apple Secure Enclave）：真正的私钥比特只生成并保存于硬件安全芯片内部，落盘的所谓“私钥文件”仅是一个寻址句柄（Handle）。
   - **Device-bound**（Linux TPM 2.0）：由于通用 TPM 芯片存储槽位极小，密钥实质是以密文形式保存在硬盘的 `.tpm` 文件中，由 TPM 主板芯片负责解密封解密；虽然脱离当前主板依然不可用，但概念上区别于前两者。

---

### 2. 方案一：YubiKey（跨平台最成熟、原生 OpenSSH 支持）

YubiKey 5 系列及更新硬件通过 FIDO2 协议原生对接 OpenSSH，彻底消除对任何代理桥接工具的依赖，适合同时持有个人工作站与多台跳板机的便携场景。

- **双密钥文件形态认知**：执行生成后，磁盘上会出现 `~/.ssh/id_ed25519-sk`（无后缀）与 `.pub` 两个文件。切勿将无后缀文件误解为泄露的私钥，它仅记录了用于指示 YubiKey 定位对应槽位的公钥句柄。
- **无人值守（Unattended）自动化权衡**：
  - 默认生成时每次 SSH 操作都会要求手指轻触物理密钥以确认人类在场（User Presence）；
  - 若用于 LXC 容器、定时备份脚本或开机自动挂载 SSHFS，可添加 `-O no-touch-required` 选项生成免触密钥；
  - **关键安全约束**：免触密钥虽然依然无法被黑客盗取私钥本身，但攻破主机 Root 权限的恶意程序可在后台静默发起 SSH 认证而不触发物理感知告警。同时，远端服务器的 `authorized_keys` 对应公钥行首必须显式附加 `no-touch-required` 选项，否则 OpenSSH 服务端默认策略将予以拒绝。

---

### 3. 方案二：TPM 2.0（Linux 服务器与桌面机的零成本方案）

针对手头没有多余 YubiKey、但主机主板自带 TPM 2.0 模块的 Linux 设备（桌面工作站、NAS 或自建主机），利用轻量级 Go 工具 [`ssh-tpm-agent`](https://github.com/Foxboron/ssh-tpm-agent) 即可低成本实现硬件隔离。

- **Systemd Socket 托管**：通过安装用户级 Systemd 单元启动守护进程，并在 Shell 配置中导出 `SSH_AUTH_SOCK` 环境变量接管认证请求。
- **无人值守绑定技巧**：针对无法读取交互式 Shell 环境变量的系统级服务（如 Systemd 自动挂载盘单元），需签发无 PIN 码的密钥（`-N ""`），并在 `~/.ssh/config` 中硬编码指定 `IdentityAgent` 绝对 Socket 路径（例如 `/run/user/1000/ssh-tpm-agent.sock`）。
- **PCR（平台配置寄存器）盲区警示**：`ssh-tpm-agent` 在解密 `.tpm` 密钥时，**默认不校验系统的 TPM PCR 启动状态度量值**。这意味着即使更新主板 BIOS、更换内核或调整引导参数也不会意外导致无法开机解封密钥；但从安全防御面来看，若无 PIN 码保护，它不具备类似 BitLocker 的防固件篡改拦截能力。

---

### 4. 方案三：Apple Secure Enclave（macOS Sequoia+ 原生零依赖方案）

自 **macOS Sequoia** 起，苹果原生的智能卡认证框架（CryptoTokenKit / Smart Card Auth）已能够直接将内置的 Apple Silicon 安全飞地作为 OpenSSH 的 FIDO 安全密钥提供商（`ssh-keychain.dylib`），无需安装第三方软件（如早期的 Secretive）即可原生跑通。

- **关键标识与导出机制**：
  - 通过系统内置工具 `sc_auth create-ctk-identity` 创建 `p-256-ne`（NIST P-256 Non-exportable 不可导出）的加密身份，并绑定 `-t bio` 强制要求 Touch ID；
  - 使用 OpenSSH 的 `-w /usr/lib/ssh-keychain.dylib -K` 参数将飞地中的密钥句柄导出为磁盘文件（命名为 `~/.ssh/id_ecdsa_sk_rk_<label>`）；
  - **导出缺陷提醒**：尽管苹果文档提及 `KEYCHAIN_CERTIFICATES` 过滤方式，但在实测中 `ssh-keygen -K` 会一次性导出飞地中全部已注册身份的句柄；因此在创建时务必用 `-l` 设置语义清晰的标签以便辨识。
- **Mac 合盖模式（Clamshell Mode）的致命兼容性坑点**：
  - 长期将 MacBook 合盖外接显示器使用时，执行 `sc_auth` 创建 `-t bio` 密钥或通过指纹鉴权会直接报错退出：`"Touch ID is not available in closed clamshell mode."`；
  - 与 Safari 钥匙串或 Apple Pay 不同，此处 Touch ID **不会自动回退降级到系统登录密码输入**；
  - **工程变通方案**：
    1. 若风险可接受，改用 `-t none` 创建免在场校验的飞地密钥（安全风险同无触 YubiKey）；
    2. 外接苹果自带 Touch ID 传感器的妙控键盘；
    3. 为合盖的 MacBook 侧边插一枚体积近乎齐平接口的 **YubiKey 5C Nano**，走方案一物理轻触路线。

---

### 5. 硬件故障防锁死：多密钥冗余原则

硬件级密钥的极致安全性建立在「私钥绝对无法被备份或物理导出」的前提之上。一旦发生硬件彻底损坏、主板更换（TPM 失效）、或硬件钥匙遗失，依赖单一硬件钥匙的远程主机权限将永久锁死。

> [!warning] 冗余备份黄金法则
> 永远不要在远程主机的 `~/.ssh/authorized_keys` 中只留一把硬件密钥！最佳实践是在不同物理载体上生成并写入至少两把密钥（例如：「主工作 Mac 的 Apple Secure Enclave 密钥」+「存放在安全抽屉中的备用 YubiKey FIDO2 密钥」），确保单点物理故障不至于丢失服务器访问权。

---

## 原文核心命令与配置片段速查

### 1. YubiKey (`ed25519-sk`) 核心命令

```bash
# 生成需要物理轻触验证的硬件常驻密钥
ssh-keygen -t ed25519-sk -O resident -O application="ssh:yournamehere" -f ~/.ssh/id_ed25519-sk

# 查看设备中已注册的 FIDO 凭据（可选安装 ykman 工具）
ykman fido credentials list

# 如提示未初始化 FIDO PIN 码，执行设置
ykman fido access change-pin
```

```bash
# 生成免触控的无人值守版密钥（适用于自动化脚本与无交互挂载）
ssh-keygen -t ed25519-sk -O resident -O no-touch-required -O application="ssh:nameyourkey" -f ~/.ssh/id_ed25519-sk
```

```text
# 远端服务器 ~/.ssh/authorized_keys 必须显式添加 no-touch-required 前缀，否则服务端默认拒绝
no-touch-required sk-ssh-ed25519@openssh.com AAAAGnNrLXNzaC1lZDI1NTE5... alice@hostname
```

> [!tip] 解析要点
> `~/.ssh/config` 中只需按常规方式配置 `IdentityFile ~/.ssh/id_ed25519-sk` 即可自动引导 OpenSSH 定位物理 YubiKey。

---

### 2. Linux TPM 2.0 (`ssh-tpm-agent`) 核心命令

```bash
# 创建受 TPM 保护且带有 PIN 码的 SSH 密钥（不设 PIN 则传 -N ""）
ssh-tpm-keygen -N "your-pin"

# 安装并激活用户级 systemd Socket 服务
ssh-tpm-agent --install-user-units && systemctl --user enable --now ssh-tpm-agent.socket

# 在 .bashrc / .zshrc 中导出 Agent Socket 供终端会话发现
export SSH_AUTH_SOCK="$(ssh-tpm-agent --print-socket)"
```

```sshconfig
# 无交互场景（如 systemd 自动挂载服务）在 ~/.ssh/config 硬编码固定 Agent Socket
Host blog.infected.systems
    IdentityAgent /run/user/1000/ssh-tpm-agent.sock
    IdentityFile ~/.ssh/id_ecdsa
```

---

### 3. Apple Secure Enclave (macOS Sequoia+) 核心命令

```bash
# 1. 在安全飞地中创建 P-256 不可导出密钥，并要求 Touch ID 验证（注意合盖模式不可用）
sc_auth create-ctk-identity -l "ssh-labelyourkey" -k p-256-ne -t bio

# 2. 查看飞地中所有已生成的 CTK 身份列表及有效状态
sc_auth list-ctk-identities

# 3. 借助系统自带密钥链库将密钥句柄与公钥导出至 ~/.ssh 目录（PIN 提示直接回车留空）
(cd ~/.ssh && ssh-keygen -w /usr/lib/ssh-keychain.dylib -K -N "")
```

```bash
# 4. 在 ~/.zshrc 中声明苹果原生 Security Key 提供商动态库
export SSH_SK_PROVIDER=/usr/lib/ssh-keychain.dylib
```

```sshconfig
# 5. 在 ~/.ssh/config 中显式绑定导出后的 Handle 句柄文件（因 macOS 默认 agent 未必能自动发现）
Host blog.infected.systems
    IdentityFile ~/.ssh/id_ecdsa_sk_rk_ssh-labelyourkey
```

> [!tip] 译文与实战提醒
> 如果你的 Mac 长期使用合盖模式外接屏幕且无 Touch ID 外接键盘，上述第一条 `sc_auth` 命令将返回 `Code=-4` 错误。此时需评估改用 `-t none`（无生物验证）或者直接搭配插在机身接口的 YubiKey 5C Nano。
