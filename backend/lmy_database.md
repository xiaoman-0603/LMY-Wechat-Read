<!--
  姓名：刘美怡 | 学号：24002120211 |
  时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
-->

# 数据库结构记录（按执行顺序追加，禁止覆盖）

> 仅凭本文件即可在新机器上完整重建数据库。当前项目尚未创建数据表，建表与测试数据 SQL 将在后续开发中追加于此。

## 2026-12-04 14:45 用户表 lmy_user

### 1. 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS `lmy_wechat_reading`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
USE `lmy_wechat_reading`;
```

### 2. 基线建表语句（此前已存在的用户表结构）

```sql
CREATE TABLE IF NOT EXISTS `lmy_user` (
  `lmy_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `lmy_username` varchar(20) NOT NULL COMMENT '用户名',
  `lmy_nickname` varchar(30) NOT NULL COMMENT '用户昵称',
  `lmy_password` varchar(100) NOT NULL COMMENT 'bcrypt 加密后的密码',
  `lmy_avatar` varchar(255) DEFAULT NULL COMMENT '头像路径',
  `lmy_status` tinyint NOT NULL DEFAULT '1' COMMENT '状态：1 正常，0 禁用',
  `lmy_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `lmy_updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`lmy_id`),
  UNIQUE KEY `lmy_uk_username` (`lmy_username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';
```

### 3. 变更：新增手机号字段并改为手机号登录

```sql
ALTER TABLE `lmy_user`
  ADD COLUMN `lmy_phone` varchar(20) DEFAULT NULL COMMENT '手机号' AFTER `lmy_id`;

UPDATE `lmy_user`
SET `lmy_phone` = CONCAT('1380000000', `lmy_id`)
WHERE `lmy_phone` IS NULL OR `lmy_phone` = '';

ALTER TABLE `lmy_user`
  MODIFY COLUMN `lmy_phone` varchar(20) NOT NULL COMMENT '手机号';

ALTER TABLE `lmy_user`
  ADD UNIQUE KEY `lmy_uk_phone` (`lmy_phone`);
```

### 4. 测试账号密码统一重置为 123456（bcrypt 加密存储）

```sql
UPDATE `lmy_user`
SET `lmy_password` = '$2b$10$lbiDb/XBBshTqbbsFN3PtO/jxjro0VQqlRkgNIKo86lXBSAtFS4ye';
```

### 5. 测试数据（8 条真实业务含义数据）

```sql
INSERT INTO `lmy_user`
  (`lmy_phone`, `lmy_username`, `lmy_nickname`, `lmy_password`, `lmy_avatar`, `lmy_status`)
VALUES
  ('13800000001', 'lmy_reader01', '书虫阿美', '$2b$10$lbiDb/XBBshTqbbsFN3PtO/jxjro0VQqlRkgNIKo86lXBSAtFS4ye', '头像.jpg', 1),
  ('13800000002', 'lmy_reader02', '夜读人', '$2b$10$lbiDb/XBBshTqbbsFN3PtO/jxjro0VQqlRkgNIKo86lXBSAtFS4ye', '头像.jpg', 1),
  ('13800000003', 'lmy_reader03', '纸页微光', '$2b$10$lbiDb/XBBshTqbbsFN3PtO/jxjro0VQqlRkgNIKo86lXBSAtFS4ye', '头像.jpg', 1),
  ('13800000004', 'lmy_reader04', '山海读书人', '$2b$10$lbiDb/XBBshTqbbsFN3PtO/jxjro0VQqlRkgNIKo86lXBSAtFS4ye', '头像.jpg', 1),
  ('13800000005', 'lmy_reader05', '青柠薄荷', '$2b$10$lbiDb/XBBshTqbbsFN3PtO/jxjro0VQqlRkgNIKo86lXBSAtFS4ye', '头像.jpg', 1),
  ('13800000006', 'lmy_reader06', '半卷清欢', '$2b$10$lbiDb/XBBshTqbbsFN3PtO/jxjro0VQqlRkgNIKo86lXBSAtFS4ye', '头像.jpg', 1),
  ('13800000007', 'lmy_reader07', '云边书屋', '$2b$10$lbiDb/XBBshTqbbsFN3PtO/jxjro0VQqlRkgNIKo86lXBSAtFS4ye', '头像.jpg', 1),
  ('13800000008', 'lmy_reader08', '拾光阅读', '$2b$10$lbiDb/XBBshTqbbsFN3PtO/jxjro0VQqlRkgNIKo86lXBSAtFS4ye', '头像.jpg', 1);
```

## 2026-12-05 18:20 内容数据（书籍 / 书架 / 书友动态）

### 1. 用户表增加阅读统计字段

```sql
ALTER TABLE `lmy_user`
  ADD COLUMN `lmy_read_minutes` int unsigned NOT NULL DEFAULT '0' COMMENT '累计阅读分钟数',
  ADD COLUMN `lmy_week_minutes` int unsigned NOT NULL DEFAULT '0' COMMENT '本周阅读分钟数',
  ADD COLUMN `lmy_note_count` int unsigned NOT NULL DEFAULT '0' COMMENT '笔记数量';
```

### 2. 书籍表

```sql
CREATE TABLE IF NOT EXISTS `lmy_book` (
  `lmy_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '书籍ID',
  `lmy_title` varchar(100) NOT NULL COMMENT '书名',
  `lmy_author` varchar(50) NOT NULL COMMENT '作者',
  `lmy_cover` varchar(255) NOT NULL COMMENT '封面图片文件名',
  `lmy_category` varchar(30) NOT NULL COMMENT '分类',
  `lmy_rating` decimal(2,1) NOT NULL DEFAULT '0.0' COMMENT '推荐值',
  `lmy_word_count` decimal(5,1) NOT NULL DEFAULT '0.0' COMMENT '字数（万字）',
  `lmy_intro` varchar(255) DEFAULT NULL COMMENT '简介',
  `lmy_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lmy_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='书籍表';
```

### 3. 用户书架表

```sql
CREATE TABLE IF NOT EXISTS `lmy_shelf` (
  `lmy_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '书架记录ID',
  `lmy_user_id` int unsigned NOT NULL COMMENT '用户ID',
  `lmy_book_id` int unsigned NOT NULL COMMENT '书籍ID',
  `lmy_progress` decimal(5,1) NOT NULL DEFAULT '0.0' COMMENT '阅读进度（%）',
  `lmy_finished` tinyint NOT NULL DEFAULT '0' COMMENT '是否读完：1 是，0 否',
  `lmy_last_read_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '最近阅读时间',
  `lmy_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '加入时间',
  PRIMARY KEY (`lmy_id`),
  UNIQUE KEY `lmy_uk_user_book` (`lmy_user_id`, `lmy_book_id`),
  KEY `lmy_idx_user` (`lmy_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户书架表';
```

### 4. 书友动态表

```sql
CREATE TABLE IF NOT EXISTS `lmy_post` (
  `lmy_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '动态ID',
  `lmy_user_id` int unsigned NOT NULL COMMENT '作者用户ID',
  `lmy_content` text NOT NULL COMMENT '动态内容',
  `lmy_topic` varchar(50) DEFAULT NULL COMMENT '话题',
  `lmy_like_count` int unsigned NOT NULL DEFAULT '0' COMMENT '点赞数',
  `lmy_comment_count` int unsigned NOT NULL DEFAULT '0' COMMENT '评论数',
  `lmy_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  PRIMARY KEY (`lmy_id`),
  KEY `lmy_idx_user` (`lmy_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='书友动态表';
```

### 5. 书籍测试数据（9 条）

```sql
INSERT INTO `lmy_book` (`lmy_title`, `lmy_author`, `lmy_cover`, `lmy_category`, `lmy_rating`, `lmy_word_count`, `lmy_intro`) VALUES
('献给阿尔吉侬的花束', '丹尼尔·凯斯', 'book1.jpg', '科幻', 9.2, 21.5, '一次改变命运的实验，一场温柔而残酷的成长。'),
('蛇结', '弗朗索瓦·莫里亚克', 'book2.jpg', '文学', 8.9, 14.2, '一个被怨恨缠绕的家族故事。'),
('余光中散文', '余光中', 'book3.jpg', '散文', 9.0, 18.6, '在文字里听雨、望乡、思念。'),
('窄门', '安德烈·纪德', 'book4.jpg', '文学', 8.7, 9.8, '关于爱与克制的经典之作。'),
('春雪', '三岛由纪夫', 'book5.jpg', '文学', 9.1, 26.4, '丰饶之海的第一部，清冷而绚烂。'),
('克林索尔的最后夏天', '赫尔曼·黑塞', 'book6.jpg', '文学', 8.8, 8.6, '色彩与孤独交织的夏日手记。'),
('呼啸山庄', '艾米莉·勃朗特', 'book7.jpg', '文学', 9.0, 30.2, '荒原上的爱与复仇。'),
('你的夏天还好吗？', '金爱烂', 'book8.jpg', '小说', 8.9, 12.4, '写给在夏天里努力生活的人。'),
('我身上有个不可战胜的夏天', '阿尔贝·加缪', 'book9.jpg', '散文', 8.6, 15.8, '在阳光与苦难之间寻找平衡。');
```

### 6. 书架测试数据（不同账号内容不同：1 号 5 本、2 号 2 本、4 号 2 本、3 号空书架）

```sql
INSERT INTO `lmy_shelf` (`lmy_user_id`, `lmy_book_id`, `lmy_progress`, `lmy_finished`, `lmy_last_read_at`) VALUES
(1, 1, 100.0, 1, '2026-11-28 21:10:00'),
(1, 2, 32.0, 0, '2026-12-03 22:30:00'),
(1, 3, 12.0, 0, '2026-12-01 20:05:00'),
(1, 4, 0.0, 0, '2026-11-20 19:40:00'),
(1, 6, 88.0, 0, '2026-12-04 23:15:00'),
(2, 7, 45.0, 0, '2026-12-02 21:00:00'),
(2, 8, 10.0, 0, '2026-11-30 08:20:00'),
(4, 5, 67.0, 0, '2026-12-04 07:45:00'),
(4, 9, 3.0, 0, '2026-12-03 23:50:00');
```

### 7. 书友动态测试数据（5 条）

```sql
INSERT INTO `lmy_post` (`lmy_user_id`, `lmy_content`, `lmy_topic`, `lmy_like_count`, `lmy_comment_count`, `lmy_created_at`) VALUES
(1, '微信读书评论区让我祛魅，经常看到有人发表匪夷所思的观点，但点主页进去一看阅读时长还挺长。阅读时长越少神人越多，阅读时长越长神人越神。', '书友', 569, 88, '2026-12-04 10:25:00'),
(2, '最近发现到处都有关于经典的营销号，读完就怎么样就怎么样，写的可神气了。可经典之所以是经典，恰恰因为它不容易被一句话概括。', '今日份自我觉察', 70, 15, '2026-12-03 09:21:00'),
(4, '最近戒短视频，书荒的我搜出鲁迅全集，以为可以看懂。看了才发现，原来我能看懂的只有老师讲解过的那几篇。', '书友', 769, 120, '2026-12-01 21:03:00'),
(5, '冬天最适合读散文。窗外风很大，书页翻动的时候，好像有人陪我一起沉默。', '阅读学习交流互助', 132, 24, '2026-11-29 20:14:00'),
(7, '把《春雪》读完的那天，正好下了今年的第一场雪。有些书就是要在对的季节遇见。', '书友', 208, 31, '2026-11-27 18:42:00');
```

### 8. 各账号阅读统计（用于个人中心差异化展示）

```sql
UPDATE `lmy_user` SET `lmy_read_minutes` = 956, `lmy_week_minutes` = 0, `lmy_note_count` = 102 WHERE `lmy_id` = 1;
UPDATE `lmy_user` SET `lmy_read_minutes` = 320, `lmy_week_minutes` = 45, `lmy_note_count` = 12 WHERE `lmy_id` = 2;
UPDATE `lmy_user` SET `lmy_read_minutes` = 0, `lmy_week_minutes` = 0, `lmy_note_count` = 0 WHERE `lmy_id` = 3;
UPDATE `lmy_user` SET `lmy_read_minutes` = 1200, `lmy_week_minutes` = 30, `lmy_note_count` = 58 WHERE `lmy_id` = 4;
UPDATE `lmy_user` SET `lmy_read_minutes` = 186, `lmy_week_minutes` = 12, `lmy_note_count` = 26 WHERE `lmy_id` = 5;
UPDATE `lmy_user` SET `lmy_read_minutes` = 75, `lmy_week_minutes` = 8, `lmy_note_count` = 5 WHERE `lmy_id` = 6;
UPDATE `lmy_user` SET `lmy_read_minutes` = 480, `lmy_week_minutes` = 20, `lmy_note_count` = 41 WHERE `lmy_id` = 7;
UPDATE `lmy_user` SET `lmy_read_minutes` = 30, `lmy_week_minutes` = 0, `lmy_note_count` = 2 WHERE `lmy_id` = 8;
```

## 2026-12-05 20:33 修改测试账号昵称

```sql
UPDATE `lmy_user` SET `lmy_nickname` = '你說淚水是連接我們的河' WHERE `lmy_phone` = '13800000001';
```

## 2026-12-05 21:10 个人中心会员与资产数据

```sql
ALTER TABLE `lmy_user`
  ADD COLUMN `lmy_vip_type` varchar(10) DEFAULT NULL COMMENT '会员类型：month月卡，year年卡',
  ADD COLUMN `lmy_vip_start_at` date DEFAULT NULL COMMENT '会员开通日期',
  ADD COLUMN `lmy_coin_balance` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT '充值币余额',
  ADD COLUMN `lmy_welfare_days` int unsigned NOT NULL DEFAULT 0 COMMENT '福利天数',
  ADD COLUMN `lmy_gift_coin` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT '赠币金额',
  ADD COLUMN `lmy_booklist_count` int unsigned NOT NULL DEFAULT 0 COMMENT '书单数量',
  ADD COLUMN `lmy_follow_count` int unsigned NOT NULL DEFAULT 0 COMMENT '关注人数',
  ADD COLUMN `lmy_friend_count` int unsigned NOT NULL DEFAULT 0 COMMENT '微信朋友阅读数';

UPDATE `lmy_user` SET `lmy_vip_type` = 'month', `lmy_vip_start_at` = '2026-11-05', `lmy_coin_balance` = 12.50, `lmy_welfare_days` = 3, `lmy_gift_coin` = 5.00, `lmy_booklist_count` = 3, `lmy_follow_count` = 12, `lmy_friend_count` = 5 WHERE `lmy_id` = 1;
UPDATE `lmy_user` SET `lmy_vip_type` = 'year', `lmy_vip_start_at` = '2026-11-20', `lmy_coin_balance` = 0.00, `lmy_welfare_days` = 0, `lmy_gift_coin` = 0.00, `lmy_booklist_count` = 1, `lmy_follow_count` = 6, `lmy_friend_count` = 3 WHERE `lmy_id` = 2;
UPDATE `lmy_user` SET `lmy_booklist_count` = 0, `lmy_follow_count` = 0, `lmy_friend_count` = 1 WHERE `lmy_id` = 3;
UPDATE `lmy_user` SET `lmy_coin_balance` = 8.80, `lmy_welfare_days` = 1, `lmy_gift_coin` = 2.00, `lmy_booklist_count` = 2, `lmy_follow_count` = 9, `lmy_friend_count` = 4 WHERE `lmy_id` = 4;
UPDATE `lmy_user` SET `lmy_booklist_count` = 0, `lmy_follow_count` = 2, `lmy_friend_count` = 2 WHERE `lmy_id` = 5;
UPDATE `lmy_user` SET `lmy_coin_balance` = 2.00, `lmy_booklist_count` = 1, `lmy_follow_count` = 0, `lmy_friend_count` = 0 WHERE `lmy_id` = 6;
UPDATE `lmy_user` SET `lmy_welfare_days` = 2, `lmy_gift_coin` = 1.00, `lmy_booklist_count` = 0, `lmy_follow_count` = 4, `lmy_friend_count` = 1 WHERE `lmy_id` = 7;
UPDATE `lmy_user` SET `lmy_booklist_count` = 0, `lmy_follow_count` = 0, `lmy_friend_count` = 0 WHERE `lmy_id` = 8;
```

> 会员到期规则：月卡 30 天、年卡 365 天，由 `lmy_vip_start_at` + 卡类型计算；1 号账号 2026-11-05 开通月卡，到期日为 2026-12-05（今日到期）。

## 2026-12-05 22:00 书友动态点赞

```sql
CREATE TABLE IF NOT EXISTS `lmy_post_like` (
  `lmy_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '点赞ID',
  `lmy_post_id` int unsigned NOT NULL COMMENT '动态ID',
  `lmy_user_id` int unsigned NOT NULL COMMENT '点赞用户ID',
  `lmy_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '点赞时间',
  PRIMARY KEY (`lmy_id`),
  UNIQUE KEY `lmy_uk_post_user` (`lmy_post_id`, `lmy_user_id`),
  KEY `lmy_idx_post` (`lmy_post_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='动态点赞表';

INSERT IGNORE INTO `lmy_post_like` (`lmy_post_id`, `lmy_user_id`) VALUES
(1, 1),
(1, 2),
(2, 1),
(2, 3),
(3, 2),
(3, 4),
(4, 5),
(5, 1);
```

## 2026-12-05 22:21 后台管理：用户角色字段

```sql
ALTER TABLE `lmy_user`
  ADD COLUMN `lmy_role` varchar(10) NOT NULL DEFAULT 'user' COMMENT '角色：admin 管理员，user 普通用户';

-- 1 号账号设为管理员（其余账号保持普通用户）
UPDATE `lmy_user` SET `lmy_role` = 'admin' WHERE `lmy_id` = 1;
```

> 管理员账号：手机号 `13800000001`，密码 `123456`。后台所有 `/api/admin/*` 接口都会校验该字段，非管理员返回 403。

## 2026-12-06 20:10 新增三本书籍

```sql
INSERT INTO `lmy_book` (`lmy_title`, `lmy_author`, `lmy_cover`, `lmy_category`, `lmy_rating`, `lmy_word_count`, `lmy_intro`) VALUES
('倾城之恋', '张爱玲', 'book0.jpg', '文学', 9.1, 15.3, '战火中的香港，成全了一对精明男女的婚姻。'),
('假面的告白', '三岛由纪夫', 'book10.jpg', '文学', 8.8, 13.6, '以自白剖析伪装，凝视美与死亡的阴影。'),
('树犹如此', '白先勇', 'book11.jpg', '散文', 9.2, 10.2, '在回忆与告别中，写下至深的人间情义。');
```

## 2026-12-06 22:00 段评评论表 lmy_quote_comment

### 1. 建表语句

```sql
CREATE TABLE IF NOT EXISTS `lmy_quote_comment` (
  `lmy_id` int NOT NULL AUTO_INCREMENT COMMENT '段评ID',
  `lmy_quote_key` varchar(32) NOT NULL COMMENT '划线句标识（对应阅读页划线句）',
  `lmy_user_id` int NOT NULL COMMENT '评论用户ID（关联 lmy_user）',
  `lmy_content` varchar(500) NOT NULL COMMENT '段评内容',
  `lmy_like_count` int NOT NULL DEFAULT '0' COMMENT '点赞数',
  `lmy_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发表时间',
  PRIMARY KEY (`lmy_id`),
  KEY `lmy_idx_quote_key` (`lmy_quote_key`),
  KEY `lmy_idx_user_id` (`lmy_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='段评评论表';
```

### 2. 测试数据（8 条，评论用户均来自 lmy_user）

```sql
INSERT INTO `lmy_quote_comment` (`lmy_quote_key`, `lmy_user_id`, `lmy_content`, `lmy_like_count`, `lmy_created_at`) VALUES
('butterfly', 1, '在接近幸福的时候最幸福，从得到幸福的那一刻起就开始患得患失', 8, '2026-12-06 22:05:30'),
('butterfly', 2, '若能避开猛烈的狂喜 自然也不会有悲痛的来袭', 0, '2026-12-06 22:05:30'),
('butterfly', 3, '十五岁就懂得害怕失去，清显的敏感写得太准了', 3, '2026-12-06 22:05:30'),
('butterfly', 4, '得到月亮以后，反而更怕没有月亮的夜晚。', 1, '2026-12-06 22:05:30'),
('butterfly', 5, '这一页把少年的心事写透了。', 2, '2026-12-06 22:05:30'),
('basin', 1, '水盆像一枚小小的宇宙，内外缘就是两个世界的边界。', 5, '2026-12-06 22:05:30'),
('basin', 6, '边界感写得真好，读到这里停了好久。', 2, '2026-12-06 22:05:30'),
('basin', 7, '每次读到这里都会放慢速度。', 1, '2026-12-06 22:05:30');
```

## 2026-12-07 19:45 图书详情：书评表与热门划线表

### 1. 书评表

```sql
CREATE TABLE IF NOT EXISTS `lmy_book_review` (
  `lmy_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '书评ID',
  `lmy_book_id` int unsigned NOT NULL COMMENT '书籍ID',
  `lmy_user_id` int unsigned NOT NULL COMMENT '用户ID',
  `lmy_content` varchar(500) NOT NULL COMMENT '书评内容',
  `lmy_like_count` int unsigned NOT NULL DEFAULT '0' COMMENT '点赞数',
  `lmy_comment_count` int unsigned NOT NULL DEFAULT '0' COMMENT '评论数',
  `lmy_recommend` tinyint NOT NULL DEFAULT '1' COMMENT '是否推荐：1 推荐，0 不推荐',
  `lmy_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发表时间',
  PRIMARY KEY (`lmy_id`),
  KEY `lmy_idx_book` (`lmy_book_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='书籍书评表';
```

### 2. 热门划线表

```sql
CREATE TABLE IF NOT EXISTS `lmy_quote` (
  `lmy_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '热门划线ID',
  `lmy_book_id` int unsigned NOT NULL COMMENT '书籍ID',
  `lmy_key` varchar(32) NOT NULL COMMENT '划线句标识',
  `lmy_text` varchar(500) NOT NULL COMMENT '划线句内容',
  `lmy_people` int unsigned NOT NULL DEFAULT '0' COMMENT '划线人数',
  `lmy_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lmy_id`),
  UNIQUE KEY `lmy_uk_book_key` (`lmy_book_id`, `lmy_key`),
  KEY `lmy_idx_book` (`lmy_book_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='书籍热门划线表';
```

### 3. 书评测试数据（《春雪》5 条，评论人均来自 lmy_user）

```sql
INSERT INTO `lmy_book_review` (`lmy_book_id`, `lmy_user_id`, `lmy_content`, `lmy_like_count`, `lmy_comment_count`, `lmy_recommend`, `lmy_created_at`) VALUES
(5, 4, '读的时候本人无疑是痛苦的，充满了华族礼节、日本宫廷婚姻、寺院和佛教轮回、哲学思辨…甚至一度怀疑我对三岛的迷恋是不是一种盲目和片面，读完了却只想再读一遍。', 9, 2, 1, '2026-12-05 21:10:00'),
(5, 2, '三岛开始构思一部以梦和轮回转世为基调的四卷本超长篇小说。为了取材，他多次遍踏古刹林立的古都——京都和奈良，历访寺庙和尼庵。有一回，他甚至在冬日里静坐于寺院的檐下。', 14, 1, 1, '2026-12-04 20:35:00'),
(5, 5, '人在青年之际，由于不够成熟理智，会用轻率的态度对待很重要的事情，至此酿成的苦果，要用一生去承担了。若聪子愿意给清显留一句话，我想它是「如果那天你没有来」。', 31, 0, 1, '2026-12-02 22:41:00'),
(5, 7, '清显的敏感与骄傲像一层薄冰，松枝家的规矩压在上面，轻轻一碰就碎了。读到这里，忽然理解了他所有的迟疑。', 6, 0, 1, '2026-11-30 19:22:00'),
(5, 3, '把《春雪》读完的那天，正好下了今年的第一场雪。有些书就是要在对的季节遇见，合上书时窗外的雪也停了。', 21, 3, 1, '2026-11-28 22:05:00');
```

### 4. 热门划线测试数据（《春雪》6 条，与阅读页划线句一致）

```sql
INSERT INTO `lmy_quote` (`lmy_book_id`, `lmy_key`, `lmy_text`, `lmy_people`, `lmy_created_at`) VALUES
(5, 'quiet', '没有人出声，满院子的虫鸣显得格外聒耳。', 420, '2026-12-06 22:00:00'),
(5, 'autumn', '长久的等待，不一会儿，凝结在水里的模糊的黑暗破裂了，小巧而明丽的满月出现于水盆的正中。', 156, '2026-12-06 22:00:00'),
(5, 'robe', '他身穿印着家徽的礼服，站在父母之间。', 98, '2026-12-06 22:00:00'),
(5, 'butterfly', '但是，这面灵魂的捕网网眼粗大，一度捕到的蝴蝶，会不会又立即飞走呢？十五岁的他，却及早地害怕丧失。一旦得到又害怕丧失，这种心情成为这位少年性格的特征。', 80, '2026-12-06 22:00:00'),
(5, 'world', '既然获得月亮，今后如果住在没有月亮的世界，那是多么令人恐怖的事情。', 63, '2026-12-06 22:00:00'),
(5, 'basin', '这只明净的桧木板箍成的水盆边缘，既是这个世界的终结，又是另一世界入口的起点。', 32, '2026-12-06 22:00:00');
```

## 2026-12-09 13:30 书籍表增加作者国籍与译者

```sql
ALTER TABLE `lmy_book`
  ADD COLUMN `lmy_country` varchar(10) DEFAULT NULL COMMENT '作者国籍：中/日/美/法/英/德/韩等' AFTER `lmy_author`,
  ADD COLUMN `lmy_translator` varchar(50) DEFAULT NULL COMMENT '译者，无译者留空' AFTER `lmy_country`;

UPDATE `lmy_book` SET `lmy_country` = '美', `lmy_translator` = '陈澄和' WHERE `lmy_title` = '献给阿尔吉侬的花束';
UPDATE `lmy_book` SET `lmy_country` = '法', `lmy_translator` = '李玉民' WHERE `lmy_title` = '蛇结';
UPDATE `lmy_book` SET `lmy_country` = '中', `lmy_translator` = NULL WHERE `lmy_title` = '余光中散文';
UPDATE `lmy_book` SET `lmy_country` = '法', `lmy_translator` = '桂裕芳' WHERE `lmy_title` = '窄门';
UPDATE `lmy_book` SET `lmy_country` = '日', `lmy_translator` = '陈德文' WHERE `lmy_title` = '春雪';
UPDATE `lmy_book` SET `lmy_country` = '德', `lmy_translator` = '易海舟' WHERE `lmy_title` = '克林索尔的最后夏天';
UPDATE `lmy_book` SET `lmy_country` = '英', `lmy_translator` = '杨苡' WHERE `lmy_title` = '呼啸山庄';
UPDATE `lmy_book` SET `lmy_country` = '韩', `lmy_translator` = '薛舟' WHERE `lmy_title` = '你的夏天还好吗？';
UPDATE `lmy_book` SET `lmy_country` = '法', `lmy_translator` = '郭宏安' WHERE `lmy_title` = '我身上有个不可战胜的夏天';
UPDATE `lmy_book` SET `lmy_country` = '中', `lmy_translator` = NULL WHERE `lmy_title` = '倾城之恋';
UPDATE `lmy_book` SET `lmy_country` = '日', `lmy_translator` = '陈德文' WHERE `lmy_title` = '假面的告白';
UPDATE `lmy_book` SET `lmy_country` = '中', `lmy_translator` = NULL WHERE `lmy_title` = '树犹如此';
```

## 2026-12-09 14:20 书籍表增加阅读人数

```sql
ALTER TABLE `lmy_book`
  ADD COLUMN `lmy_read_count` int unsigned NOT NULL DEFAULT '0' COMMENT '阅读人数' AFTER `lmy_word_count`;

UPDATE `lmy_book` SET `lmy_read_count` = 12000 WHERE `lmy_id` = 1;
UPDATE `lmy_book` SET `lmy_read_count` = 8600 WHERE `lmy_id` = 2;
UPDATE `lmy_book` SET `lmy_read_count` = 5400 WHERE `lmy_id` = 3;
UPDATE `lmy_book` SET `lmy_read_count` = 9800 WHERE `lmy_id` = 4;
UPDATE `lmy_book` SET `lmy_read_count` = 12300 WHERE `lmy_id` = 5;
UPDATE `lmy_book` SET `lmy_read_count` = 7200 WHERE `lmy_id` = 6;
UPDATE `lmy_book` SET `lmy_read_count` = 15600 WHERE `lmy_id` = 7;
UPDATE `lmy_book` SET `lmy_read_count` = 4300 WHERE `lmy_id` = 8;
UPDATE `lmy_book` SET `lmy_read_count` = 6100 WHERE `lmy_id` = 9;
UPDATE `lmy_book` SET `lmy_read_count` = 18000 WHERE `lmy_id` = 11;
UPDATE `lmy_book` SET `lmy_read_count` = 8900 WHERE `lmy_id` = 12;
UPDATE `lmy_book` SET `lmy_read_count` = 5100 WHERE `lmy_id` = 13;
```

