# Relation Emotion Log MVP

人間関係と喜怒哀楽を軸に日次内省ログを蓄積し、月別マトリクスで傾向を可視化する単一ユーザー向けWebアプリ。

## 機能

- **ログ作成**: 1日1ログで3つの質問に回答 + 人間関係・感情タグ選択
- **ログ一覧**: フィルタ機能付きでログを表示
- **ログ詳細**: 個別ログの詳細表示
- **月別集計**: 人間関係×感情のマトリクス集計表示

## 技術スタック

- **Backend**: Go (Gin framework)
- **Frontend**: React + TypeScript (Vite)
- **Database**: MySQL 8.0
- **Container**: Docker Compose

## 起動方法

### 1. リポジトリのクローン
```bash
git clone <repository-url>
cd relation-emotion-log
```

### 2. 環境変数ファイルをコピー
```bash
cp .env.example .env
```

### 3. Docker Composeで起動
```bash
docker compose up -d
```

### 4. アクセス
- フロントエンド: http://localhost:5173
- バックエンドAPI: http://localhost:8080/api
- データベース: localhost:3306

## 開発コマンド

### 全体
```bash
# 開発環境起動
docker compose up -d

# ログ表示
docker compose logs -f

# 停止
docker compose down

# 完全削除（データベース含む）
docker compose down -v
```

### バックエンド（Go）
```bash
cd backend

# 依存関係のインストール
go mod tidy

# ローカル実行
go run cmd/main.go

# テスト実行
go test ./...

# ビルド
go build -o bin/main cmd/main.go
```

### フロントエンド（React + TypeScript）
```bash
cd frontend

# 依存関係のインストール
npm install

# 開発サーバー起動
npm run dev

# ビルド
npm run build

# プレビュー
npm run preview
```

## API エンドポイント

- `POST /api/logs` - ログ作成
- `GET /api/logs` - ログ一覧（クエリパラメータでフィルタ）
- `GET /api/logs/:id` - ログ詳細
- `GET /api/stats/monthly?month=YYYY-MM` - 月別集計
- `GET /api/tags` - タグ一覧
- `GET /health` - ヘルスチェック

## データベース構造

### テーブル
1. `logs` - メインログデータ
2. `relationship_tags` - 人間関係タグマスタ（上司、同僚、部下、家族、友人、パートナー、その他）
3. `emotion_tags` - 感情タグマスタ（喜、怒、哀、楽）
4. `log_relationship_tags` - ログ×人間関係タグ中間テーブル
5. `log_emotion_tags` - ログ×感情タグ中間テーブル

**注意**: テーブルはGORMのAutoMigrateにより自動作成され、初期データも自動で投入されます。

## ディレクトリ構成

```
relation-emotion-log/
├── backend/
│   ├── cmd/main.go               # エントリーポイント
│   ├── internal/
│   │   ├── handler/             # REST APIハンドラー
│   │   ├── service/             # ビジネスロジック
│   │   ├── repository/          # データアクセス層
│   │   └── model/               # データモデル
│   ├── go.mod
│   └── go.sum
├── frontend/
│   ├── src/
│   │   ├── components/          # 再利用可能コンポーネント
│   │   ├── pages/               # ページコンポーネント
│   │   ├── hooks/               # カスタムフック
│   │   └── types/               # TypeScript型定義
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── data/
│   └── mysql/                  # MySQL データディレクトリ
├── docker/
│   ├── backend/
│   │   └── Dockerfile
│   └── frontend/
│       └── Dockerfile
├── compose.yml
├── .env.example
├── .env
├── CLAUDE.md
└── README.md
```

## トラブルシューティング

### データベース接続エラー
```bash
# MySQL コンテナの状態確認
docker compose logs mysql

# MySQL に直接接続
docker compose exec mysql mysql -u root -p relation_emotion_log
```

### フロントエンドがバックエンドに接続できない
- `vite.config.ts` のプロキシ設定を確認
- バックエンドの CORS 設定を確認
- Docker ネットワークの状態を確認

### 開発中のホットリロードが効かない
- Docker ボリュームマウントが正しく設定されているか確認
- `CHOKIDAR_USEPOLLING=true` 環境変数を設定

## ライセンス

MIT License