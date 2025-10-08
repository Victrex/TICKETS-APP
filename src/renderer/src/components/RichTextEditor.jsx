import React, { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { Box, IconButton, Tooltip, Typography, Divider } from '@mui/material'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import FormatBoldIcon from '@mui/icons-material/FormatBold'
import FormatItalicIcon from '@mui/icons-material/FormatItalic'
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined'
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered'
import TitleIcon from '@mui/icons-material/Title'
import UndoIcon from '@mui/icons-material/Undo'
import RedoIcon from '@mui/icons-material/Redo'
import LinkIcon from '@mui/icons-material/Link'
import ClearIcon from '@mui/icons-material/Clear'

/*
  Componente RichTextEditor (TipTap) reutilizable.
  Props:
    - label: Etiqueta mostrada arriba.
    - value: HTML inicial/actual.
    - onChange(html): callback al cambiar contenido.
    - placeholder: texto placeholder.
    - minHeight / maxHeight: para ajustar caja de edición.
*/

const buttonStyle = (active) => ({
  color: active ? '#00e5ff' : 'white',
  borderRadius: '6px',
  width: 34,
  height: 34,
  '&:hover': {
    background: 'rgba(255,255,255,0.12)'
  }
})

const RichTextEditor = ({
  label,
  value,
  onChange,
  placeholder = 'Escribe la descripción...',
  minHeight = 140,
  maxHeight = 260,
  debounceMs = 250
}) => {
  const localUpdateRef = useRef(false)
  const debounceTimerRef = useRef(null)
  const lastSentHtmlRef = useRef(value || '')

  const scheduleChange = (html, immediate = false) => {
    if (immediate || debounceMs === 0) {
      lastSentHtmlRef.current = html
      onChange(html)
      return
    }
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = setTimeout(() => {
      lastSentHtmlRef.current = html
      onChange(html)
    }, debounceMs)
  }
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] }
      }),
      Underline,
      Link.configure({
        openOnClick: true,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: {
          rel: 'noopener noreferrer nofollow',
          target: '_blank'
        }
      }),
      Image.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            style: { default: 'max-width:100%;height:auto;border-radius:6px;' }
          }
        }
      })
    ],
    content: value || '',
    editorProps: {
      attributes: {
        spellCheck: 'false',
        style: `outline: none; padding: 8px 10px; font-family: Poppins, sans-serif; font-size: 14px; line-height: 1.5;`
      }
    },
    onUpdate: ({ editor }) => {
      localUpdateRef.current = true
      const html = editor.getHTML()
      if (html === lastSentHtmlRef.current) return
      scheduleChange(html)
    },
    onBlur: ({ editor }) => {
      const html = editor.getHTML()
      if (html !== lastSentHtmlRef.current) {
        scheduleChange(html, true)
      }
    }
  })
  // Manejo de pegar imágenes desde portapapeles
  useEffect(() => {
    if (!editor) return
    const handlePaste = async (e) => {
      if (!e.clipboardData) return

      // Recolectar posibles archivos de imagen del portapapeles (files y items)
      const imageFiles = []
      // 1. clipboardData.files
      for (const file of Array.from(e.clipboardData.files || [])) {
        if (file.type && file.type.startsWith('image/')) imageFiles.push(file)
      }
      // 2. clipboardData.items -> getAsFile
      for (const item of Array.from(e.clipboardData.items || [])) {
        if (item.type && item.type.startsWith('image/')) {
          const f = item.getAsFile()
          if (f) imageFiles.push(f)
        }
      }

      if (imageFiles.length === 0) return

      // Evitamos que el navegador inserte algo por defecto
      e.preventDefault()
      e.stopPropagation()

      // Insertar cada imagen (base64) en orden
      for (const file of imageFiles) {
        try {
          const reader = new FileReader()
          reader.onload = (ev) => {
            const src = ev.target?.result
            if (src) {
              localUpdateRef.current = true
              editor.chain().focus().setImage({ src }).run()
            }
          }
          reader.readAsDataURL(file)
        } catch (err) {
          console.error('Error leyendo imagen del portapapeles', err)
        }
      }
    }
    const el = editor.view.dom
    el.addEventListener('paste', handlePaste)
    return () => el.removeEventListener('paste', handlePaste)
  }, [editor])

  // Drag & drop de imágenes
  useEffect(() => {
    if (!editor) return
    const preventDefaults = (e) => {
      e.preventDefault()
      e.stopPropagation()
    }
    const handleDrop = (e) => {
      preventDefaults(e)
      const files = e.dataTransfer?.files
      if (!files?.length) return
      Array.from(files).forEach((file) => {
        if (!file.type.startsWith('image/')) return
        const reader = new FileReader()
        reader.onload = (ev) => {
          const pos = editor.view.posAtCoords({ left: e.clientX, top: e.clientY })?.pos
          editor
            .chain()
            .focus()
            .setImage({ src: ev.target.result })
            .command(({ tr }) => {
              if (typeof pos === 'number') {
                tr.setSelection(editor.state.selection.constructor.near(tr.doc.resolve(pos)))
              }
              return true
            })
            .run()
        }
        reader.readAsDataURL(file)
      })
    }
    const el = editor.view.dom
    ;['dragenter', 'dragover', 'dragleave', 'drop'].forEach((eventName) => {
      el.addEventListener(eventName, preventDefaults, false)
    })
    el.addEventListener('drop', handleDrop, false)
    return () => {
      ;['dragenter', 'dragover', 'dragleave', 'drop'].forEach((eventName) => {
        el.removeEventListener(eventName, preventDefaults)
      })
      el.removeEventListener('drop', handleDrop)
    }
  }, [editor])

  const addLocalImage = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        editor.chain().focus().setImage({ src: ev.target.result }).run()
      }
      reader.readAsDataURL(file)
    }
    input.click()
  }

  // Sincroniza cambios externos (reset de formulario / carga de datos) evitando pisar ediciones locales inmediatas
  useEffect(() => {
    if (!editor) return
    // Si el cambio proviene del propio editor (local paste/typing), no forzamos setContent
    if (localUpdateRef.current) {
      localUpdateRef.current = false
      return
    }
    const current = editor.getHTML()
    if (value !== current) {
      if (value && !value.trim().startsWith('<')) {
        editor.commands.setContent(`<p>${value}</p>`, false)
      } else {
        editor.commands.setContent(value || '', false)
      }
      lastSentHtmlRef.current = value || ''
    }
  }, [value, editor])

  // Limpieza timer
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    }
  }, [])

  if (!editor) return null

  const applyLink = () => {
    const prev = editor.getAttributes('link').href
    const url = window.prompt('URL del enlace', prev || 'https://')
    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  const clearContent = () => {
    editor.commands.clearContent()
  }

  return (
    <Box sx={{ textAlign: 'left' }}>
      {label && (
        <Typography sx={{ mb: 0.5, fontWeight: 'bold', fontSize: 14, color: 'white' }}>
          {label}
        </Typography>
      )}
      <Box
        sx={{
          border: '1px solid #555',
          background: '#1e1f24',
          borderRadius: '8px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {/* Toolbar */}
        <Box
          sx={{
            display: 'flex',
            gap: 0.5,
            flexWrap: 'wrap',
            alignItems: 'center',
            padding: '4px 6px',
            background: 'linear-gradient(135deg,#2f3b55 0%, #243144 100%)',
            borderBottom: '1px solid #444'
          }}
        >
          <Tooltip title="Negrita">
            <IconButton
              size="small"
              onClick={() => editor.chain().focus().toggleBold().run()}
              disabled={!editor.can().chain().focus().toggleBold().run()}
              sx={buttonStyle(editor.isActive('bold'))}
            >
              <FormatBoldIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Cursiva">
            <IconButton
              size="small"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              disabled={!editor.can().chain().focus().toggleItalic().run()}
              sx={buttonStyle(editor.isActive('italic'))}
            >
              <FormatItalicIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Subrayado">
            <IconButton
              size="small"
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              sx={buttonStyle(editor.isActive('underline'))}
            >
              <FormatUnderlinedIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5, borderColor: '#444' }} />
          <Tooltip title="Lista viñetas">
            <IconButton
              size="small"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              sx={buttonStyle(editor.isActive('bulletList'))}
            >
              <FormatListBulletedIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Lista numerada">
            <IconButton
              size="small"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              sx={buttonStyle(editor.isActive('orderedList'))}
            >
              <FormatListNumberedIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Encabezado">
            <IconButton
              size="small"
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              sx={buttonStyle(editor.isActive('heading', { level: 3 }))}
            >
              <TitleIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5, borderColor: '#444' }} />
          <Tooltip title="Enlace">
            <IconButton size="small" onClick={applyLink} sx={buttonStyle(editor.isActive('link'))}>
              <LinkIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Imagen (archivo / pegar / arrastrar)">
            <IconButton size="small" onClick={addLocalImage} sx={buttonStyle(false)}>
              {/* Usamos el icono de enlace invertido si no hay paquete de imagen */}
              <span role="img" aria-label="img" style={{ fontSize: 16, fontWeight: 'bold' }}>
                🖼️
              </span>
            </IconButton>
          </Tooltip>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5, borderColor: '#444' }} />
          <Tooltip title="Deshacer">
            <IconButton
              size="small"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().chain().focus().undo().run()}
              sx={buttonStyle(false)}
            >
              <UndoIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Rehacer">
            <IconButton
              size="small"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().chain().focus().redo().run()}
              sx={buttonStyle(false)}
            >
              <RedoIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Limpiar">
            <IconButton size="small" onClick={clearContent} sx={buttonStyle(false)}>
              <ClearIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
        </Box>
        {/* Área de edición */}
        <Box
          sx={{
            position: 'relative',
            background: '#282c34',
            fontFamily: 'Poppins, sans-serif',
            fontSize: '14px',
            lineHeight: 1.55,
            color: 'white',
            overflowY: 'auto',
            minHeight,
            maxHeight,
            '& .tiptap p': { margin: 0, marginBottom: '8px' },
            '& .tiptap ul, & .tiptap ol': { paddingLeft: '22px', margin: 0, marginBottom: '8px' },
            '& .tiptap h3': { margin: '8px 0', fontSize: '16px', fontWeight: 600 },
            '& a': { color: '#4fc3f7', textDecoration: 'underline' },
            '& .is-editor-empty:first-of-type::before': {
              content: 'attr(data-placeholder)',
              color: '#888',
              pointerEvents: 'none',
              height: 0,
              float: 'left'
            }
          }}
        >
          <EditorContent
            editor={editor}
            className="tiptap"
            data-placeholder={placeholder}
            style={{ padding: '8px 10px' }}
          />
        </Box>
      </Box>
    </Box>
  )
}

RichTextEditor.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  minHeight: PropTypes.number,
  maxHeight: PropTypes.number,
  debounceMs: PropTypes.number
}

export default React.memo(RichTextEditor)
