# Relation Emotion Log MVP

## プロジェクト概要
人間関係と喜怒哀楽を軸に日次内省ログを蓄積し、月別マトリクスで傾向を可視化する単一ユーザー向けWebアプリ。

## 技術スタック
- **Backend**: Go (Gin framework)
- **Frontend**: React + TypeScript
- **Database**: MySQL 8.0
- **Container**: Docker Compose
- **認証**: なし（単一ユーザー前提）

## アーキテクチャ
```
Frontend (React) → Backend API (Go) → Database (MySQL)
```

## 主要機能
1. 日次ログ作成（3つの質問 + 2軸タグ選択）
2. ログ一覧表示・フィルタ機能
3. ログ詳細表示
4. 月別集計マトリクス表示

## 開発コマンド
```bash
# 環境変数ファイルをコピー
cp .env.example .env

# 開発環境起動
docker compose up -d

# バックエンド単体テスト
cd backend && go test ./...

# フロントエンド開発サーバー
cd frontend && npm run dev

# GORM自動マイグレーション
# アプリケーション起動時に自動実行されるため、手動実行不要

# 全体ビルド
docker compose build
```

## API エンドポイント
- `POST /api/logs` - ログ作成
- `GET /api/logs` - ログ一覧（クエリパラメータでフィルタ）
- `GET /api/logs/:id` - ログ詳細
- `GET /api/stats/monthly?month=YYYY-MM` - 月別集計
- `GET /api/tags` - タグ一覧

## データベース構造
### テーブル
1. `logs` - メインログデータ
2. `relationship_tags` - 人間関係タグマスタ
3. `emotion_tags` - 感情タグマスタ
4. `log_relationship_tags` - ログ×人間関係タグ中間テーブル
5. `log_emotion_tags` - ログ×感情タグ中間テーブル

## 開発方針
- MVP優先、過剰な抽象化は避ける
- REST API設計
- 正規化されたDB設計
- シンプルな構造を維持
- DDD不採用

## ディレクトリ構成
```
relation-emotion-log/
├── backend/
│   ├── cmd/main.go
│   ├── internal/
│   │   ├── handler/    # REST APIハンドラー
│   │   ├── service/    # ビジネスロジック
│   │   ├── repository/ # データアクセス層
│   │   └── model/      # データモデル
│   ├── go.mod
│   └── go.sum
├── frontend/
│   ├── src/
│   │   ├── components/ # 再利用可能コンポーネント
│   │   ├── pages/      # ページコンポーネント
│   │   ├── hooks/      # カスタムフック
│   │   └── types/      # TypeScript型定義
│   ├── public/
│   └── package.json
├── data/
│   └── mysql/          # MySQLデータディレクトリ
├── docker/
│   ├── backend/
│   │   └── Dockerfile
│   └── frontend/
│       └── Dockerfile
├── compose.yml
├── .env.example
├── .env
└── README.md
```

## 人間関係タグ
- 上司
- 同僚
- 部下
- 家族
- 友人
- パートナー
- その他

## 感情タグ（喜怒哀楽）
- 喜
- 怒
- 哀
- 楽