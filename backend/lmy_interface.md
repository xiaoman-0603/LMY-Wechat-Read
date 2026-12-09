<!--
  姓名：刘美怡 | 学号：24002120211 |
  时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
-->

# 接口文档（追加写入，禁止覆盖）

## GET /api/health

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "service": "lmy_wechat_reading_backend",
    "serverTime": "2026-12-04T05:35:00.000Z"
  }
}
```

- 修改时间：2026-12-04 13:35

---

## POST /api/auth/login

- 接口路径：`/api/auth/login`
- HTTP 方法：`POST`
- 请求参数（`application/json`）：

```json
{
  "lmy_phone": "13800000001",
  "lmy_password": "123456"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "lmy_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "lmy_user": {
      "lmy_id": 1,
      "lmy_phone": "13800000001",
      "lmy_nickname": "书虫阿美",
      "lmy_avatar": "头像.jpg",
      "lmy_level": 1
    }
  }
}
```

- 响应格式（失败）：

```json
{ "code": 1, "msg": "手机号或密码错误", "data": null }
```

- 修改时间：2026-12-04 14:55

---

## GET /api/auth/me

- 接口路径：`/api/auth/me`
- HTTP 方法：`GET`
- 请求参数：请求头 `Authorization: Bearer <lmy_token>`
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_id": 1,
    "lmy_phone": "13800000001",
    "lmy_nickname": "书虫阿美",
    "lmy_avatar": "头像.jpg",
    "lmy_level": 1
  }
}
```

- 响应格式（未登录 / token 失效，HTTP 401）：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- 修改时间：2026-12-04 14:55

---

## GET /api/books

- 接口路径：`/api/books`
- HTTP 方法：`GET`
- 请求参数（URL Query，均可选）：

```text
lmy_keyword=夏天      // 按书名或作者模糊搜索
lmy_category=文学     // 按分类筛选
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_total": 9,
    "lmy_list": [
      {
        "lmy_id": 1,
        "lmy_title": "献给阿尔吉侬的花束",
        "lmy_author": "丹尼尔·凯斯",
        "lmy_cover": "book1.jpg",
        "lmy_category": "科幻",
        "lmy_rating": "9.2",
        "lmy_word_count": "21.5",
        "lmy_intro": "一次改变命运的实验，一场温柔而残酷的成长。"
      }
    ]
  }
}
```

- 修改时间：2026-12-05 18:20

---

## GET /api/books/:lmy_id

- 接口路径：`/api/books/:lmy_id`
- HTTP 方法：`GET`
- 请求参数（路径参数）：`lmy_id=1`
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_id": 1,
    "lmy_title": "献给阿尔吉侬的花束",
    "lmy_author": "丹尼尔·凯斯",
    "lmy_cover": "book1.jpg",
    "lmy_category": "科幻",
    "lmy_rating": "9.2",
    "lmy_word_count": "21.5",
    "lmy_intro": "一次改变命运的实验，一场温柔而残酷的成长。"
  }
}
```

- 修改时间：2026-12-05 18:20

---

## GET /api/shelf

- 接口路径：`/api/shelf`
- HTTP 方法：`GET`
- 请求参数：请求头 `Authorization: Bearer <lmy_token>`
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_total": 5,
    "lmy_list": [
      {
        "lmy_id": 5,
        "lmy_book_id": 6,
        "lmy_progress": "88.0",
        "lmy_finished": 0,
        "lmy_last_read_at": "2026-12-04T23:15:00.000Z",
        "lmy_title": "克林索尔的最后夏天",
        "lmy_author": "赫尔曼·黑塞",
        "lmy_cover": "book6.jpg",
        "lmy_category": "文学",
        "lmy_rating": "8.8"
      }
    ]
  }
}
```

- 未登录（HTTP 401）：`{ "code": 401, "msg": "未登录或登录已过期", "data": null }`
- 修改时间：2026-12-05 18:20

---

## GET /api/profile

