import type { SupabaseClient } from '@supabase/supabase-js'
import type { ToolDocsRepository } from '~/services/types'
import { toolDocSchema } from '~/types/tools'
import type { ToolDoc } from '~/types/tools'

export interface ToolDocRow {
  id: string
  user_id: string
  kind: string
  name: string
  data: unknown
  created_at: string
  updated_at: string
}

export const docToRow = (d: ToolDoc, userId: string): ToolDocRow => ({
  id: d.id,
  user_id: userId,
  kind: d.kind,
  name: d.name,
  data: d.data,
  created_at: d.createdAt,
  updated_at: d.updatedAt,
})

export const rowToDoc = (r: ToolDocRow): ToolDoc =>
  toolDocSchema.parse({
    id: r.id,
    kind: r.kind,
    name: r.name,
    data: r.data,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  })

/** Implementación Supabase; la seguridad real la aplican las políticas RLS de `tool_documents`. */
export function createSupabaseToolDocs(client: SupabaseClient, userId: string): ToolDocsRepository {
  return {
    async list() {
      const { data, error } = await client.from('tool_documents').select('*').order('created_at')
      if (error) throw new Error(error.message)
      return ((data ?? []) as ToolDocRow[]).flatMap((r) => {
        try {
          return [rowToDoc(r)]
        } catch {
          return []
        }
      })
    },
    async upsert(doc) {
      const { error } = await client
        .from('tool_documents')
        .upsert(docToRow(doc, userId), { onConflict: 'id' })
      if (error) throw new Error(error.message)
    },
    async remove(id) {
      const { error } = await client
        .from('tool_documents')
        .delete()
        .eq('id', id)
        .eq('user_id', userId)
      if (error) throw new Error(error.message)
    },
  }
}
