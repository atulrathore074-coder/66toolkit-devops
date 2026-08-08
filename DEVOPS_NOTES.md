# 🚀 DevOps Setup & Progress Summary (66toolkit)

## 📌 Project Context
- **Project Name:** 66toolkit — Ultimate Web Tools System SaaS
- **Directory Path:** `c:\Users\ATULR\Downloads\66toolkit-4900\codecanyon-37787144-66toolkit-ultimate-web-tools-system-saas\product`
- **Tech Stack:** PHP 8.4 (Apache), MariaDB 10.11, MaxMind DB Extension, GD, Cron background worker.

---

## 🛠️ Local DevOps Infrastructure Status (100% Operational)
1. **`Dockerfile`**: Multi-stage build (`libmaxminddb` compilation + PHP 8.4-apache with GD, intl, zip, bcmath, opcache).
2. **`Dockerfile.cron`**: CLI background container running scheduled cron tasks.
3. **`docker-compose.yml`**:
   - `app` service (Port 80:80, Apache + PHP)
   - `db` service (MariaDB 10.11, database `app`, root password `root`)
   - `cron` service (Scheduled tasks worker)

---

## 🏛️ MNC Enterprise DevOps Hardening (Completed)
- **Secrets Management:** Created `.env` and `.env.example` template. Protected `.env` via `.gitignore`.
- **Resource Hardening:** Enforced CPU limits (`1.0`) and Memory caps (`512M`) on `app` and `db` containers (`deploy.resources.limits`). Verified via `docker stats` (App ~34MB/512MB, DB ~83MB/512MB).
- **Production Healthchecks:** Configured container healthchecks (`curl` for `app`, `healthcheck-mysql` for `db`). Verified `(healthy)` container status.
- **Log Rotation Policy:** Applied `logging` driver `max-size: "10m"`, `max-file: "3"` to prevent disk space exhaustion.
- **Automated Disaster Recovery Script:** Created & executed `scripts/backup.ps1` generating timestamped `.sql` backups in `..\backups\`.
- **Enterprise CI/CD Pipeline:** Workflow architecture designed (`.github/workflows/devops-ci.yml`), planned for Phase 4 automation.

---

## 🎓 5-Phase Enterprise DevOps Master Curriculum

```
[Phase 1: Local Docker Setup]  ➜  [Phase 2: Terraform (IaC)]  ➜  [Phase 3: Cloud Registry (ACR)]  ➜  [Phase 4: GitHub Actions CI/CD]  ➜  [Phase 5: Production Monitoring]
         (COMPLETED ✅)                  (COMPLETED ✅)                (COMPLETED ✅)                      (COMPLETED ✅)                       (COMPLETED ✅)
```

### 📌 Phase 1: Local Containerization & System Hardening (COMPLETED ✅)
- Multi-stage `Dockerfile` (PHP 8.4 Apache + `libmaxminddb` + GD/OPcache).
- `Dockerfile.cron` for CLI background scheduling.
- `docker-compose.yml` (`app`, `db`, `cron` on Port 80).
- `.env` Security, Resource Caps (`512M` RAM), Log Rotation (`10m`), Healthchecks (`curl`).
- Automated Disaster Recovery Script (`scripts/backup.ps1`).

### 🧱 Phase 2: Infrastructure as Code (Terraform) (COMPLETED ✅)
- Declarative HCL provisioning of Azure Resources via `terraform/main.tf`:
  1. `azurerm_resource_group.rg` ➔ `rg-66toolkit-tf-prod` (Central India)
  2. `azurerm_service_plan.plan` ➔ `plan-66toolkit-tf` (Linux B1 SKU)
  3. `azurerm_container_registry.acr` ➔ `acr66toolkittfprod` (Basic SKU, Admin Enabled)
- Commands executed: `terraform init`, `terraform plan`, `terraform apply` (3 resources added in 25s).

### 🐳 Phase 3: Cloud Image Registry & Container Pipeline (COMPLETED ✅)
- Authenticated Docker daemon via `az acr login --name acr66toolkittfprod`.
- Built & tagged production images: `acr66toolkittfprod.azurecr.io/app:v1` and `acr66toolkittfprod.azurecr.io/cron:v1`.
- Successfully pushed both images (`app:v1` & `cron:v1`) to Azure Container Registry.

### 🔄 Phase 4: Production Automation & CI/CD (GitHub Actions) (COMPLETED ✅)
- Created `.github/workflows/devops-ci.yml` pipeline file.
- Configured automated triggers (`push`/`pull_request`), Docker Buildx setup, Compose validation, Terraform HCL format validation, and automated Docker build checks.

### 📊 Phase 5: Day-2 Operations & Live Cloud Web App Launch (COMPLETED ✅)
- Deployed Multi-Container Web App (`webapp-66toolkit-prod`) via `az webapp create` pointing to `docker-compose.yml`.
- Resolved 503 Service Unavailable & 403 Forbidden errors; application code & custom UI views running live!
- Updated `config.php` with dynamic `SITE_URL` protocol and host detection.
- Configured `docker-compose.yml` with DB fallback defaults (`DB_ROOT_PASSWORD=root`, `DB_NAME=app`) and auto-init schema volume (`./schema.sql:/docker-entrypoint-initdb.d/schema.sql`).

- Updated `Dockerfile` with runtime directory write permissions (`chmod -R 777 uploads plugins app/languages/cache`).
- Live Status: **`Running`** | Endpoint: `https://webapp-66toolkit-prod.azurewebsites.net`








---

## 🔑 Application Access & Credentials
- **Local Web App:** `http://localhost`
- **Admin Dashboard:** `http://localhost/admin`
- **Email:** `admin@admin.com`
- **Password:** `password`