- 接口路径：`/api/profile`
- HTTP 方法：`GET`
- 请求参数：请求头 `Authorization: Bearer <lmy_token>`
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_user": {
      "lmy_id": 1,
      "lmy_phone": "13800000001",
      "lmy_nickname": "书虫阿美",
      "lmy_avatar": "头像.jpg"
    },
    "lmy_stats": {
      "lmy_reading": 4,
      "lmy_finished": 1,
      "lmy_notes": 102,
      "lmy_subscribe": 0,
      "lmy_read_minutes": 956,
      "lmy_week_minutes": 0,
      "lmy_booklist": 0,
      "lmy_follow": 0,
      "lmy_friends": 0
    }
  }
}
```

- 修改时间：2026-12-05 18:20

---

## GET /api/posts

- 接口路径：`/api/posts`
- HTTP 方法：`GET`
- 请求参数：无（公开接口）
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_total": 5,
    "lmy_list": [
      {
        "lmy_id": 1,
        "lmy_content": "微信读书评论区让我祛魅……",
        "lmy_topic": "书友",
        "lmy_like_count": 569,
        "lmy_comment_count": 88,
        "lmy_created_at": "2026-12-04T10:25:00.000Z",
        "lmy_nickname": "书虫阿美",
        "lmy_avatar": "头像.jpg"
      }
    ]
  }
}
```

- 修改时间：2026-12-05 18:20

---

## GET /api/profile（2026-12-05 更新：会员状态与资产数据）

- 接口路径：`/api/profile`
- HTTP 方法：`GET`
- 请求参数：请求头 `Authorization: Bearer <lmy_token>`
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_user": {
      "lmy_id": 1,
      "lmy_phone": "13800000001",
      "lmy_nickname": "你說淚水是連接我們的河",
      "lmy_avatar": "头像.jpg"
    },
    "lmy_vip": {
      "lmy_active": 1,
      "lmy_type": "month",
      "lmy_start_at": "2026-11-05",
      "lmy_expire_at": "2026-12-05",
      "lmy_days_left": 0
    },
    "lmy_stats": {
      "lmy_reading": 4,
      "lmy_finished": 1,
      "lmy_notes": 102,
      "lmy_subscribe": 0,
      "lmy_read_minutes": 956,
      "lmy_week_minutes": 0,
      "lmy_booklist": 3,
      "lmy_follow": 12,
      "lmy_friends": 5,
      "lmy_coin": "12.50",
      "lmy_welfare_days": 3,
      "lmy_gift_coin": "5.00"
    }
  }
}
```

- 会员规则：`lmy_vip_type` 为 `month` 时到期日 = 开通日期 + 30 天，为 `year` 时 = 开通日期 + 365 天；`lmy_days_left <= 0` 时前端显示「今日到期」，未开通返回 `lmy_active: 0`，前端保持「首月特惠」。
- 修改时间：2026-12-05 21:10

---

## GET /api/posts（2026-12-05 更新：返回点赞状态）

- 接口路径：`/api/posts`
- HTTP 方法：`GET`
- 请求参数：可选请求头 `Authorization: Bearer <lmy_token>`；携带时按当前用户返回点赞状态
- 响应格式（节选）：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_total": 5,
    "lmy_list": [
      {
        "lmy_id": 1,
        "lmy_content": "微信读书评论区让我祛魅……",
        "lmy_topic": "书友",
        "lmy_like_count": 569,
        "lmy_comment_count": 88,
        "lmy_created_at": "2026-12-04T10:25:00.000Z",
        "lmy_nickname": "你說淚水是連接我們的河",
        "lmy_avatar": "头像.jpg",
        "lmy_liked": 1
      }
    ]
  }
}
```

- 修改时间：2026-12-05 22:00

---

## POST /api/posts/:lmy_id/like

- 接口路径：`/api/posts/:lmy_id/like`
- HTTP 方法：`POST`
- 请求参数：路径参数 `lmy_id`；请求头 `Authorization: Bearer <lmy_token>`
- 响应格式（点赞）：

```json
{
  "code": 0,
  "msg": "点赞成功",
  "data": { "lmy_liked": 1, "lmy_like_count": 570 }
}
```

- 响应格式（再次调用取消点赞）：

