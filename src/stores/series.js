/**
 * Post Series Store
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from './auth'

const SERIES_KEY = 'bw_series'

const _load = () => { try { return JSON.parse(localStorage.getItem(SERIES_KEY) || '[]') } catch { return [] } }
const _save = (d) => localStorage.setItem(SERIES_KEY, JSON.stringify(d))

export const useSeriesStore = defineStore('series', () => {
    const authStore = useAuthStore()
    const series = ref(_load())

    const mySeries = computed(() =>
        series.value.filter(s => String(s.authorId) === String(authStore.user?.id))
    )

    const createSeries = (title, description = '') => {
        if (!authStore.user) return null
        const s = {
            id: `series_${Date.now()}`,
            title,
            description,
            authorId: String(authStore.user.id),
            authorName: authStore.user.name,
            createdAt: new Date().toISOString(),
        }
        series.value = [s, ...series.value]
        _save(series.value)
        return s
    }

    const getSeriesById = (id) => series.value.find(s => s.id === id)

    const getSeriesTitle = (id) => series.value.find(s => s.id === id)?.title || ''

    return { series, mySeries, createSeries, getSeriesById, getSeriesTitle }
})
