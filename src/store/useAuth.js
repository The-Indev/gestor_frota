import { create } from 'zustand'
import { supabase } from '../lib/supabaseClient'

export const useAuth = create((set) => ({
  session: null,
  user: null,
  // true até o primeiro getSession() resolver — evita "piscar" a tela de login.
  loading: true,

  // Chamado uma vez no boot do app (App.jsx). Carrega a sessão persistida e
  // passa a ouvir mudanças (login, logout, refresh de token).
  init: () => {
    supabase.auth.getSession().then(({ data }) => {
      set({
        session: data.session ?? null,
        user: data.session?.user ?? null,
        loading: false,
      })
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      set({ session: session ?? null, user: session?.user ?? null, loading: false })
    })

    return () => sub.subscription.unsubscribe()
  },

  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) throw error
    set({ session: data.session, user: data.user })
    return data
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    set({ session: null, user: null })
  },
}))