```json
{
  "code": 0,
  "msg": "已取消点赞",
  "data": { "lmy_liked": 0, "lmy_like_count": 569 }
}
```

- 未登录（HTTP 401）：`{ "code": 401, "msg": "未登录或登录已过期", "data": null }`
- 修改时间：2026-12-05 22:00

---

## POST /api/auth/login（2026-12-05 更新：返回角色字段）

- 接口路径：`/api/auth/login`
- HTTP 方法：`POST`
- 请求参数（`application/json`）：

```json
{ "lmy_phone": "13800000001", "lmy_password": "123456" }
```

- 响应格式（节选）：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "lmy_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "lmy_user": {
      "lmy_id": 1,
      "lmy_phone": "13800000001",
      "lmy_nickname": "你說淚水是連接我們的河",
      "lmy_avatar": "头像.jpg",
      "lmy_role": "admin",
      "lmy_level": 1
    }
  }
}
```

- 修改时间：2026-12-05 22:21

---

## GET /api/auth/me（2026-12-05 更新：返回角色字段）

- 接口路径：`/api/auth/me`
- HTTP 方法：`GET`
- 请求参数：请求头 `Authorization: Bearer <lmy_token>`
- 响应格式：`data` 中新增 `lmy_role`（`admin` / `user`），其余字段不变
- 修改时间：2026-12-05 22:21

---

## GET /api/admin/stats

- 接口路径：`/api/admin/stats`
- HTTP 方法：`GET`
- 请求参数：请求头 `Authorization: Bearer <管理员 token>`
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_cards": {
      "lmy_book_total": 9,
      "lmy_user_total": 8,
      "lmy_post_total": 5,
      "lmy_like_total": 1745
    },
    "lmy_categories": [
      { "lmy_name": "文学", "lmy_value": 5 },
      { "lmy_name": "散文", "lmy_value": 2 }
    ],
    "lmy_read_ranking": [
      { "lmy_name": "山海读书人", "lmy_value": 1200 }
    ]
  }
}
```

- 未登录（HTTP 401）：`{ "code": 401, "msg": "未登录或登录已过期", "data": null }`
- 非管理员（HTTP 403）：`{ "code": 403, "msg": "无管理员权限", "data": null }`
- 修改时间：2026-12-05 22:21

---

## GET /api/admin/books

- 接口路径：`/api/admin/books`
- HTTP 方法：`GET`
- 请求参数：Query `lmy_page`（默认 1）、`lmy_page_size`（默认 8，最大 50）、`lmy_keyword`（可选，匹配书名 / 作者 / 分类）；请求头 `Authorization: Bearer <管理员 token>`
- 示例：`/api/admin/books?lmy_page=1&lmy_page_size=8&lmy_keyword=春雪`
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_total": 1,
    "lmy_page": 1,
    "lmy_page_size": 8,
    "lmy_list": [
      {
        "lmy_id": 5,
        "lmy_title": "春雪",
        "lmy_author": "三岛由纪夫",
        "lmy_cover": "book5.jpg",
        "lmy_category": "文学",
        "lmy_rating": "9.1",
        "lmy_word_count": "26.4",
        "lmy_intro": "丰饶之海的第一部，清冷而绚烂。",
        "lmy_created_at": "2026-12-05 18:20"
      }
    ]
  }
}
```

- 修改时间：2026-12-05 22:21

---

## POST /api/admin/books

- 接口路径：`/api/admin/books`
- HTTP 方法：`POST`
- 请求参数（`application/json`，`lmy_title`、`lmy_author` 必填）：

```json
{
  "lmy_title": "新书名称",
  "lmy_author": "作者",
  "lmy_cover": "book1.jpg",
  "lmy_category": "文学",
  "lmy_rating": 9.0,
  "lmy_word_count": 12.5,
  "lmy_intro": "书籍简介"
}
```

- 响应格式：`{ "code": 0, "msg": "新增成功", "data": { "lmy_id": 10 } }`
- 修改时间：2026-12-05 22:21

---

## PUT /api/admin/books/:lmy_id

- 接口路径：`/api/admin/books/:lmy_id`
- HTTP 方法：`PUT`
- 请求参数：路径参数 `lmy_id`；Body 为可选的书籍字段（未传字段保持原值），示例 `{ "lmy_title": "修改后的书名" }`
- 响应格式：`{ "code": 0, "msg": "修改成功", "data": null }`
- 修改时间：2026-12-05 22:21

---

## DELETE /api/admin/books/:lmy_id

- 接口路径：`/api/admin/books/:lmy_id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `lmy_id`
- 响应格式：`{ "code": 0, "msg": "删除成功", "data": null }`（同时清理书架中该书的记录）
- 修改时间：2026-12-05 22:21

