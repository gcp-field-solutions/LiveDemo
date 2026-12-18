# 模型生命周期更新验证（2026-12-18）

本轮范围：模型入口与官方生命周期更新；保留原有语种、鉴权方式与核心工作流。

- 官方状态和日期的数据源：`static/model-lifecycle.json`；日期语义由 `docs/model-lifecycle.schema.json` 限定。
- 离线回归命令：`python -m pytest -q`。
- 实际通过：22 项；无付费生成测试。
- 本轮新增检查包括模型入口覆盖、平台隔离、日期语义、静态页与资源路由。
- Live 另验证新版模型的区域路由、转写事件元数据及 SDK 配置；浏览器完成听写请求预览，确认 `gemini-transcribe-live-1` / `us` / `TEXT`。

Cloud Run revision、线上验收与真实 API 调用结果在部署完成后另行记录。离线通过不能证明账号配额、区域权限或云端生成成功。
