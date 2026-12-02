# Chạy gateway Tripz trên Oracle Cloud (Always Free)

Web vẫn ở Vercel. Máy ảo Oracle chạy: Redis, core-trip-service, geo-location-service,
notification-worker, api-gateway và Caddy (HTTPS tự động). Dữ liệu ở Supabase hosted.

## 1. Tạo tài khoản và máy ảo
1. Đăng ký tại https://www.oracle.com/cloud/free/ (cần thẻ để xác minh, gói Always Free không bị trừ tiền).
   Chọn **Home Region** gần bạn (ví dụ Singapore). Không đổi được sau này.
2. Console -> Compute -> Instances -> **Create instance**:
   - Image: **Canonical Ubuntu 24.04** (bản aarch64).
   - Shape: **Ampere (VM.Standard.A1.Flex)**, 2 OCPU, 12 GB RAM (nằm trong hạn mức free 4 OCPU / 24 GB).
   - Networking: giữ VCN mặc định, bật **Assign a public IPv4 address**.
   - SSH keys: chọn *Generate a key pair* rồi **tải cả hai file về** (private key chỉ tải được lần này).
   - Nếu báo "Out of capacity", thử lại sau hoặc đổi Availability domain.
3. Mở cổng: Instance -> Subnet -> Security List -> Add Ingress Rules:
   Source `0.0.0.0/0`, TCP, Destination port **80** và một rule nữa cho **443**.
   (Không mở cổng 6379 hay 4100: Redis và gateway chỉ đi qua mạng nội bộ Docker.)

## 2. Tên miền miễn phí
1. Vào https://www.duckdns.org, đăng nhập, tạo subdomain (ví dụ `tripz-api`).
2. Điền IP công khai của máy ảo vào ô *current ip*, bấm update.
   Domain của bạn: `tripz-api.duckdns.org`.

## 3. Cài đặt trên máy ảo
Từ máy bạn: `ssh -i <private-key> ubuntu@<IP công khai>`

```bash
# Tường lửa của Ubuntu trên Oracle chặn cổng theo mặc định
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo apt-get install -y iptables-persistent && sudo netfilter-persistent save

# Docker
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu && newgrp docker

git clone https://github.com/tizh24/ROAD_TRIP.git
cd ROAD_TRIP/server/infrastructure
cp oracle/oracle.env.example oracle/.env.oracle
nano oracle/.env.oracle      # tự điền, KHÔNG dán khóa vào chat hay commit
```

Tạo `INTERNAL_SERVICE_TOKEN`: `openssl rand -hex 32`.
Giá trị Supabase lấy ở Project Settings -> API và Database -> Connection string (dùng bản pooler).

## 4. Chạy

```bash
docker compose -f docker-compose.yml -f oracle/docker-compose.oracle.yml \
  --env-file oracle/.env.oracle up -d --build \
  redis core-trip-service geo-location-service notification-worker api-gateway caddy
docker compose ps
curl -I https://<domain-của-bạn>/health/ready
```

Lần build đầu mất vài phút. Xem log: `docker compose logs -f api-gateway`.

## 5. Nối Vercel với gateway
Vercel -> Project -> Settings -> Environment Variables (Production và Preview):

| Biến | Giá trị |
|---|---|
| `GATEWAY_PROXY_URL` | `https://<domain-của-bạn>` |
| `GATEWAY_INTERNAL_URL` | `https://<domain-của-bạn>` |
| `NEXT_PUBLIC_API_URL` | `https://tripz-nu.vercel.app/api/v1` |

Sau đó **Redeploy** (biến `NEXT_PUBLIC_*` được nhúng lúc build). Trình duyệt gọi `/api/v1/...`
trên chính domain Vercel và Vercel chuyển tiếp sang gateway, nên cookie đăng nhập hoạt động.

## Cập nhật sau này
```bash
cd ~/ROAD_TRIP && git pull
cd server/infrastructure && docker compose -f docker-compose.yml -f oracle/docker-compose.oracle.yml \
  --env-file oracle/.env.oracle up -d --build
```
