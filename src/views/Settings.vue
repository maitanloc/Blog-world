<template>
  <div class="min-vh-100" style="background: var(--bg)">
    <NavBar />

    <div class="container-fluid layout-max py-3 py-md-4 px-2 px-md-4">
      <div class="row g-3 g-md-4">

        <!-- ─── Settings Sidebar ─── -->
        <aside class="col-12 col-lg-3">
          <div class="settings-sidebar post-card p-2">
            <!-- Header -->
            <div class="px-2 pt-1 pb-2 mb-1 border-bottom" style="border-color: var(--border) !important;">
              <h6 class="fw-extrabold mb-0" style="color: var(--text-primary)">
                <i class="bi bi-gear-fill me-2" style="color: var(--primary)"></i>Cài đặt
              </h6>
            </div>

            <!-- Nav items -->
            <nav class="d-flex flex-column gap-1 p-1">
              <RouterLink
                v-for="item in navItems"
                :key="item.to"
                :to="item.to"
                class="settings-nav-item d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none"
                :class="{ active: isActive(item.to) }"
              >
                <i :class="item.icon" class="settings-nav-icon fs-6"></i>
                <div class="overflow-hidden">
                  <div class="fw-semibold text-sm" style="line-height: 1.2">{{ item.label }}</div>
                  <div class="text-xs settings-nav-desc">{{ item.desc }}</div>
                </div>
              </RouterLink>

              <!-- Divider before danger -->
              <hr class="my-1" style="border-color: var(--border)">

              <RouterLink
                to="/settings/danger"
                class="settings-nav-item danger d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none"
                :class="{ active: isActive('/settings/danger') }"
              >
                <i class="bi bi-exclamation-triangle-fill fs-6"></i>
                <div>
                  <div class="fw-semibold text-sm" style="line-height: 1.2">Vùng nguy hiểm</div>
                  <div class="text-xs settings-nav-desc">Xóa tài khoản</div>
                </div>
              </RouterLink>
            </nav>
          </div>
        </aside>

        <!-- ─── Settings Content ─── -->
        <main class="col-12 col-lg-9">
          <!-- Mobile back link -->
          <div class="d-lg-none mb-3">
            <RouterLink to="/" class="btn btn-light btn-sm rounded-pill fw-semibold">
              <i class="bi bi-arrow-left me-1"></i>Về trang chủ
            </RouterLink>
          </div>

          <RouterView />
        </main>

      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import NavBar from '../components/NavBar.vue'

const route = useRoute()

const navItems = [
  { to: '/settings/profile',       icon: 'bi bi-person-fill',        label: 'Thông tin cá nhân',   desc: 'Ảnh, tên, bio' },
  { to: '/settings/account',       icon: 'bi bi-shield-lock-fill',   label: 'Tài khoản & Bảo mật', desc: 'Mật khẩu, email' },
  { to: '/settings/privacy',       icon: 'bi bi-lock-fill',          label: 'Quyền riêng tư',      desc: 'Ai có thể thấy bạn' },
  { to: '/settings/appearance',    icon: 'bi bi-palette-fill',       label: 'Giao diện',           desc: 'Chủ đề, màu sắc, font' },
  { to: '/settings/notifications', icon: 'bi bi-bell-fill',          label: 'Thông báo',           desc: 'Bật/tắt loại thông báo' },
  { to: '/settings/stats',         icon: 'bi bi-bar-chart-line-fill',label: 'Dashboard',           desc: 'Thống kê tương tác' },
  { to: '/settings/data',          icon: 'bi bi-database-fill',      label: 'Dữ liệu & Xuất',      desc: 'Tải về, xóa lịch sử' },
]

const isActive = (to) => route.path === to || route.path.startsWith(to + '/')
</script>

<style scoped>
.settings-sidebar { position: sticky; top: 76px; }

.settings-nav-item {
  color: var(--text-secondary);
  transition: background .15s, color .15s;
}
.settings-nav-item:hover {
  background: var(--border-light);
  color: var(--text-primary);
}
.settings-nav-item.active {
  background: rgba(64, 93, 230, 0.1);
  color: var(--primary);
}
.settings-nav-item.active .settings-nav-icon { color: var(--primary); }
.settings-nav-item .settings-nav-icon { color: var(--text-muted); flex-shrink: 0; }
.settings-nav-item .settings-nav-desc { color: var(--text-muted); }
.settings-nav-item.active .settings-nav-desc { color: rgba(64,93,230,.7); }

/* Danger zone */
.settings-nav-item.danger { color: var(--danger); }
.settings-nav-item.danger .settings-nav-desc { color: rgba(237,73,86,.7); }
.settings-nav-item.danger:hover { background: rgba(237,73,86,.08); color: var(--danger); }
.settings-nav-item.danger.active { background: rgba(237,73,86,.12); color: var(--danger); }
</style>
