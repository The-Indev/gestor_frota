import { create } from 'zustand'
import { supabase } from '../lib/supabaseClient'

export const useFleetStore = create((set, get) => ({
  veiculos: [],
  custos: [],
  receitas: [],
  loading: false,
  error: null,

  // Limpa os dados em memória (ex.: ao trocar de usuário / logout).
  reset: () =>
    set({ veiculos: [], custos: [], receitas: [], loading: false, error: null }),

  // ---------- fetch ----------
  fetchAll: async () => {
    set({ loading: true, error: null })
    try {
      const [veiculosRes, custosRes, receitasRes] = await Promise.all([
        supabase.from('veiculos').select('*').order('created_at', { ascending: false }),
        supabase.from('custos').select('*').order('data_custo', { ascending: false }),
        supabase.from('receitas').select('*').order('data_inicio', { ascending: false }),
      ])
      if (veiculosRes.error) throw veiculosRes.error
      if (custosRes.error) throw custosRes.error
      if (receitasRes.error) throw receitasRes.error
      set({
        veiculos: veiculosRes.data ?? [],
        custos: custosRes.data ?? [],
        receitas: receitasRes.data ?? [],
        loading: false,
      })
    } catch (err) {
      set({ error: err.message ?? 'Erro ao carregar dados', loading: false })
    }
  },

  // ---------- veículos ----------
  addVeiculo: async (payload) => {
    const { data, error } = await supabase
      .from('veiculos')
      .insert(payload)
      .select()
      .single()
    if (error) throw error
    set({ veiculos: [data, ...get().veiculos] })
    return data
  },

  updateVeiculo: async (id, patch) => {
    const { data, error } = await supabase
      .from('veiculos')
      .update(patch)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    set({ veiculos: get().veiculos.map((v) => (v.id === id ? data : v)) })
    return data
  },

  removeVeiculo: async (id) => {
    const { error } = await supabase.from('veiculos').delete().eq('id', id)
    if (error) throw error
    set({
      veiculos: get().veiculos.filter((v) => v.id !== id),
      custos: get().custos.filter((c) => c.veiculo_id !== id),
      receitas: get().receitas.filter((r) => r.veiculo_id !== id),
    })
  },

  // ---------- custos ----------
  addCusto: async (payload) => {
    const { data, error } = await supabase
      .from('custos')
      .insert(payload)
      .select()
      .single()
    if (error) throw error
    set({ custos: [data, ...get().custos] })
    return data
  },

  updateCusto: async (id, patch) => {
    const { data, error } = await supabase
      .from('custos')
      .update(patch)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    set({ custos: get().custos.map((c) => (c.id === id ? data : c)) })
    return data
  },

  removeCusto: async (id) => {
    const { error } = await supabase.from('custos').delete().eq('id', id)
    if (error) throw error
    set({ custos: get().custos.filter((c) => c.id !== id) })
  },

  // ---------- receitas ----------
  addReceita: async (payload) => {
    const { data, error } = await supabase
      .from('receitas')
      .insert(payload)
      .select()
      .single()
    if (error) throw error
    set({ receitas: [data, ...get().receitas] })
    return data
  },

  updateReceita: async (id, patch) => {
    const { data, error } = await supabase
      .from('receitas')
      .update(patch)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    set({ receitas: get().receitas.map((r) => (r.id === id ? data : r)) })
    return data
  },

  removeReceita: async (id) => {
    const { error } = await supabase.from('receitas').delete().eq('id', id)
    if (error) throw error
    set({ receitas: get().receitas.filter((r) => r.id !== id) })
  },
}))