---

## GET /api/admin/users

- 接口路径：`/api/admin/users`
- HTTP 方法：`GET`
- 请求参数：Query `lmy_page`、`lmy_page_size`、`lmy_keyword`（可选，匹配手机号 / 昵称 / 用户名）
- 响应格式（节选）：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_total": 8,
    "lmy_page": 1,
    "lmy_page_size": 8,
    "lmy_list": [
      {
        "lmy_id": 1,
        "lmy_phone": "13800000001",
        "lmy_username": "lmy_reader01",
        "lmy_nickname": "你說淚水是連接我們的河",
        "lmy_avatar": "头像.jpg",
        "lmy_role": "admin",
        "lmy_status": 1,
        "lmy_read_minutes": 956,
        "lmy_week_minutes": 0,
        "lmy_note_count": 102,
        "lmy_created_at": "2026-12-04 14:45"
      }
    ]
  }
}
```

- 修改时间：2026-12-05 22:21

---

## POST /api/admin/users

- 接口路径：`/api/admin/users`
- HTTP 方法：`POST`
- 请求参数（`application/json`）：

```json
{
  "lmy_phone": "13900000099",
  "lmy_nickname": "新用户",
  "lmy_avatar": "头像.jpg",
  "lmy_role": "user",
  "lmy_status": 1,
  "lmy_password": "123456"
}
```

- 说明：`lmy_phone` 必填且不可重复；密码留空默认 `123456`，使用 bcrypt 加密存储；用户名自动生成
- 响应格式：`{ "code": 0, "msg": "新增成功", "data": { "lmy_id": 10 } }`
- 修改时间：2026-12-05 22:21

---

## PUT /api/admin/users/:lmy_id

- 接口路径：`/api/admin/users/:lmy_id`
- HTTP 方法：`PUT`
- 请求参数：路径参数 `lmy_id`；Body 支持 `lmy_phone`、`lmy_nickname`、`lmy_avatar`、`lmy_role`、`lmy_status`、`lmy_password`（留空不修改）
- 保护规则：不允许取消或禁用 1 号唯一管理员
- 响应格式：`{ "code": 0, "msg": "修改成功", "data": null }`
- 修改时间：2026-12-05 22:21

---

## DELETE /api/admin/users/:lmy_id

- 接口路径：`/api/admin/users/:lmy_id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `lmy_id`
- 响应格式：`{ "code": 0, "msg": "删除成功", "data": null }`（同时清理该用户的书架、动态与点赞记录）
- 保护规则：不能删除当前登录管理员账号
- 修改时间：2026-12-05 22:21

---

## GET /api/admin/posts

