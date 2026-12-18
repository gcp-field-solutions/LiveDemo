# Live Avatar 接入验收 · 2026-12-18

- 入口 `/avatar`；gemini-3.8-live / us-central1；VIDEO 输出与 AvatarConfig(Ben)，沿用服务端 ADC。
- 自动检查：26 项 Python 测试通过（含旧工作台），2 项 Node 播放器时序测试通过。覆盖 SDK/预览一致性、错误模型/形象、MP4 与 PCM 分流、WebSocket 视频转发、取消会话后的上游清理、队列顺序、打断重置、过期回调与停止释放。
- 真实服务：收到 video/mp4 初始化及 moof 分片，编码 avc1.42c01f / AAC。
- Chrome 真实浏览器：Ben/Puck 对普通话介绍语返回 704×1280 人像，currentTime=8.88 秒时 paused=false，字幕同步出现；同一连接接受下一轮文字，停止后 video src=null、paused=true，字幕可清空。
- 用仓库自带 16 kHz 单声道普通话 WAV 上行，不采集用户环境声音；第 76 个视频分片附近收到真实 interrupted 事件，验证麦克风协议与服务端 VAD 打断路径。
- 浏览器物理麦克风授权/真实环境声未采集；客户端采集转换、停止释放由实现与时序检查覆盖。自定义照片 Avatar 仅部分客户可用，本次未提供该入口。

官方依据：[Avatar 配置](https://docs.cloud.google.com/gemini/platform/models/live-api/configure-live-avatars)、[实时音视频输入](https://docs.cloud.google.com/gemini/platform/models/live-api/send-audio-video-streams)。基础模型 GA 及不早于下架日期见 [生命周期表](model-lifecycle.md)。
