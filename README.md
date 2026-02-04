# n8n-nodes-polymarket-gemma-api

Community node cho n8n để làm việc với **Polymarket Gamma API** (các endpoint public).

## Tính năng
- **Sports**: sports metadata, market types, teams
- **Tags**: list, get by ID/slug, related relationships/tags
- **Events**: list, get by ID/slug, tags
- **Markets**: list, get by ID/slug, tags
- **Series**: list, get by ID
- **Comments**: list, get by ID, theo user address
- **Profiles**: public profile theo wallet address
- **Search**: public search

## Cài đặt

### Cách 1: Cài như community node (n8n local)
Trong thư mục n8n (`~/.n8n`), chạy:
```bash
npm install n8n-nodes-polymarket-gemma-api
```
Sau đó restart n8n.

### Cách 2: Dùng custom extensions (local dev)
```bash
export N8N_CUSTOM_EXTENSIONS=/path/to/n8n-nodes-polymarket-gemma-api/dist
n8n start
```

### Cách 3: Docker (theo cách bạn đang dùng)
```bash
docker run -it --rm \
 --name n8n \
 -p 5678:5678 \
 -e GENERIC_TIMEZONE="Asia/Ho_Chi_Minh" \
 -e TZ="Asia/Ho_Chi_Minh" \
 -e N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS=true \
 -e N8N_RUNNERS_ENABLED=true \
 -e N8N_SECURE_COOKIE=false \
 -e N8N_CUSTOM_EXTENSIONS=/home/node/custom \
 -v n8n_data:/home/node/.n8n \
 -v /path/to/n8n-nodes-polymarket-gemma-api/dist:/home/node/custom:ro \
 docker.n8n.io/n8nio/n8n
```

## Credentials
Node có credential **Polymarket Gamma API**.
- Header: `X-API-KEY`
- Trường này **optional** (Gamma API phần lớn là public), có thể để trống nếu không cần key.

## Phát triển
```bash
npm install
npm run dev
npm run lint
npm run build
```

## Tài liệu API
- https://docs.polymarket.com/api-reference

## License
MIT
