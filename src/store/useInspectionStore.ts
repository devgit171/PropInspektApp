import { create } from 'zustand'
import { createMMKV } from 'react-native-mmkv'
import { CHECKLIST } from '../constants/data'

const storage = createMMKV({ id: 'inspection-storage' })

export interface Issue {
  id: string
  space: string
  category: string
  defectType: string
  description: string
  severity: string
  status: string
  recommendation: string
  inspector: string
  date: string
  photos: string[]
}

export interface Project {
  id: string
  name: string
  unit: string
  client: string
  inspector: string
  date: string
  type: string
  address: string
  notes: string
  issues: Issue[]
  walkthrough: Record<number, Record<string, string>>
  carpetArea: Record<string, { l: string; b: string }>
  dims: Record<string, Record<string, string>>
  mats: Record<string, Record<string, string>>
  water: { tds: string; notes: string }
  elec: Record<string, string>
  slope: Record<string, { result: string; drainTime: string; pooling: string; notes: string }>
}

interface InspectionState {
  projects: Project[]
  activeProjectId: string | null
  activeApiProjectId: string | null

  getActiveProject: () => Project | undefined
  addProject: (p: Omit<Project, 'issues' | 'walkthrough' | 'carpetArea' | 'dims' | 'mats' | 'water' | 'elec' | 'slope'>) => void
  updateProject: (id: string, updates: Partial<Project>) => void
  deleteProject: (id: string) => void
  setActiveProject: (id: string) => void
  setActiveApiProjectId: (id: string | null) => void

  addIssue: (projectId: string, issue: Issue) => void
  updateIssue: (projectId: string, issue: Issue) => void
  deleteIssue: (projectId: string, issueId: string) => void

  setWalkthroughItem: (projectId: string, spaceIndex: number, itemIndex: number, status: string) => void
  setWalkthroughNote: (projectId: string, spaceIndex: number, itemIndex: number, note: string) => void
  setWalkthroughPhoto: (projectId: string, spaceIndex: number, dirKey: string, photo: string) => void

  walkthroughProgress: Record<string, Record<number, 'ok' | 'issue' | 'na'>>
  setWalkthroughProgress: (space: string, itemIndex: number, status: 'ok' | 'issue' | 'na' | null) => void
  walkthroughNotes: Record<string, Record<number, string>>
  setWalkthroughNote: (space: string, itemIndex: number, note: string) => void

  setCarpetArea: (projectId: string, space: string, field: 'l' | 'b', value: string) => void
  setDims: (projectId: string, space: string, field: string, value: string) => void
  setMats: (projectId: string, space: string, field: string, value: string) => void
  setWater: (projectId: string, tds: string, notes: string) => void
  setElec: (projectId: string, prop: string, value: string) => void
  setSlope: (projectId: string, areaId: string, data: { result: string; drainTime: string; pooling: string; notes: string }) => void
}

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function loadProjects(): { projects: Project[]; activeProjectId: string | null; activeApiProjectId: string | null } {
  try {
    const raw = storage.getString('pi_projects')
    const active = storage.getString('pi_active')
    const apiId = storage.getString('pi_active_api_id')
    return {
      projects: raw ? JSON.parse(raw) : [],
      activeProjectId: active || null,
      activeApiProjectId: apiId || null,
    }
  } catch {
    return { projects: [], activeProjectId: null, activeApiProjectId: null }
  }
}

function saveProjects(projects: Project[], activeProjectId: string | null) {
  storage.set('pi_projects', JSON.stringify(projects))
  if (activeProjectId) storage.set('pi_active', activeProjectId)
}

