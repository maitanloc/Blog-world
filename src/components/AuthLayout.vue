<template>
  <div class="row g-0 min-vh-100 overflow-hidden">
    <!-- Left Brand Panel -->
    <div class="col-lg-7 d-none d-lg-flex flex-column justify-content-between p-5 text-white auth-brand-panel position-relative overflow-hidden">
      <div class="position-absolute top-0 end-0 bg-white opacity-10 rounded-circle" style="width:300px;height:300px;filter:blur(60px);transform:translate(30%,-30%);"></div>
      <div class="position-absolute bottom-0 start-0 bg-white opacity-10 rounded-circle" style="width:400px;height:400px;filter:blur(80px);transform:translate(-30%,30%);"></div>

      <!-- Logo -->
      <div class="position-relative z-1 d-flex align-items-center gap-3">
        <div class="d-flex justify-content-center align-items-center rounded-circle bg-white bg-opacity-25" style="width:48px;height:48px;">
          <i class="bi bi-camera2 fs-4"></i>
        </div>
        <span class="fs-4 fw-bold">Blog World</span>
      </div>

      <!-- Hero Text -->
      <div class="position-relative z-1 my-5" style="max-width: 480px;">
        <h1 class="display-3 fw-extrabold mb-4" style="line-height:1.1;">
          Kết nối.<br>Chia sẻ.<br>Truyền cảm hứng.
        </h1>
        <p class="fs-5 lh-base mb-5" style="opacity:0.8;">
          Tham gia cộng đồng hàng ngàn người viết và người đọc. Khám phá câu chuyện từ mọi chủ đề.
        </p>

        <!-- Social proof -->
        <div class="d-inline-flex align-items-center gap-3 rounded-pill py-2 px-3 border border-white border-opacity-25" style="background:rgba(255,255,255,0.1);backdrop-filter:blur(8px);">
          <div class="d-flex">
            <img src="https://ui-avatars.com/api/?name=Alice&background=random" class="avatar avatar-sm rounded-circle border border-2 border-white" style="margin-right:-8px;">
            <img src="https://ui-avatars.com/api/?name=Bob&background=random"   class="avatar avatar-sm rounded-circle border border-2 border-white" style="margin-right:-8px;">
            <img src="https://ui-avatars.com/api/?name=Cara&background=random"  class="avatar avatar-sm rounded-circle border border-2 border-white">
          </div>
          <div>
            <div class="fw-bold text-sm">10,000+ thành viên</div>
            <div class="text-xs" style="opacity: 0.75;">Đã tham gia</div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="position-relative z-1 text-xs" style="opacity: 0.55;">&copy; {{ new Date().getFullYear() }} Blog World</div>
    </div>

    <!-- Right Form Panel -->
    <div class="col-lg-5 d-flex flex-column align-items-center justify-content-center bg-white p-4 p-md-5">
      <div class="w-100" style="max-width: 420px;">
        <!-- Mobile logo -->
        <div class="d-lg-none text-center mb-5">
          <span class="fs-3 fw-extrabold text-gradient">
            <i class="bi bi-camera2 me-2"></i>Blog World
          </span>
        </div>
        <slot></slot>
      </div>
    </div>
  </div>
</template>
