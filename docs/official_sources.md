# Gemini Live API 官方参考资料索引

核查日期：2026-12-18。检索范围：Google Cloud Documentation · Gemini Enterprise Agent Platform · Gemini Transcribe 1。

本项目不是 Google 官方产品。“全部”指覆盖本 Demo 用到的主干文档，不宣称穷尽历史版本、论坛帖或未来页面。

官方把 Live API 定位成 **1 对 1 低延迟双向会话**（原生音频助手，或 Transcribe Live 字幕），不是 Chirp、不是 TTS、不是会议系统。顶栏三页对应三种入口，不要指望一个按钮万能。

## 先读这几个

| 官方链接 | 能解决的问题 | 对应项目位置 |
| --- | --- | --- |
| [Gemini Live API 概览](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/live-api) | 原生音频会话、和普通 generateContent 的差别 | 对话页；catalog.py |
| [开始并管理会话](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/live-api/start-manage-session) | 换线约 10 分钟（心跳无效 → 会话恢复）；无压缩纯语音约 15 分钟 / 开画面约 2 分钟（128k → 压缩）；打字页换线仍是 10 分钟、没有单独分钟数；goAway、16/24 kHz | 入门页「能撑多久」总表；各功能页只写本页影响；live.py |
| [语言与声音](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/live-api/configure-language-voice) | 30 个 `voice_name`；SpeechConfig 语言表（无普通话）；VAD | 对话 / 打字页 |
| [Live API 参考（打断 / 视频帧率）](https://docs.cloud.google.com/gemini-enterprise-agent-platform/reference/models/multimodal-live) | barge-in 默认 `START_OF_ACTIVITY_INTERRUPTS`；视频按 1 FPS 处理 | 对话页打断与摄像头 |
| [Gemini Transcribe 1](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/gemini/transcribe-1) | `gemini-transcribe-live-1`、us / eu、最多约 10 分钟、language_codes、自定义词表；Live 无 diarization | 听写页 |
| [ADC 配置](https://docs.cloud.google.com/docs/authentication/provide-credentials-adc) | 本地登录 | README 第 1 节 |

## 能力与边界

| 官方链接 | 用途 |
| --- | --- |
| [配置 Gemini 能力](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/live-api/configure-gemini-capabilities) | 工具、Affective Dialog、Proactive Audio 已在对话页。RAG Engine 要 corpus，见入门页「网页故意没接」 |
| [Python Gen AI SDK](https://googleapis.github.io/python-genai/) | `client.aio.live.connect` |
| [启用 Vertex AI API](https://console.cloud.google.com/flows/enableapi?apiid=aiplatform.googleapis.com) | 403 / API 未启用 |

## 相关但不是本 Demo 的路径

这些页面容易和 Live 搜到一起。

| 官方链接 | 用途 |
| --- | --- |
| [Gemini API Live（AI Studio / API Key）](https://ai.google.dev/gemini-api/docs/live-api) | 不是 Vertex 这条；本 Demo 不接 API Key |
| [Chirp 3 Transcription](https://docs.cloud.google.com/speech-to-text/docs/models/chirp-3) | GA 听写、StreamingRecognize。字幕场景有重叠，协议和合同都不同 |
| [流式识别](https://cloud.google.com/speech-to-text/docs/streaming-recognize) | Speech-to-Text 的实时听写 |
| [Gemini-TTS](https://docs.cloud.google.com/text-to-speech/docs/gemini-tts) | 把稿子念出来，不是 Live 会话 |
| [Speech-to-Text 定价](https://cloud.google.com/speech-to-text/pricing) | Chirp 价目，不是 Live 价目 |

本轮默认模型改为 3.8 Live（GA）与 Transcribe Live 1（GA）；生命周期表见 [model-lifecycle.md](model-lifecycle.md)。模型列表、预览与 SDK 构建已离线验证；账号、配额与真实音频仍需独立联调。

## Live Avatar 人像对话（2026-12-18 新增）

顶栏 **Live Avatar**（`/avatar`）新增官方预置形象 **Ben**，与 30 个预置声音搭配。先预览配置，再开始会话，发送默认介绍语；同一连接可连续多轮。开启麦克风可说话并利用服务端 VAD 打断。收到 interrupted 时清除待播视频与语音；停止会话关闭 WebSocket、MediaSource、麦克风与 AudioContext，页面离开时同样释放资源。

实际接口仍是区域 Gemini Live API + 服务端 ADC。模型 `gemini-3.8-live`、区域 `us-central1`，`response_modalities=["VIDEO"]`，`avatar_config={"avatar_name":"Ben"}`；不把 AUDIO 和 VIDEO 写在一起。返回的视频是含 AAC 语音的 H.264 分片 MP4，浏览器 MediaSource 依序播放，不能按原生音频工作台的 24 kHz PCM 解码。麦克风输入为 16 kHz 单声道 PCM，文本走 send_client_content；本页不录制持久音视频。

基础模型为 GA，官方模型生命周期为 **不早于 2027-09-25** 退役（不是确定停服日）。自定义照片 Avatar 目前仅向部分客户开放，本次提供已验证的预置形象，不提供没有访问权限的上传按钮。浏览器需支持 H.264/AAC 的 MediaSource（页面启动时检测）；自动播放被拦时可点击播放。开麦被拒可停止后改用文字。用耳机避免回声。

| 主要能力 | 操作 | 可观察结果 |
| --- | --- | --- |
| 预置形象与声音 | 选 Ben / Puck → 预览 | VIDEO / AvatarConfig 与声音参数 |
| 文字人像对话 | 开始 → 发送介绍语 → 再发一句 | 口型同步的真实人像视频、声音和字幕，多轮复用连接 |
| 语音与打断 | 开麦 → 讲话 → 回答时再次讲话 | 音频上行，interrupted 后清除待播内容 |
| 停止与恢复 | 停止 → 更换声音 → 开始 | 旧连接和媒体资源释放，新会话重新开始 |


官方依据：在 `/avatar#guide`：[Avatar 配置](https://docs.cloud.google.com/gemini/platform/models/live-api/configure-live-avatars)、[实时输入](https://docs.cloud.google.com/gemini/platform/models/live-api/send-audio-video-streams)、[模型卡](https://docs.cloud.google.com/gemini/platform/models/gemini/3-8-live)。原对话/听写/打字页仍各自使用 AUDIO/TEXT 工作流。