- 接口路径：`/api/admin/posts`
- HTTP 方法：`GET`
- 请求参数：Query `lmy_page`、`lmy_page_size`、`lmy_keyword`（可选，匹配内容 / 话题 / 作者昵称）
- 响应格式（节选）：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_total": 5,
    "lmy_page": 1,
    "lmy_page_size": 8,
    "lmy_list": [
      {
        "lmy_id": 1,
        "lmy_user_id": 1,
        "lmy_content": "微信读书评论区让我祛魅……",
        "lmy_topic": "书友",
        "lmy_like_count": 569,
        "lmy_comment_count": 88,
        "lmy_created_at": "2026-12-04 10:25",
        "lmy_nickname": "你說淚水是連接我們的河",
        "lmy_avatar": "头像.jpg"
      }
    ]
  }
}
```

- 修改时间：2026-12-05 22:21

---

## POST /api/admin/posts

- 接口路径：`/api/admin/posts`
- HTTP 方法：`POST`
- 请求参数（`application/json`，`lmy_user_id`、`lmy_content` 必填）：

```json
{
  "lmy_user_id": 1,
  "lmy_content": "动态内容",
  "lmy_topic": "书友",
  "lmy_like_count": 0,
  "lmy_comment_count": 0
}
```

- 响应格式：`{ "code": 0, "msg": "新增成功", "data": { "lmy_id": 6 } }`
- 修改时间：2026-12-05 22:21

---

## PUT /api/admin/posts/:lmy_id

- 接口路径：`/api/admin/posts/:lmy_id`
- HTTP 方法：`PUT`
- 请求参数：路径参数 `lmy_id`；Body 支持 `lmy_user_id`、`lmy_content`、`lmy_topic`、`lmy_like_count`、`lmy_comment_count`
- 响应格式：`{ "code": 0, "msg": "修改成功", "data": null }`
- 修改时间：2026-12-05 22:21

---

## DELETE /api/admin/posts/:lmy_id

- 接口路径：`/api/admin/posts/:lmy_id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `lmy_id`
- 响应格式：`{ "code": 0, "msg": "删除成功", "data": null }`（同时清理该动态的点赞记录）
- 修改时间：2026-12-05 22:21

---

## GET /api/books/:lmy_id（2026-12-05 页面使用：图书详情页）

- 接口路径：`/api/books/:lmy_id`
- HTTP 方法：`GET`
- 请求参数：路径参数 `lmy_id`
- 响应格式：`{ "code": 0, "msg": "获取成功", "data": { "lmy_id": 5, "lmy_title": "春雪", "lmy_author": "三岛由纪夫", "lmy_cover": "book5.jpg", "lmy_category": "文学", "lmy_rating": "9.1", "lmy_word_count": "26.4", "lmy_intro": "丰饶之海的第一部，清冷而绚烂。" } }`
- 前端页面：`frontend/book_detail.html?lmy_id=5`，页面额外调用 `/api/shelf` 展示已登录用户的阅读进度
- 修改时间：2026-12-05 22:21

---

## GET /api/admin/shelves

- 接口路径：`/api/admin/shelves`
- HTTP 方法：`GET`
- 请求参数：查询参数 `lmy_page`（页码，默认 1）、`lmy_page_size`（每页条数，默认 8）、`lmy_keyword`（匹配用户昵称 / 手机号 / 书名 / 作者）、`lmy_user_id`（可选，仅看某用户的书架）
- 鉴权：`Authorization: Bearer <token>`，未登录 401，非管理员 403
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_total": 9,
    "lmy_page": 1,
    "lmy_page_size": 8,
    "lmy_list": [
      {
        "lmy_id": 8,
        "lmy_user_id": 4,
        "lmy_book_id": 5,
        "lmy_progress": "67.0",
        "lmy_finished": 0,
        "lmy_last_read_at": "2026-12-05 21:00",
        "lmy_created_at": "2026-12-05 20:40",
        "lmy_nickname": "天使剑",
        "lmy_phone": "13800000004",
        "lmy_title": "春雪",
        "lmy_author": "三岛由纪夫",
        "lmy_cover": "book5.jpg"
      }
    ]
  }
}
```

- 修改时间：2026-12-06 20:16

---

## POST /api/admin/shelves

- 接口路径：`/api/admin/shelves`
- HTTP 方法：`POST`
- 请求参数（`application/json`，`lmy_user_id`、`lmy_book_id` 必填）：

```json
{
  "lmy_user_id": 8,
  "lmy_book_id": 13,
  "lmy_progress": 12.5
}
```

- 响应格式：`{ "code": 0, "msg": "添加成功", "data": { "lmy_id": 10 } }`
- 失败示例：`{ "code": 1, "msg": "该用户书架中已添加这本书", "data": null }`（用户或书籍不存在时返回对应提示）
- 修改时间：2026-12-06 20:16

---

## DELETE /api/admin/shelves/:lmy_id

- 接口路径：`/api/admin/shelves/:lmy_id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `lmy_id`（书架记录 ID）
- 响应格式：`{ "code": 0, "msg": "已从书架移除", "data": null }`
- 修改时间：2026-12-06 20:16

