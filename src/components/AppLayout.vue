<template>
  <div class="min-vh-100" style="background-color: var(--bg)">
    <!-- Navbar -->
    <NavBar />

    <!-- Main Grid -->
    <div class="container-fluid layout-max py-3 py-md-4 px-2 px-md-4">
      <div class="row g-3 g-md-4">

        <!-- Left Sidebar (desktop only: lg+) -->
        <aside class="col-lg-3 d-none d-lg-block">
          <slot name="left-sidebar">
            <SidebarLeft />
          </slot>
        </aside>

        <!-- Main Feed -->
        <main class="col-12 col-lg-6">
          <slot></slot>
        </main>

        <!-- Right Sidebar (xl only) -->
        <aside class="col-xl-3 d-none d-xl-block">
          <slot name="right-sidebar">
            <SidebarRight />
          </slot>
        </aside>

      </div>
    </div>
  </div>
</template>

<script setup>
import NavBar from './NavBar.vue'
import SidebarLeft from './SidebarLeft.vue'
import SidebarRight from './SidebarRight.vue'
</script>
