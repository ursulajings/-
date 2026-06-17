# Mirror ME（人格镜像）

Mirror ME 是一个现代化人格探索网页应用。它通过 AI 自然聊天、用户主动导入的兴趣文本、自我认知填写，生成动态人格画像，并支持两个人之间的兴趣/人格匹配。

> Mirror ME 不是医学诊断工具，不提供心理疾病诊断或心理疾病评估。所有分析仅用于自我探索。

## 功能列表

- 首页：产品介绍、四步流程、免责声明
- Mirror Capture：
  - 小 Me AI 自然聊天
  - Web Speech API 语音输入转文字
  - 聊天记录 localStorage 持久化
  - 上传 `.csv` / `.json` / `.txt` 或粘贴兴趣文本
  - AI 兴趣分析 + 关键词规则 fallback
  - 兴趣饼图、关键词云、高频主题、兴趣稳定度、隐性兴趣
  - AI 人格观察生成
- Self Mirror：
  - MBTI 自填
  - 大五人格 slider
  - 性格关键词标签输入
  - 兴趣标签输入
  - 50 字以内自我介绍
  - 本地保存画像
- Mirror Card：
  - 3D 可翻转人格卡片
  - 行为画像 / 自我认知画像双面展示
  - MBTI 倾向条、大五雷达图、兴趣饼图
  - 下载 PNG 人格卡片
  - 复制人格 JSON 作为本地分享内容
  - AI 认知差距分析
- Mirror Match：
  - 读取当前用户画像
  - 粘贴/上传对方 Mirror Card JSON
  - 内置示例用户
  - 兴趣重合度、性格互补度、聊天风格匹配度
  - 共同兴趣、互补点、潜在摩擦、破冰话题
- Privacy：
  - 隐私说明
  - 一键清空本地数据

## 技术栈

- Next.js 14 App Router
- React + TypeScript
- Tailwind CSS
- Framer Motion
- Recharts
- html-to-image
- lucide-react
- Web Speech API
- Next.js API Routes
- OpenAI SDK（或兼容 OpenAI API 的大模型服务）
- Supabase（可选）+ localStorage fallback

## 本地安装

```bash
npm install
```

## 本地运行

```bash
npm run dev
```

打开：

```text
http://localhost:3000
```

## 环境变量

复制 `.env.example`：

```bash
cp .env.example .env.local
```

### OpenAI / 兼容大模型

```env
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=
```

- 使用 OpenAI 官方接口时只需要 `OPENAI_API_KEY` 和可选 `OPENAI_MODEL`。
- 使用兼容 OpenAI 的模型服务时，填写 `OPENAI_BASE_URL`。
- 如果没有配置 `OPENAI_API_KEY`：
  - 聊天接口会返回本地 fallback 回复并提示配置 Key
  - 兴趣分析会使用关键词规则 fallback
  - 人格分析、认知差距、匹配增强会使用本地算法 fallback
  - 页面不会崩溃

### Supabase（可选）

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

默认情况下，应用使用 localStorage 保存：

- 用户聊天记录
- AI 人格分析结果
- 兴趣数据解析结果
- 用户自我认知内容
- Mirror Card 人格画像
- Mirror Match 匹配结果

如果要接入 Supabase，请在 Supabase SQL Editor 中执行 `supabase.sql`。当前代码已提供 Supabase client 与通用 upsert helper，后续可接入登录态后将本地保存扩展为云端保存。

## Vercel 部署

1. 将代码推送到 GitHub。
2. 在 Vercel 中导入仓库。
3. Framework Preset 选择 Next.js。
4. 添加环境变量：
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL`
   - 可选：`OPENAI_BASE_URL`
   - 可选：`NEXT_PUBLIC_SUPABASE_URL`
   - 可选：`NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. 部署后访问 Vercel 提供的域名。

## 数据隐私说明

- Mirror ME 不会未经授权读取任何第三方 App 数据。
- 用户上传的数据仅用于生成兴趣画像和人格探索分析。
- localStorage 模式下，数据保存在用户本地浏览器。
- Supabase 模式下，数据用途是保存用户授权提交的聊天、画像和匹配结果。
- 用户可以在 Privacy 页面一键清空本地数据。
- 不建议上传身份证、手机号、住址、真实姓名等敏感隐私。
- AI 分析不是医学诊断。
- 如果用户表达严重自伤、自杀或危机内容，AI 会建议寻求现实中的专业帮助或联系当地紧急支持。

## 可用脚本

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
```

## 未来可扩展功能

- Supabase Auth 登录和跨设备同步
- 可撤回/可导出的数据管理中心
- 多轮人格画像版本比较
- 更丰富的卡片模板和分享链接
- 对话危机内容更细粒度的安全分流
- 更强的导入解析器（浏览器导出的 CSV/JSON 模板）
- 多语言界面