---

## GET /api/admin/users（2026-12-06 变更：返回书架藏书数）

- 接口路径：`/api/admin/users`
- HTTP 方法：`GET`
- 请求参数：不变（`lmy_page`、`lmy_page_size`、`lmy_keyword`）
- 响应格式：`lmy_list` 每项新增 `lmy_shelf_count` 字段，表示该用户书架中的藏书数量，供后台「书架管理」用户列表展示
- 示例字段：`"lmy_shelf_count": 2`
- 修改时间：2026-12-06 20:21

---

## GET /api/quotes/:lmy_key/comments

- 接口路径：`/api/quotes/:lmy_key/comments`
- HTTP 方法：`GET`
- 请求参数（路径参数）：`lmy_key` 为划线句标识，可选值 `basin`（水盆）、`butterfly`（蝴蝶）
- 示例：`/api/quotes/butterfly/comments`
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_total": 5,
    "lmy_list": [
      {
        "lmy_id": 1,
        "lmy_quote_key": "butterfly",
        "lmy_content": "在接近幸福的时候最幸福，从得到幸福的那一刻起就开始患得患失",
        "lmy_like_count": 8,
        "lmy_created_at": "2026-12-06T14:05:30.000Z",
        "lmy_user_id": 1,
        "lmy_nickname": "你說淚水是連接我們的河",
        "lmy_avatar": "头像.jpg"
      }
    ]
  }
}
```

- 响应格式（参数非法）：

```json
{ "code": 1, "msg": "划线句标识不正确", "data": null }
```

- 说明：评论用户通过 `JOIN lmy_user` 取得真实昵称与头像，按发表时间倒序返回
- 修改时间：2026-12-06 22:00

---

## GET /api/books/:lmy_id/reviews

- 接口路径：`/api/books/:lmy_id/reviews`
- HTTP 方法：`GET`
- 请求参数（路径参数）：`lmy_id` 书籍 ID，示例 `/api/books/5/reviews`
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_total": 5,
    "lmy_list": [
      {
        "lmy_id": 3,
        "lmy_content": "人在青年之际，由于不够成熟理智……",
        "lmy_like_count": 31,
        "lmy_comment_count": 0,
        "lmy_recommend": 1,
        "lmy_created_at": "2026-12-02T14:41:00.000Z",
        "lmy_user_id": 5,
        "lmy_nickname": "小满",
        "lmy_avatar": "4.jpg"
      }
    ]
  }
}
```

- 说明：按点赞数倒序返回，关联 `lmy_user` 输出真实昵称与头像
- 修改时间：2026-12-07 19:45

---

## GET /api/books/:lmy_id/quotes

- 接口路径：`/api/books/:lmy_id/quotes`
- HTTP 方法：`GET`
- 请求参数（路径参数）：`lmy_id` 书籍 ID，示例 `/api/books/5/quotes`
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_total": 6,
    "lmy_list": [
      {
        "lmy_id": 1,
        "lmy_key": "quiet",
        "lmy_text": "没有人出声，满院子的虫鸣显得格外聒耳。",
        "lmy_people": 420,
        "lmy_created_at": "2026-12-06T14:00:00.000Z"
      }
    ]
  }
}
```

- 说明：按划线人数倒序返回；阅读页也通过该接口加载划线句并生成灰色虚线
- 修改时间：2026-12-07 19:45

---

## GET /api/books/:lmy_id（2026-12-09 更新：返回国籍与译者）

- 接口路径：`/api/books/:lmy_id`
- HTTP 方法：`GET`
- 请求参数（路径参数）：`lmy_id=5`
- 响应格式（节选）：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_id": 5,
    "lmy_title": "春雪",
    "lmy_author": "三岛由纪夫",
    "lmy_country": "日",
    "lmy_translator": "陈德文",
    "lmy_cover": "book5.jpg",
    "lmy_category": "文学",
    "lmy_rating": "9.1",
    "lmy_word_count": "26.4",
    "lmy_intro": "丰饶之海的第一部，清冷而绚烂。"
  }
}
```

