# Model lifecycle / 模型生命周期 / モデルのライフサイクル

核查 / Checked: **2026-12-18**. [Demo 页面 / Open page](/models).

GA/Preview describes launch stage, independently of deprecation. “Not before” is a lower bound, not a promised shutdown date. “Unannounced” means no official date was found, never “will not retire”. Cloud and Developer API lifecycles differ. This is a dated documentation snapshot, not a live availability probe.

GA/Preview 与弃用状态分开记录；“不早于”并非确定关停日；“未公布”不等于永不下架。Cloud 与 Developer API 分开核对。此表是有日期的文档快照，不代表账号实测。

| Model | API | Stage | Status | Retirement | Replacement | Integrated | Notes / 官方依据 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `gemini-3.8-live` | Gemini platform · Live API · ADC | GA | active | ≥ 2027-09-25 | — | Yes | 对话与打字默认；/avatar 接入 Ben 预置人像、预置声音、文字/麦克风输入与同步 MP4 输出。自定义照片形象仍有客户访问限制。 [Source 1](https://docs.cloud.google.com/gemini/platform/models/gemini/3-8-live) [Source 2](https://docs.cloud.google.com/gemini/platform/models/model-versions) [Source 3](https://docs.cloud.google.com/gemini/platform/models/live-api/configure-live-avatars) |
| `gemini-transcribe-live-1` | Gemini platform · Live API · ADC | GA | active | Unannounced / 未公布 | — | Yes | 听写的新默认，区域 us / eu。自动语言检测、词汇提示、句级时间戳。Smart 模式/语音改稿尚未接入此 Demo。 [Source 1](https://docs.cloud.google.com/gemini/platform/models/gemini/transcribe-1) |
| `gemini-live-2.5-flash-native-audio` | Gemini platform · Live API · ADC | GA | deprecated | 2027-03-31 | gemini-3.8-live | Reference only | 旧默认已迁移；按当前 Cloud 生命周期表，不能套 Developer API 或旧 Firebase 快照。 [Source 1](https://docs.cloud.google.com/gemini/platform/models/model-versions) |
| `gemini-3.5-transcribe-live` | Gemini platform · Live API · ADC | GA | reference | Unannounced / 未公布 | — | Reference only | 官方当前 GA ID；旧 Demo 使用带 preview 的旧名。本 Demo 已升级至 Transcribe Live 1。 [Source 1](https://docs.cloud.google.com/gemini/platform/models/gemini/3-5-transcribe) |

## 本轮更新 / Updates

- 对话/打字升级为 3.8 GA；听写升级为 Transcribe Live 1 GA，并按模型切换正确区域。
- 保留音频、摄像头输入、打断、工具、会话恢复和压缩；新版转写语言码与句级时间范围透传到事件。
- 新增 /avatar 预置人像对话与同步视频播放；自定义形象受限。Smart 语音改稿与 4 Live Translate 未在本次接入。

数据真源 / Source of truth: `static/model-lifecycle.json`; schema: `docs/model-lifecycle.schema.json`. Update JSON, this document and affected model labels together after checking official sources.
