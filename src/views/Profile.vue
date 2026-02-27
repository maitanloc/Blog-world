<template>
  <AppLayout>
    <!-- Unauthenticated -->
    <div v-if="!authStore.user" class="post-card p-5 text-center">
      <i class="bi bi-person-x fs-1 mb-3 d-block" style="color: var(--text-muted)"></i>
      <h5>Bạn chưa đăng nhập</h5>
      <RouterLink to="/login" class="btn btn-primary rounded-pill px-4 mt-2">Đăng nhập</RouterLink>
    </div>

    <template v-else>
      <!-- ── Profile Header Card ─────────────────────────────────────── -->
      <div class="post-card mb-3 overflow-hidden">

        <!-- Cover Photo -->
        <div class="profile-cover position-relative" :style="coverStyle">
          <button
            class="btn btn-sm cover-edit-btn"
            @click="openEditModal('cover')"
            title="Đổi ảnh bìa"
          >
            <i class="bi bi-camera-fill me-1"></i>Đổi ảnh bìa
          </button>
        </div>

        <!-- Avatar + Actions row -->
        <div class="px-4 pb-3">
          <div class="d-flex justify-content-between align-items-center">
            <!-- Avatar with edit overlay -->
            <div class="profile-avatar-wrap position-relative" style="margin-top: -52px; width: fit-content; z-index: 2;">
              <img
                :src="authStore.user?.avatar || defaultAvatar"
                class="avatar avatar-2xl avatar-ring"
                alt="Avatar"
              >
              <button
                class="avatar-cam-btn"
                @click="openEditModal('avatar')"
                title="Đổi ảnh đại diện"
              >
                <i class="bi bi-camera-fill"></i>
              </button>
            </div>
            <!-- Edit Profile Button -->
            <div class="mt-2">
              <button class="btn rounded-pill fw-bold px-4 fw-bolder btn-edit-profile" @click="openEditModal('info')">
                <i class="bi bi-pencil me-2"></i>Chỉnh sửa
              </button>
            </div>
          </div>

          <!-- User Info -->
          <div class="mt-3">
            <div class="d-flex align-items-center gap-2 flex-wrap mb-1">
              <h4 class="fw-extrabold mb-0" style="color: var(--text-primary)">{{ authStore.user?.name }}</h4>
              <span v-if="authStore.user?.jobTitle" class="badge rounded-pill text-xs fw-semibold" style="background: rgba(64,93,230,0.1); color: var(--primary);">
                {{ authStore.user.jobTitle }}
              </span>
            </div>

            <p class="text-sm mb-1" style="color: var(--text-muted)">{{ authStore.user?.email }}</p>

            <!-- Location + Education badges -->
            <div class="d-flex flex-wrap gap-2 mb-2">
              <span v-if="authStore.user?.location" class="text-xs d-flex align-items-center gap-1" style="color: var(--text-muted)">
                <i class="bi bi-geo-alt-fill" style="color: var(--primary)"></i>
                {{ authStore.user.location }}
              </span>
              <span v-if="authStore.user?.education" class="text-xs d-flex align-items-center gap-1" style="color: var(--text-muted)">
                <i class="bi bi-mortarboard-fill" style="color: var(--primary)"></i>
                {{ authStore.user.education }}
              </span>
              <a v-if="authStore.user?.website" :href="authStore.user.website" target="_blank" rel="noopener"
                class="text-xs d-flex align-items-center gap-1 text-decoration-none" style="color: var(--primary)">
                <i class="bi bi-link-45deg"></i>
                {{ authStore.user.website.replace(/^https?:\/\//, '') }}
              </a>
            </div>

            <p v-if="authStore.user?.bio" class="text-sm mb-3" style="color: var(--text-secondary); white-space: pre-wrap;">{{ authStore.user.bio }}</p>

            <!-- Social Links -->
            <div v-if="hasSocials" class="d-flex gap-3 mb-3">
              <a v-if="authStore.user?.socialFacebook" :href="authStore.user.socialFacebook" target="_blank" rel="noopener"
                class="social-link-icon" title="Facebook">
                <i class="bi bi-facebook"></i>
              </a>
              <a v-if="authStore.user?.socialTwitter" :href="authStore.user.socialTwitter" target="_blank" rel="noopener"
                class="social-link-icon" title="Twitter / X">
                <i class="bi bi-twitter-x"></i>
              </a>
              <a v-if="authStore.user?.socialGithub" :href="authStore.user.socialGithub" target="_blank" rel="noopener"
                class="social-link-icon" title="GitHub">
                <i class="bi bi-github"></i>
              </a>
              <a v-if="authStore.user?.socialInstagram" :href="authStore.user.socialInstagram" target="_blank" rel="noopener"
                class="social-link-icon" title="Instagram">
                <i class="bi bi-instagram"></i>
              </a>
              <a v-if="authStore.user?.socialLinkedin" :href="authStore.user.socialLinkedin" target="_blank" rel="noopener"
                class="social-link-icon" title="LinkedIn">
                <i class="bi bi-linkedin"></i>
              </a>
            </div>

            <!-- Stats -->
            <div class="d-flex gap-4 flex-wrap">
              <button @click="activeTab = 'posts'" class="border-0 bg-transparent text-start p-0">
                <div class="fw-bold" style="color: var(--text-primary)">{{ userPosts.length }}</div>
                <div class="text-xs" style="color: var(--text-muted)">Bài viết</div>
              </button>
              <button @click="openFollowers" class="border-0 bg-transparent text-start p-0">
                <div class="fw-bold" style="color: var(--text-primary)">{{ followerCount }}</div>
                <div class="text-xs" style="color: var(--text-muted)">Người theo dõi</div>
              </button>
              <button @click="openFollowing" class="border-0 bg-transparent text-start p-0">
                <div class="fw-bold" style="color: var(--text-primary)">{{ followingCount }}</div>
                <div class="text-xs" style="color: var(--text-muted)">Đang theo dõi</div>
              </button>
              <button @click="activeTab = 'saved'" class="border-0 bg-transparent text-start p-0">
                <div class="fw-bold" style="color: var(--text-primary)">{{ savedPosts.length }}</div>
                <div class="text-xs" style="color: var(--text-muted)">Đã lưu</div>
              </button>
            </div>

            <!-- Achievements -->
            <div v-if="achievementStore.earned.length > 0" class="mt-4">
              <div class="fw-semibold text-xs text-uppercase mb-2" style="color: var(--text-muted); letter-spacing: 0.05em;">Huy hiệu thành tích</div>
              <div class="d-flex flex-wrap gap-2">
                <div v-for="b in achievementStore.earned" :key="b.id" 
                  class="badge-item px-3 py-1 rounded-pill d-flex align-items-center gap-1" 
                  :title="b.desc" 
                  :style="{ backgroundColor: b.color + '15', color: b.color, border: `1px solid ${b.color}30` }">
                  <span class="fs-6">{{ b.icon }}</span>
                  <span class="fw-bold text-xs">{{ b.label }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="px-4 d-flex gap-0" style="border-top: 1px solid var(--border);">
          <button
            v-for="tab in tabs" :key="tab.key"
            @click="activeTab = tab.key"
            class="btn btn-link text-decoration-none fw-semibold py-3 px-3 me-1 border-0 border-bottom border-2 rounded-0"
            :class="activeTab === tab.key ? 'border-primary text-primary' : 'border-transparent text-muted'"
            :style="activeTab === tab.key ? { 'border-bottom-color': 'var(--primary) !important' } : {}"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <!-- ── Tab: Posts ──────────────────────────────────────────────── -->
      <div v-if="activeTab === 'posts'">
        <PostList :posts="userPosts" :loading="false" @delete="handleDelete" />
        <div v-if="userPosts.length === 0" class="post-card p-5 text-center" style="color: var(--text-muted)">
          <i class="bi bi-journal-plus fs-2 d-block mb-3 opacity-50"></i>
          <p class="mb-0">Chưa có bài viết nào. <RouterLink to="/create" style="color: var(--primary)">Viết bài đầu tiên</RouterLink></p>
        </div>
      </div>

      <!-- ── Tab: Saved ──────────────────────────────────────────────── -->
      <div v-if="activeTab === 'saved'">
        <PostList :posts="savedPosts" :loading="false" />
        <div v-if="savedPosts.length === 0" class="post-card p-5 text-center" style="color: var(--text-muted)">
          <i class="bi bi-bookmark fs-2 d-block mb-3 opacity-50"></i>
          <p class="mb-0">Chưa lưu bài viết nào.</p>
        </div>
      </div>

      <!-- ── Tab: About ──────────────────────────────────────────────── -->
      <div v-if="activeTab === 'about'">
        <div class="post-card p-4">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h5 class="fw-bold mb-0" style="color: var(--text-primary)">Giới thiệu</h5>
            <button class="btn btn-sm btn-outline-secondary rounded-pill" @click="openEditModal('info')">
              <i class="bi bi-pencil me-1"></i>Chỉnh sửa
            </button>
          </div>
          <div class="d-flex flex-column gap-3">
            <AboutRow v-if="authStore.user?.name" icon="bi-person-circle" label="Tên hiển thị" :value="authStore.user.name" />
            <AboutRow v-if="authStore.user?.email" icon="bi-envelope" label="Email" :value="authStore.user.email" />
            <AboutRow v-if="authStore.user?.bio" icon="bi-chat-quote" label="Tiểu sử" :value="authStore.user.bio" multiline />
            <AboutRow v-if="authStore.user?.jobTitle" icon="bi-briefcase" label="Nghề nghiệp" :value="authStore.user.jobTitle" />
            <AboutRow v-if="authStore.user?.location" icon="bi-geo-alt" label="Nơi ở" :value="authStore.user.location" />
            <AboutRow v-if="authStore.user?.education" icon="bi-mortarboard" label="Học vấn" :value="authStore.user.education" />
            <AboutRow v-if="authStore.user?.website" icon="bi-link-45deg" label="Website" :value="authStore.user.website" isLink />
            <AboutRow v-if="authStore.user?.dateOfBirth" icon="bi-cake2" label="Ngày sinh" :value="formatDOB(authStore.user.dateOfBirth)" />
            <AboutRow icon="bi-calendar3" label="Tham gia" :value="formatJoinDate(authStore.user?.createdAt)" />

            <!-- Social links section -->
            <div v-if="hasSocials" class="border-top pt-3 mt-1">
              <div class="text-xs fw-semibold mb-3" style="color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em;">Mạng xã hội</div>
              <div class="d-flex flex-column gap-2">
                <SocialRow v-if="authStore.user?.socialFacebook" icon="bi-facebook" label="Facebook" :url="authStore.user.socialFacebook" color="#1877F2" />
                <SocialRow v-if="authStore.user?.socialTwitter" icon="bi-twitter-x" label="Twitter / X" :url="authStore.user.socialTwitter" color="#000" />
                <SocialRow v-if="authStore.user?.socialGithub" icon="bi-github" label="GitHub" :url="authStore.user.socialGithub" color="#333" />
                <SocialRow v-if="authStore.user?.socialInstagram" icon="bi-instagram" label="Instagram" :url="authStore.user.socialInstagram" color="#E1306C" />
                <SocialRow v-if="authStore.user?.socialLinkedin" icon="bi-linkedin" label="LinkedIn" :url="authStore.user.socialLinkedin" color="#0A66C2" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ══════════════════════════════════════════════════════════════════ -->
    <!-- EDIT PROFILE MODAL                                                  -->
    <!-- ══════════════════════════════════════════════════════════════════ -->
    <div v-if="showEditModal" class="modal d-block" tabindex="-1" style="background: rgba(0,0,0,0.55); z-index: 1055;" @click.self="closeEditModal">
      <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div class="modal-content" style="border-radius: 20px; border: 1px solid var(--border);">
          <div class="modal-header border-0 pb-0 px-4 pt-4">
            <h5 class="modal-title fw-bold" style="color: var(--text-primary)">Chỉnh sửa hồ sơ</h5>
            <button class="btn-close" @click="closeEditModal"></button>
          </div>

          <!-- Tab pills inside modal -->
          <div class="px-4 pt-2 pb-0">
            <div class="d-flex gap-2 overflow-auto no-scrollbar">
              <button
                v-for="sec in modalSections" :key="sec.key"
                @click="modalSection = sec.key"
                class="btn btn-sm rounded-pill flex-shrink-0"
                :class="modalSection === sec.key ? 'btn-primary' : 'btn-light'"
              >
                <i :class="sec.icon + ' me-1'"></i>{{ sec.label }}
              </button>
            </div>
          </div>

          <div class="modal-body px-4 pt-3">

            <!-- ── Section: Ảnh ────────────────────────────────────── -->
            <div v-if="modalSection === 'photo'">
              <!-- Cover photo -->
              <div class="mb-4">
                <label class="fw-semibold text-sm mb-2 d-block" style="color: var(--text-primary)">
                  <i class="bi bi-image me-2" style="color: var(--primary)"></i>Ảnh bìa
                </label>
                <div
                  class="cover-preview mb-2 position-relative rounded-3 overflow-hidden"
                  :style="editForm.cover ? `background-image: url('${editForm.cover}'); background-size: cover; background-position: center;` : 'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);'"
                  style="height: 140px;"
                >
                  <div class="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center gap-2">
                    <button type="button" class="btn btn-sm btn-light rounded-pill fw-semibold opacity-90" @click="triggerCoverUpload">
                      <i class="bi bi-upload me-1"></i>Tải lên
                    </button>
                    <span class="text-white fw-semibold opacity-75 text-xs">hoặc</span>
                    <button type="button" class="btn btn-sm btn-light rounded-pill fw-semibold opacity-90" @click="showCoverUrl = !showCoverUrl">
                      <i class="bi bi-link-45deg me-1"></i>URL
                    </button>
                  </div>
                </div>
                <input ref="coverInput" type="file" accept="image/*" class="d-none" @change="handleCoverUpload">
                <div v-if="showCoverUrl" class="mt-2 d-flex gap-2">
                  <input type="url" class="form-control form-control-sm rounded-pill" v-model="editForm.cover" placeholder="https://...">
                  <button class="btn btn-sm btn-light rounded-pill px-3" @click="showCoverUrl = false">Đóng</button>
                </div>
                <button v-if="editForm.cover" class="btn btn-sm btn-outline-danger mt-1 rounded-pill" @click="editForm.cover = ''">
                  <i class="bi bi-trash me-1"></i>Xóa ảnh bìa
                </button>
              </div>

              <!-- Avatar -->
              <div>
                <label class="fw-semibold text-sm mb-2 d-block" style="color: var(--text-primary)">
                  <i class="bi bi-person-circle me-2" style="color: var(--primary)"></i>Ảnh đại diện
                </label>
                <div class="d-flex align-items-center gap-4">
                  <img
                    :src="editForm.avatar || defaultAvatarName(editForm.name)"
                    class="avatar avatar-xl avatar-ring flex-shrink-0"
                    alt="Preview"
                  >
                  <div class="flex-grow-1 d-flex flex-column gap-2">
                    <button type="button" class="btn btn-outline-primary btn-sm rounded-pill fw-semibold" @click="triggerAvatarUpload">
                      <i class="bi bi-upload me-2"></i>Tải ảnh từ máy
                    </button>
                    <input ref="avatarInput" type="file" accept="image/*" class="d-none" @change="handleAvatarUpload">
                    <div class="position-relative">
                      <input type="url" class="form-control form-control-sm" v-model="editForm.avatar" placeholder="Hoặc dán URL ảnh...">
                      <i class="bi bi-link-45deg position-absolute top-50 end-0 translate-middle-y me-2 opacity-50"></i>
                    </div>
                    <button v-if="editForm.avatar" class="btn btn-sm btn-outline-danger rounded-pill align-self-start" @click="editForm.avatar = ''">
                      <i class="bi bi-trash me-1"></i>Xóa avatar
                    </button>
                    <p class="text-xs mb-0" style="color: var(--text-muted)">JPG, PNG, GIF, WEBP • Tối đa 5MB</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- ── Section: Thông tin cơ bản ──────────────────────── -->
            <div v-if="modalSection === 'info'">
              <div class="mb-3">
                <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Tên hiển thị <span class="text-danger">*</span></label>
                <input type="text" class="form-control" v-model="editForm.name" placeholder="Tên của bạn" maxlength="100">
                <div v-if="editErrors.name" class="text-danger text-xs mt-1">{{ editErrors.name }}</div>
              </div>
              <div class="mb-3">
                <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">
                  Tiểu sử <span class="text-muted fw-normal">(tùy chọn)</span>
                </label>
                <textarea class="form-control" v-model="editForm.bio" rows="3"
                  placeholder="Giới thiệu bản thân ngắn gọn..." style="resize: none;" maxlength="500"></textarea>
                <div class="text-xs text-end mt-1" style="color: var(--text-muted)">{{ editForm.bio.length }}/500</div>
              </div>
              <div class="mb-3">
                <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">
                  <i class="bi bi-briefcase me-1" style="color: var(--primary)"></i>Nghề nghiệp / Chức danh
                </label>
                <input type="text" class="form-control" v-model="editForm.jobTitle"
                  placeholder="Vd: Lập trình viên, Sinh viên, Designer..." maxlength="100">
              </div>
              <div class="mb-3">
                <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">
                  <i class="bi bi-cake2 me-1" style="color: var(--primary)"></i>Ngày sinh
                </label>
                <input type="date" class="form-control" v-model="editForm.dateOfBirth" :max="maxDOB">
              </div>
            </div>

            <!-- ── Section: Nơi ở ──────────────────────────────────── -->
            <div v-if="modalSection === 'location'">
              <div class="mb-3">
                <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">
                  <i class="bi bi-geo-alt me-1" style="color: var(--primary)"></i>Nơi ở / Thành phố
                </label>
                <div class="position-relative">
                  <input
                    type="text"
                    class="form-control"
                    v-model="editForm.location"
                    placeholder="Nhập thành phố, tỉnh hoặc quốc gia..."
                    @input="fetchLocationSuggestions"
                    @focus="showSuggestions = locationSuggestions.length > 0"
                    @keydown.esc="showSuggestions = false"
                    autocomplete="off"
                  >
                  <i v-if="locationLoading" class="bi bi-arrow-repeat spin-icon position-absolute top-50 end-0 translate-middle-y me-3" style="color: var(--primary)"></i>
                  <i v-else class="bi bi-search position-absolute top-50 end-0 translate-middle-y me-3 opacity-25"></i>

                  <!-- Suggestions dropdown -->
                  <div v-if="showSuggestions && locationSuggestions.length > 0" class="location-dropdown shadow rounded-3 border" style="background: var(--bg-card);">
                    <div
                      v-for="(s, i) in locationSuggestions"
                      :key="i"
                      class="location-suggestion d-flex align-items-start gap-2 px-3 py-2"
                      @mousedown.prevent="selectLocation(s)"
                    >
                      <i class="bi bi-geo-alt-fill flex-shrink-0 mt-1" style="color: var(--primary); font-size: 0.8rem;"></i>
                      <div>
                        <div class="fw-medium text-sm" style="color: var(--text-primary)">{{ s.display_name.split(',')[0] }}</div>
                        <div class="text-xs" style="color: var(--text-muted)">{{ s.display_name.split(',').slice(1).join(',').trim() }}</div>
                      </div>
                    </div>
                  </div>
                </div>
                <p class="text-xs mt-2 mb-0" style="color: var(--text-muted)">
                  <i class="bi bi-info-circle me-1"></i>Gợi ý thông minh từ OpenStreetMap
                </p>
              </div>

              <!-- Mini map preview -->
              <div v-if="selectedCoords" class="mb-3">
                <div class="fw-semibold text-sm mb-2" style="color: var(--text-primary)">Vị trí trên bản đồ</div>
                <div class="rounded-3 overflow-hidden border" style="height: 220px;">
                  <iframe
                    :src="`https://www.openstreetmap.org/export/embed.html?bbox=${selectedCoords.lon - 0.1},${selectedCoords.lat - 0.1},${selectedCoords.lon + 0.1},${selectedCoords.lat + 0.1}&layer=mapnik&marker=${selectedCoords.lat},${selectedCoords.lon}`"
                    style="width: 100%; height: 100%; border: 0;"
                    loading="lazy"
                    allowfullscreen
                  ></iframe>
                </div>
                <div class="mt-1 text-xs" style="color: var(--text-muted)">
                  <i class="bi bi-pin-map me-1"></i>{{ editForm.location }}
                </div>
              </div>

              <div class="mb-3">
                <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">
                  <i class="bi bi-mortarboard me-1" style="color: var(--primary)"></i>Trình độ học vấn
                </label>
                <select class="form-select" v-model="editForm.education">
                  <option value="">Không hiển thị</option>
                  <option value="Trung học phổ thông">Trung học phổ thông</option>
                  <option value="Trung cấp / Cao đẳng">Trung cấp / Cao đẳng</option>
                  <option value="Đại học đang học">Đại học đang học</option>
                  <option value="Cử nhân / Kỹ sư">Cử nhân / Kỹ sư</option>
                  <option value="Thạc sĩ">Thạc sĩ</option>
                  <option value="Tiến sĩ">Tiến sĩ</option>
                  <option value="Tự học">Tự học</option>
                  <option value="Khác">Khác</option>
                </select>
                <!-- Custom education input -->
                <input v-if="editForm.education === 'Khác'" type="text" class="form-control mt-2"
                  v-model="editForm.educationCustom" placeholder="Nhập trình độ học vấn của bạn...">
              </div>
            </div>

            <!-- ── Section: Liên kết ───────────────────────────────── -->
            <div v-if="modalSection === 'links'">
              <div class="mb-3">
                <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">
                  <i class="bi bi-globe me-1" style="color: var(--primary)"></i>Website / Blog cá nhân
                </label>
                <input type="url" class="form-control" v-model="editForm.website" placeholder="https://yourwebsite.com">
              </div>

              <div class="fw-semibold text-sm mb-3 d-flex align-items-center gap-2" style="color: var(--text-primary)">
                <div class="flex-grow-1" style="border-top: 1px solid var(--border);"></div>
                Mạng xã hội
                <div class="flex-grow-1" style="border-top: 1px solid var(--border);"></div>
              </div>

              <div class="d-flex flex-column gap-3">
                <div class="input-group">
                  <span class="input-group-text border-end-0" style="background: #1877F210; color: #1877F2; border-color: var(--border);">
                    <i class="bi bi-facebook"></i>
                  </span>
                  <input type="url" class="form-control border-start-0" v-model="editForm.socialFacebook"
                    placeholder="https://facebook.com/username">
                </div>
                <div class="input-group">
                  <span class="input-group-text border-end-0" style="background: #00000010; color: #000; border-color: var(--border);">
                    <i class="bi bi-twitter-x"></i>
                  </span>
                  <input type="url" class="form-control border-start-0" v-model="editForm.socialTwitter"
                    placeholder="https://x.com/username">
                </div>
                <div class="input-group">
                  <span class="input-group-text border-end-0" style="background: #33333310; color: #333; border-color: var(--border);">
                    <i class="bi bi-github"></i>
                  </span>
                  <input type="url" class="form-control border-start-0" v-model="editForm.socialGithub"
                    placeholder="https://github.com/username">
                </div>
                <div class="input-group">
                  <span class="input-group-text border-end-0" style="background: #E1306C10; color: #E1306C; border-color: var(--border);">
                    <i class="bi bi-instagram"></i>
                  </span>
                  <input type="url" class="form-control border-start-0" v-model="editForm.socialInstagram"
                    placeholder="https://instagram.com/username">
                </div>
                <div class="input-group">
                  <span class="input-group-text border-end-0" style="background: #0A66C210; color: #0A66C2; border-color: var(--border);">
                    <i class="bi bi-linkedin"></i>
                  </span>
                  <input type="url" class="form-control border-start-0" v-model="editForm.socialLinkedin"
                    placeholder="https://linkedin.com/in/username">
                </div>
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="modal-footer border-0 pt-0 px-4 pb-4">
            <button class="btn btn-light rounded-pill px-4" @click="closeEditModal">Hủy</button>
            <button class="btn btn-primary rounded-pill px-5 fw-bold" @click="saveProfile" :disabled="savingProfile">
              <span v-if="savingProfile" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-check2 me-2"></i>Lưu thay đổi
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════════ -->
    <!-- PEOPLE MODAL (Followers / Following)                               -->
    <!-- ══════════════════════════════════════════════════════════════════ -->
    <div v-if="showPeopleModal" class="modal d-block" tabindex="-1" style="background: rgba(0,0,0,0.5); z-index: 1055;" @click.self="showPeopleModal = false">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content" style="border-radius: var(--radius);">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold text-sm">{{ peopleModalTitle }}</h5>
            <button class="btn-close" @click="showPeopleModal = false"></button>
          </div>
          <div class="modal-body pt-2" style="max-height: 400px; overflow-y: auto;">
            <div v-if="peopleModalList.length === 0" class="text-center py-4" style="color: var(--text-muted)">Chưa có ai</div>
            <div v-for="u in peopleModalList" :key="u.id" class="d-flex align-items-center gap-3 py-2">
              <RouterLink :to="`/user/${u.id}`" @click="showPeopleModal = false" class="d-flex align-items-center gap-3 text-decoration-none flex-grow-1">
                <img
                  :src="u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=405DE6&color=fff`"
                  class="avatar avatar-sm avatar-ring"
                  :alt="u.name"
                >
                <span class="fw-semibold text-sm" style="color: var(--text-primary)">{{ u.name }}</span>
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { useAuthStore } from '../stores/auth'
import { usePostStore } from '../stores/posts'
import { useUserStore } from '../stores/user'
import { useAchievementStore } from '../stores/achievements'
import { useSettingsStore } from '../stores/settings'
import { useFollowStore } from '../stores/follow'
import AppLayout from '../components/AppLayout.vue'
import PostList from '../components/PostList.vue'

// ── Sub-components (inline for simplicity) ────────────────────────────
const AboutRow = {
  props: { icon: String, label: String, value: String, multiline: Boolean, isLink: Boolean },
  template: `
    <div class="d-flex align-items-start gap-3">
      <i :class="'bi ' + icon + ' fs-5 mt-1 flex-shrink-0'" style="color: var(--primary)"></i>
      <div class="overflow-hidden">
        <div class="text-xs fw-semibold mb-1" style="color: var(--text-muted); text-transform: uppercase; letter-spacing: .04em;">{{ label }}</div>
        <a v-if="isLink" :href="value" target="_blank" rel="noopener" class="fw-medium text-decoration-none" style="color: var(--primary)">{{ value }}</a>
        <div v-else-if="multiline" class="fw-medium" style="color: var(--text-primary); white-space: pre-wrap;">{{ value }}</div>
        <div v-else class="fw-medium" style="color: var(--text-primary)">{{ value }}</div>
      </div>
    </div>
  `
}

const SocialRow = {
  props: { icon: String, label: String, url: String, color: String },
  template: `
    <a :href="url" target="_blank" rel="noopener" class="d-flex align-items-center gap-3 text-decoration-none py-1">
      <i :class="'bi ' + icon" :style="'font-size: 1.1rem; color: ' + color"></i>
      <span class="fw-medium text-sm" style="color: var(--text-primary)">{{ label }}</span>
      <span class="text-xs ms-auto" style="color: var(--text-muted)">{{ url.replace(/^https?:\/\//, '') }}</span>
    </a>
  `
}

// ── Stores ─────────────────────────────────────────────────────────────
const authStore = useAuthStore()
const postStore = usePostStore()
const userStore = useUserStore()
const achievementStore = useAchievementStore()
const settingsStore = useSettingsStore()
const followStore = useFollowStore()

const profileThemesMap = {
  ocean: 'linear-gradient(135deg, #0ea5e9, #3b82f6)',
  sunset: 'linear-gradient(135deg, #f59e0b, #e11d48)',
  aurora: 'linear-gradient(135deg, #10b981, #0ea5e9)',
  midnight: 'linear-gradient(135deg, #8b5cf6, #312e81)',
}
const currentThemeGradient = computed(() => {
  const theme = settingsStore.settings.profileTheme
  return theme && theme !== 'default' ? profileThemesMap[theme] : ''
})

// ── Tabs ───────────────────────────────────────────────────────────────
const activeTab = ref('posts')
const tabs = [
  { key: 'posts', label: 'Bài viết' },
  { key: 'saved', label: 'Đã lưu' },
  { key: 'about', label: 'Giới thiệu' },
]

// ── Computed ──────────────────────────────────────────────────────────
const defaultAvatar = computed(() =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(authStore.user?.name || 'U')}&background=405DE6&color=fff&size=120`
)
const defaultAvatarName = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'U')}&background=405DE6&color=fff&size=96`

const coverStyle = computed(() => {
  const cover = authStore.user?.cover
  if (cover) return { backgroundImage: `url('${cover}')`, backgroundSize: 'cover', backgroundPosition: 'center' }
  if (currentThemeGradient.value) return { background: currentThemeGradient.value }
  return {}
})

const hasSocials = computed(() => {
  const u = authStore.user
  if (!u) return false
  return !!(u.socialFacebook || u.socialTwitter || u.socialGithub || u.socialInstagram || u.socialLinkedin)
})

const userPosts = computed(() =>
  authStore.user ? postStore.allPosts.filter(p => String(p.authorId) === String(authStore.user.id)) : []
)
const savedPosts = computed(() => userStore.bookmarkedPosts || [])

const followerCount = computed(() =>
  authStore.user ? followStore.getFollowers(authStore.user.id).length : 0
)
const followingCount = computed(() =>
  authStore.user ? followStore.getFollowing(authStore.user.id).length : 0
)

// ── Date helpers ──────────────────────────────────────────────────────
const maxDOB = new Date(Date.now() - 10 * 365.25 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

const formatDOB = (dob) => {
  if (!dob) return ''
  const d = new Date(dob)
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
const formatJoinDate = (dt) => {
  if (!dt) return 'Gần đây'
  return new Date(dt).toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })
}

// ── People Modal ──────────────────────────────────────────────────────
const showPeopleModal = ref(false)
const peopleModalTitle = ref('')
const peopleModalList = ref([])

const openFollowers = () => {
  const ids = authStore.user ? userStore.getFollowers(authStore.user.id) : []
  peopleModalList.value = ids.map(id => userStore.getUserInfo(id)).filter(Boolean)
  peopleModalTitle.value = 'Người theo dõi'
  showPeopleModal.value = true
}
const openFollowing = () => {
  const ids = authStore.user ? userStore.getFollowing(authStore.user.id) : []
  peopleModalList.value = ids.map(id => userStore.getUserInfo(id)).filter(Boolean)
  peopleModalTitle.value = 'Đang theo dõi'
  showPeopleModal.value = true
}

const handleDelete = async (postId) => {
  if (confirm('Bạn có chắc muốn xóa?')) await postStore.deletePost(postId)
}

// ── Edit Modal ────────────────────────────────────────────────────────
const showEditModal = ref(false)
const savingProfile = ref(false)
const editErrors = reactive({ name: '' })
const showCoverUrl = ref(false)

const editForm = reactive({
  name: '', bio: '', avatar: '', cover: '',
  jobTitle: '', dateOfBirth: '',
  location: '', education: '', educationCustom: '',
  website: '',
  socialFacebook: '', socialTwitter: '', socialGithub: '',
  socialInstagram: '', socialLinkedin: '',
})

const modalSections = [
  { key: 'photo',    label: 'Ảnh',        icon: 'bi-camera' },
  { key: 'info',     label: 'Thông tin',   icon: 'bi-person' },
  { key: 'location', label: 'Nơi ở & HV', icon: 'bi-geo-alt' },
  { key: 'links',    label: 'Liên kết',   icon: 'bi-link-45deg' },
]
const modalSection = ref('photo')

const openEditModal = (section = 'photo') => {
  const u = authStore.user || {}
  editForm.name           = u.name           || ''
  editForm.bio            = u.bio            || ''
  editForm.avatar         = u.avatar         || ''
  editForm.cover          = u.cover          || ''
  editForm.jobTitle       = u.jobTitle       || ''
  editForm.dateOfBirth    = u.dateOfBirth    || ''
  editForm.location       = u.location       || ''
  editForm.education      = u.education      || ''
  editForm.educationCustom = ''
  editForm.website        = u.website        || ''
  editForm.socialFacebook = u.socialFacebook || ''
  editForm.socialTwitter  = u.socialTwitter  || ''
  editForm.socialGithub   = u.socialGithub   || ''
  editForm.socialInstagram= u.socialInstagram|| ''
  editForm.socialLinkedin = u.socialLinkedin || ''
  editErrors.name = ''
  showCoverUrl.value = false
  locationSuggestions.value = []
  showSuggestions.value = false
  selectedCoords.value = null
  modalSection.value = section === 'cover' ? 'photo' : section === 'avatar' ? 'photo' : section
  showEditModal.value = true
}

const closeEditModal = () => { showEditModal.value = false }

// Avatar upload
const avatarInput = ref(null)
const coverInput = ref(null)
const triggerAvatarUpload = () => avatarInput.value?.click()
const triggerCoverUpload  = () => coverInput.value?.click()

const handleAvatarUpload = (e) => {
  const file = e.target.files[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) { alert('Ảnh không được vượt quá 5MB'); return }
  const reader = new FileReader()
  reader.onload = (ev) => { editForm.avatar = ev.target.result }
  reader.readAsDataURL(file)
  e.target.value = ''
}
const handleCoverUpload = (e) => {
  const file = e.target.files[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) { alert('Ảnh không được vượt quá 5MB'); return }
  const reader = new FileReader()
  reader.onload = (ev) => { editForm.cover = ev.target.result }
  reader.readAsDataURL(file)
  e.target.value = ''
}

// ── Location Autocomplete (OpenStreetMap Nominatim) ───────────────────
const locationSuggestions = ref([])
const showSuggestions     = ref(false)
const locationLoading     = ref(false)
const selectedCoords      = ref(null)
let locationTimer = null

const fetchLocationSuggestions = () => {
  const q = editForm.location?.trim()
  if (!q || q.length < 2) {
    locationSuggestions.value = []
    showSuggestions.value = false
    selectedCoords.value = null
    return
  }
  clearTimeout(locationTimer)
  locationTimer = setTimeout(async () => {
    locationLoading.value = true
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=6&addressdetails=0`,
        { headers: { 'Accept-Language': 'vi,en' } }
      )
      const data = await res.json()
      locationSuggestions.value = data
      showSuggestions.value = data.length > 0
    } catch (err) {
      locationSuggestions.value = []
    } finally {
      locationLoading.value = false
    }
  }, 400)
}

const selectLocation = (item) => {
  // Build a nice short name: "City, Country"
  const parts = item.display_name.split(',')
  editForm.location = parts.length > 1
    ? `${parts[0].trim()}, ${parts[parts.length - 1].trim()}`
    : parts[0].trim()
  selectedCoords.value = { lat: parseFloat(item.lat), lon: parseFloat(item.lon) }
  showSuggestions.value = false
}

// ── Save ──────────────────────────────────────────────────────────────
const saveProfile = async () => {
  editErrors.name = ''
  if (!editForm.name.trim()) { editErrors.name = 'Tên không được để trống'; modalSection.value = 'info'; return }
  if (editForm.name.trim().length < 2) { editErrors.name = 'Tên phải có ít nhất 2 ký tự'; modalSection.value = 'info'; return }

  savingProfile.value = true
  try {
    const finalEducation = editForm.education === 'Khác'
      ? (editForm.educationCustom.trim() || 'Khác')
      : editForm.education

    authStore.updateProfile({
      name:            editForm.name.trim(),
      bio:             editForm.bio.trim(),
      avatar:          editForm.avatar.trim(),
      cover:           editForm.cover.trim(),
      jobTitle:        editForm.jobTitle.trim(),
      dateOfBirth:     editForm.dateOfBirth,
      location:        editForm.location.trim(),
      education:       finalEducation,
      website:         editForm.website.trim(),
      socialFacebook:  editForm.socialFacebook.trim(),
      socialTwitter:   editForm.socialTwitter.trim(),
      socialGithub:    editForm.socialGithub.trim(),
      socialInstagram: editForm.socialInstagram.trim(),
      socialLinkedin:  editForm.socialLinkedin.trim(),
    })
    closeEditModal()
  } finally {
    savingProfile.value = false
  }
}
</script>

<style scoped>
/* Edit Profile Button */
.btn-edit-profile {
  background-color: var(--bg-card);
  color: var(--text-primary);
  border: 1px solid var(--border);
  transition: all 0.2s ease;
}
.btn-edit-profile:hover {
  background-color: var(--hover-bg);
  color: var(--primary);
  border-color: var(--primary);
}

/* Cover edit button */
.cover-edit-btn {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 5px 14px;
  backdrop-filter: blur(4px);
  transition: background 0.2s;
}
.cover-edit-btn:hover { background: rgba(0,0,0,0.75); color: #fff; }

/* Camera button on avatar */
.avatar-cam-btn {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  border: 2.5px solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  cursor: pointer;
  transition: transform 0.15s;
}
.avatar-cam-btn:hover { transform: scale(1.1); }

/* Social link icons */
.social-link-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 1rem;
  text-decoration: none;
  transition: all 0.15s ease;
}
.social-link-icon:hover {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}

/* Location suggestions dropdown */
.location-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 200;
  max-height: 260px;
  overflow-y: auto;
  border-color: var(--border) !important;
}
.location-suggestion {
  cursor: pointer;
  transition: background 0.12s;
}
.location-suggestion:hover { background: rgba(64,93,230,0.06); }

/* Spinner */
@keyframes spin { to { transform: translateY(-50%) rotate(360deg); } }
.spin-icon { animation: spin 0.8s linear infinite; }

/* Profile cover default gradient */
.profile-cover {
  height: 200px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>
