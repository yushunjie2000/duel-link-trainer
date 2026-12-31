# Duel Link Trainer

[打开网页版训练场](https://yushunjie2000.github.io/duel-link-trainer/)

当前练习为《游戏王 决斗链接》国服的机关傀儡训练场。左侧显示展开步骤，右侧的可操作决斗盘通过 EDOPro WebAssembly 规则核心结算。网页版和 Android 共用同一个页面。

练习包括三种单卡启动、双升阶、锁鸟和骷髅大王残局，以及 PK、时空龙、烙印、后手小兵队单卡烧血和跳过 CNo.40 的双狮收尾。练习路线下方的「操作设置」可以选择每次询问攻守表示，或使用默认表示。

## 网页

使用 Python 3.10 或更新版本。在仓库根目录运行以下命令。

```powershell
python -m pip install -r requirements.txt
python .\build_web.py
```

直接打开 *web/index.html*，或用本地服务访问。部署时解压 *out/机关傀儡训练场-Web.zip*，将其中的文件放在同一目录。HTTPS 和 localhost 支持 Service Worker 离线缓存。

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory web
```

## Android

在 Windows 安装 Android SDK 的 Build Tools、Platform Tools 和平台包，以及 JDK 11 或更新版本。使用环境变量 *ANDROID_SDK_ROOT* 和 *JAVA_HOME*，或显式传入工具路径。

```powershell
python .\build_android.py
# 或显式指定 SDK 和 JDK
python .\build_android.py --sdk "D:\Android\sdk" --jdk "D:\Java\jdk"
```

安装包输出为 *out/PuppetPractice.apk*，最低支持 Android 10。构建脚本会校验 APK 签名，并核对 APK 内的网页资源与网页构建一致。本机签名密钥保存在 *.build/practice-local.jks*，覆盖安装已有版本时需沿用这一签名密钥。

## 项目结构

| 文件或目录 | 用途 |
| --- | --- |
| *duel-routes.js* | 起手、卡组、对手响应和练习步骤 |
| *duel-ui.js*、*index.template.html*、*mobile.css* | 决斗盘、交互和响应式布局 |
| *runtime/* | EDOPro WASM 运行时和卡片脚本 |
| *cards/* | 决斗盘使用的卡图 |
| *web/*、*android/* | Web 离线文件和 Android WebView 容器 |

游戏卡图与截图保留原权利归属。引擎、卡片脚本和其他第三方资源的来源见 [第三方说明](THIRD_PARTY_NOTICES.md)。
