# 我的书库 (Book Library)

一个部署在 Cloudflare Pages 上的私有书库网站。**整站需要密码登录**才能查看书籍列表、上传和下载文件,文件私有存储在 Cloudflare R2,未登录无法访问。

## 功能

- 密码登录(全站受保护,登录态保存 30 天)
- 上传书籍文件 + 书名/作者信息
- 首页展示书籍列表,可下载、可删除
- 退出登录

## 技术架构

- 前端:纯静态 HTML/CSS/JS (`public/` 目录)
- 后端:Cloudflare Pages Functions (`functions/` 目录)
- 文件存储:Cloudflare R2
- 元数据 & 登录态:Cloudflare Workers KV

## 部署步骤

### 1. 注册 Cloudflare 账号

https://dash.cloudflare.com/sign-up (免费)

### 2. 创建 R2 桶

Dashboard → R2 → 创建桶,命名为 `book-library-files`(如果用别的名字,记得同步修改 `wrangler.toml` 里的 `bucket_name`)。

### 3. 创建 KV 命名空间

Dashboard → Workers & Pages → KV → 创建命名空间,例如命名为 `library-kv`。

### 4. 创建 Pages 项目并连接本仓库

1. Dashboard → Workers & Pages → 创建应用 → Pages → 连接到 Git,选择本仓库
2. 构建设置:
   - **根目录 (Root directory)**: `book-library`
   - **构建命令 (Build command)**: 留空
   - **构建输出目录 (Build output directory)**: `public`

   (Functions 会自动从 `book-library/functions` 识别)

### 5. 配置绑定与密码

Pages 项目 → Settings → Functions:

- **KV namespace bindings**: 变量名 `LIBRARY_KV` → 绑定第 3 步创建的 KV 命名空间
- **R2 bucket bindings**: 变量名 `LIBRARY_BUCKET` → 绑定第 2 步创建的 R2 桶

Pages 项目 → Settings → Environment variables:

- 新增变量 `SITE_PASSWORD`,值为你想要的登录密码,类型选择 **Secret/加密**

> 注意:绑定和环境变量需要分别给 **Production** 和 **Preview** 环境都配置一遍。

### 6. 触发部署

保存设置后,推送一次代码或在 Deployments 页面点击 "Retry deployment"。完成后访问分配的 `*.pages.dev` 域名即可看到登录页。

## 本地开发(可选)

先把 `wrangler.toml` 里的 `id = "REPLACE_WITH_YOUR_KV_NAMESPACE_ID"` 改成你自己的 KV 命名空间 ID,然后:

```bash
cd book-library
npx wrangler pages dev public --kv LIBRARY_KV --r2 LIBRARY_BUCKET --binding SITE_PASSWORD=your-password
```

> 本地用 `http://localhost` 访问时,因为不是 HTTPS,浏览器可能不会保存带 `Secure` 属性的登录 Cookie。如果本地测试登录态不生效,可以临时去掉 `functions/api/login.js` 和 `functions/api/logout.js` 里 `Set-Cookie` 中的 `Secure;`,部署到生产环境前记得改回来。

## 注意事项

- 单个文件大小建议不超过 100MB(Cloudflare Pages Functions 请求体大小限制)。
- `SITE_PASSWORD` 是全站共享的单一密码,适合个人/家庭使用场景,不是多用户账号系统。
- 删除操作不可恢复,请谨慎使用。
