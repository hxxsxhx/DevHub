// src/plugins/vuetify.js
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: '#2563eb',
          secondary: '#64748b',
          accent: '#f59e0b',
          error: '#ef4444',
          warning: '#f59e0b',
          info: '#06b6d4',
          success: '#10b981',
          background: '#ffffff',
          surface: '#ffffff',
          'surface-bright': '#ffffff',
          'surface-light': '#f8fafc',
          'surface-variant': '#f1f5f9',
          'on-surface-variant': '#64748b',
          'primary-darken-1': '#1d4ed8',
          'secondary-darken-1': '#475569',
          'text-primary': '#1f2937',
          'text-secondary': '#6b7280',
          'text-disabled': '#9ca3af',
          'border-color': '#e5e7eb',
          'divider': '#f3f4f6'
        }
      },
      dark: {
        dark: true,
        colors: {
          primary: '#3b82f6',
          secondary: '#64748b',
          accent: '#fbbf24',
          error: '#f87171',
          warning: '#fbbf24',
          info: '#22d3ee',
          success: '#34d399',
          background: '#0f172a',
          surface: '#1e293b',
          'surface-bright': '#334155',
          'surface-light': '#1e293b',
          'surface-variant': '#475569',
          'on-surface-variant': '#94a3b8',
          'primary-darken-1': '#2563eb',
          'secondary-darken-1': '#475569',
          'text-primary': '#f8fafc',
          'text-secondary': '#cbd5e1',
          'text-disabled': '#64748b',
          'border-color': '#334155',
          'divider': '#475569'
        }
      }
    }
  }
})