export const useInspectionStore = create<InspectionState>((set, get) => {
  const initial = loadProjects()

  return {
    ...initial,
    walkthroughProgress: {},
    walkthroughNotes: {},

    getActiveProject: () => {
      const { projects, activeProjectId } = get()
      return projects.find(p => p.id === activeProjectId)
    },

    addProject: (p) => {
      const newProj: Project = {
        ...p,
        id: uid(),
        issues: [],
        walkthrough: {},
        carpetArea: {},
        dims: {},
        mats: {},
        water: { tds: '', notes: '' },
        elec: {},
        slope: {},
      }
      set(state => {
        const projects = [...state.projects, newProj]
        const activeProjectId = state.projects.length === 0 ? newProj.id : state.activeProjectId
        saveProjects(projects, activeProjectId)
        return { projects, activeProjectId }
      })
    },

    updateProject: (id, updates) => {
      set(state => {
        const projects = state.projects.map(p => p.id === id ? { ...p, ...updates } : p)
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    deleteProject: (id) => {
      set(state => {
        const projects = state.projects.filter(p => p.id !== id)
        const activeProjectId = state.activeProjectId === id ? (projects[0]?.id || null) : state.activeProjectId
        saveProjects(projects, activeProjectId)
        return { projects, activeProjectId }
      })
    },

    setActiveProject: (id) => {
      set(state => {
        saveProjects(state.projects, id)
        return { activeProjectId: id }
      })
    },

    setActiveApiProjectId: (id) => {
      if (id) storage.set('pi_active_api_id', id)
      else storage.set('pi_active_api_id', '')
      set({ activeApiProjectId: id })
    },

    addIssue: (projectId, issue) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          return { ...p, issues: [...p.issues, { ...issue, id: uid() }] }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    updateIssue: (projectId, issue) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          return { ...p, issues: p.issues.map(i => i.id === issue.id ? issue : i) }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    deleteIssue: (projectId, issueId) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          return { ...p, issues: p.issues.filter(i => i.id !== issueId) }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    setWalkthroughItem: (projectId, spaceIndex, itemIndex, status) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          const walkthrough = { ...p.walkthrough }
          if (!walkthrough[spaceIndex]) walkthrough[spaceIndex] = {}
          walkthrough[spaceIndex] = { ...walkthrough[spaceIndex], [`${itemIndex}_s`]: status }
          return { ...p, walkthrough }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    setWalkthroughNote: (projectId, spaceIndex, itemIndex, note) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          const walkthrough = { ...p.walkthrough }
          if (!walkthrough[spaceIndex]) walkthrough[spaceIndex] = {}
          walkthrough[spaceIndex] = { ...walkthrough[spaceIndex], [`${itemIndex}_n`]: note }
          return { ...p, walkthrough }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    setWalkthroughPhoto: (projectId, spaceIndex, dirKey, photo) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          const walkthrough = { ...p.walkthrough }
          if (!walkthrough[spaceIndex]) walkthrough[spaceIndex] = {}
          walkthrough[spaceIndex] = { ...walkthrough[spaceIndex], [dirKey]: photo }
          return { ...p, walkthrough }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    setWalkthroughProgress: (space, itemIndex, status) => {
      set(state => {
        const spaceProgress = { ...(state.walkthroughProgress[space] || {}) }
        if (status) {
          spaceProgress[itemIndex] = status
        } else {
          delete spaceProgress[itemIndex]
        }
        return { walkthroughProgress: { ...state.walkthroughProgress, [space]: spaceProgress } }
      })
    },

    setWalkthroughNote: (space, itemIndex, note) => {
      set(state => {
        const spaceNotes = { ...(state.walkthroughNotes[space] || {}) }
        spaceNotes[itemIndex] = note
        return { walkthroughNotes: { ...state.walkthroughNotes, [space]: spaceNotes } }
      })
    },

    setCarpetArea: (projectId, space, field, value) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          const carpetArea = { ...p.carpetArea }
          carpetArea[space] = { ...(carpetArea[space] || { l: '', b: '' }), [field]: value }
          return { ...p, carpetArea }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    setDims: (projectId, space, field, value) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          const dims = { ...p.dims }
          dims[space] = { ...(dims[space] || {}), [field]: value }
          return { ...p, dims }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    setMats: (projectId, space, field, value) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          const mats = { ...p.mats }
          mats[space] = { ...(mats[space] || {}), [field]: value }
          return { ...p, mats }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    setWater: (projectId, tds, notes) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          return { ...p, water: { tds, notes } }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    setElec: (projectId, prop, value) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          const elec = { ...p.elec, [prop]: value }
          return { ...p, elec }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },

    setSlope: (projectId, areaId, data) => {
      set(state => {
        const projects = state.projects.map(p => {
          if (p.id !== projectId) return p
          const slope = { ...p.slope, [areaId]: data }
          return { ...p, slope }
        })
        saveProjects(projects, state.activeProjectId)
        return { projects }
      })
    },
  }
})