- 说明：`lmy_country` 为单字国籍；国籍为「中」或 `lmy_translator` 为空时，详情页只显示作者
- 修改时间：2026-12-09 13:30

---

## GET /api/books/:lmy_id（2026-12-09 更新：返回阅读人数）

- 接口路径：`/api/books/:lmy_id`
- HTTP 方法：`GET`
- 请求参数（路径参数）：`lmy_id=5`
- 响应格式（节选）：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "lmy_id": 5,
    "lmy_title": "春雪",
    "lmy_author": "三岛由纪夫",
    "lmy_country": "日",
    "lmy_translator": "陈德文",
    "lmy_rating": "9.1",
    "lmy_word_count": "26.4",
    "lmy_read_count": 12300,
    "lmy_intro": "丰饶之海的第一部，清冷而绚烂。"
  }
}
```

- 说明：详情页「阅读」人数来自 `lmy_read_count`，大于等于一万时显示为 `1.2万人`
- 修改时间：2026-12-09 14:20

---

## POST /api/shelf

- 接口路径：`/api/shelf`
- HTTP 方法：`POST`
- 请求参数（`application/json`，需登录）：

```json
{ "lmy_book_id": 5 }
```

- 响应格式：

```json
{ "code": 0, "msg": "已加入书架", "data": { "lmy_in_shelf": 1 } }
```

- 说明：已存在时不重复插入；书籍不存在返回 `{ "code": 1, "msg": "书籍不存在" }`
- 修改时间：2026-12-09 14:33

---

## DELETE /api/shelf/:lmy_book_id

- 接口路径：`/api/shelf/:lmy_book_id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `lmy_book_id`，需登录
- 响应格式：

```json
{ "code": 0, "msg": "已移出书架", "data": { "lmy_in_shelf": 0 } }
```

- 修改时间：2026-12-09 14:33

---

## POST /api/reading/record

- 接口路径：`/api/reading/record`
- HTTP 方法：`POST`
- 请求参数：请求头 `Authorization: Bearer <lmy_token>`；Body（`application/json`）：

```json
{ "lmy_minutes": 1 }
```

- 说明：阅读页进入后开始计时，按整分钟累计上报；每次同时累加到用户累计阅读时长与本周阅读时长，单次最多 600 分钟。
- 响应格式：

```json
{
  "code": 0,
  "msg": "阅读时长已记录",
  "data": {
    "lmy_added": 1,
    "lmy_read_minutes": 957,
    "lmy_week_minutes": 1
  }
}
```

- 未登录（HTTP 401）：`{ "code": 401, "msg": "未登录或登录已过期", "data": null }`
- 修改时间：2026-12-09 14:53

---

## POST /api/ai/chat

- 接口路径：`/api/ai/chat`
- HTTP 方法：`POST`
- 请求参数：Body（`application/json`）：

```json
{
  "lmy_messages": [
    { "role": "system", "content": "你是微信读书的 AI 问书助手……" },
    { "role": "user", "content": "月修寺为何成为清显人生转折点?" }
  ]
}
```

- 说明：由后端读取 `backend/.env` 中的 `SILICONFLOW_API_KEY`，调用硅基流动 `Qwen/Qwen2.5-7B-Instruct`，并以 SSE（`text/event-stream`）流式返回。前端不接触 API Key；最多透传 10 条消息，每条内容最长 2000 字。客户端提前断开时同步中止上游请求。
- 响应格式：`text/event-stream`，每行为 `data: {...}`，与 OpenAI 兼容，最后以 `data: [DONE]` 结束：

```text
data: {"choices":[{"delta":{"content":"月修寺"}}]}
data: {"choices":[{"delta":{"content":"是清显人生"}}]}
data: [DONE]
```

- 失败响应（HTTP 400 / 500 / 502，`application/json`）：

```json
{ "code": 1, "msg": "请求参数 lmy_messages 不合法", "data": null }
```

- 修改时间：2026-12-09 17:02

