import { useRef, useState } from 'react'
import { FileText, Upload, X } from 'lucide-react'
import Button from '../ui/Button'
import { useAuth } from '../../store/useAuth'
import { useToast } from '../../store/useToast'

const WEBHOOK_URL = 'https://n8n.infinitydev.tech/webhook/gestor-frota'
const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

// A webhook (n8n) salva o PDF no Drive e devolve o link. Aceita tanto uma
// resposta JSON quanto texto puro, cobrindo os nomes de campo mais comuns.
async function extractLink(res) {
  const ct = res.headers.get('content-type') ?? ''
  if (ct.includes('application/json')) {
    const body = await res.json()
    const node = Array.isArray(body) ? body[0] : body
    const found =
      node?.contrato_url ??
      node?.comprovante_url ??
      node?.url ??
      node?.link ??
      node?.webViewLink ??
      node?.webContentLink ??
      node?.driveUrl
    return typeof found === 'string' ? found.trim() : null
  }
  const text = (await res.text()).trim()
  return /^https?:\/\//i.test(text) ? text : null
}

/**
 * Formulário genérico de upload de documento (PDF) para a webhook.
 *
 * @param {string}  tipo          Discriminador técnico enviado à webhook (ex.: 'comprovante_custo').
 * @param {string}  tipoDocumento Rótulo legível do documento: 'Despesa' | 'Receita' | 'Contrato'.
 * @param {object}  meta          Campos extras enviados no FormData (ids, placa, etc).
 * @param {node}    description Texto explicativo no topo do formulário.
 * @param {string}  submitLabel Rótulo do botão de envio.
 * @param {function} onUploaded async (url, email) => void — persiste o link retornado.
 * @param {function} onSuccess  Chamado após persistir com sucesso (ex.: fechar sheet).
 *
 * O e-mail enviado à webhook é o do usuário logado (não é mais pedido no form).
 */
export default function DocumentUploadForm({
  tipo,
  tipoDocumento,
  meta = {},
  description,
  submitLabel = 'Enviar documento',
  onUploaded,
  onSuccess,
}) {
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const fileInputRef = useRef(null)
  const email = useAuth((s) => s.user?.email ?? '')
  const toast = useToast()

  const pickFile = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.type !== 'application/pdf') {
      setErrors((prev) => ({ ...prev, file: 'O arquivo precisa ser um PDF' }))
      setFile(null)
      return
    }
    if (f.size > MAX_SIZE) {
      setErrors((prev) => ({ ...prev, file: 'PDF muito grande (máx. 10 MB)' }))
      setFile(null)
      return
    }
    setErrors((prev) => ({ ...prev, file: undefined }))
    setFile(f)
  }

  const clearFile = () => {
    setFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const validate = () => {
    const e = {}
    if (!file) e.file = 'Anexe o PDF'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setSending(true)
    try {
      const data = new FormData()
      data.append('arquivo', file, file.name)
      data.append('email', email)
      data.append('tipo', tipo)
      data.append('tipo_documento', tipoDocumento ?? '')
      for (const [k, v] of Object.entries(meta)) {
        data.append(k, v == null ? '' : String(v))
      }

      const res = await fetch(WEBHOOK_URL, { method: 'POST', body: data })
      if (!res.ok) throw new Error(`Falha no envio (${res.status})`)

      const url = await extractLink(res)
      if (!url) throw new Error('A webhook não retornou o link do documento')

      await onUploaded?.(url, email)

      toast.success('Documento enviado')
      clearFile()
      onSuccess?.()
    } catch (err) {
      toast.error(err.message ?? 'Erro ao enviar documento')
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 pt-2">
      {description && <p className="text-sm text-slate-500">{description}</p>}

      <div>
        <label className="label-base">Documento (PDF)</label>
        {file ? (
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
            <FileText size={20} className="shrink-0 text-brand-600" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">{file.name}</p>
              <p className="text-xs text-slate-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <button
              type="button"
              onClick={clearFile}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
              aria-label="Remover arquivo"
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-slate-500 transition hover:border-brand-400 hover:text-brand-600"
          >
            <Upload size={22} />
            <span className="text-sm font-medium">Selecionar PDF</span>
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={pickFile}
        />
        {errors.file && <p className="mt-1 text-xs text-red-600">{errors.file}</p>}
      </div>

      <Button type="submit" disabled={sending} className="w-full">
        {sending ? 'Enviando…' : submitLabel}
      </Button>
    </form>
  )
}
